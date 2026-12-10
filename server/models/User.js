// PostgreSQL queries for users, emergency contacts, and SOS history

const { getPool } = require("../config/db");

const RELATIONSHIPS = new Set(["family", "friend", "colleague", "other"]);
const PHONE_PATTERN = /^\+[1-9]\d{1,14}$/;

const mapContact = (row) => ({
  _id: String(row.id),
  id: String(row.id),
  name: row.name,
  phone: row.phone,
  relationship: row.relationship,
});

const mapAlert = (row) => ({
  _id: String(row.id),
  triggeredAt: row.triggered_at,
  latitude: row.latitude,
  longitude: row.longitude,
  contactsNotified: row.contacts_notified,
  cancelledAt: row.cancelled_at,
});

const mapUser = (row) => ({
  _id: String(row.id),
  id: String(row.id),
  name: row.name,
  email: row.email,
  phone: row.phone,
  trackingToken: row.tracking_token,
  trackingTokenExpiry: row.tracking_token_expiry,
  createdAt: row.created_at,
  updatedAt: row.updated_at,
});

const assertId = (id) => {
  if (!/^\d+$/.test(String(id))) {
    throw new Error("Invalid user ID");
  }
};

const validateContact = (contact) => {
  const name = typeof contact?.name === "string" ? contact.name.trim() : "";
  const phone = typeof contact?.phone === "string" ? contact.phone.trim() : "";
  const relationship = contact?.relationship || "other";

  if (!name || name.length > 100) {
    throw new Error("Contact name is required and must be 100 characters or fewer");
  }
  if (!PHONE_PATTERN.test(phone)) {
    throw new Error("Please use E.164 format (e.g. +919876543210)");
  }
  if (!RELATIONSHIPS.has(relationship)) {
    throw new Error("Invalid contact relationship");
  }

  return { name, phone, relationship };
};

