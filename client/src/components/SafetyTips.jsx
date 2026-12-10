// client/src/components/SafetyTips.jsx
// Curated safety tips with search, category filter, and bookmark feature

import React, { useState, useEffect } from "react";

const CATEGORIES = [
  { id: "all",       label: "All Tips",    icon: "✨", color: "from-purple-500 to-indigo-500" },
  { id: "travel",    label: "Travel",      icon: "🚗", color: "from-blue-500 to-cyan-500" },
  { id: "night",     label: "Night Safety",icon: "🌙", color: "from-indigo-500 to-purple-500" },
  { id: "digital",   label: "Digital",     icon: "📱", color: "from-pink-500 to-rose-500" },
  { id: "defense",   label: "Self Defense",icon: "💪", color: "from-orange-500 to-red-500" },
  { id: "workplace", label: "Workplace",   icon: "🏢", color: "from-teal-500 to-green-500" },
];

const TIPS = [
  { id:1, category:"travel",    icon:"📍", title:"Share Your Live Location",   summary:"Always share your live location with a trusted friend or family member when traveling alone.", details:"Use apps like Google Maps or WhatsApp to share live location. Set a time limit and let someone know when you've arrived safely. If the sharing stops unexpectedly, your contact will know something may be wrong." },
  { id:2, category:"travel",    icon:"🚕", title:"Pre-Book Your Rides",        summary:"Avoid hailing random cabs. Use verified ride-sharing apps and share trip details.",               details:"Always pre-book rides through verified apps. Share your trip details with a trusted contact. Verify the driver's name, photo, and license plate before getting in. Sit in the back seat and keep your phone charged." },
  { id:3, category:"travel",    icon:"🛤️", title:"Stay on Well-Lit Routes",    summary:"Choose well-lit, populated routes even if they take longer.",                                    details:"When walking, prefer routes that are well-lit and have more people around. Avoid shortcuts through isolated areas especially at night. Familiarize yourself with the route beforehand using maps." },
  { id:4, category:"night",     icon:"👥", title:"Buddy System After Dark",    summary:"Never walk alone at night. Always use the buddy system.",                                          details:"Try to travel with a companion after dark. If you must go alone, let someone know your exact route and expected arrival time. Keep your phone fully charged, carry a personal alarm, and stay in well-lit areas." },
  { id:5, category:"night",     icon:"👀", title:"Be Alert, Not Distracted",   summary:"Keep your head up and avoid using headphones when walking alone at night.",                       details:"Stay aware of your surroundings. Avoid looking at your phone or wearing headphones as this reduces your awareness. Walk confidently and purposefully. Trust your instincts — if something feels wrong, move to a safe area immediately." },
  { id:6, category:"night",     icon:"🅿️", title:"Safe Parking Practices",     summary:"Park in well-lit areas close to entrances. Check your car before getting in.",                   details:"When parking at night, choose spots near security cameras or busy entrances. Have your keys ready before approaching your car. Check the back seat before entering. Lock your doors immediately once inside." },
  { id:7, category:"digital",   icon:"🔒", title:"Protect Your Online Identity",summary:"Review privacy settings regularly and avoid oversharing on social media.",                       details:"Set all social media profiles to private. Avoid posting real-time locations, daily routines, or home address. Use strong unique passwords for each account. Enable two-factor authentication everywhere." },
  { id:8, category:"digital",   icon:"⚠️", title:"Recognize Online Threats",   summary:"Learn to identify phishing, catfishing, and cyberstalking behaviors.",                           details:"Be cautious of unknown messages and friend requests. Never share personal details with strangers online. Report suspicious behavior immediately. Save screenshots of threatening messages as evidence." },
  { id:9, category:"digital",   icon:"🛡️", title:"Secure Your Devices",        summary:"Use biometric locks, encryption, and find-my-device features.",                                  details:"Set up fingerprint or face unlock on all devices. Enable device encryption and find-my-phone features. Use a VPN on public WiFi. Regularly update your OS and apps to patch security vulnerabilities." },
  { id:10,category:"defense",   icon:"🧠", title:"Trust Your Instincts",       summary:"Your gut feeling is your best defense. If something feels wrong, act immediately.",              details:"Our instincts have evolved to detect danger. If you feel uneasy, remove yourself immediately. Don't worry about being polite — your safety comes first. Move to a crowded area and call for help if needed." },
  { id:11,category:"defense",   icon:"🥋", title:"Learn Basic Techniques",     summary:"Know the 5 vulnerable areas: eyes, nose, throat, groin, and knees.",                             details:"In an emergency, target vulnerable areas: gouge eyes, strike the nose with your palm, hit the throat, knee the groin, or stomp the foot. Scream loudly to attract attention. Practice these moves regularly." },
  { id:12,category:"defense",   icon:"🔑", title:"Carry Safety Tools",         summary:"Keep a personal alarm, pepper spray (where legal), or safety keychain.",                         details:"A personal safety alarm (120+ dB) can disorient an attacker. Pepper spray is effective within 6-10 feet. Safety keychains can be defensive tools. Always keep these items easily accessible." },
  { id:13,category:"workplace", icon:"📝", title:"Document Everything",        summary:"Keep records of inappropriate behavior including dates, times, and witnesses.",                    details:"If you experience harassment, document every incident with dates, times, locations, what was said/done, and any witnesses. Save emails and messages. Documentation is crucial for formal complaints." },
  { id:14,category:"workplace", icon:"⚖️", title:"Know Your Rights",           summary:"Familiarize yourself with your company's harassment policy and legal protections.",               details:"Read your company's sexual harassment policy. Know the complaint process and who to report to. Understand legal protections — the Sexual Harassment of Women at Workplace Act, 2013 mandates Internal Complaints Committees." },
  { id:15,category:"workplace", icon:"🤝", title:"Build a Support Network",    summary:"Connect with trusted colleagues and use the company's support resources.",                       details:"Identify trusted colleagues you can confide in. Many organizations have Employee Assistance Programs (EAPs) that provide confidential counseling. Don't isolate yourself — speaking up often reveals you're not alone." },
];

