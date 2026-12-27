// Drop-in helper to connect Elm's saveOverride port with localStorage + /api/override
window.initCoatEditBridge = function (app, countryIso2) {
  const params = new URLSearchParams(window.location.search);
  const isLocalHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
  const editMode = params.get("edit") === "1" || (isLocalHost && params.get("edit") !== "0");

  if (app.ports && app.ports.saveOverride) {
    app.ports.saveOverride.subscribe(async (payload) => {
      const storageKey = `erby_overrides_${countryIso2}`;
      const existing = JSON.parse(localStorage.getItem(storageKey) || "{}");
      existing[payload.id] = {
        ...(existing[payload.id] || {}),
        ...payload,
        updatedAt: new Date().toISOString()
      };
      localStorage.setItem(storageKey, JSON.stringify(existing));

      if (editMode) {
        try {
          await fetch("/api/override", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ country: countryIso2, ...payload })
          });
        } catch (err) {
          console.warn("Local /api/override write failed (saved to localStorage):", err);
        }
      }
    });
  }

  return { editMode };
};