const withTransaction = async (callback) => {
  const client = await getPool().connect();
  try {
    await client.query("BEGIN");
    const result = await callback(client);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};

const findById = async (id) => {
  assertId(id);
  const db = getPool();
  const { rows } = await db.query("SELECT * FROM users WHERE id = $1", [id]);
  if (!rows[0]) return null;

  const user = mapUser(rows[0]);
  const [contacts, alerts] = await Promise.all([
    db.query(
      "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY id",
      [id]
    ),
    db.query(
      "SELECT * FROM alert_history WHERE user_id = $1 ORDER BY triggered_at",
      [id]
    ),
  ]);
  user.emergencyContacts = contacts.rows.map(mapContact);
  user.alertHistory = alerts.rows.map(mapAlert);
  return user;
};

const findByEmail = async (email) => {
  const db = getPool();
  const { rows } = await db.query(
    "SELECT * FROM users WHERE email = $1",
    [String(email || "").trim().toLowerCase()]
  );
  if (!rows[0]) return null;

  const user = mapUser(rows[0]);
  const contacts = await db.query(
    "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY id",
    [user.id]
  );
  user.emergencyContacts = contacts.rows.map(mapContact);
  user.password = rows[0].password;
  return user;
};

const create = async ({ name, email, phone, password }) => {
  const cleanName = typeof name === "string" ? name.trim() : "";
  const cleanEmail = typeof email === "string" ? email.trim().toLowerCase() : "";
  const cleanPhone = typeof phone === "string" ? phone.trim() : "";

  if (!cleanName || cleanName.length > 50) {
    throw new Error("Name is required and must be 50 characters or fewer");
  }
  if (!/^\S+@\S+\.\S+$/.test(cleanEmail)) {
    throw new Error("Please use a valid email address");
  }
  if (!PHONE_PATTERN.test(cleanPhone)) {
    throw new Error("Please use E.164 format (e.g. +919876543210)");
  }
  if (!password) {
    throw new Error("Password is required");
  }

  const { rows } = await getPool().query(
    `INSERT INTO users (name, email, phone, password)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [cleanName, cleanEmail, cleanPhone, password]
  );

  const user = mapUser(rows[0]);
  user.emergencyContacts = [];
  user.alertHistory = [];
  return user;
};

const addContact = async (userId, input) => {
  assertId(userId);
  const contact = validateContact(input);

  return withTransaction(async (client) => {
    const user = await client.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [
      userId,
    ]);
    if (!user.rows[0]) throw new Error("User no longer exists");

    const count = await client.query(
      "SELECT COUNT(*)::int AS count FROM emergency_contacts WHERE user_id = $1",
      [userId]
    );
    if (count.rows[0].count >= 5) {
      throw new Error("Maximum 5 emergency contacts allowed");
    }

    await client.query(
      `INSERT INTO emergency_contacts (user_id, name, phone, relationship)
       VALUES ($1, $2, $3, $4)`,
      [userId, contact.name, contact.phone, contact.relationship]
    );

    const contacts = await client.query(
      "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY id",
      [userId]
    );
    return contacts.rows.map(mapContact);
  });
};

const deleteContact = async (userId, contactId) => {
  assertId(userId);
  assertId(contactId);
  const result = await getPool().query(
    "DELETE FROM emergency_contacts WHERE id = $1 AND user_id = $2",
    [contactId, userId]
  );
  if (result.rowCount === 0) return null;

  const { rows } = await getPool().query(
    "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY id",
    [userId]
  );
  return rows.map(mapContact);
};

const replaceContacts = async (userId, inputs) => {
  assertId(userId);
  if (!Array.isArray(inputs)) throw new Error("Contacts must be an array");
  if (inputs.length > 5) throw new Error("Maximum 5 emergency contacts allowed");
  const contacts = inputs.map(validateContact);

  return withTransaction(async (client) => {
    const user = await client.query("SELECT id FROM users WHERE id = $1 FOR UPDATE", [
      userId,
    ]);
    if (!user.rows[0]) throw new Error("User no longer exists");

    await client.query("DELETE FROM emergency_contacts WHERE user_id = $1", [userId]);
    for (const contact of contacts) {
      await client.query(
        `INSERT INTO emergency_contacts (user_id, name, phone, relationship)
         VALUES ($1, $2, $3, $4)`,
        [userId, contact.name, contact.phone, contact.relationship]
      );
    }

    const result = await client.query(
      "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY id",
      [userId]
    );
    return result.rows.map(mapContact);
  });
};

const saveSOS = async (userId, { trackingToken, trackingTokenExpiry, latitude, longitude }) => {
  assertId(userId);
  return withTransaction(async (client) => {
    const { rows } = await client.query("SELECT * FROM users WHERE id = $1 FOR UPDATE", [
      userId,
    ]);
    if (!rows[0]) throw new Error("User no longer exists");

    const count = await client.query(
      "SELECT COUNT(*)::int AS count FROM emergency_contacts WHERE user_id = $1",
      [userId]
    );
    await client.query(
      `UPDATE alert_history SET cancelled_at = NOW()
       WHERE user_id = $1 AND tracking_token IS NOT NULL AND cancelled_at IS NULL`,
      [userId]
    );
    await client.query(
      `UPDATE users
       SET tracking_token = $1, tracking_token_expiry = $2, updated_at = NOW()
       WHERE id = $3`,
      [trackingToken, trackingTokenExpiry, userId]
    );
    await client.query(
      `INSERT INTO alert_history
         (user_id, latitude, longitude, tracking_token, location_updated_at, contacts_notified)
       VALUES ($1, $2, $3, $4, NOW(), $5)`,
      [userId, latitude, longitude, trackingToken, count.rows[0].count]
    );

    const user = mapUser(rows[0]);
    const contacts = await client.query(
      "SELECT * FROM emergency_contacts WHERE user_id = $1 ORDER BY id",
      [userId]
    );
    user.emergencyContacts = contacts.rows.map(mapContact);
    return user;
  });
};

const findActiveTrackingToken = async (token) => {
  const { rows } = await getPool().query(
    `SELECT u.name, a.latitude, a.longitude, a.location_updated_at,
       a.cancelled_at, a.triggered_at,
       (a.cancelled_at IS NULL AND a.triggered_at > NOW() - INTERVAL '2 hours') AS active
     FROM alert_history a
     JOIN users u ON u.id = a.user_id
     WHERE a.tracking_token = $1`,
    [token]
  );
  return rows[0]
    ? {
        name: rows[0].name,
        latitude: rows[0].latitude,
        longitude: rows[0].longitude,
        locationUpdatedAt: rows[0].location_updated_at,
        active: rows[0].active,
        cancelled: Boolean(rows[0].cancelled_at),
      }
    : null;
};

const updateTrackingLocation = async (userId, trackingToken, latitude, longitude) => {
  assertId(userId);
  const { rowCount } = await getPool().query(
    `UPDATE alert_history a
     SET latitude = $3, longitude = $4, location_updated_at = NOW()
     FROM users u
     WHERE a.user_id = u.id
       AND a.user_id = $1
       AND a.tracking_token = $2
       AND a.cancelled_at IS NULL
       AND a.triggered_at > NOW() - INTERVAL '2 hours'
       AND u.tracking_token = $2
       AND u.tracking_token_expiry > NOW()`,
    [userId, trackingToken, latitude, longitude]
  );
  return rowCount > 0;
};

const cancelSOS = async (userId) => {
  assertId(userId);
  await withTransaction(async (client) => {
    await client.query(
      `UPDATE alert_history
       SET cancelled_at = NOW()
       WHERE id = (
         SELECT id FROM alert_history
         WHERE user_id = $1 AND cancelled_at IS NULL
         ORDER BY triggered_at DESC, id DESC
         LIMIT 1
       )`,
      [userId]
    );
    await client.query(
      `UPDATE users SET tracking_token = NULL, tracking_token_expiry = NULL,
        updated_at = NOW() WHERE id = $1`,
      [userId]
    );
  });
};

const getAlertHistory = async (userId) => {
  assertId(userId);
  const { rows } = await getPool().query(
    `SELECT * FROM alert_history WHERE user_id = $1
     ORDER BY triggered_at DESC, id DESC LIMIT 10`,
    [userId]
  );
  return rows.map(mapAlert);
};

module.exports = {
  addContact,
  cancelSOS,
  create,
  deleteContact,
  findActiveTrackingToken,
  findByEmail,
  findById,
  getAlertHistory,
  replaceContacts,
  saveSOS,
  updateTrackingLocation,
};
