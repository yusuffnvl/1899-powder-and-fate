/* ==========================================================================
   js/player.js — 4 SEKMELİ KARAKTER OLUŞTURMA, OYUNCU, ONUR VE KUZGUN AT SİSTEMİ
   ========================================================================== */
window.PF = window.PF || {};

PF.Player = (function () {
  const CLASSES = [
    {
      id: "gunslinger", name: "Silahşor",
      desc: "Hızlı tetik ve soğukkanlı nişancılık. Altıpatlar ve kritik hasarda ustadır.",
      bonus: "+2 Nişancılık, +1 Çeviklik • +$20",
      stats: { nisancilik: 4, ceviklik: 3, dayaniklilik: 2, karizma: 2 },
      money: 55
    },
    {
      id: "bounty", name: "Ödül Avcısı",
      desc: "Zorlu kanyon şartlarına dayanıklı, iz sürme ve tüfek çatışmasında dengeli.",
      bonus: "+2 Dayanıklılık, +1 Nişancılık • Ekstra Bandaj",
      stats: { nisancilik: 3, ceviklik: 2, dayaniklilik: 4, karizma: 2 },
      money: 45,
      extraBandages: 2
    },
    {
      id: "smuggler", name: "Kaçakçı",
      desc: "Sınır yollarını ve karaborsayı avucunun içi gibi bilir. Hızlı koşar, iyi pazarlık yapar.",
      bonus: "+2 Çeviklik, +2 Karizma • +$40",
      stats: { nisancilik: 2, ceviklik: 4, dayaniklilik: 2, karizma: 4 },
      money: 75
    },
    {
      id: "cavalry", name: "Eski Süvari",
      desc: "Eyer üstünde doğmuştur. Kuzgun ile bağı yüksek başlar ve yakın çatışmada dirençlidir.",
      bonus: "+2 Dayanıklılık, Kuzgun +25 Başlangıç Bağı",
      stats: { nisancilik: 2, ceviklik: 3, dayaniklilik: 4, karizma: 2 },
      money: 50, startBond: 25
    }
  ];

  const SKIN_COLORS = ["#f0ceb0", "#d8ae8d", "#c49470", "#9e6b4a", "#6e442c"];
  const HAIR_COLORS = ["#1b1512", "#473021", "#7a5330", "#a84a2a", "#9c948c"];
  const HAT_COLORS  = ["#2b1e16", "#4f3624", "#70533b", "#1e2430", "#6e2920"];
  const COAT_COLORS = ["#422c1e", "#2b3038", "#6e2b22", "#3a4d3b", "#7a5b3a", "#211c19"];
  const BANDANA_COLORS = ["#a82923", "#2b4d6e", "#c99232", "#34593a", "#262220", "#823254"];

  const HAIR_STYLES = [
    { id: "short", label: "Kısa" },
    { id: "long", label: "Uzun" },
    { id: "parted", label: "Yana Taralı" },
    { id: "bald", label: "Kazıtılmış" }
  ];
  const BEARD_STYLES = [
    { id: "stubble", label: "Kirli Sakal" },
    { id: "mustache", label: "Bıyık" },
    { id: "goatee", label: "Keçi Sakalı" },
    { id: "full", label: "Gür Sakal" },
    { id: "none", label: "Tıraşlı" }
  ];
  const HAT_STYLES = [
    { id: "cowboy", label: "Kovboy" },
    { id: "cavalry", label: "Süvari" },
    { id: "flat", label: "Geniş Kenar" },
    { id: "bowler", label: "Melon" },
    { id: "sombrero", label: "Sombrero" },
    { id: "none", label: "Şapkasız" }
  ];
  const COAT_STYLES = [
    { id: "duster", label: "Deri Palto" },
    { id: "vest", label: "Yelek & Gömlek" },
    { id: "poncho", label: "Panço" }
  ];

  const state = createDefaultState();

  function createDefaultState() {
    return {
      name: "Caleb Vane",
      classId: "gunslinger",
      appearance: {
        skin: "#d8ae8d",
        hairStyle: "short",
        hairColor: "#2e1f16",
        beard: "stubble",
        hatStyle: "cowboy",
        hatColor: "#2b1e16",
        coatStyle: "duster",
        coatColor: "#422c1e",
        bandanaColor: "#a82923"
      },
      stats: { nisancilik: 4, ceviklik: 3, dayaniklilik: 2, karizma: 2 },
      x: 1620, y: 1840,
      vx: 0, vy: 0,
      aimAngle: 0,
      walkFrame: 0, walkTimer: 0, stepTimer: 0,
      hp: 110, maxHp: 110,
      stamina: 100, maxStamina: 100,
      money: 55,
      honor: 0, // -100..+100
      activeWeapon: "schofield",
      unlockedWeapons: ["schofield"],
      mag: { schofield: 6, winchester: 8, shotgun: 2, dynamite: 1 },
      ammo: { revolver: 48, rifle: 24, shotgun: 12, dynamite: 3 },
      inventory: [
        { id: "bandage", qty: 3 },
        { id: "coffee", qty: 2 },
        { id: "oats", qty: 2 },
        { id: "brush", qty: 1 }
      ],
      // AT SİSTEMİ (KUZGUN)
      horseId: "kuzgun",
      ownedHorses: ["kuzgun"],
      mounted: false,
      horseCalling: false,
      horseX: 1560, horseY: 1880,
      horseFacingLeft: false,
      horseStamina: 120,
      horseMaxStamina: 120,
      horseBondXp: 15, // 0..100+
      // BUFFLAR & BEKLEME SÜRELERİ
      steadyBuffTimer: 0,
      damageBuffTimer: 0,
      cooldowns: {},
      hitFlash: 0,
      recoil: 0,
      // HİKÂYE & GÖREV DURUMU
      missionIndex: 0,
      missionStep: 0,
      missionKills: 0,
      completedMissions: [],
      completedBounties: [],
      completedSideQuests: [],
      activeBountyId: null,
      bountyKills: 0,
      flags: {},
      endingReached: null,
      playtime: 0
    };
  }

  function resetForNewGame(draft) {
    const def = createDefaultState();
    Object.assign(state, def);
    state.name = (draft.name || "Caleb Vane").trim() || "Caleb Vane";
    state.classId = draft.classId;
    state.appearance = { ...draft.appearance };
    state.stats = { ...draft.stats };
    const cls = CLASSES.find(c => c.id === draft.classId) || CLASSES[0];
    state.money = cls.money;
    state.maxHp = 95 + state.stats.dayaniklilik * 12;
    state.hp = state.maxHp;
    state.maxStamina = 85 + state.stats.ceviklik * 10;
    state.stamina = state.maxStamina;
    state.horseBondXp = cls.startBond || 15;
    if (cls.extraBandages) addItem("bandage", cls.extraBandages);
  }

  function loadState(saved) {
    const def = createDefaultState();
    Object.assign(state, def, saved);
    state.appearance = { ...def.appearance, ...(saved.appearance || {}) };
    state.stats = { ...def.stats, ...(saved.stats || {}) };
    state.mag = { ...def.mag, ...(saved.mag || {}) };
    state.ammo = { ...def.ammo, ...(saved.ammo || {}) };
    state.flags = { ...(saved.flags || {}) };
    state.cooldowns = { ...(saved.cooldowns || {}) };
    state.inventory = Array.isArray(saved.inventory) ? saved.inventory : def.inventory;
    state.unlockedWeapons = Array.isArray(saved.unlockedWeapons) ? saved.unlockedWeapons : def.unlockedWeapons;
    state.ownedHorses = Array.isArray(saved.ownedHorses) ? saved.ownedHorses : def.ownedHorses;
    state.completedMissions = Array.isArray(saved.completedMissions) ? saved.completedMissions : [];
    state.completedBounties = Array.isArray(saved.completedBounties) ? saved.completedBounties : [];
    state.completedSideQuests = Array.isArray(saved.completedSideQuests) ? saved.completedSideQuests : [];
    state.hitFlash = 0;
    state.recoil = 0;
    state.horseCalling = false;
  }

  function getCooldown(key) {
    return Math.max(0, (state.cooldowns && state.cooldowns[key]) || 0);
  }

  function setCooldown(key, sec) {
    if (!state.cooldowns) state.cooldowns = {};
    state.cooldowns[key] = Math.max(0, sec);
  }

  function formatCooldown(sec) {
    const total = Math.ceil(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m > 0 ? `${m}dk ${s}sn` : `${s}sn`;
  }

  function getBondInfo() {
    let cur = PF.BOND_LEVELS[0];
    for (const b of PF.BOND_LEVELS) {
      if (state.horseBondXp >= b.xp) cur = b;
    }
    return cur;
  }

  function addBond(amount) {
    const prev = getBondInfo().level;
    state.horseBondXp = Math.min(120, state.horseBondXp + amount);
    const next = getBondInfo();
    if (next.level > prev) {
      PF.Game.showToast(`🐎 Kuzgun Bağı Yükseldi: Seviye ${next.level} — ${next.name}!`);
      PF.Audio.playWhistle();
    } else {
      PF.Game.showToast(`🐎 At Bağı +${amount} (${next.name})`);
    }
  }

  function addHonor(delta) {
    state.honor = Math.max(-100, Math.min(100, state.honor + delta));
    const dir = delta >= 0 ? `Merhamet (+${delta})` : `Hayatta Kalma (${delta})`;
    PF.Game.showToast(`⚖ Onur: ${dir}`);
  }

  function getHonorLabel() {
    if (state.honor >= 25) return "Merhametli";
    if (state.honor <= -25) return "Hayatta Kalmacı";
    return "Dengeli";
  }

  function getPriceModifier(isBlackMarket) {
    if (isBlackMarket) {
      return state.honor <= -15 ? 0.80 : (state.honor >= 25 ? 1.35 : 1.0);
    }
    const charBonus = (state.stats.karizma - 2) * 0.03;
    const honorMod = state.honor >= 20 ? 0.75 : (state.honor <= -25 ? 1.30 : 1.0);
    return Math.max(0.6, honorMod - charBonus);
  }

  function addItem(itemId, qty) {
    qty = qty || 1;
    const def = PF.ITEMS[itemId];
    if (!def) return;
    if (def.type === "ammo") {
      state.ammo[def.ammoType] = (state.ammo[def.ammoType] || 0) + def.amount * qty;
      return;
    }
    const existing = state.inventory.find(i => i.id === itemId);
    // Hikâye belgeleri ve tükenmez eşyalar (ör. Tımar Fırçası) çantada çoğalmasın
    if ((def.type === "quest" || def.reusable) && existing) return;
    if (existing) existing.qty += qty;
    else state.inventory.push({ id: itemId, qty });
  }

  function removeItem(itemId, qty) {
    qty = qty || 1;
    const idx = state.inventory.findIndex(i => i.id === itemId);
    if (idx === -1) return false;
    state.inventory[idx].qty -= qty;
    if (state.inventory[idx].qty <= 0) state.inventory.splice(idx, 1);
    return true;
  }

  function whistleHorse() {
    PF.Audio.playWhistle();
    const bond = getBondInfo().level;
    const dist = Math.hypot(state.horseX - state.x, state.horseY - state.y);
    if (dist > 450) {
      const ang = Math.atan2(state.horseY - state.y, state.horseX - state.x);
      const safe = PF.World.findSafePosNear(state.x + Math.cos(ang) * 140, state.y + Math.sin(ang) * 140, 16);
      state.horseX = safe.x;
      state.horseY = safe.y;
    }
    state.horseCalling = true;
    const bark = PF.BARKS.caleb_horse[Math.floor(Math.random() * PF.BARKS.caleb_horse.length)];
    PF.Game.showToast(`🐎 "${bark}" (Bağ Sv.${bond})`);
  }

  function toggleMount() {
    if (state.mounted) {
      state.mounted = false;
      const safe = PF.World.findSafePosNear(state.x - 28, state.y + 8, 16);
      state.horseX = safe.x;
      state.horseY = safe.y;
      PF.Audio.playUI("click");
      return true;
    }
    if (Math.hypot(state.horseX - state.x, state.horseY - state.y) < 90) {
      state.mounted = true;
      state.horseCalling = false;
      PF.Audio.playFootstep("dirt", true);
      return true;
    }
    return false;
  }

  function update(dt, keys, worldMouseX, worldMouseY) {
    state.playtime += dt;
    if (state.hitFlash > 0) state.hitFlash -= dt;
    if (state.recoil > 0) state.recoil = Math.max(0, state.recoil - dt * 36);
    if (state.steadyBuffTimer > 0) state.steadyBuffTimer -= dt;
    if (state.damageBuffTimer > 0) state.damageBuffTimer -= dt;
    if (state.cooldowns) {
      for (const k in state.cooldowns) {
        if (state.cooldowns[k] > 0) state.cooldowns[k] = Math.max(0, state.cooldowns[k] - dt);
      }
    }

    state.aimAngle = Math.atan2(worldMouseY - (state.y - 12), worldMouseX - state.x);

    let mx = 0, my = 0;
    if (keys["KeyW"] || keys["ArrowUp"]) my -= 1;
    if (keys["KeyS"] || keys["ArrowDown"]) my += 1;
    if (keys["KeyA"] || keys["ArrowLeft"]) mx -= 1;
    if (keys["KeyD"] || keys["ArrowRight"]) mx += 1;

    const moving = mx !== 0 || my !== 0;
    const sprinting = !!(keys["ShiftLeft"] || keys["ShiftRight"]) && moving;
    const horse = PF.HORSES[state.horseId] || PF.HORSES.kuzgun;

    let speed = 185 + state.stats.ceviklik * 9;
    if (state.mounted) {
      speed = horse.speed * 0.78;
      if (sprinting && state.horseStamina > 4) {
        speed = horse.speed * 1.18;
        state.horseStamina = Math.max(0, state.horseStamina - dt * 24);
      } else {
        state.horseStamina = Math.min(state.horseMaxStamina, state.horseStamina + dt * 16);
      }
    } else {
      if (sprinting && state.stamina > 4) {
        speed *= 1.48;
        state.stamina = Math.max(0, state.stamina - dt * 28);
      } else {
        state.stamina = Math.min(state.maxStamina, state.stamina + dt * 20);
      }
    }

    if (moving) {
      const len = Math.hypot(mx, my);
      const nx = (mx / len) * speed * dt;
      const ny = (my / len) * speed * dt;

      if (!PF.World.isSolidAt(state.x + nx, state.y, 14)) state.x += nx;
      if (!PF.World.isSolidAt(state.x, state.y + ny, 14)) state.y += ny;

      if (Math.abs(mx) > 0.1) state.horseFacingLeft = mx < 0;

      state.walkTimer += dt * (sprinting ? 11 : 7);
      state.walkFrame = Math.floor(state.walkTimer) % 4;
      state.stepTimer -= dt;
      if (state.stepTimer <= 0) {
        state.stepTimer = sprinting ? 0.24 : 0.36;
        const surf = PF.World.getSurfaceAt(state.x, state.y);
        PF.Audio.playFootstep(surf, state.mounted);
      }
    }

    // At çağrıldıysa oyuncuya koş (duvar içinden geçmeden)
    if (state.mounted) {
      state.horseX = state.x;
      state.horseY = state.y;
    } else if (state.horseCalling) {
      const dx = state.x - state.horseX;
      const dy = state.y - state.horseY;
      const d = Math.hypot(dx, dy);
      if (d > 58) {
        const hx = (dx / d) * 280 * dt;
        const hy = (dy / d) * 280 * dt;
        let moved = false;
        if (!PF.World.isSolidAt(state.horseX + hx, state.horseY, 14)) { state.horseX += hx; moved = true; }
        if (!PF.World.isSolidAt(state.horseX, state.horseY + hy, 14)) { state.horseY += hy; moved = true; }
        if (!moved) {
          const safe = PF.World.findSafePosNear(state.x - 40, state.y + 10, 16);
          state.horseX = safe.x; state.horseY = safe.y;
          state.horseCalling = false;
        }
        state.horseFacingLeft = dx < 0;
      } else {
        state.horseCalling = false;
      }
    }
  }

  // =========================================================================
  // 4 SEKMELİ KARAKTER OLUŞTURMA EKRANI DENETLEYİCİSİ
  // =========================================================================
  let creatorDraft = null;
  let creatorPose = "pistol";
  let creatorAnimId = null;

  function initCreatorUI() {
    creatorDraft = {
      name: "Caleb Vane",
      classId: "gunslinger",
      appearance: { ...createDefaultState().appearance },
      stats: { ...CLASSES[0].stats },
      baseStats: { ...CLASSES[0].stats },
      pointsLeft: 5
    };

    // Sekmeler
    document.querySelectorAll("#creatorTabBar .tab-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("#creatorTabBar .tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll("#creatorScreen .tab-content").forEach(c => c.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("tab-" + btn.dataset.tab).classList.add("active");
      };
    });

    // Poz değiştirme
    document.getElementById("btnPosePistol").onclick = () => {
      creatorPose = "pistol";
      document.getElementById("btnPosePistol").classList.add("active");
      document.getElementById("btnPoseRifle").classList.remove("active");
    };
    document.getElementById("btnPoseRifle").onclick = () => {
      creatorPose = "rifle";
      document.getElementById("btnPoseRifle").classList.add("active");
      document.getElementById("btnPosePistol").classList.remove("active");
    };

    document.getElementById("inputCharName").oninput = e => {
      creatorDraft.name = e.target.value;
    };

    document.getElementById("btnRandomize").onclick = randomizeCreator;

    renderCreatorControls();
    startCreatorPreviewLoop();
  }

  function renderCreatorControls() {
    document.getElementById("inputCharName").value = creatorDraft.name;

    // 1. Sınıflar
    const cg = document.getElementById("classGrid");
    cg.innerHTML = "";
    CLASSES.forEach(cls => {
      const card = document.createElement("div");
      card.className = "class-card" + (creatorDraft.classId === cls.id ? " active" : "");
      card.innerHTML = `<h4>${cls.name}</h4><p>${cls.desc}</p><div class="class-bonus">${cls.bonus}</div>`;
      card.onclick = () => {
        creatorDraft.classId = cls.id;
        creatorDraft.baseStats = { ...cls.stats };
        creatorDraft.stats = { ...cls.stats };
        creatorDraft.pointsLeft = 5;
        renderCreatorControls();
      };
      cg.appendChild(card);
    });

    const curCls = CLASSES.find(c => c.id === creatorDraft.classId) || CLASSES[0];
    document.getElementById("creatorClassSummary").innerHTML = `<strong>${curCls.name}</strong><br>${curCls.bonus}`;

    // Swatch & Option üreticiler
    function makeSwatches(elId, list, key) {
      const el = document.getElementById(elId);
      el.innerHTML = "";
      list.forEach(col => {
        const b = document.createElement("button");
        b.className = "swatch" + (creatorDraft.appearance[key] === col ? " active" : "");
        b.style.background = col;
        b.onclick = () => { creatorDraft.appearance[key] = col; renderCreatorControls(); };
        el.appendChild(b);
      });
    }
    function makeOptions(elId, list, key) {
      const el = document.getElementById(elId);
      el.innerHTML = "";
      list.forEach(opt => {
        const b = document.createElement("button");
        b.className = "btn-chip" + (creatorDraft.appearance[key] === opt.id ? " active" : "");
        b.textContent = opt.label;
        b.onclick = () => { creatorDraft.appearance[key] = opt.id; renderCreatorControls(); };
        el.appendChild(b);
      });
    }

    makeSwatches("skinSwatches", SKIN_COLORS, "skin");
    makeOptions("hairStyleOptions", HAIR_STYLES, "hairStyle");
    makeSwatches("hairColorSwatches", HAIR_COLORS, "hairColor");
    makeOptions("beardOptions", BEARD_STYLES, "beard");
    makeOptions("hatStyleOptions", HAT_STYLES, "hatStyle");
    makeSwatches("hatColorSwatches", HAT_COLORS, "hatColor");
    makeOptions("coatStyleOptions", COAT_STYLES, "coatStyle");
    makeSwatches("coatColorSwatches", COAT_COLORS, "coatColor");
    makeSwatches("bandanaSwatches", BANDANA_COLORS, "bandanaColor");

    // 4. Nitelikler
    document.getElementById("statPointsLeft").textContent = creatorDraft.pointsLeft;
    const statDefs = [
      { key: "nisancilik", label: "Nişancılık", desc: "Silah hasarı ve kritik isabet şansı" },
      { key: "ceviklik", label: "Çeviklik", desc: "Koşma hızı, dayanıklılık ve şarjör hızı" },
      { key: "dayaniklilik", label: "Dayanıklılık", desc: "Maksimum can ve patlama direnci" },
      { key: "karizma", label: "Karizma", desc: "Dükkan indirimleri ve ikna etkisi" }
    ];
    const sa = document.getElementById("statAllocator");
    sa.innerHTML = "";
    statDefs.forEach(sd => {
      const row = document.createElement("div");
      row.className = "stat-row";
      row.innerHTML = `
        <div><strong>${sd.label}</strong></div>
        <div class="muted">${sd.desc}</div>
        <div class="stat-controls">
          <button class="minus">-</button>
          <span class="stat-val">${creatorDraft.stats[sd.key]}</span>
          <button class="plus">+</button>
        </div>
      `;
      row.querySelector(".minus").onclick = () => {
        if (creatorDraft.stats[sd.key] > creatorDraft.baseStats[sd.key]) {
          creatorDraft.stats[sd.key]--;
          creatorDraft.pointsLeft++;
          renderCreatorControls();
        }
      };
      row.querySelector(".plus").onclick = () => {
        if (creatorDraft.pointsLeft > 0 && creatorDraft.stats[sd.key] < 10) {
          creatorDraft.stats[sd.key]++;
          creatorDraft.pointsLeft--;
          renderCreatorControls();
        }
      };
      sa.appendChild(row);
    });
  }

  function randomizeCreator() {
    const pick = arr => arr[Math.floor(Math.random() * arr.length)];
    const cls = pick(CLASSES);
    creatorDraft.classId = cls.id;
    creatorDraft.baseStats = { ...cls.stats };
    creatorDraft.stats = { ...cls.stats };
    creatorDraft.pointsLeft = 5;
    const keys = ["nisancilik", "ceviklik", "dayaniklilik", "karizma"];
    while (creatorDraft.pointsLeft > 0) {
      const k = pick(keys);
      if (creatorDraft.stats[k] < 10) {
        creatorDraft.stats[k]++;
        creatorDraft.pointsLeft--;
      }
    }
    creatorDraft.appearance = {
      skin: pick(SKIN_COLORS),
      hairStyle: pick(HAIR_STYLES).id,
      hairColor: pick(HAIR_COLORS),
      beard: pick(BEARD_STYLES).id,
      hatStyle: pick(HAT_STYLES).id,
      hatColor: pick(HAT_COLORS),
      coatStyle: pick(COAT_STYLES).id,
      coatColor: pick(COAT_COLORS),
      bandanaColor: pick(BANDANA_COLORS)
    };
    renderCreatorControls();
  }

  function startCreatorPreviewLoop() {
    if (creatorAnimId) cancelAnimationFrame(creatorAnimId);
    const pCan = document.getElementById("creatorPortraitCanvas");
    const wCan = document.getElementById("creatorWalkCanvas");
    const pCtx = pCan.getContext("2d");
    const wCtx = wCan.getContext("2d");

    function tick(ms) {
      const screen = document.getElementById("creatorScreen");
      if (!screen.classList.contains("active")) return;
      const t = ms * 0.001;
      PF.PixelArt.drawPortrait(pCtx, creatorDraft.appearance, creatorPose, t, pCan.width, pCan.height);

      wCtx.clearRect(0, 0, wCan.width, wCan.height);
      wCtx.fillStyle = "#261b13";
      wCtx.fillRect(0, 0, wCan.width, wCan.height);
      wCtx.fillStyle = "#3a291d";
      wCtx.fillRect(0, 68, wCan.width, 28);
      const wf = Math.floor(t * 6) % 4;
      PF.PixelArt.drawTopDownChar(wCtx, 80, 62, creatorDraft.appearance, {
        moving: true, walkFrame: wf, aimAngle: 0.15,
        weaponId: creatorPose === "rifle" ? "winchester" : "schofield",
        scale: 2.2
      });

      creatorAnimId = requestAnimationFrame(tick);
    }
    creatorAnimId = requestAnimationFrame(tick);
  }

  return {
    CLASSES,
    state,
    resetForNewGame,
    loadState,
    getCooldown,
    setCooldown,
    formatCooldown,
    getBondInfo,
    addBond,
    addHonor,
    getHonorLabel,
    getPriceModifier,
    addItem,
    removeItem,
    whistleHorse,
    toggleMount,
    update,
    initCreatorUI,
    getCreatorDraft: () => creatorDraft
  };
})();