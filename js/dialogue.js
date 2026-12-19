/* ==========================================================================
   js/dialogue.js — 2 SEÇENEKLİ DİYALOGLAR, GÜNLÜK (J), PARŞÖMEN HARİTA (M) VE 4 FİNAL
   ========================================================================== */
window.PF = window.PF || {};

PF.Dialogue = (function () {
  let activeNode = null;
  let activeNodeId = null;
  let fullText = "";
  let charIdx = 0;
  let typeTimer = null;
  let portraitAnimId = null;

  function open(dialogueId) {
    const node = PF.DIALOGUES[dialogueId];
    if (!node) return;
    activeNode = node;
    activeNodeId = dialogueId;
    if (PF.Game.clearInput) PF.Game.clearInput();

    const modal = document.getElementById("dialogueModal");
    modal.classList.remove("hidden");

    const charDef = PF.CHARACTERS[node.speaker] || PF.CHARACTERS.martha;
    document.getElementById("dlgPlayerName").textContent = PF.Player.state.name;
    document.getElementById("dlgNpcName").textContent = charDef.name;
    document.getElementById("dlgSpeakerName").textContent = charDef.name;
    document.getElementById("dlgSpeakerRole").textContent = charDef.role;
    document.getElementById("dlgVoiceLayer").textContent = node.layer || "Katman 3 • Analog Piksel Sentez";

    // Portre nefes animasyonu başlat
    startPortraitLoop(charDef);

    // Yazı makinesi + karaktere özel ses sentezi
    fullText = node.text;
    charIdx = 0;
    const textEl = document.getElementById("dlgText");
    textEl.textContent = "";
    const choicesEl = document.getElementById("dlgChoices");
    choicesEl.innerHTML = "";

    if (typeTimer) clearInterval(typeTimer);
    typeTimer = setInterval(() => {
      charIdx += 2;
      textEl.textContent = fullText.slice(0, charIdx);
      if (charIdx % 6 === 0 && charIdx < fullText.length) {
        PF.Audio.playVoiceCadence(charDef.voice || "male");
      }
      if (charIdx >= fullText.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        renderChoices(node);
      }
    }, 18);

    // Metne tıklayarak hızla tamamla
    textEl.onclick = () => {
      if (typeTimer) {
        clearInterval(typeTimer);
        typeTimer = null;
        textEl.textContent = fullText;
        renderChoices(node);
      }
    };
  }

  function startPortraitLoop(npcChar) {
    if (portraitAnimId) cancelAnimationFrame(portraitAnimId);
    const pCan = document.getElementById("dlgPlayerPortrait");
    const nCan = document.getElementById("dlgNpcPortrait");
    const pCtx = pCan.getContext("2d");
    const nCtx = nCan.getContext("2d");

    function tick(ms) {
      if (document.getElementById("dialogueModal").classList.contains("hidden")) return;
      const t = ms * 0.001;
      const pPose = PF.Player.state.activeWeapon === "winchester" ? "rifle" : "pistol";
      PF.PixelArt.drawPortrait(pCtx, PF.Player.state.appearance, pPose, t, pCan.width, pCan.height);
      PF.PixelArt.drawPortrait(nCtx, npcChar.appearance, npcChar.id === "inez" ? "rifle" : "pistol", t + 1.1, nCan.width, nCan.height);
      portraitAnimId = requestAnimationFrame(tick);
    }
    portraitAnimId = requestAnimationFrame(tick);
  }

  function buildFinalChoices() {
    const p = PF.Player.state;
    const f = p.flags;
    const bondLv = PF.Player.getBondInfo().level;
    const canSecret = p.honor >= 25 && bondLv >= 4 && f.choice1_sabotage_switch && f.choice2_confessed && f.gideon_alive;

    const list = [];
    if (canSecret) {
      list.push({
        text: "[GİZLİ FİNAL] Belgeleri Kuzgun'un heybesine bağla ('Git oğlum... Eve git.') ve makas kolunu bizzat tutarak kendini feda et!",
        tag: "FİNAL 4: SON TELGRAF (Açıldı!)",
        tagClass: "major",
        effects: { triggerEnding: "secret_last_telegraph" }
      });
    }
    list.push({
      text: "1) Önce Belgeler ve Müttefikler: Frost'u yanan lokomotifte bırak, tapu sandığını ve yaralı Tomasz'ı köprüden çıkar.",
      tag: "Merhamet • Külün Üstünde Bahar",
      tagClass: "mercy",
      effects: { honor: 15, triggerEnding: "high_honor_spring" }
    });
    list.push({
      text: "2) Önce İntikam: Lokomotife yürüyüp Albay Frost'u bizzat infaz et (zaman kaybıyla tapular kanyona uçar).",
      tag: "Hayatta Kalma • Demir Rayların Hayaleti",
      tagClass: "survival",
      effects: { honor: -20, triggerEnding: "low_honor_ghost" }
    });
    list.push({
      text: "3) Ganimetle Kaçış: Herkesi ve belgeleri geride bırak, CCTS gümüş sandığını alıp köprü çökmeden kaç.",
      tag: "İhanet • Gümüş ve Sessizlik",
      tagClass: "survival",
      effects: { honor: -35, money: 500, triggerEnding: "betrayal_silver" }
    });
    return list;
  }

  function renderChoices(node) {
    const choicesEl = document.getElementById("dlgChoices");
    choicesEl.innerHTML = "";
    const p = PF.Player.state;
    const choices = node.dynamicFinalChoices ? buildFinalChoices() : (node.choices || []);
    choices.forEach(ch => {
      const btn = document.createElement("button");
      btn.className = "choice-btn";

      // Bekleme süresi veya görev başına 1 kez sınırı kontrolü (sonsuz loop engeli)
      let lockedReason = null;
      if (ch.cooldownKey) {
        const cd = PF.Player.getCooldown(ch.cooldownKey);
        if (cd > 0) lockedReason = `⏳ Bekleme: ${PF.Player.formatCooldown(cd)}`;
      }
      if (!lockedReason && ch.oncePerMissionKey) {
        const mKey = `${ch.oncePerMissionKey}_m${p.missionIndex}`;
        if (p.flags[mKey]) lockedReason = "✓ Bu görevde zaten yapıldı";
      }

      const displayTag = lockedReason || ch.tag;
      btn.disabled = !!lockedReason;
      if (lockedReason) btn.style.opacity = "0.55";
      btn.innerHTML = `
        <span>${ch.text}</span>
        ${displayTag ? `<span class="choice-tag ${ch.tagClass || "mercy"}">${displayTag}</span>` : ""}
      `;
      btn.onclick = () => selectChoice(ch);
      choicesEl.appendChild(btn);
    });
  }

  function selectChoice(ch) {
    if (!activeNode) return; // Çift tıklama koruması
    const p = PF.Player.state;

    // Kilitli seçimin zorla tetiklenmesini engelle
    if (ch.cooldownKey && PF.Player.getCooldown(ch.cooldownKey) > 0) return;
    if (ch.oncePerMissionKey && p.flags[`${ch.oncePerMissionKey}_m${p.missionIndex}`]) return;

    if (ch.cooldownKey) PF.Player.setCooldown(ch.cooldownKey, ch.cooldownSec || 180);
    if (ch.oncePerMissionKey) p.flags[`${ch.oncePerMissionKey}_m${p.missionIndex}`] = true;

    PF.Audio.playUI("click");
    const ef = ch.effects || {};

    if (ef.honor) PF.Player.addHonor(ef.honor);
    if (ef.money) { p.money += ef.money; PF.Game.showToast(`+$${ef.money}`); }
    if (ef.flag) p.flags[ef.flag] = true;
    if (ef.flag2) p.flags[ef.flag2] = true;
    if (ef.removeFlag) delete p.flags[ef.removeFlag];
    if (ef.item) PF.Player.addItem(ef.item, 1);
    if (ef.horseBond) PF.Player.addBond(ef.horseBond);
    if (ef.healHorse) p.horseStamina = p.horseMaxStamina;
    if (ef.restHeal) {
      p.hp = p.maxHp;
      p.stamina = p.maxStamina;
      PF.Game.showToast("🔥 Dinlendin: Can ve Dayanıklılık yenilendi.");
    }
    if (ef.buyQuickDynamite) {
      if (p.money >= 25) {
        p.money -= 25;
        p.ammo.dynamite = (p.ammo.dynamite || 0) + 1;
        PF.Game.showToast("🧨 +1 Dinamit alındı!");
      } else {
        PF.Game.showToast("Yeterli paran yok ($25)!");
      }
    }

    close(true);

    if (ef.questStep != null) {
      p.missionStep = ef.questStep;
      PF.Game.syncMissionEntities();
    }
    if (ef.completeMission) {
      PF.Game.completeMission(ef.completeMission);
    }
    if (ef.startFrostDuel) {
      PF.Game.startFrostBossFight();
    }
    if (ef.triggerEnding) {
      PF.Game.completeMission("m9_final_switch");
      showEnding(ef.triggerEnding);
    }
    if (ch.next) {
      open(ch.next);
    }
  }

  function close(fromChoice) {
    const closingId = activeNodeId;
    if (typeTimer) { clearInterval(typeTimer); typeTimer = null; }
    if (portraitAnimId) { cancelAnimationFrame(portraitAnimId); portraitAnimId = null; }
    document.getElementById("dialogueModal").classList.add("hidden");
    activeNode = null;
    activeNodeId = null;

    // Görev 9 düello öncesi diyalogu ESC ile kapatılırsa softlock oluşmaması için düelloyu başlat
    if (!fromChoice && closingId === "m9_frost_preduel") {
      PF.Game.startFrostBossFight();
    }
  }

  // YAŞAYAN NPC ETKİLEŞİM YÖNLENDİRİCİSİ (Hiçbir NPC asla "ölü" kalmaz)
  function interactWithNpc(npc) {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];

    if (npc.role === "shop") { PF.Loot.openService("shop"); return; }
    if (npc.role === "stable") { PF.Loot.openService("stable"); return; }
    if (npc.role === "blackmarket") { PF.Loot.openService("blackmarket"); return; }

    if (q) {
      // Aktif görev sırasında düşman temizlenmeden / kasa açılmadan NPC ile gündelik sohbete düşmeyi engelle
      if (q.id === "m1_frozen_wire" && npc.id === "inez" && p.missionStep === 0) {
        PF.Game.showToast("⚠ Inez sıkışmış! Önce Demir Tel Muhafızlarını etkisiz hale getir!");
        return;
      }
      if (q.id === "m2_iron_horse" && npc.id === "martha" && p.missionStep < 2) {
        PF.Game.showToast("⚠ Önce tren muhafızlarını temizle ve zırhlı posta kasasını aç!");
        return;
      }
      if (q.id === "m3_oakhaven_ashes" && npc.id === "tomasz" && p.missionStep < 2) {
        PF.Game.showToast("⚠ Önce su kulesi vanasını aç ve Şerif bürosundan Şifre Defterini al!");
        return;
      }
      if (q.id === "m4_split_tracks" && npc.id === "inez" && p.missionStep === 0) {
        PF.Game.showToast("⚠ Önce köprüdeki Frost gözcülerini etkisiz hale getir!");
        return;
      }
      if (q.id === "m5_blind_station" && npc.id === "operator" && p.missionStep === 0) {
        PF.Game.showToast("⚠ Önce telgraf istasyonundaki pusu birliğini ortadan kaldır!");
        return;
      }
      if (q.id === "m6_black_charter" && npc.id === "martha" && p.missionStep === 1) {
        PF.Game.showToast("⚠ Kilise pususu sürüyor! Önce Frost'un muhafızlarını temizle!");
        return;
      }
      if (q.id === "m7_ghost_of_94" && npc.id === "gideon" && p.missionStep < 2) {
        PF.Game.showToast("⚠ Önce Arşiv Treni muhafızlarını temizle ve 1894 çelik kasasını aç!");
        return;
      }
      if (q.id === "m8_powder_confession" && npc.id === "tomasz" && p.missionStep === 0) {
        PF.Game.showToast("⚠ Tomasz hücrede! Önce Fort Ironwood garnizonunu temizle!");
        return;
      }

      if (q.id === "m1_frozen_wire" && npc.id === "inez" && p.missionStep === 1) { open("m1_inez_rescue"); return; }
      if (q.id === "m1_frozen_wire" && npc.id === "martha" && p.missionStep === 2) { open("m1_martha_meet"); return; }
      if (q.id === "m2_iron_horse" && npc.id === "martha" && p.missionStep === 2) { open("m2_martha_after_vault"); return; }
      if (q.id === "m3_oakhaven_ashes" && npc.id === "tomasz" && p.missionStep === 2) { open("m3_tomasz_barn"); return; }
      if (q.id === "m4_split_tracks" && npc.id === "inez" && p.missionStep === 1) { open("m4_inez_bridge"); return; }
      if (q.id === "m5_blind_station" && npc.id === "operator" && p.missionStep === 1) { open("m5_operator_reveal"); return; }
      if (q.id === "m6_black_charter" && npc.id === "martha" && p.missionStep === 0) { open("m6_martha_betrayal"); return; }
      if (q.id === "m7_ghost_of_94" && npc.id === "gideon" && p.missionStep === 2) { open("m7_gideon_truth"); return; }
      if (q.id === "m8_powder_confession" && npc.id === "tomasz" && p.missionStep === 1) { open("m8_tomasz_confession"); return; }
    }

    // Görev dışı veya görev sonrası: Yaşayan NPC etkileşimi! (Silas artık m5_operator_reveal döngüsüne girmez)
    const fallback = {
      martha: "living_martha",
      tomasz: "living_tomasz",
      inez: "living_inez",
      gideon: "living_gideon",
      operator: "living_operator"
    }[npc.id];
    if (fallback) open(fallback);
  }

  function getNpcMarker(npc) {
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    if (npc.role === "shop" || npc.role === "stable" || npc.role === "blackmarket") return "$";
    if (q) {
      if (q.id === "m1_frozen_wire" && ((npc.id === "inez" && p.missionStep === 1) || (npc.id === "martha" && p.missionStep === 2))) return "!";
      if (q.id === "m2_iron_horse" && npc.id === "martha" && p.missionStep === 2) return "?";
      if (q.id === "m3_oakhaven_ashes" && npc.id === "tomasz" && p.missionStep === 2) return "!";
      if (q.id === "m4_split_tracks" && npc.id === "inez" && p.missionStep === 1) return "!";
      if (q.id === "m5_blind_station" && npc.id === "operator" && p.missionStep === 1) return "?";
      if (q.id === "m6_black_charter" && npc.id === "martha" && p.missionStep === 0) return "!";
      if (q.id === "m7_ghost_of_94" && npc.id === "gideon" && p.missionStep === 2) return "!";
      if (q.id === "m8_powder_confession" && npc.id === "tomasz" && p.missionStep === 1) return "!";
    }
    return "...";
  }

  // =========================================================================
  // J — GÖREV & KARAR GÜNLÜĞÜ
  // =========================================================================
  let activeJournalTab = "main";
  function openJournal() {
    document.getElementById("journalModal").classList.remove("hidden");
    document.querySelectorAll("#journalTabBar .tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.jtab === activeJournalTab);
      btn.onclick = () => {
        activeJournalTab = btn.dataset.jtab;
        document.querySelectorAll("#journalTabBar .tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderJournal();
      };
    });
    renderJournal();
  }

  function renderJournal() {
    const p = PF.Player.state;
    const el = document.getElementById("journalContent");
    el.innerHTML = "";

    if (activeJournalTab === "main") {
      PF.MAIN_QUESTS.forEach((q, idx) => {
        const done = p.completedMissions.includes(q.id);
        const active = idx === p.missionIndex && !done;
        if (idx > p.missionIndex && !done) return; // henüz açılmamış görevleri spoiler vermeden gizle
        const div = document.createElement("div");
        div.className = "journal-entry " + (done ? "done" : (active ? "active" : ""));
        const curObj = active ? PF.Game.getFormattedObjective(q, p.missionStep) : "Tamamlandı ✓";
        div.innerHTML = `
          <div class="muted">${q.act}</div>
          <h4>${q.title} ${done ? "✓" : "(Aktif)"}</h4>
          <p>${q.summary}</p>
          <p style="margin-top:6px;color:#e5b85c;"><strong>Hedef:</strong> ${curObj}</p>
        `;
        el.appendChild(div);
      });
    } else if (activeJournalTab === "bounties") {
      PF.BOUNTIES.forEach(b => {
        const done = p.completedBounties.includes(b.id);
        const active = p.activeBountyId === b.id;
        const div = document.createElement("div");
        div.className = "journal-entry " + (done ? "done" : (active ? "active" : ""));
        div.innerHTML = `
          <h4>[ARANAN] ${b.title} — ${b.targetName} ${done ? "✓" : (active ? "(Aktif)" : "(Oakhaven Panosunda)")}</h4>
          <p>${b.desc}</p>
          <p class="muted">Ödül: $${b.rewardMoney} • +${b.honorReward} Onur</p>
        `;
        el.appendChild(div);
      });
      PF.SIDE_QUESTS.forEach(sq => {
        const done = (p.completedSideQuests || []).includes(sq.id);
        const div = document.createElement("div");
        div.className = "journal-entry " + (done ? "done" : "active");
        div.innerHTML = `
          <h4>[YAN GÖREV] ${sq.title} ${done ? "✓" : "(Yol Zulası)"}</h4>
          <p>${sq.desc}</p>
          <p class="muted">Ödül: $${sq.rewardMoney}${sq.honorReward ? ` • +${sq.honorReward} Onur` : ""}${sq.bondReward ? ` • +${sq.bondReward} At Bağı` : ""}</p>
        `;
        el.appendChild(div);
      });
    } else if (activeJournalTab === "decisions") {
      const f = p.flags;
      const bond = PF.Player.getBondInfo();
      const items = [
        { title: "Onur Ekseni (Merhamet vs Hayatta Kalma)", text: `Mevcut Onur: ${p.honor} (${PF.Player.getHonorLabel()})` },
        { title: "Kuzgun At Bağı", text: `Seviye ${bond.level} — ${bond.name} (${p.horseBondXp}/100 XP). ${bond.desc}` },
        { title: "Büyük Seçim 1 — Kızıl Kanyon Köprüsü", text: f.choice1_sabotage_switch ? "Sadece ray makasını bozdun. Inez'in ailesi kurtuldu ve sana sadık." : (f.choice1_blow_bridge ? "Köprüyü patlattın. Inez çeteden koptu." : "Henüz karar verilmedi (Görev 4).") },
        { title: "Büyük Seçim 2 — Cephanelikteki 1894 İtirafı", text: f.choice2_confessed ? "Tomasz'a kapıyı kilitlediğini dürüstçe itiraf ettin. Gideon hayatta kaldı." : (f.choice2_lied ? "Suçu Gideon'a attın; Tomasz öfkeyle Gideon'u vurdu." : "Henüz karar verilmedi (Görev 8).") },
        { title: "Ters Köşe Kayıtları", text: (f.twist1_revealed ? "✓ Ters Köşe 1: Martha'nın federal takası açığa çıktı. " : "") + (f.twist2_revealed ? "✓ Ters Köşe 2: 1894 Silver Creek gerçeği (Gideon & Frost) ortaya çıktı." : "") || "Sırlar henüz çözülmedi." }
      ];
      items.forEach(it => {
        const div = document.createElement("div");
        div.className = "journal-entry";
        div.innerHTML = `<h4>${it.title}</h4><p>${it.text}</p>`;
        el.appendChild(div);
      });
    }
  }

  // =========================================================================
  // M — TAM EKRAN PARŞÖMEN DÜNYA HARİTASI & HIZLI SEYAHAT
  // =========================================================================
  function openMap() {
    document.getElementById("mapModal").classList.remove("hidden");
    renderWorldMap();
  }

  function renderWorldMap() {
    const can = document.getElementById("worldMapCanvas");
    const ctx = can.getContext("2d");
    const W = can.width, H = can.height;
    const sx = W / PF.World.WIDTH;
    const sy = H / PF.World.HEIGHT;

    // Parşömen zemin
    ctx.fillStyle = "#dec696";
    ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = "rgba(92, 62, 32, 0.2)";
    ctx.lineWidth = 1;
    for (let gx = 0; gx < W; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
    for (let gy = 0; gy < H; gy += 60) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

    // Altın Nehir
    ctx.strokeStyle = "#5b89a6";
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.moveTo(14200 * sx, 7200 * sy);
    ctx.lineTo(14700 * sx, 9200 * sy);
    ctx.lineTo(15200 * sx, 10800 * sy);
    ctx.lineTo(15600 * sx, 13200 * sy);
    ctx.stroke();

    // Yollar
    ctx.strokeStyle = "#8a6842";
    ctx.lineWidth = 3;
    PF.World.ROADS.forEach(rd => {
      ctx.beginPath();
      rd.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x * sx, pt.y * sy) : ctx.lineTo(pt.x * sx, pt.y * sy));
      ctx.stroke();
    });

    // Demiryolları
    ctx.strokeStyle = "#3a2e26";
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    PF.World.RAILS.forEach(rl => {
      ctx.beginPath();
      rl.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x * sx, pt.y * sy) : ctx.lineTo(pt.x * sx, pt.y * sy));
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Yerleşimler
    const p = PF.Player.state;
    const q = PF.MAIN_QUESTS[p.missionIndex];
    const sidebar = document.getElementById("mapSidebar");
    sidebar.innerHTML = "";

    PF.World.REGIONS.forEach(reg => {
      const rx = reg.x * sx, ry = reg.y * sy;
      const isQuestTarget = q && q.regionId === reg.id;

      ctx.fillStyle = isQuestTarget ? "#b82820" : "#4a2e19";
      ctx.beginPath(); ctx.arc(rx, ry, isQuestTarget ? 7 : 5, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#f6ead4";
      ctx.lineWidth = 1.5;
      ctx.stroke();

      ctx.fillStyle = "#2b190d";
      ctx.font = "bold 11px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(reg.name.split(" (")[0].split(" &")[0], rx, ry - 10);

      // Hızlı Seyahat butonu
      const btn = document.createElement("button");
      btn.className = "map-loc-btn";
      btn.innerHTML = `<strong>${isQuestTarget ? "★ " : ""}${reg.name}</strong><small>${reg.desc}</small>`;
      btn.onclick = () => fastTravelTo(reg);
      sidebar.appendChild(btn);
    });

    // Aktif görev hedefi halkası (görev adımına göre dinamik konum)
    const qTarget = PF.Game.getCurrentQuestTarget();
    if (qTarget) {
      ctx.strokeStyle = "#c92b22";
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.arc(qTarget.x * sx, qTarget.y * sy, 14, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Aktif Arananlar kontratı hedef işareti
    if (p.activeBountyId) {
      const b = PF.BOUNTIES.find(x => x.id === p.activeBountyId);
      if (b) {
        ctx.strokeStyle = "#d97b16";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(b.pos.x * sx, b.pos.y * sy, 12, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = "#8a3c0c";
        ctx.font = "bold 10px Georgia";
        ctx.textAlign = "center";
        ctx.fillText(`★ ${b.targetName}`, b.pos.x * sx, b.pos.y * sy - 15);
      }
    }

    // Oyuncu ikonu
    ctx.fillStyle = "#2b5e2f";
    ctx.beginPath();
    ctx.arc(p.x * sx, p.y * sy, 6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Haritaya tıklayarak hızlı seyahat
    can.onclick = (e) => {
      const rect = can.getBoundingClientRect();
      const mx = (e.clientX - rect.left) * (W / rect.width);
      const my = (e.clientY - rect.top) * (H / rect.height);
      for (const reg of PF.World.REGIONS) {
        if (Math.hypot(reg.x * sx - mx, reg.y * sy - my) < 26) {
          fastTravelTo(reg);
          return;
        }
      }
    };
  }

  function fastTravelTo(reg) {
    const p = PF.Player.state;
    // Binaların (ör. Fort Ironwood Gözetleme Kulesi) içine ışınlanmayı engelle
    const safeP = PF.World.findSafePosNear(reg.x, reg.y + 135, 18);
    const safeH = PF.World.findSafePosNear(safeP.x - 45, safeP.y + 10, 18);
    p.x = safeP.x;
    p.y = safeP.y;
    p.horseX = safeH.x;
    p.horseY = safeH.y;
    PF.World.discoveredRegions.add(reg.id);
    PF.World.timeOfDay = (PF.World.timeOfDay + 1.2) % 24;
    PF.Audio.playWhistle();
    document.getElementById("mapModal").classList.add("hidden");
    if (PF.Game.clearInput) PF.Game.clearInput();
    PF.Game.showToast(`🐎 Hızlı Seyahat: ${reg.name}`);
  }

  // =========================================================================
  // FİNAL EKRANI (4 ÇOKLU SON)
  // =========================================================================
  function showEnding(endingId) {
    const ed = PF.ENDINGS[endingId] || PF.ENDINGS.high_honor_spring;
    const p = PF.Player.state;
    p.endingReached = endingId;

    document.getElementById("endingTag").textContent = ed.tag;
    document.getElementById("endingTitle").textContent = ed.title;
    document.getElementById("endingSubtitle").textContent = ed.subtitle;
    document.getElementById("endingBody").textContent = ed.body;

    const bond = PF.Player.getBondInfo();
    document.getElementById("endingRecap").innerHTML = `
      <strong>Yolculuk Özeti (${p.name}):</strong><br>
      • Onur: ${p.honor} (${PF.Player.getHonorLabel()}) &nbsp;|&nbsp;
      • Kuzgun Bağı: Sv.${bond.level} (${bond.name}) &nbsp;|&nbsp;
      • Tamamlanan Ödül Avları: ${p.completedBounties.length}/${PF.BOUNTIES.length} &nbsp;|&nbsp;
      • Oyun Süresi: ${PF.SaveSystem.formatPlaytime(p.playtime)}
    `;
    document.getElementById("endingModal").classList.add("active");
    PF.Game.setMode("ending");
  }

  return {
    open,
    close,
    interactWithNpc,
    getNpcMarker,
    openJournal,
    openMap,
    showEnding,
    isOpen: () => !document.getElementById("dialogueModal").classList.contains("hidden")
  };
})();