const SafetyTips = () => {
  const [activeCategory, setActiveCategory] = useState("all");
  const [expandedTip, setExpandedTip] = useState(null);
  const [bookmarks, setBookmarks] = useState(() => {
    try { return JSON.parse(localStorage.getItem("safeguard_bookmarks")) || []; }
    catch { return []; }
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [showBookmarksOnly, setShowBookmarksOnly] = useState(false);

  // Persist bookmarks to localStorage
  useEffect(() => {
    localStorage.setItem("safeguard_bookmarks", JSON.stringify(bookmarks));
  }, [bookmarks]);

  const toggleBookmark = (tipId) =>
    setBookmarks((prev) =>
      prev.includes(tipId) ? prev.filter((id) => id !== tipId) : [...prev, tipId]
    );

  const filteredTips = TIPS.filter((tip) => {
    const matchesCategory = activeCategory === "all" || tip.category === activeCategory;
    const matchesSearch =
      searchQuery === "" ||
      tip.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      tip.summary.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesBookmark = !showBookmarksOnly || bookmarks.includes(tip.id);
    return matchesCategory && matchesSearch && matchesBookmark;
  });

  return (
    <div className="space-y-4">
      {/* Search bar */}
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm">🔍</span>
        <input
          type="text"
          placeholder="Search safety tips..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="glass-input pl-9"
        />
      </div>

      {/* Category pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
        {CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all duration-300 ${
              activeCategory === cat.id
                ? `bg-gradient-to-r ${cat.color} text-white shadow-lg`
                : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/5"
            }`}
          >
            <span>{cat.icon}</span>
            <span>{cat.label}</span>
          </button>
        ))}
      </div>

      {/* Results count + bookmark toggle */}
      <div className="flex items-center justify-between">
        <p className="text-xs text-gray-500">
          {filteredTips.length} tip{filteredTips.length !== 1 ? "s" : ""} found
        </p>
        <button
          onClick={() => setShowBookmarksOnly(!showBookmarksOnly)}
          className={`flex items-center gap-1 text-xs font-medium px-3 py-1 rounded-full transition-all ${
            showBookmarksOnly
              ? "bg-yellow-500/20 text-yellow-400 border border-yellow-500/30"
              : "text-gray-500 hover:text-gray-300"
          }`}
        >
          {showBookmarksOnly ? "⭐ Saved Only" : "☆ Show Saved"}
        </button>
      </div>

      {/* Tips list */}
      <div className="space-y-3">
        {filteredTips.map((tip, i) => {
          const catObj = CATEGORIES.find((c) => c.id === tip.category);
          const isExpanded = expandedTip === tip.id;
          const isBookmarked = bookmarks.includes(tip.id);

          return (
            <div
              key={tip.id}
              className="glass-card glass-card-hover p-4 cursor-pointer opacity-0 animate-fade-in-up"
              style={{ animationDelay: `${i * 0.06}s`, animationFillMode: "forwards" }}
              onClick={() => setExpandedTip(isExpanded ? null : tip.id)}
            >
              <div className="flex items-start gap-3">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${catObj?.color || "from-purple-500 to-indigo-500"} flex items-center justify-center text-lg flex-shrink-0`}>
                  {tip.icon}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="font-bold text-white text-sm">{tip.title}</h4>
                    <button
                      onClick={(e) => { e.stopPropagation(); toggleBookmark(tip.id); }}
                      className="text-sm flex-shrink-0 transition-transform hover:scale-125"
                    >
                      {isBookmarked ? "⭐" : "☆"}
                    </button>
                  </div>
                  <p className="text-gray-400 text-xs mt-1 leading-relaxed">{tip.summary}</p>
                </div>
                <span className={`text-gray-500 text-xs transition-transform duration-300 ${isExpanded ? "rotate-180" : ""}`}>
                  ▼
                </span>
              </div>

              {/* Expanded detail */}
              <div className={`overflow-hidden transition-all duration-300 ease-in-out ${isExpanded ? "max-h-40 mt-3 pt-3 border-t border-white/5" : "max-h-0"}`}>
                <p className="text-gray-300 text-xs leading-relaxed">{tip.details}</p>
                <span className={`inline-block mt-2 text-[10px] px-2 py-0.5 rounded-full bg-gradient-to-r ${catObj?.color || "from-purple-500 to-indigo-500"} text-white font-semibold`}>
                  {catObj?.label}
                </span>
              </div>
            </div>
          );
        })}

        {filteredTips.length === 0 && (
          <div className="text-center py-10 text-gray-500">
            <div className="text-4xl mb-3">🔍</div>
            <p className="text-sm">No tips found. Try a different search or category.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SafetyTips;
