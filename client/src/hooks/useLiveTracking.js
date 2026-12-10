import { useCallback } from "react";
import api from "../utils/api";

const useLiveTracking = () => {
  const startBroadcasting = useCallback((token, getLocation, intervalMs = 5000) => {
    let stopped = false;
    let requestInFlight = false;

    const updateLocation = async () => {
      if (stopped || requestInFlight) return;
      requestInFlight = true;
      try {
        const { latitude, longitude } = await getLocation();
        await api.put(`/api/sos/track/${token}/location`, {
          latitude,
          longitude,
        });
      } catch (error) {
        console.error("Failed to send live location:", error);
      } finally {
        requestInFlight = false;
      }
    };

    updateLocation();
    const intervalId = setInterval(updateLocation, intervalMs);
    return () => {
      stopped = true;
      clearInterval(intervalId);
    };
  }, []);

  const watchLocation = useCallback((token, onLocationUpdate, onTrackingEnded) => {
    let stopped = false;
    let requestInFlight = false;

    const stopWatching = () => {
      stopped = true;
      clearInterval(intervalId);
    };

    const pollLocation = async () => {
      if (stopped || requestInFlight) return;
      requestInFlight = true;
      try {
        const { data } = await api.get(`/api/sos/track/${token}`);
        if (!data.active) {
          stopWatching();
          onTrackingEnded({ cancelled: data.cancelled });
          return;
        }
        if (data.latitude !== null && data.longitude !== null) {
          onLocationUpdate({
            latitude: data.latitude,
            longitude: data.longitude,
            timestamp: data.locationUpdatedAt,
          });
        }
      } catch (error) {
        console.error("Failed to get live location:", error);
      } finally {
        requestInFlight = false;
      }
    };

    const intervalId = setInterval(pollLocation, 5000);
    pollLocation();
    return stopWatching;
  }, []);

  return { startBroadcasting, watchLocation };
};

export default useLiveTracking;
