/* ==========================================================================
   js/saveSystem.js — 3 SLOTLU LOCALSTORAGE + JSON DIŞA/İÇE AKTARMA + AYARLAR
   ========================================================================== */
window.PF = window.PF || {};

PF.SaveSystem = (function () {
  const SLOT_PREFIX = "pf1899_save_slot_";
  const SETTINGS_KEY = "pf1899_settings_v1";

  const defaultSettings = {
    masterVol: 70,
    sfxVol: 80,
    voiceVol: 75,
    showMinimap: true,
    screenShake: true
  };

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return { ...defaultSettings, ...JSON.parse(raw) };
    } catch (e) {}
    return { ...defaultSettings };
  }

  function saveSettings(s) {
    try {
      localStorage.setItem(SETTINGS_KEY, JSON.stringify(s));
    } catch (e) {}
    PF.Audio.setSettings({
      master: s.masterVol / 100,
      sfx: s.sfxVol / 100,
      voice: s.voiceVol / 100
    });
  }

  function buildPayload() {
    const p = PF.Player.state;
    return {
      version: "1.0.0",
      savedAt: new Date().toISOString(),
      player: JSON.parse(JSON.stringify(p)),
      worldTime: PF.World.timeOfDay,
      openedChests: PF.World.chests.filter(c => c.opened).map(c => c.id),
      discoveredRegions: Array.from(PF.World.discoveredRegions)
    };
  }

  function applyPayload(data) {
    if (!data || !data.player) return false;
    PF.Player.loadState(data.player);
    if (typeof data.worldTime === "number") PF.World.timeOfDay = data.worldTime;
    if (Array.isArray(data.openedChests)) {
      const set = new Set(data.openedChests);
      PF.World.chests.forEach(c => { c.opened = set.has(c.id); });
    }
    if (Array.isArray(data.discoveredRegions)) {
      PF.World.discoveredRegions = new Set(data.discoveredRegions);
    }
    PF.Game.syncMissionEntities();
    return true;
  }

  function saveSlot(slotIndex) {
    const payload = buildPayload();
    try {
      localStorage.setItem(SLOT_PREFIX + slotIndex, JSON.stringify(payload));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadSlot(slotIndex) {
    try {
      const raw = localStorage.getItem(SLOT_PREFIX + slotIndex);
      if (!raw) return false;
      return applyPayload(JSON.parse(raw));
    } catch (e) {
      return false;
    }
  }

  function deleteSlot(slotIndex) {
    localStorage.removeItem(SLOT_PREFIX + slotIndex);
  }

  function getSlotMeta(slotIndex) {
    try {
      const raw = localStorage.getItem(SLOT_PREFIX + slotIndex);
      if (!raw) return null;
      const d = JSON.parse(raw);
      const q = PF.MAIN_QUESTS[d.player.missionIndex] || { shortTitle: "Serbest Gezinti", act: "FİNAL SONRASI" };
      return {
        name: d.player.name,
        mission: q.shortTitle,
        act: q.act,
        honor: d.player.honor,
        money: d.player.money,
        playtime: d.player.playtime || 0,
        savedAt: d.savedAt
      };
    } catch (e) {
      return null;
    }
  }

  function hasAnySave() {
    return !!(getSlotMeta(1) || getSlotMeta(2) || getSlotMeta(3));
  }

  function getMostRecentSlot() {
    let best = null;
    let bestTime = 0;
    for (let i = 1; i <= 3; i++) {
      const m = getSlotMeta(i);
      if (m) {
        const t = new Date(m.savedAt).getTime();
        if (t > bestTime) { bestTime = t; best = i; }
      }
    }
    return best;
  }

  function exportJson() {
    const payload = buildPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `1899-powder-and-fate-${(payload.player.name || "kayit").toLowerCase().replace(/\s+/g, "_")}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  function importJson(file, callback) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const data = JSON.parse(reader.result);
        const ok = applyPayload(data);
        callback(ok);
      } catch (e) {
        callback(false);
      }
    };
    reader.readAsText(file);
  }

  function formatPlaytime(sec) {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    const h = Math.floor(m / 60);
    if (h > 0) return `${h}sa ${m % 60}dk`;
    return `${m}dk ${s}sn`;
  }

  return {
    loadSettings,
    saveSettings,
    saveSlot,
    loadSlot,
    deleteSlot,
    getSlotMeta,
    hasAnySave,
    getMostRecentSlot,
    exportJson,
    importJson,
    formatPlaytime
  };
})();
