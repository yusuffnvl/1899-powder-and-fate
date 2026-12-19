/* ==========================================================================
   js/main.js — ANA OYUN DÖNGÜSÜ, 9 GÖREVLİK SENARYO YÖNETİCİSİ, HUD VE PAUSE
   ========================================================================== */
window.PF = window.PF || {};

PF.Game = (function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  const minimapCanvas = document.getElementById("minimapCanvas");
  const minimapCtx = minimapCanvas.getContext("2d");

  let mode = "title"; // title | creator | intro | playing | paused | ending
  let settings = PF.SaveSystem.loadSettings();
  const keys = {};
  const mouse = { x: 0, y: 0, down: false };
  let camX = 0, camY = 0;
  let lastTime = performance.now();
  let hudPortraitCanvas = document.getElementById("hudMiniPortrait");
  let hudPortraitCtx = hudPortraitCanvas.getContext("2d");
  // Açılış jeneriği (video tarzı sinematik giriş + at sırtında çatışmaya varış)
  const introState = {
    t: 0,
    duration: 15.0,
    startX: 760,
    startY: 1020,
    endX: 1620,
    endY: 1840,
    camLeadX: 0,
    camLeadY: 0,
    stepTimer: 0,
    shot1Done: false,
    shot2Done: false,
    shot3Done: false,
    whistleDone: false,
    flashTimer: 0,
    flashX: 1820,
    flashY: 1960,
    snow: [],
    hoofDust: []
  };

  function resize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }

  function isAnyModalOpen() {
    const ids = ["dialogueModal", "inventoryModal", "journalModal", "mapModal", "serviceModal", "pauseModal", "deathModal"];
    return ids.some(id => !document.getElementById(id).classList.contains("hidden"));
  }

  function closeAllModals() {
    ["inventoryModal", "journalModal", "mapModal", "serviceModal", "pauseModal", "deathModal"].forEach(id => {
      document.getElementById(id).classList.add("hidden");
    });
  }

  // Modal açıldığında veya pencere odağı kaybolduğunda takılı kalan tuşları temizler
  function clearInput() {
    for (const k in keys) keys[k] = false;
    mouse.down = false;
  }

  // Hikâye kararlarına göre kamptan ayrılan veya ölen NPC'leri gizler
  function isNpcHidden(npc) {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (npc.id === "gideon" && p.flags.choice2_lied) return true;
    if (npc.id === "inez" && p.flags.choice1_blow_bridge && (!q || q.id !== "m4_split_tracks")) return true;
    return false;
  }

  // Aktif görevin o anki adımının tam koordinatını döndürür
  function getCurrentQuestTarget() {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (!q) return null;
    const findNpc = id => PF.World.npcs.find(n => n.id === id);
    const findObj = id => PF.World.interactables.find(o => o.id === id);

    if (q.id === "m1_frozen_wire") {
      if (p.missionStep === 2) { const n = findNpc("martha"); if (n) return { x: n.x, y: n.y }; }
      const n = findNpc("inez"); if (n) return { x: n.x, y: n.y };
    } else if (q.id === "m2_iron_horse") {
      if (p.missionStep === 1) { const o = findObj("m2_vault"); if (o) return { x: o.x, y: o.y }; }
      if (p.missionStep === 2) { const n = findNpc("martha"); if (n) return { x: n.x, y: n.y }; }
    } else if (q.id === "m3_oakhaven_ashes") {
      if (p.missionStep === 0) { const o = findObj("oakhaven_valve"); if (o) return { x: o.x, y: o.y }; }
      if (p.missionStep === 1) { const o = findObj("oakhaven_cipher"); if (o) return { x: o.x, y: o.y }; }
      if (p.missionStep === 2) { const n = findNpc("tomasz"); if (n) return { x: n.x, y: n.y }; }
    } else if (q.id === "m7_ghost_of_94") {
      if (p.missionStep === 1) { const o = findObj("m7_archive_vault"); if (o) return { x: o.x, y: o.y }; }
      if (p.missionStep === 2) { const n = findNpc("gideon"); if (n) return { x: n.x, y: n.y }; }
    } else if (q.id === "m8_powder_confession") {
      if (p.missionStep === 1) { const o = findObj("m8_cell_door"); if (o) return { x: o.x, y: o.y }; }
    } else if (q.id === "m9_final_switch") {
      if (p.missionStep === 2) { const o = findObj("m9_final_switch_obj"); if (o) return { x: o.x, y: o.y }; }
    }
    return q.targetPos;
  }

  // Aktif görev metnindeki (0/X) sayaçlarını canlı olarak günceller
  function getFormattedObjective(q, step) {
    if (!q) return "";
    let text = q.objectives[step] || q.objectives[0];
    const p = PF.Player.state;
    const totals = {
      m1_frozen_wire: { step: 0, tag: "m1_frozen_wire", total: 3 },
      m2_iron_horse: { step: 0, tag: "m2_iron_horse", total: 5 },
      m4_split_tracks: { step: 0, tag: "m4_split_tracks", total: 5 },
      m5_blind_station: { step: 0, tag: "m5_blind_station", total: p.flags.choice1_blow_bridge ? 4 : 6 },
      m6_black_charter: { step: 1, tag: "m6_black_charter", total: 6 },
      m7_ghost_of_94: { step: 0, tag: "m7_ghost_of_94", total: 6 },
      m8_powder_confession: { step: 0, tag: "m8_powder_confession", total: 7 },
      m9_final_switch: { step: 0, tag: "m9_final_switch_guards", total: 4 }
    };
    const cfg = totals[q.id];
    if (cfg && step === cfg.step) {
      const rem = PF.Combat.enemies.filter(e => e.missionTag === cfg.tag).length;
      const killed = Math.max(0, cfg.total - rem);
      text = text.replace(/\(\d+\/\d+\)/, `(${killed}/${cfg.total})`);
    }
    return text;
  }

  function showToast(msg) {
    const c = document.getElementById("toastContainer");
    const div = document.createElement("div");
    div.className = "toast";
    div.textContent = msg;
    c.appendChild(div);
    setTimeout(() => div.remove(), 3400);
  }

  // =========================================================================
  // 9 ANA GÖREV SENARYO VE DÜŞMAN/NPC YERLEŞİM SENKRONİZASYONU
  // =========================================================================
  function syncMissionEntities() {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    PF.Combat.clearDynamic();

    // NPC'leri varsayılan kamp konumlarına döndür
    PF.World.npcs.forEach(n => { n.x = n.homeX; n.y = n.homeY; });

    if (q) {
      const findNpc = id => PF.World.npcs.find(n => n.id === id);

      if (q.id === "m1_frozen_wire") {
        findNpc("inez").x = 1850; findNpc("inez").y = 2050;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 3; i++) {
            PF.Combat.spawnEnemy({ x: 1780 + i * 75, y: 1960 + (i % 2) * 55, kind: "guard", name: "Demir Tel Muhafızı", hp: 62, weaponId: "schofield", missionTag: "m1_frozen_wire" });
          }
        }
      } else if (q.id === "m2_iron_horse") {
        findNpc("martha").x = 8200; findNpc("martha").y = 2700;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 5; i++) {
            PF.Combat.spawnEnemy({ x: 8160 + i * 95, y: 2880 + (i % 2) * 45, kind: i === 4 ? "sniper" : "guard", name: "Tren Muhafızı", hp: 74, weaponId: i % 2 === 0 ? "winchester" : "schofield", missionTag: "m2_iron_horse" });
          }
        }
      } else if (q.id === "m3_oakhaven_ashes") {
        findNpc("tomasz").x = 5470; findNpc("tomasz").y = 5865;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 4; i++) {
            PF.Combat.spawnEnemy({ x: 5160 + i * 55, y: 5895 + (i % 2) * 38, kind: "guard", name: "Frost Müfreze Muhafızı", hp: 80, weaponId: "winchester", missionTag: "m3_oakhaven_ashes" });
          }
        }
      } else if (q.id === "m4_split_tracks") {
        findNpc("inez").x = 6740; findNpc("inez").y = 9720;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 5; i++) {
            PF.Combat.spawnEnemy({ x: 6620 + i * 85, y: 9880 + (i % 2) * 50, kind: i < 2 ? "sniper" : "guard", name: "Kanyon Gözcüsü", hp: 82, weaponId: "winchester", missionTag: "m4_split_tracks" });
          }
        }
      } else if (q.id === "m5_blind_station") {
        findNpc("operator").x = 10800; findNpc("operator").y = 5420;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          const count = p.flags.choice1_blow_bridge ? 4 : 6; // Seçim 1 sonucu!
          for (let i = 0; i < count; i++) {
            PF.Combat.spawnEnemy({ x: 10640 + i * 68, y: 5460 + (i % 2) * 55, kind: i === 0 ? "gatling" : "guard", name: "Pusu Muhafızı", hp: 85, weaponId: i % 2 === 0 ? "shotgun" : "winchester", missionTag: "m5_blind_station" });
          }
        }
      } else if (q.id === "m6_black_charter") {
        findNpc("martha").x = 3205; findNpc("martha").y = 10380;
        if (p.missionStep === 1) {
          p.missionKills = 0;
          for (let i = 0; i < 6; i++) {
            const ang = (i / 6) * Math.PI * 2;
            PF.Combat.spawnEnemy({ x: 3200 + Math.cos(ang) * 240, y: 10440 + Math.sin(ang) * 180, kind: "guard", name: "Kilise Pusu Muhafızı", hp: 86, weaponId: "winchester", missionTag: "m6_black_charter" });
          }
        }
      } else if (q.id === "m7_ghost_of_94") {
        findNpc("gideon").x = 13160; findNpc("gideon").y = 8490;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 6; i++) {
            PF.Combat.spawnEnemy({ x: 13040 + i * 85, y: 8495 + (i % 2) * 45, kind: i === 2 ? "gatling" : "guard", name: i === 2 ? "Gatling Topçusu" : "Arşiv Treni Muhafızı", hp: i === 2 ? 140 : 88, weaponId: "winchester", missionTag: "m7_ghost_of_94" });
          }
        }
      } else if (q.id === "m8_powder_confession") {
        findNpc("tomasz").x = 14960; findNpc("tomasz").y = 2970;
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 7; i++) {
            PF.Combat.spawnEnemy({ x: 14600 + i * 75, y: 2990 + (i % 2) * 65, kind: i === 3 ? "gatling" : "guard", name: "Fort Ironwood Garnizonu", hp: 92, weaponId: i % 2 === 0 ? "shotgun" : "winchester", missionTag: "m8_powder_confession" });
          }
        }
      } else if (q.id === "m9_final_switch") {
        if (p.missionStep === 0) {
          p.missionKills = 0;
          for (let i = 0; i < 4; i++) {
            PF.Combat.spawnEnemy({ x: 15020 + i * 105, y: 10870, kind: "guard", name: "Frost Elit Muhafızı", hp: 95, weaponId: "winchester", missionTag: "m9_final_switch_guards" });
          }
        } else if (p.missionStep === 1) {
          startFrostBossFight();
        }
      }
    }

    // Aktif bir ödül avı kontratı varsa görev değişimi/kayıt yükleme sonrası hedefleri koru
    if (p.activeBountyId && !p.completedBounties.includes(p.activeBountyId)) {
      const b = PF.BOUNTIES.find(x => x.id === p.activeBountyId);
      if (b) spawnBountyTargets(b, Math.max(1, b.enemies - (p.bountyKills || 0)));
    }
  }

  function startFrostBossFight() {
    if (PF.Combat.enemies.some(e => e.isBoss)) return;
    PF.Combat.spawnEnemy({
      x: 15220, y: 10875,
      kind: "boss_frost",
      name: "ALBAY HARLAN FROST",
      hp: 340,
      weaponId: "winchester",
      missionTag: "m9_frost_boss"
    });
    showToast("⚔ SON DÜELLO: Albay Harlan Frost!");
  }

  function onMissionEnemyKilled(tag, isBoss) {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (!q) return;

    const remaining = PF.Combat.enemies.filter(e => e.missionTag === tag).length;
    if (remaining > 0) return;

    if (tag === "m1_frozen_wire") {
      p.missionStep = 1;
      showToast("✓ Devriye temizlendi! Inez Delgado ile konuş.");
    } else if (tag === "m2_iron_horse") {
      p.missionStep = 1;
      showToast("✓ Muhafızlar düştü! Zırhlı posta kasasını [E] ile aç.");
    } else if (tag === "m3_oakhaven_ashes") {
      if (p.missionStep === 0) showToast("✓ Su kulesi temizlendi! Şimdi vanayı [E] ile aç.");
    } else if (tag === "m4_split_tracks") {
      p.missionStep = 1;
      showToast("✓ Gözcüler temizlendi! Köprü başındaki Inez ile konuş.");
    } else if (tag === "m5_blind_station") {
      p.missionStep = 1;
      showToast("✓ Pusu kırıldı! Yaralı Telgrafçı Silas ile konuş.");
    } else if (tag === "m6_black_charter") {
      completeMission("m6_black_charter");
    } else if (tag === "m7_ghost_of_94") {
      p.missionStep = 1;
      showToast("✓ Gatling susturuldu! Arşiv çelik kasasını [E] ile aç.");
    } else if (tag === "m8_powder_confession") {
      p.missionStep = 1;
      showToast("✓ Garnizon kırıldı! Hücre kapısını aç ve Tomasz ile yüzleş.");
    } else if (tag === "m9_final_switch_guards") {
      p.missionStep = 1;
      PF.Dialogue.open("m9_frost_preduel");
    } else if (tag === "m9_frost_boss" || isBoss) {
      p.missionStep = 2;
      showToast("🔥 ALBAY FROST AĞIR YARALI! Son Makas'a [E] gidip kaderi belirle!");
    }
  }

  function handleMissionInteract(obj) {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (!q || q.id !== obj.missionId) {
      showToast("Şu an burada yapılacak bir görev adımı yok.");
      return;
    }

    if (obj.id === "m2_vault" && p.missionStep === 1) {
      p.missionStep = 2;
      PF.Audio.playExplosion();
      PF.Player.addItem("quest_helena_receipt", 1);
      showToast("📜 Kasa açıldı: Helena Mühürlü Sevk Makbuzu! Martha ile konuş.");
    } else if (obj.id === "oakhaven_valve" && p.missionStep === 0) {
      if (PF.Combat.enemies.some(e => e.missionTag === "m3_oakhaven_ashes")) {
        showToast("⚠ Önce su kulesindeki Frost muhafızlarını temizle!");
        return;
      }
      p.missionStep = 1;
      PF.Audio.playUI("loot");
      showToast("💧 Su kulesi vanası açıldı! Şimdi Şerif bürosundan Şifre Defterini al.");
    } else if (obj.id === "oakhaven_cipher" && p.missionStep === 1) {
      p.missionStep = 2;
      PF.Audio.playUI("loot");
      PF.Player.addItem("quest_cipher_book", 1);
      showToast("📘 CCTS Şifre Defteri alındı! Ahırda Tomasz ile konuş.");
    } else if (obj.id === "m7_archive_vault" && p.missionStep === 1) {
      p.missionStep = 2;
      PF.Audio.playUI("loot");
      PF.Player.addItem("quest_silver_creek_file", 1);
      showToast("📂 1894 Silver Creek Dosyası bulundu! Gideon Mercer ile yüzleş.");
    } else if (obj.id === "m8_cell_door" && p.missionStep === 1) {
      PF.Dialogue.open("m8_tomasz_confession");
    } else if (obj.id === "m9_final_switch_obj" && p.missionStep === 2) {
      PF.Dialogue.open("m9_final_choice");
    }
  }

  function completeMission(missionId) {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (!q || q.id !== missionId) return;
    if (!p.completedMissions.includes(missionId)) {
      p.completedMissions.push(missionId);
      if (q.reward) {
        if (q.reward.money) p.money += q.reward.money;
        if (q.reward.item) PF.Player.addItem(q.reward.item, 1);
        (q.reward.unlockWeapons || []).forEach(wid => {
          if (!p.unlockedWeapons.includes(wid)) {
            p.unlockedWeapons.push(wid);
            showToast(`🔫 YENİ SİLAH AÇILDI: ${PF.WEAPONS[wid].name}!`);
          }
        });
      }
      showToast(`★ GÖREV TAMAMLANDI: ${q.shortTitle}!`);
      PF.Audio.playUI("loot");
    }
    p.missionIndex++;
    p.missionStep = 0;
    p.missionKills = 0;
    syncMissionEntities();
  }

  function spawnBountyTargets(b, countOverride) {
    const count = countOverride != null ? countOverride : b.enemies;
    for (let i = 0; i < count; i++) {
      PF.Combat.spawnEnemy({
        x: b.pos.x + (i - 1.5) * 60,
        y: b.pos.y + (i % 2) * 55,
        kind: i === 0 ? "sniper" : "bandit",
        name: i === 0 ? b.targetName : `${b.targetName} Adamı`,
        hp: i === 0 ? 120 : 75,
        weaponId: i === 0 ? "winchester" : "schofield",
        bountyTag: b.id
      });
    }
  }

  // =========================================================================
  // [E] BAĞLAMSAL ETKİLEŞİM BULUCU
  // =========================================================================
  function getNearestInteraction() {
    const p = PF.Player.state;
    let best = null;
    let bestD = 88;

    // 1. Düşen ganimet çantaları
    PF.Combat.lootBags.forEach((bag, idx) => {
      const d = Math.hypot(bag.x - p.x, bag.y - p.y);
      if (d < bestD) { bestD = d; best = { type: "bag", idx, label: "[E] Ganimet Çantasını Topla" }; }
    });

    // 2. Görev objeleri (öncelikli) ve Dükkanlar
    const q = PF.MAIN_QUESTS[p.missionIndex];
    for (const obj of PF.World.interactables) {
      if (obj.type === "mission_obj" && (!q || q.id !== obj.missionId || p.missionStep !== obj.step)) continue;
      const d = Math.hypot(obj.x - p.x, obj.y - p.y);
      const effD = obj.type === "mission_obj" ? d * 0.7 : d;
      if (d < obj.r && effD < bestD) { bestD = effD; best = { type: "interactable", obj, label: obj.label }; }
    }

    // 3. NPC'ler
    for (const npc of PF.World.npcs) {
      if (isNpcHidden(npc)) continue;
      const d = Math.hypot(npc.x - p.x, npc.y - p.y);
      if (d < 78 && d < bestD) {
        bestD = d;
        const ch = PF.CHARACTERS[npc.charId];
        best = { type: "npc", npc, label: `[E] ${ch ? ch.name : npc.id} ile Konuş` };
      }
    }

    // 4. Sandıklar
    for (const ch of PF.World.chests) {
      if (ch.opened) continue;
      const d = Math.hypot(ch.x - p.x, ch.y - p.y);
      if (d < 64 && d < bestD) { bestD = d; best = { type: "chest", chest: ch, label: "[E] Sandığı Aç" }; }
    }

    // 5. Kamp ateşleri
    for (const cf of PF.World.campfires) {
      const d = Math.hypot(cf.x - p.x, cf.y - p.y);
      if (d < 74 && d < bestD) { bestD = d; best = { type: "campfire", cf, label: `[E] ${cf.label}` }; }
    }

    // 6. Kuzgun (Ata Bin / İn)
    if (!best) {
      if (p.mounted) {
        best = { type: "horse", label: "[E] Kuzgun'dan İn" };
      } else if (Math.hypot(p.horseX - p.x, p.horseY - p.y) < 88) {
        best = { type: "horse", label: "[E] Kuzgun'a Bin" };
      }
    }
    return best;
  }

  function triggerInteraction() {
    const target = getNearestInteraction();
    if (!target) return;
    if (target.type === "bag") PF.Loot.pickupBag(target.idx);
    else if (target.type === "chest") PF.Loot.openChest(target.chest);
    else if (target.type === "npc") PF.Dialogue.interactWithNpc(target.npc);
    else if (target.type === "horse") PF.Player.toggleMount();
    else if (target.type === "campfire") {
      PF.Player.state.hp = PF.Player.state.maxHp;
      PF.Player.state.stamina = PF.Player.state.maxStamina;
      PF.Dialogue.open("camp_kuzgun_care");
    } else if (target.type === "interactable") {
      const obj = target.obj;
      if (obj.type === "shop" || obj.type === "stable" || obj.type === "blackmarket" || obj.type === "bounty") {
        PF.Loot.openService(obj.type);
      } else if (obj.type === "mission_obj") {
        handleMissionInteract(obj);
      }
    }
  }

  // =========================================================================
  // ESC PAUSE MENÜSÜ & KAYIT / AYARLAR
  // =========================================================================
  function openPause(defaultTab) {
    mode = "paused";
    clearInput();
    closeAllModals();
    document.getElementById("pauseModal").classList.remove("hidden");
    renderSaveSlots();
    if (defaultTab) {
      document.querySelectorAll("#pauseTabBar .tab-btn").forEach(b => b.classList.toggle("active", b.dataset.ptab === defaultTab));
      document.querySelectorAll(".pause-tab").forEach(t => t.classList.toggle("active", t.id === "ptab-" + defaultTab));
    }
  }

  function resumeFromPause() {
    document.getElementById("pauseModal").classList.add("hidden");
    if (document.getElementById("titleScreen").classList.contains("active")) {
      mode = "title";
    } else if (PF.Player.state.hp <= 0) {
      // 0 HP iken Pause'dan çıkıp ölümsüz hayalet olma bugını engelle
      mode = "playing";
      document.getElementById("deathModal").classList.remove("hidden");
    } else {
      mode = "playing";
    }
  }

  function renderSaveSlots() {
    const c = document.getElementById("saveSlotsContainer");
    c.innerHTML = "";
    const inGame = !document.getElementById("titleScreen").classList.contains("active");

    for (let i = 1; i <= 3; i++) {
      const meta = PF.SaveSystem.getSlotMeta(i);
      const card = document.createElement("div");
      card.className = "save-slot-card";
      card.innerHTML = `
        <div>
          <strong class="gold-text">SLOT ${i} ${meta ? `— ${meta.name}` : "(Boş)"}</strong>
          <div class="muted">${meta ? `${meta.mission} • Onur: ${meta.honor} • $${meta.money} • Süre: ${PF.SaveSystem.formatPlaytime(meta.playtime)}` : "Kayıtlı veri yok"}</div>
        </div>
        <div class="save-slot-actions">
          ${inGame ? `<button class="btn-western small primary btn-save">Kaydet</button>` : ""}
          ${meta ? `<button class="btn-western small btn-load">Yükle</button><button class="btn-western small danger btn-del">Sil</button>` : ""}
        </div>
      `;
      const bSave = card.querySelector(".btn-save");
      if (bSave) bSave.onclick = () => {
        PF.SaveSystem.saveSlot(i);
        showToast(`💾 Slot ${i} üzerine kaydedildi!`);
        renderSaveSlots();
      };
      const bLoad = card.querySelector(".btn-load");
      if (bLoad) bLoad.onclick = () => {
        if (PF.SaveSystem.loadSlot(i)) {
          startGameplayView();
          showToast(`📂 Slot ${i} yüklendi!`);
        }
      };
      const bDel = card.querySelector(".btn-del");
      if (bDel) bDel.onclick = () => {
        PF.SaveSystem.deleteSlot(i);
        renderSaveSlots();
      };
      c.appendChild(card);
    }
  }

  function startGameplayView() {
    document.getElementById("titleScreen").classList.remove("active");
    document.getElementById("creatorScreen").classList.remove("active");
    document.getElementById("endingModal").classList.remove("active");
    closeAllModals();
    clearInput();
    document.getElementById("hud").classList.remove("hidden");
    mode = "playing";
  }

  // Sinematik açılış jeneriğini başlatır (Kuzgun sırtında Bitterroot Geçidi'ne giriş)
  function startIntroCutscene() {
    const p = PF.Player.state;
    resize();
    document.getElementById("titleScreen").classList.remove("active");
    document.getElementById("creatorScreen").classList.remove("active");
    document.getElementById("endingModal").classList.remove("active");
    closeAllModals();
    clearInput();
    document.getElementById("hud").classList.add("hidden");

    introState.t = 0;
    introState.camLeadX = 0;
    introState.camLeadY = 0;
    introState.stepTimer = 0.25;
    introState.shot1Done = false;
    introState.shot2Done = false;
    introState.shot3Done = false;
    introState.whistleDone = false;
    introState.flashTimer = 0;
    introState.hoofDust = [];
    introState.snow = [];
    for (let i = 0; i < 85; i++) {
      introState.snow.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        r: 1.5 + Math.random() * 2.5,
        vx: -55 - Math.random() * 65,
        vy: 65 + Math.random() * 75
      });
    }

    p.mounted = true;
    p.x = introState.startX;
    p.y = introState.startY;
    p.horseX = p.x;
    p.horseY = p.y;
    p.horseFacingLeft = false;
    p.aimAngle = Math.atan2(introState.endY - introState.startY, introState.endX - introState.startX);
    mode = "intro";
  }

  // Jeneriği bitirir veya atlar ve kontrolü oyuncuya devreder
  function finishIntroCutscene() {
    const p = PF.Player.state;
    p.x = introState.endX;
    p.y = introState.endY;
    p.horseX = p.x;
    p.horseY = p.y;
    p.mounted = true;
    introState.camLeadX = 0;
    introState.camLeadY = 0;
    startGameplayView();
    showToast("❄ Bitterroot Geçidi — Demir Tel Muhafızları Inez'i kıstırdı! Çatışmaya gir!");
  }

  function updateIntro(dt) {
    const p = PF.Player.state;
    introState.t += dt;
    const t = introState.t;

    // 1. At sırtında Bitterroot Geçidi'ne dörtnala ilerleme (1.8s -> 13.2s)
    const rideNorm = Math.max(0, Math.min(1, (t - 1.8) / 11.4));
    // Yumuşak başlangıç ve sonda dizgin çekerek yavaşlama (cubic ease-in-out)
    const eased = rideNorm < 0.5
      ? 2 * rideNorm * rideNorm
      : 1 - Math.pow(-2 * rideNorm + 2, 2) / 2;

    const prevX = p.x, prevY = p.y;
    p.x = introState.startX + (introState.endX - introState.startX) * eased;
    p.y = introState.startY + (introState.endY - introState.startY) * eased;
    p.horseX = p.x;
    p.horseY = p.y;
    p.horseFacingLeft = false;
    p.aimAngle = Math.atan2(1980 - p.y, 1840 - p.x);

    // Kamera önce oyuncuda, çatışma yaklaşınca ileri (muhafızlara) doğru sinematik pan yapar
    const panIn = Math.max(0, Math.min(1, (t - 7.5) / 3.5));
    const panOut = Math.max(0, Math.min(1, (t - 13.2) / 1.5));
    const panWeight = panIn * (1 - panOut);
    introState.camLeadX = 115 * panWeight;
    introState.camLeadY = 85 * panWeight;

    // Dörtnala yürüme animasyonu, kar nal sesleri ve toynak kar savrulması
    const speedStep = Math.hypot(p.x - prevX, p.y - prevY) / Math.max(0.001, dt);
    if (speedStep > 12) {
      p.walkTimer += dt * (speedStep > 70 ? 11 : 7);
      p.walkFrame = Math.floor(p.walkTimer) % 4;
      introState.stepTimer -= dt;
      if (introState.stepTimer <= 0) {
        introState.stepTimer = speedStep > 70 ? 0.23 : 0.36;
        PF.Audio.playFootstep("snow", true);
        for (let k = 0; k < 3; k++) {
          introState.hoofDust.push({
            x: p.x - 10 + (Math.random() - 0.5) * 14,
            y: p.y + 14 + (Math.random() - 0.5) * 8,
            vx: -35 - Math.random() * 30,
            vy: -15 - Math.random() * 25,
            size: 3 + Math.random() * 4,
            life: 0.45 + Math.random() * 0.3,
            maxLife: 0.75
          });
        }
      }
    }

    // Toynak kar parçacıklarını güncelle
    for (let i = introState.hoofDust.length - 1; i >= 0; i--) {
      const d = introState.hoofDust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.life -= dt;
      if (d.life <= 0) introState.hoofDust.splice(i, 1);
    }

    // 2. Çatışma yaklaştıkça uzaktan gelen silah sesleri, namlu alevi ve bağırışlar
    if (introState.flashTimer > 0) introState.flashTimer = Math.max(0, introState.flashTimer - dt);
    if (!introState.shot1Done && t >= 7.6) {
      introState.shot1Done = true;
      introState.flashTimer = 0.24;
      introState.flashX = 1790;
      introState.flashY = 1955;
      PF.Audio.playGunshot("schofield");
      if (PF.Combat.enemies[0]) {
        PF.Combat.enemies[0].bubble = "SIKIŞTILAR! ATEŞ AÇIN!";
        PF.Combat.enemies[0].bubbleTimer = 2.8;
      }
    }
    if (!introState.shot2Done && t >= 9.0) {
      introState.shot2Done = true;
      introState.flashTimer = 0.26;
      introState.flashX = 1865;
      introState.flashY = 1995;
      PF.Audio.playGunshot("winchester");
      if (PF.Combat.enemies[1]) {
        PF.Combat.enemies[1].bubble = "KAÇMALARINA İZİN VERMEYİN!";
        PF.Combat.enemies[1].bubbleTimer = 2.8;
      }
    }
    if (!introState.shot3Done && t >= 10.6) {
      introState.shot3Done = true;
      introState.flashTimer = 0.22;
      introState.flashX = 1930;
      introState.flashY = 1965;
      PF.Audio.playGunshot("schofield");
    }
    if (!introState.whistleDone && t >= 12.6) {
      introState.whistleDone = true;
      PF.Audio.playWhistle();
    }

    // Jenerik sırasında düşman konuşma balonlarının süresini güncelle
    for (const e of PF.Combat.enemies) {
      if (e.bubbleTimer > 0) e.bubbleTimer = Math.max(0, e.bubbleTimer - dt);
    }

    // Kar tanelerini güncelle
    const vw = canvas.width, vh = canvas.height;
    for (const s of introState.snow) {
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      if (s.x < 0) s.x += vw;
      if (s.y > vh) { s.y -= vh; s.x = Math.random() * vw; }
    }

    if (t >= introState.duration) {
      finishIntroCutscene();
    }
  }

  function renderIntroOverlay() {
    const vw = canvas.width, vh = canvas.height;
    const t = introState.t;

    ctx.save();
    // 1. Kar fırtınası tanecikleri
    ctx.fillStyle = "rgba(240, 246, 255, 0.72)";
    for (const s of introState.snow) {
      ctx.fillRect(Math.round(s.x), Math.round(s.y), s.r, s.r);
    }

    // 2. Eski sinema filmi kenar karartması (vignette) + hafif dikey çizgi
    const vig = ctx.createRadialGradient(vw / 2, vh / 2, Math.min(vw, vh) * 0.28, vw / 2, vh / 2, Math.max(vw, vh) * 0.72);
    vig.addColorStop(0, "rgba(0,0,0,0)");
    vig.addColorStop(1, "rgba(10, 6, 4, 0.62)");
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, vw, vh);

    if (Math.random() < 0.22) {
      ctx.fillStyle = "rgba(230, 210, 175, 0.08)";
      ctx.fillRect(Math.floor(Math.random() * vw), 0, 1, vh);
    }

    // 3. İlk 4 saniye: Video başlangıç karartması (1894 geçmiş hikâye kartı) -> sonra sahneye açılır
    if (t < 4.2) {
      const bgAlpha = t < 2.8 ? 0.88 : 0.88 * Math.max(0, 1 - (t - 2.8) / 1.4);
      ctx.fillStyle = `rgba(10, 7, 5, ${bgAlpha.toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }

    // 4. Sinematik letterbox siyah şeritler (son 1.6 saniyede ekran dışına çekilir)
    const maxBar = Math.max(82, Math.round(vh * 0.14));
    const retract = t > 13.4 ? Math.min(1, (t - 13.4) / 1.6) : 0;
    const barH = Math.round(maxBar * (1 - retract));

    ctx.fillStyle = "#0b0806";
    ctx.fillRect(0, 0, vw, barH);
    ctx.fillRect(0, vh - barH, vw, barH);

    if (barH > 4) {
      ctx.fillStyle = "rgba(184, 138, 68, 0.5)";
      ctx.fillRect(0, barH - 2, vw, 2);
      ctx.fillRect(0, vh - barH, vw, 2);
    }

    // 5. Açılış Başlığı & Geçmiş Hikâyesi (0.3s - 4.0s)
    if (t >= 0.3 && t <= 4.0) {
      const alpha = t < 1.0 ? (t - 0.3) / 0.7 : (t > 3.2 ? (4.0 - t) / 0.8 : 1);
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.textAlign = "center";
      ctx.fillStyle = "#e5b85c";
      ctx.font = "bold 13px Georgia";
      ctx.fillText("MONTANA – IDAHO SINIRI • KASIM 1899", vw / 2, vh * 0.34);

      ctx.fillStyle = "#f8e9cb";
      ctx.font = "bold 40px Georgia";
      ctx.fillText("1899: POWDER & FATE", vw / 2, vh * 0.42);

      ctx.fillStyle = "#d9c5a5";
      ctx.font = "italic 17px Georgia";
      ctx.fillText("1894 Silver Creek yangınından beri CCTS peşinde...", vw / 2, vh * 0.50);
      ctx.fillText("Fırtına bastırırken Kuzgun'u Bitterroot Geçidi'ne sürüyorsun.", vw / 2, vh * 0.55);
      ctx.globalAlpha = 1;
    }

    // 6. Sinematik sahne altyazıları (alt siyah şeritte)
    let subtitle = "";
    let subAlpha = 0;
    if (t >= 4.3 && t <= 7.4) {
      subtitle = `${PF.Player.state.name}: "Beş yıl kaçtım... Barut kokusu hâlâ peşimi bırakmıyor. Dayan Kuzgun."`;
      subAlpha = t < 4.9 ? (t - 4.3) / 0.6 : (t > 6.8 ? (7.4 - t) / 0.6 : 1);
    } else if (t >= 7.6 && t <= 10.9) {
      subtitle = "İlerideki çığ geçidinden silah sesleri yükseliyor! Demir Tel Muhafızları birilerini köşeye sıkıştırmış!";
      subAlpha = t < 8.1 ? (t - 7.6) / 0.5 : (t > 10.3 ? (10.9 - t) / 0.6 : 1);
    } else if (t >= 11.1 && t <= 13.4) {
      subtitle = "Bölüm I: Donmuş Telgraf — Dizginleri sık, altıpatlarını çek!";
      subAlpha = t < 11.6 ? (t - 11.1) / 0.5 : (t > 12.8 ? (13.4 - t) / 0.6 : 1);
    }

    if (subtitle && barH > 32) {
      ctx.globalAlpha = Math.max(0, Math.min(1, subAlpha));
      ctx.textAlign = "center";
      ctx.fillStyle = "#f6ead4";
      ctx.font = "italic 17px Georgia";
      ctx.fillText(subtitle, vw / 2, vh - barH / 2 + 6);
      ctx.globalAlpha = 1;
    }

    // 7. Atlama ipucu
    if (barH > 24) {
      ctx.textAlign = "right";
      ctx.fillStyle = "rgba(229, 184, 92, 0.78)";
      ctx.font = "12px Georgia";
      ctx.fillText("[SPACE / TIKLA] Jeneriği Atla", vw - 22, vh - 16);
    }
    ctx.restore();
  }

  function onPlayerDeath() {
    clearInput();
    document.getElementById("deathModal").classList.remove("hidden");
  }

  // =========================================================================
  // HUD & MİNİ HARİTA GÜNCELLEME
  // =========================================================================
  function updateHUD(time) {
    const p = PF.Player.state;
    document.getElementById("hudName").textContent = p.name;
    document.getElementById("hudMoney").textContent = `$${p.money}`;
    document.getElementById("barHp").style.width = `${(p.hp / p.maxHp) * 100}%`;
    document.getElementById("txtHp").textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    document.getElementById("barStamina").style.width = `${(p.stamina / p.maxStamina) * 100}%`;
    document.getElementById("txtStamina").textContent = `${Math.round(p.stamina)}`;

    // Onur işaretçisi (-100..+100 -> 0..100%)
    const honorPct = ((p.honor + 100) / 200) * 100;
    document.getElementById("honorMarker").style.left = `${honorPct}%`;
    document.getElementById("txtHonor").textContent = PF.Player.getHonorLabel();

    // At dayanıklılık & Bağ
    const bond = PF.Player.getBondInfo();
    document.getElementById("barHorseStamina").style.width = `${(p.horseStamina / p.horseMaxStamina) * 100}%`;
    document.getElementById("txtHorseBond").textContent = `Bağ Sv.${bond.level}`;

    // Mini portre
    PF.PixelArt.drawPortrait(hudPortraitCtx, p.appearance, "pistol", time, 44, 56);

    // Bölge & Saat
    const reg = PF.World.getRegionAt(p.x, p.y);
    document.getElementById("hudRegion").textContent = reg.name;
    const hr = Math.floor(PF.World.timeOfDay);
    const mn = Math.floor((PF.World.timeOfDay - hr) * 60);
    document.getElementById("hudClock").textContent = `Kasım 1899 • ${String(hr).padStart(2, "0")}:${String(mn).padStart(2, "0")}`;

    // Aktif Görev
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (q) {
      document.getElementById("qtAct").textContent = q.act;
      document.getElementById("qtTitle").textContent = q.title;
      document.getElementById("qtObj").textContent = getFormattedObjective(q, p.missionStep);
    } else {
      document.getElementById("qtAct").textContent = "FİNAL SONRASI";
      document.getElementById("qtTitle").textContent = "Bitterroot Serbest Gezinti";
      document.getElementById("qtObj").textContent = "Arananlar Panosu kontratlarını tamamla ve dünyayı keşfet.";
    }

    // Silah Slotları 1-4
    const ws = document.getElementById("weaponSlots");
    if (ws.childElementCount === 0) {
      Object.values(PF.WEAPONS).forEach(w => {
        const d = document.createElement("div");
        d.className = "w-slot";
        d.dataset.wid = w.id;
        d.innerHTML = `<span class="slot-num">${w.slot}</span><span>${w.shortName}</span>`;
        ws.appendChild(d);
      });
    }
    Array.from(ws.children).forEach(el => {
      const wid = el.dataset.wid;
      el.classList.toggle("active", p.activeWeapon === wid);
      el.classList.toggle("locked", !p.unlockedWeapons.includes(wid));
    });

    const aw = PF.WEAPONS[p.activeWeapon];
    document.getElementById("hudWeaponName").textContent = aw.name;
    document.getElementById("hudAmmoMag").textContent = p.mag[aw.id];
    document.getElementById("hudAmmoReserve").textContent = p.ammo[aw.ammoType] || 0;
    document.getElementById("hudReloading").classList.toggle("hidden", !PF.Combat.isReloading);

    // Etkileşim ipucu
    const near = getNearestInteraction();
    const pr = document.getElementById("interactPrompt");
    if (near && !isAnyModalOpen()) {
      pr.textContent = near.label;
      pr.classList.remove("hidden");
    } else {
      pr.classList.add("hidden");
    }

    // Mini Harita
    document.getElementById("minimapWrap").classList.toggle("hidden", !settings.showMinimap);
    if (settings.showMinimap) renderMinimap();
  }

  function renderMinimap() {
    const W = minimapCanvas.width, H = minimapCanvas.height;
    const sx = W / PF.World.WIDTH, sy = H / PF.World.HEIGHT;
    const p = PF.Player.state;

    minimapCtx.fillStyle = "#2b2016";
    minimapCtx.fillRect(0, 0, W, H);

    // Yollar
    minimapCtx.strokeStyle = "#6e563b";
    minimapCtx.lineWidth = 1.2;
    PF.World.ROADS.forEach(rd => {
      minimapCtx.beginPath();
      rd.forEach((pt, i) => i === 0 ? minimapCtx.moveTo(pt.x * sx, pt.y * sy) : minimapCtx.lineTo(pt.x * sx, pt.y * sy));
      minimapCtx.stroke();
    });

    // Yerleşimler
    PF.World.REGIONS.forEach(r => {
      minimapCtx.fillStyle = "#b88a44";
      minimapCtx.fillRect(r.x * sx - 2, r.y * sy - 2, 4, 4);
    });

    // Aktif görev işareti
    const qTarget = getCurrentQuestTarget();
    if (qTarget) {
      minimapCtx.strokeStyle = "#ff4d3d";
      minimapCtx.lineWidth = 1.8;
      minimapCtx.beginPath();
      minimapCtx.arc(qTarget.x * sx, qTarget.y * sy, 5, 0, Math.PI * 2);
      minimapCtx.stroke();
    }

    // Aktif Arananlar kontratı işareti
    if (p.activeBountyId) {
      const b = PF.BOUNTIES.find(x => x.id === p.activeBountyId);
      if (b) {
        minimapCtx.strokeStyle = "#f2a93b";
        minimapCtx.lineWidth = 1.6;
        minimapCtx.beginPath();
        minimapCtx.arc(b.pos.x * sx, b.pos.y * sy, 4.5, 0, Math.PI * 2);
        minimapCtx.stroke();
      }
    }

    // Oyuncu
    minimapCtx.fillStyle = "#7dff7a";
    minimapCtx.beginPath();
    minimapCtx.arc(p.x * sx, p.y * sy, 3, 0, Math.PI * 2);
    minimapCtx.fill();
  }

  // =========================================================================
  // ANA RENDER & DÖNGÜ
  // =========================================================================
  function renderWorld(time) {
    const p = PF.Player.state;
    const vw = canvas.width, vh = canvas.height;

    const leadX = mode === "intro" ? introState.camLeadX : 0;
    const leadY = mode === "intro" ? introState.camLeadY : 0;
    camX = Math.max(0, Math.min(PF.World.WIDTH - vw, p.x + leadX - vw / 2)) + PF.Combat.shakeX;
    camY = Math.max(0, Math.min(PF.World.HEIGHT - vh, p.y + leadY - vh / 2)) + PF.Combat.shakeY;

    ctx.save();
    ctx.translate(-Math.round(camX), -Math.round(camY));

    // 1. Zemin, Yollar, Raylar, Chunk Çevre Detayları, Binalar, Trenler
    PF.World.renderBackground(ctx, camX, camY, vw, vh, time);

    // 2. Zemin efektleri (Boş kovanlar, Ganimet çantaları & Jenerik toynak kar tozu)
    PF.Combat.renderFloorEffects(ctx, camX, camY, vw, vh);
    if (mode === "intro" && introState.hoofDust.length > 0) {
      for (const d of introState.hoofDust) {
        ctx.fillStyle = `rgba(235, 242, 248, ${(d.life / d.maxLife) * 0.75})`;
        ctx.fillRect(d.x - d.size / 2, d.y - d.size / 2, d.size, d.size);
      }
    }

    // 3. Y-sıralı varlıklar (Oyuncu, Kuzgun, NPC'ler, Siviller, Düşmanlar)
    const drawList = [];

    if (!p.mounted) {
      drawList.push({
        y: p.horseY,
        draw: () => PF.PixelArt.drawHorse(ctx, p.horseX, p.horseY, PF.HORSES[p.horseId], {
          facingLeft: p.horseFacingLeft, moving: !!p.horseCalling, walkFrame: Math.floor(time * 8) % 4
        })
      });
    }

    drawList.push({
      y: p.y,
      draw: () => {
        const isMovingInput = !!(keys["KeyW"] || keys["KeyS"] || keys["KeyA"] || keys["KeyD"]);
        const isIntroRiding = mode === "intro" && introState.t >= 1.8 && introState.t < 13.0;
        if (p.mounted) {
          PF.PixelArt.drawHorse(ctx, p.x, p.y + 8, PF.HORSES[p.horseId], {
            facingLeft: p.horseFacingLeft, moving: isIntroRiding || isMovingInput, walkFrame: p.walkFrame
          });
        }
        PF.PixelArt.drawTopDownChar(ctx, p.x, p.mounted ? p.y - 12 : p.y, p.appearance, {
          moving: !p.mounted && isMovingInput,
          walkFrame: p.walkFrame, aimAngle: p.aimAngle,
          weaponId: p.activeWeapon, recoil: p.recoil, hitFlash: p.hitFlash
        });
      }
    });

    // NPC'ler + Kafalarında ! / ? / ... durum işaretleri
    for (const npc of PF.World.npcs) {
      if (isNpcHidden(npc)) continue;
      if (npc.x < camX - 80 || npc.x > camX + vw + 80 || npc.y < camY - 80 || npc.y > camY + vh + 80) continue;
      const ch = PF.CHARACTERS[npc.charId];
      drawList.push({
        y: npc.y,
        draw: () => {
          PF.PixelArt.drawTopDownChar(ctx, npc.x, npc.y, ch.appearance, {
            moving: false, aimAngle: Math.atan2(p.y - npc.y, p.x - npc.x),
            weaponId: npc.role === "story" ? "schofield" : "none"
          });
          const mark = PF.Dialogue.getNpcMarker(npc);
          const bob = Math.sin(time * 4) * 3;
          ctx.fillStyle = mark === "!" ? "#ffde59" : (mark === "?" ? "#6bb2f2" : "#dfd0b4");
          ctx.font = "bold 16px Georgia";
          ctx.textAlign = "center";
          ctx.fillText(mark, npc.x, npc.y - 46 + bob);
          ctx.fillStyle = "rgba(0,0,0,0.65)";
          ctx.fillRect(npc.x - 44, npc.y + 12, 88, 14);
          ctx.fillStyle = "#f2e4cc";
          ctx.font = "10px Georgia";
          ctx.fillText(ch.name.split(" ")[0], npc.x, npc.y + 22);
        }
      });
    }

    // Yaşayan Kasaba Sivilleri + Konuşma Balonları
    for (const civ of PF.World.civilians) {
      if (civ.x < camX - 80 || civ.x > camX + vw + 80 || civ.y < camY - 80 || civ.y > camY + vh + 80) continue;
      drawList.push({
        y: civ.y,
        draw: () => {
          PF.PixelArt.drawTopDownChar(ctx, civ.x, civ.y, civ.appearance, {
            moving: !civ.sitting, walkFrame: civ.walkFrame, aimAngle: civ.aimAngle, weaponId: "none"
          });
          if (civ.bubbleTimer > 0 && civ.bubble) {
            ctx.font = "11px Georgia";
            const tw = Math.min(200, ctx.measureText(civ.bubble).width + 14);
            ctx.fillStyle = "rgba(24,16,12,0.88)";
            ctx.fillRect(civ.x - tw / 2, civ.y - 62, tw, 18);
            ctx.strokeStyle = civ.panicTimer > 0 ? "#e05a47" : "#b88a44";
            ctx.strokeRect(civ.x - tw / 2, civ.y - 62, tw, 18);
            ctx.fillStyle = civ.panicTimer > 0 ? "#ffb4a8" : "#f6ead4";
            ctx.textAlign = "center";
            ctx.fillText(civ.bubble, civ.x, civ.y - 49);
          }
        }
      });
    }

    // Düşmanlar + Can Barları + Çatışma Replikleri
    for (const e of PF.Combat.enemies) {
      if (e.x < camX - 80 || e.x > camX + vw + 80 || e.y < camY - 80 || e.y > camY + vh + 80) continue;
      drawList.push({
        y: e.y,
        draw: () => {
          PF.PixelArt.drawTopDownChar(ctx, e.x, e.y, e.appearance, {
            moving: e.alerted, walkFrame: e.walkFrame, aimAngle: e.aimAngle,
            weaponId: e.weaponId, recoil: e.recoil, hitFlash: e.hitFlash, scale: e.isBoss ? 2.4 : 2
          });
          // Can barı
          const bw = e.isBoss ? 68 : 36;
          ctx.fillStyle = "#1a110c";
          ctx.fillRect(e.x - bw / 2, e.y - 48, bw, 5);
          ctx.fillStyle = e.isBoss ? "#e5b85c" : "#cf3b2e";
          ctx.fillRect(e.x - bw / 2, e.y - 48, bw * Math.max(0, e.hp / e.maxHp), 5);
          if (e.isBoss) {
            ctx.fillStyle = "#ffe39e";
            ctx.font = "bold 11px Georgia";
            ctx.textAlign = "center";
            ctx.fillText(e.name, e.x, e.y - 54);
          }
          if (e.bubbleTimer > 0 && e.bubble) {
            ctx.font = "10px Georgia";
            const tw = ctx.measureText(e.bubble).width + 12;
            ctx.fillStyle = "rgba(40,14,12,0.88)";
            ctx.fillRect(e.x - tw / 2, e.y - 72, tw, 16);
            ctx.fillStyle = "#ffd6cc";
            ctx.textAlign = "center";
            ctx.fillText(e.bubble, e.x, e.y - 60);
          }
        }
      });
    }

    drawList.sort((a, b) => a.y - b.y);
    drawList.forEach(item => item.draw());

    // 4. Mermiler, Dinamitler, Parçacıklar, Kritik Sayılar, Akbabalar, Duman
    PF.Combat.renderProjectilesAndFX(ctx, camX, camY, vw, vh);
    PF.World.renderAtmosphere(ctx, camX, camY, vw, vh, time);

    // Jenerik sırasında ilerideki çatışmadan yükselen namlu alevi ve mermi izi
    if (mode === "intro" && introState.flashTimer > 0) {
      const a = introState.flashTimer / 0.25;
      ctx.save();
      ctx.globalAlpha = Math.min(1, a);
      ctx.strokeStyle = "#ffe885";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(introState.flashX, introState.flashY);
      ctx.lineTo(1850, 2045);
      ctx.stroke();
      ctx.fillStyle = "#ffae33";
      ctx.beginPath();
      ctx.arc(introState.flashX, introState.flashY, 10 * a + 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#fff8c4";
      ctx.beginPath();
      ctx.arc(introState.flashX, introState.flashY, 5 * a + 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // 5. Görev yön oku (Aktif adımın hedefine yönlenir)
    const qTarget = getCurrentQuestTarget();
    if (qTarget) {
      const tx = qTarget.x, ty = qTarget.y;
      const dist = Math.hypot(tx - p.x, ty - p.y);
      if (dist > 300) {
        const ang = Math.atan2(ty - p.y, tx - p.x);
        const ax = p.x + Math.cos(ang) * 90;
        const ay = p.y - 12 + Math.sin(ang) * 90;
        ctx.save();
        ctx.translate(ax, ay);
        ctx.rotate(ang);
        ctx.fillStyle = "rgba(229, 184, 92, 0.85)";
        ctx.beginPath();
        ctx.moveTo(12, 0); ctx.lineTo(-6, -6); ctx.lineTo(-6, 6);
        ctx.closePath(); ctx.fill();
        ctx.restore();
      }
    }

    ctx.restore();

    // 6. Gün/Gece atmosfer perdesi
    PF.World.renderDayNightOverlay(ctx, vw, vh);
  }

  function loop(now) {
    try {
      const dt = Math.min(0.05, Math.max(0, (now - lastTime) / 1000));
      lastTime = now;
      const tSec = now * 0.001;

      if (mode === "playing" && !isAnyModalOpen()) {
        const worldMX = mouse.x + camX;
        const worldMY = mouse.y + camY;
        PF.Player.update(dt, keys, worldMX, worldMY);
        if (mouse.down) PF.Combat.playerShoot();
        PF.Combat.update(dt);
        PF.World.update(dt);
        renderWorld(tSec);
        updateHUD(tSec);
      } else if (mode === "intro") {
        updateIntro(dt);
        renderWorld(tSec);
        renderIntroOverlay();
      } else if (mode === "playing" || mode === "paused") {
        // Modal veya ESC Pause açıkken dünya donuk şekilde arkada kalır
        renderWorld(tSec);
      }
    } catch (err) {
      console.error("Oyun döngüsü hatası:", err);
      showToast("⚠ Görsel döngüde hata oluştu (detay Konsol'da).");
    }

    requestAnimationFrame(loop);
  }

  // =========================================================================
  // GİRDİ VE ARAYÜZ OLAY BAĞLANTILARI
  // =========================================================================
  function bindEvents() {
    window.addEventListener("resize", resize);
    window.addEventListener("blur", clearInput);

    window.addEventListener("keydown", e => {
      keys[e.code] = true;

      if (mode === "intro") {
        if (introState.t > 0.7 && (e.code === "Space" || e.code === "Enter" || e.code === "Escape")) {
          e.preventDefault();
          finishIntroCutscene();
        }
        return;
      }

      if (e.code === "Escape") {
        e.preventDefault();
        if (mode === "paused") { resumeFromPause(); return; }
        if (mode === "playing") {
          if (isAnyModalOpen()) {
            PF.Dialogue.close();
            closeAllModals();
          } else {
            openPause("saves");
          }
        }
        return;
      }

      if (mode !== "playing") return;

      if (e.code === "Tab" || e.code === "KeyI") {
        e.preventDefault();
        const m = document.getElementById("inventoryModal");
        if (!m.classList.contains("hidden")) m.classList.add("hidden");
        else { clearInput(); closeAllModals(); PF.Loot.openInventory(); }
        return;
      }
      if (e.code === "KeyJ") {
        const m = document.getElementById("journalModal");
        if (!m.classList.contains("hidden")) m.classList.add("hidden");
        else { clearInput(); closeAllModals(); PF.Dialogue.openJournal(); }
        return;
      }
      if (e.code === "KeyM") {
        const m = document.getElementById("mapModal");
        if (!m.classList.contains("hidden")) m.classList.add("hidden");
        else { clearInput(); closeAllModals(); PF.Dialogue.openMap(); }
        return;
      }

      if (isAnyModalOpen()) return;

      if (e.code === "KeyE") triggerInteraction();
      if (e.code === "KeyR") PF.Combat.startReload();
      if (e.code === "KeyH") PF.Player.whistleHorse();
      if (e.code === "Digit1") PF.Combat.switchWeapon(1);
      if (e.code === "Digit2") PF.Combat.switchWeapon(2);
      if (e.code === "Digit3") PF.Combat.switchWeapon(3);
      if (e.code === "Digit4") PF.Combat.switchWeapon(4);
    });

    window.addEventListener("keyup", e => { keys[e.code] = false; });

    canvas.addEventListener("mousemove", e => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    });
    canvas.addEventListener("mousedown", e => {
      if (mode === "intro") {
        if (introState.t > 0.7) finishIntroCutscene();
        return;
      }
      if (e.button === 0 && mode === "playing" && !isAnyModalOpen()) {
        mouse.down = true;
        PF.Combat.playerShoot();
      }
    });
    window.addEventListener("mouseup", () => { mouse.down = false; });

    // Kapatma butonları
    document.querySelectorAll("[data-close]").forEach(btn => {
      btn.onclick = () => document.getElementById(btn.dataset.close).classList.add("hidden");
    });

    // Başlangıç Ekranı
    document.getElementById("btnNewGame").onclick = () => {
      document.getElementById("titleScreen").classList.remove("active");
      document.getElementById("creatorScreen").classList.add("active");
      mode = "creator";
      PF.Player.initCreatorUI();
    };
    document.getElementById("btnContinue").onclick = () => {
      const slot = PF.SaveSystem.getMostRecentSlot();
      if (slot && PF.SaveSystem.loadSlot(slot)) startGameplayView();
    };
    document.getElementById("btnTitleLoad").onclick = () => openPause("saves");
    document.getElementById("btnTitleControls").onclick = () => openPause("controls");
    document.getElementById("btnCreatorBack").onclick = () => {
      document.getElementById("creatorScreen").classList.remove("active");
      document.getElementById("titleScreen").classList.add("active");
      mode = "title";
    };
    document.getElementById("btnStartAdventure").onclick = () => {
      PF.World.initWorld();
      PF.Player.resetForNewGame(PF.Player.getCreatorDraft());
      syncMissionEntities();
      startIntroCutscene();
    };

    // Pause Sekmeleri & Butonları
    document.getElementById("btnResumeGame").onclick = resumeFromPause;
    document.querySelectorAll("#pauseTabBar .tab-btn").forEach(btn => {
      btn.onclick = () => {
        document.querySelectorAll("#pauseTabBar .tab-btn").forEach(b => b.classList.remove("active"));
        document.querySelectorAll(".pause-tab").forEach(t => t.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("ptab-" + btn.dataset.ptab).classList.add("active");
      };
    });
    document.getElementById("btnExportJson").onclick = () => PF.SaveSystem.exportJson();
    document.getElementById("inputImportJson").onchange = e => {
      const f = e.target.files[0];
      if (!f) return;
      PF.SaveSystem.importJson(f, ok => {
        e.target.value = "";
        if (ok) { startGameplayView(); showToast("⬆ JSON kayıt dosyası başarıyla yüklendi!"); }
        else showToast("Geçersiz JSON kayıt dosyası!");
      });
    };
    document.getElementById("btnQuitToTitle").onclick = () => {
      closeAllModals();
      document.getElementById("hud").classList.add("hidden");
      document.getElementById("titleScreen").classList.add("active");
      mode = "title";
      refreshTitleButtons();
    };

    // Ayarlar
    function syncSettingsUI() {
      document.getElementById("setMasterVol").value = settings.masterVol;
      document.getElementById("valMasterVol").textContent = settings.masterVol + "%";
      document.getElementById("setSfxVol").value = settings.sfxVol;
      document.getElementById("valSfxVol").textContent = settings.sfxVol + "%";
      document.getElementById("setVoiceVol").value = settings.voiceVol;
      document.getElementById("valVoiceVol").textContent = settings.voiceVol + "%";
      document.getElementById("setMinimap").checked = settings.showMinimap;
      document.getElementById("setShake").checked = settings.screenShake;
      PF.SaveSystem.saveSettings(settings);
    }
    ["setMasterVol", "setSfxVol", "setVoiceVol"].forEach(id => {
      document.getElementById(id).oninput = e => {
        const key = id === "setMasterVol" ? "masterVol" : (id === "setSfxVol" ? "sfxVol" : "voiceVol");
        settings[key] = Number(e.target.value);
        syncSettingsUI();
      };
    });
    document.getElementById("setMinimap").onchange = e => { settings.showMinimap = e.target.checked; syncSettingsUI(); };
    document.getElementById("setShake").onchange = e => { settings.screenShake = e.target.checked; syncSettingsUI(); };
    syncSettingsUI();

    // Ölüm & Final Ekranları
    document.getElementById("btnRespawn").onclick = () => {
      const p = PF.Player.state;
      p.hp = p.maxHp; p.stamina = p.maxStamina;
      const safeP = PF.World.findSafePosNear(2400, 2480, 16);
      const safeH = PF.World.findSafePosNear(safeP.x - 50, safeP.y, 16);
      p.x = safeP.x; p.y = safeP.y;
      p.horseX = safeH.x; p.horseY = safeH.y;
      PF.Combat.clearProjectiles();
      clearInput();
      document.getElementById("deathModal").classList.add("hidden");
      showToast("Kül Hattı Maden Kampı'nda gözlerini açtın.");
    };
    document.getElementById("btnDeathLoad").onclick = () => openPause("saves");

    document.getElementById("btnEndingFreeRoam").onclick = () => {
      document.getElementById("endingModal").classList.remove("active");
      mode = "playing";
      showToast("Bitterroot Koridoru'nda serbest gezintiye geçildi.");
    };
    document.getElementById("btnEndingTitle").onclick = () => {
      document.getElementById("endingModal").classList.remove("active");
      document.getElementById("hud").classList.add("hidden");
      document.getElementById("titleScreen").classList.add("active");
      mode = "title";
      refreshTitleButtons();
    };
  }

  function refreshTitleButtons() {
    document.getElementById("btnContinue").style.display = PF.SaveSystem.hasAnySave() ? "block" : "none";
  }

  function init() {
    resize();
    PF.World.initWorld();
    bindEvents();
    refreshTitleButtons();
    requestAnimationFrame(loop);
  }

  window.addEventListener("DOMContentLoaded", init);

  return {
    get settings() { return settings; },
    setMode: m => { mode = m; },
    clearInput,
    getCurrentQuestTarget,
    getFormattedObjective,
    showToast,
    syncMissionEntities,
    onMissionEnemyKilled,
    completeMission,
    startFrostBossFight,
    spawnBountyTargets,
    onPlayerDeath
  };
})();