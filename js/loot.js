/* ==========================================================================
   js/loot.js — GANİMET, 3 SEKMELİ TAB ÇANTA MENÜSÜ, DÜKKAN, AHIR VE ARANANLAR
   ========================================================================== */
window.PF = window.PF || {};

PF.Loot = (function () {
  let activeInvTab = "weapons";
  let selectedId = null;

  // Tımar Fırçası bekleme süresi yardımcıları (sonsuz at bağı loop engeli)
  function getBrushCd() {
    const p = PF.Player.state;
    if (!p.flags) p.flags = {};
    const until = p.flags.cd_until_brush || 0;
    const byPlaytime = Math.max(0, until - (p.playtime || 0));
    const byPlayer = PF.Player.getCooldown ? PF.Player.getCooldown("brush") : 0;
    return Math.max(byPlaytime, byPlayer);
  }

  function setBrushCd(sec) {
    const p = PF.Player.state;
    if (!p.flags) p.flags = {};
    p.flags.cd_until_brush = (p.playtime || 0) + sec;
    if (PF.Player.setCooldown) PF.Player.setCooldown("brush", sec);
  }

  function fmtCd(sec) {
    const total = Math.ceil(sec);
    const m = Math.floor(total / 60);
    const s = total % 60;
    return m > 0 ? `${m}dk ${s}sn` : `${s}sn`;
  }

  function checkSideQuestChest(chestId) {
    const p = PF.Player.state;
    if (!Array.isArray(p.completedSideQuests)) p.completedSideQuests = [];
    const map = {
      c_road_2: "side_oakhaven_meds",
      c_road_1: "side_kuzgun_oats"
    };
    const sqId = map[chestId];
    if (!sqId || p.completedSideQuests.includes(sqId)) return;
    const sq = (PF.SIDE_QUESTS || []).find(x => x.id === sqId);
    if (!sq) return;

    p.completedSideQuests.push(sqId);
    if (sq.rewardMoney) p.money += sq.rewardMoney;
    if (sq.honorReward) PF.Player.addHonor(sq.honorReward);
    if (sq.bondReward) PF.Player.addBond(sq.bondReward);
    PF.Game.showToast(`★ YAN GÖREV TAMAMLANDI: ${sq.title} (+$${sq.rewardMoney || 0})`);
  }

  function openChest(chest) {
    if (chest.opened) return;
    chest.opened = true;
    PF.Audio.playUI("loot");
    const p = PF.Player.state;
    const parts = [];
    if (chest.loot.money) {
      p.money += chest.loot.money;
      parts.push(`$${chest.loot.money}`);
    }
    (chest.loot.items || []).forEach(id => {
      PF.Player.addItem(id, 1);
      if (PF.ITEMS[id]) parts.push(PF.ITEMS[id].name);
    });
    const rar = PF.RARITY[chest.rarity || "common"].label;
    PF.Game.showToast(`🗝 [${rar} Sandık] Alındı: ${parts.join(", ")}`);
    checkSideQuestChest(chest.id);
  }

  function pickupBag(bagIndex) {
    const bag = PF.Combat.lootBags[bagIndex];
    if (!bag) return;
    PF.Combat.lootBags.splice(bagIndex, 1);
    PF.Audio.playUI("loot");
    const p = PF.Player.state;
    p.money += bag.money;
    PF.Player.addItem(bag.item, 1);
    const it = PF.ITEMS[bag.item];
    PF.Game.showToast(`💰 Ganimet: +$${bag.money} & ${it ? it.name : bag.item}`);
  }

  // =========================================================================
  // 3 SEKMELİ TAB / I ÇANTA VE EKİPMAN MENÜSÜ (Silahlar / Eşyalar / At)
  // =========================================================================
  function openInventory() {
    document.getElementById("inventoryModal").classList.remove("hidden");
    document.querySelectorAll("#invTabBar .tab-btn").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.invtab === activeInvTab);
      btn.onclick = () => {
        activeInvTab = btn.dataset.invtab;
        selectedId = null;
        document.querySelectorAll("#invTabBar .tab-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        renderInventory();
      };
    });
    renderInventory();
  }

  function renderInventory() {
    const p = PF.Player.state;
    const listEl = document.getElementById("invList");
    listEl.innerHTML = "";

    if (activeInvTab === "weapons") {
      const weapons = Object.values(PF.WEAPONS);
      if (!selectedId) selectedId = p.activeWeapon;
      weapons.forEach(w => {
        const owned = p.unlockedWeapons.includes(w.id);
        const card = document.createElement("div");
        card.className = "inv-item-card" + (selectedId === w.id ? " active" : "");
        const rar = PF.RARITY[w.rarity];
        card.innerHTML = `
          <div>
            <strong class="${rar.cls}">[${w.slot}] ${w.name}</strong>
            <div class="muted">${owned ? `Şarjör: ${p.mag[w.id]}/${w.magSize} • Yedek: ${p.ammo[w.ammoType] || 0}` : "Kilitli (Hikâyede açılır)"}</div>
          </div>
          <span class="muted">${p.activeWeapon === w.id ? "KUŞANILDI" : ""}</span>
        `;
        card.onclick = () => { selectedId = w.id; renderInventory(); };
        listEl.appendChild(card);
      });
      renderInvPreview("weapons", selectedId);

    } else if (activeInvTab === "items") {
      if (p.inventory.length === 0) {
        listEl.innerHTML = `<div class="muted" style="padding:12px;">Çantan şu an boş.</div>`;
        renderInvPreview("items", null);
        return;
      }
      if (!selectedId || !p.inventory.find(i => i.id === selectedId)) {
        selectedId = p.inventory[0].id;
      }
      p.inventory.forEach(entry => {
        const it = PF.ITEMS[entry.id];
        if (!it) return;
        const rar = PF.RARITY[it.rarity || "common"];
        const card = document.createElement("div");
        card.className = "inv-item-card" + (selectedId === entry.id ? " active" : "");
        card.innerHTML = `
          <div>
            <strong class="${rar.cls}">${it.name}</strong>
            <div class="muted">${it.type === "quest" ? "Hikâye Belgesi" : (it.type === "treasure" ? "Değerli Ganimet" : "Kullanılabilir")}</div>
          </div>
          <span class="gold-text">x${entry.qty}</span>
        `;
        card.onclick = () => { selectedId = entry.id; renderInventory(); };
        listEl.appendChild(card);
      });
      renderInvPreview("items", selectedId);

    } else if (activeInvTab === "horse") {
      if (!selectedId) selectedId = p.horseId;
      p.ownedHorses.forEach(hid => {
        const h = PF.HORSES[hid];
        if (!h) return;
        const card = document.createElement("div");
        card.className = "inv-item-card" + (selectedId === hid ? " active" : "");
        card.innerHTML = `
          <div>
            <strong class="${PF.RARITY[h.rarity].cls}">${h.name}</strong>
            <div class="muted">Hız: ${h.speed} • Dayanıklılık: ${h.maxStamina}</div>
          </div>
          <span class="gold-text">${p.horseId === hid ? "AKTİF AT" : ""}</span>
        `;
        card.onclick = () => { selectedId = hid; renderInventory(); };
        listEl.appendChild(card);
      });
      renderInvPreview("horse", selectedId);
    }
  }

  function buildStatBars(statsObj) {
    const labels = {
      hasar: "Hasar", hiz: "Hız", menzil: "Menzil", isabet: "İsabet",
      dayaniklilik: "Dayanıklılık", cesaret: "Cesaret",
      iyilestirme: "Can", enerji: "Enerji", odak: "Odak", atEnerji: "At Enerji", bagArtisi: "At Bağı",
      hasarBonusu: "Hasar %", deger: "Değer $", miktar: "Mermi", hikaye: "Önem"
    };
    return Object.entries(statsObj || {}).map(([k, v]) => `
      <div class="stat-bar-item">
        <span>${labels[k] || k}</span>
        <div class="bar-track"><div class="bar-fill stamina" style="width:${Math.min(100, v)}%"></div></div>
        <span>${v}</span>
      </div>
    `).join("");
  }

  function renderInvPreview(tab, id) {
    const can = document.getElementById("invPreviewCanvas");
    const ctx = can.getContext("2d");
    const titleEl = document.getElementById("invDetailTitle");
    const rarEl = document.getElementById("invDetailRarity");
    const descEl = document.getElementById("invDetailDesc");
    const statsEl = document.getElementById("invDetailStats");
    const actEl = document.getElementById("invDetailActions");
    ctx.clearRect(0, 0, can.width, can.height);
    actEl.innerHTML = "";

    const p = PF.Player.state;
    if (!id) {
      titleEl.textContent = "Seçim Yok";
      rarEl.textContent = ""; descEl.textContent = ""; statsEl.innerHTML = "";
      return;
    }

    if (tab === "weapons") {
      const w = PF.WEAPONS[id];
      if (!w) return;
      PF.PixelArt.drawWeaponPreview(ctx, w.id, can.width, can.height);
      const rar = PF.RARITY[w.rarity];
      titleEl.textContent = w.name;
      rarEl.innerHTML = `<span class="${rar.cls}">${rar.label} Silah</span>`;
      descEl.textContent = w.desc;
      statsEl.innerHTML = buildStatBars(w.stats);
      if (p.unlockedWeapons.includes(w.id) && p.activeWeapon !== w.id) {
        const b = document.createElement("button");
        b.className = "btn-western small primary";
        b.textContent = "Kuşan";
        b.onclick = () => { PF.Combat.switchWeapon(w.slot); renderInventory(); };
        actEl.appendChild(b);
      }
    } else if (tab === "items") {
      const it = PF.ITEMS[id];
      if (!it) return;
      PF.PixelArt.drawItemPreview(ctx, it.id, can.width, can.height);
      const rar = PF.RARITY[it.rarity || "common"];
      titleEl.textContent = it.name;
      rarEl.innerHTML = `<span class="${rar.cls}">${rar.label}</span>`;
      descEl.textContent = it.desc;
      statsEl.innerHTML = buildStatBars(it.stats);

      if (it.type === "consumable" || it.type === "horse_care") {
        const b = document.createElement("button");
        b.className = "btn-western small primary";
        const cd = it.id === "brush" ? getBrushCd() : 0;
        b.textContent = cd > 0 ? `Bekleme (${fmtCd(cd)})` : (it.type === "horse_care" ? "Kuzgun'da Kullan" : "Kullan");
        b.disabled = cd > 0;
        b.onclick = () => { useItem(it.id); renderInventory(); };
        actEl.appendChild(b);
      }
    } else if (tab === "horse") {
      const h = PF.HORSES[id];
      if (!h) return;
      PF.PixelArt.drawHorsePreview(ctx, h.id, can.width, can.height);
      const bond = PF.Player.getBondInfo();
      titleEl.textContent = h.name;
      rarEl.innerHTML = `<span class="rarity-epic">At Bağı: Seviye ${bond.level} — ${bond.name} (${p.horseBondXp}/100 XP)</span>`;
      descEl.textContent = h.desc + " • " + bond.desc;
      statsEl.innerHTML = buildStatBars(h.stats);

      if (p.horseId !== h.id) {
        const sw = document.createElement("button");
        sw.className = "btn-western small primary";
        sw.textContent = "Aktif Binit Yap";
        sw.onclick = () => {
          p.horseId = h.id;
          p.horseMaxStamina = h.maxStamina;
          p.horseStamina = h.maxStamina;
          renderInventory();
        };
        actEl.appendChild(sw);
      }
      const feedBtn = document.createElement("button");
      feedBtn.className = "btn-western small";
      feedBtn.textContent = "Yulaf Ver (+Bağ)";
      feedBtn.onclick = () => { useItem("oats"); renderInventory(); };
      actEl.appendChild(feedBtn);

      const brushBtn = document.createElement("button");
      brushBtn.className = "btn-western small";
      const brushCd = getBrushCd();
      brushBtn.textContent = brushCd > 0 ? `Tımar (${fmtCd(brushCd)})` : "Tımar Et (+Bağ)";
      brushBtn.disabled = brushCd > 0;
      brushBtn.onclick = () => { useItem("brush"); renderInventory(); };
      actEl.appendChild(brushBtn);
    }
  }

  function useItem(itemId) {
    const p = PF.Player.state;
    const it = PF.ITEMS[itemId];
    const has = p.inventory.find(i => i.id === itemId);
    if (!it || !has) {
      PF.Game.showToast("Bu eşya çantanda kalmadı!");
      return;
    }
    // Tekrar kullanılabilir Tımar Fırçası için bekleme süresi (sonsuz at bağı loop engeli)
    if (itemId === "brush") {
      const cd = getBrushCd();
      if (cd > 0) {
        PF.Game.showToast(`⏳ Tımar fırçası beklemede: ${fmtCd(cd)}`);
        return;
      }
      setBrushCd(120);
    }
    if (!it.reusable) PF.Player.removeItem(itemId, 1);
    PF.Audio.playUI("loot");

    if (it.heal) p.hp = Math.min(p.maxHp, p.hp + it.heal);
    if (it.stamina) p.stamina = Math.min(p.maxStamina, p.stamina + it.stamina);
    if (it.steadyBonus) {
      p.steadyBuffTimer = it.steadyBonus;
      PF.Game.showToast("🥃 El seğirmesi yatıştı (+%20 Kritik Şansı)!");
    }
    if (it.damageBuff) {
      p.damageBuffTimer = it.damageBuff;
      PF.Game.showToast("🔥 Zırh Delici Mühimmat aktif (+%35 Hasar)!");
    }
    if (it.horseStamina) p.horseStamina = p.horseMaxStamina;
    if (it.bondGain) PF.Player.addBond(it.bondGain);
  }

  // =========================================================================
  // TÜCCAR GUS / KARABORSA / SEYİS COLE / ARANANLAR PANOSU
  // =========================================================================
  function openService(type) {
    const p = PF.Player.state;
    if (PF.Game.clearInput) PF.Game.clearInput();
    const modal = document.getElementById("serviceModal");
    modal.classList.remove("hidden");
    const titleEl = document.getElementById("serviceTitle");
    const subEl = document.getElementById("serviceSubtitle");
    const moneyEl = document.getElementById("serviceMoney");
    const listEl = document.getElementById("serviceList");
    const prevCan = document.getElementById("servicePreviewCanvas");
    const prevCtx = prevCan.getContext("2d");
    const prevInfo = document.getElementById("servicePreviewInfo");

    function refresh() {
      moneyEl.textContent = `$${p.money}`;
      listEl.innerHTML = "";
      prevCtx.clearRect(0, 0, prevCan.width, prevCan.height);
      prevInfo.innerHTML = "";

      if (type === "shop" || type === "blackmarket") {
        const isBM = type === "blackmarket";
        const mod = PF.Player.getPriceModifier(isBM);
        titleEl.textContent = isBM ? "Kör Vinnie — Blackpine Karaborsası" : "Tüccar Gus — Oakhaven Tedarik";
        subEl.textContent = isBM
          ? (p.honor >= 25 ? "Karaborsa seni 'fazla merhametli' buluyor: Fiyatlar +%35." : (p.honor <= -15 ? "Acımasız namın burada geçer akçe: %20 İndirim!" : "Yasadışı mühimmat ve dinamit."))
          : (p.honor >= 20 ? "Oakhaven halkı sana minnettar: %25 Merhamet İndirimi!" : (p.honor <= -25 ? "Tüccar Gus senden çekiniyor: Fiyatlar +%30." : "Dengeli kasaba fiyatları."));

        const stock = isBM ? PF.BLACKMARKET_STOCK : PF.SHOP_STOCK;
        stock.forEach(itemId => {
          const it = PF.ITEMS[itemId];
          const price = Math.max(4, Math.round(it.price * mod));
          const alreadyOwned = !!it.reusable && !!p.inventory.find(i => i.id === it.id);
          const row = document.createElement("div");
          row.className = "inv-item-card";
          row.innerHTML = `
            <div><strong class="${PF.RARITY[it.rarity].cls}">${it.name}</strong><div class="muted">${it.desc.slice(0, 62)}...</div></div>
            <button class="btn-western small ${alreadyOwned ? "secondary" : "primary"}" ${alreadyOwned ? "disabled" : ""}>${alreadyOwned ? "Sahipsin" : `$${price} Al`}</button>
          `;
          row.onmouseenter = () => {
            PF.PixelArt.drawItemPreview(prevCtx, it.id, prevCan.width, prevCan.height);
            prevInfo.innerHTML = `<strong>${it.name}</strong><p class="muted">${it.desc}</p>`;
          };
          row.querySelector("button").onclick = () => {
            if (alreadyOwned) return;
            if (p.money < price) { PF.Game.showToast("Yeterli paran yok!"); return; }
            p.money -= price;
            PF.Player.addItem(it.id, 1);
            PF.Audio.playUI("loot");
            PF.Game.showToast(`Satın alındı: ${it.name}`);
            refresh();
          };
          listEl.appendChild(row);
        });

        // Gümüş külçesi satma
        const silver = p.inventory.find(i => i.id === "silver_bar");
        if (silver) {
          const sellRow = document.createElement("div");
          sellRow.className = "inv-item-card";
          sellRow.innerHTML = `<div><strong class="gold-text">CCTS Maaş Gümüşü Sat (x${silver.qty})</strong></div><button class="btn-western small">+$45 Sat</button>`;
          sellRow.querySelector("button").onclick = () => {
            PF.Player.removeItem("silver_bar", 1);
            p.money += 45;
            PF.Audio.playUI("loot");
            refresh();
          };
          listEl.appendChild(sellRow);
        }

      } else if (type === "stable") {
        titleEl.textContent = "Seyis Cole'un Ahırı — At Irkları & Bakım";
        subEl.textContent = "Yeni at ırkları satın al veya Kuzgun'u besleyip bağını yükselt (Seviye 4 'Tek Yürek' Gizli Final için şarttır).";

        // Hızlı bakım
        const careRow = document.createElement("div");
        careRow.className = "inv-item-card";
        careRow.innerHTML = `<div><strong class="rarity-rare">Kuzgun Bakımı, Nallama & Yulaf</strong><div class="muted">+20 At Bağı ve Tam At Dayanıklılığı</div></div><button class="btn-western small primary">$20 Bakım</button>`;
        careRow.querySelector("button").onclick = () => {
          if (p.money < 20) { PF.Game.showToast("Yeterli paran yok!"); return; }
          p.money -= 20;
          p.horseStamina = p.horseMaxStamina;
          PF.Player.addBond(20);
          refresh();
        };
        listEl.appendChild(careRow);

        Object.values(PF.HORSES).forEach(h => {
          const owned = p.ownedHorses.includes(h.id);
          const row = document.createElement("div");
          row.className = "inv-item-card";
          row.innerHTML = `
            <div><strong class="${PF.RARITY[h.rarity].cls}">${h.name}</strong><div class="muted">Hız ${h.speed} • Dayanıklılık ${h.maxStamina}</div></div>
            <button class="btn-western small ${owned ? "" : "primary"}">${p.horseId === h.id ? "Aktif" : (owned ? "Seç" : "$" + h.price + " Al")}</button>
          `;
          row.onmouseenter = () => {
            PF.PixelArt.drawHorsePreview(prevCtx, h.id, prevCan.width, prevCan.height);
            prevInfo.innerHTML = `<strong>${h.name}</strong><p class="muted">${h.desc}</p>`;
          };
          row.querySelector("button").onclick = () => {
            if (owned) {
              p.horseId = h.id;
              p.horseMaxStamina = h.maxStamina;
              p.horseStamina = h.maxStamina;
              PF.Game.showToast(`Aktif at değiştirildi: ${h.name}`);
            } else {
              if (p.money < h.price) { PF.Game.showToast("Yeterli paran yok!"); return; }
              p.money -= h.price;
              p.ownedHorses.push(h.id);
              p.horseId = h.id;
              p.horseMaxStamina = h.maxStamina;
              p.horseStamina = h.maxStamina;
              PF.Audio.playWhistle();
              PF.Game.showToast(`Yeni at satın alındı: ${h.name}!`);
            }
            refresh();
          };
          listEl.appendChild(row);
        });

      } else if (type === "bounty") {
        titleEl.textContent = "Şerif'in Arananlar Panosu (Ödül Avı)";
        subEl.textContent = "Bitterroot Koridoru'ndaki aranan haydut ve CCTS tahsildarlarını yakalayarak ödül ve Onur kazan.";
        PF.BOUNTIES.forEach(b => {
          const done = p.completedBounties.includes(b.id);
          const active = p.activeBountyId === b.id;
          const row = document.createElement("div");
          row.className = "inv-item-card";
          row.innerHTML = `
            <div>
              <strong class="gold-text">${b.title} (${b.targetName})</strong>
              <div class="muted">${b.desc}</div>
              <div class="muted">Ödül: $${b.rewardMoney} • +${b.honorReward} Onur</div>
            </div>
            <button class="btn-western small ${done || active ? "secondary" : "primary"}" ${done || active ? "disabled" : ""}>${done ? "Tamamlandı" : (active ? "Aktif" : "Kontratı Al")}</button>
          `;
          row.querySelector("button").onclick = () => {
            if (done || active) return;
            if (p.activeBountyId && PF.Combat.removeBountyEnemies) {
              PF.Combat.removeBountyEnemies(p.activeBountyId);
            }
            p.activeBountyId = b.id;
            p.bountyKills = 0;
            PF.Game.spawnBountyTargets(b);
            PF.Game.showToast(`📜 Kontrat Alındı: ${b.targetName} haritada işaretlendi!`);
            modal.classList.add("hidden");
          };
          listEl.appendChild(row);
        });
      }
    }
    refresh();
  }

  return {
    openChest,
    pickupBag,
    openInventory,
    openService
  };
})();