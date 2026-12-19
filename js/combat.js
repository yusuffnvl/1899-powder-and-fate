/* ==========================================================================
   js/combat.js — ÇATIŞMA, DÜŞMAN YAPAY ZEKASI VE VURUŞ HİSSİYATI (GAME FEEL)
   Hitstop • Yönlü Sarsıntı • Geri Tepme • Kovanlar • Barut Dumanı • Kritik Sayılar
   ========================================================================== */
window.PF = window.PF || {};

PF.Combat = (function () {
  const enemies = [];
  const bullets = [];
  const dynamites = [];
  const shells = [];
  const particles = [];
  const floatingTexts = [];
  const lootBags = [];

  let fireCooldown = 0;
  let reloadTimer = 0;
  let reloading = false;
  let hitstopTimer = 0;
  let shakeMag = 0;
  let shakeX = 0;
  let shakeY = 0;

  // Mermileri, dinamitleri ve geçici çatışma durumlarını temizler (ölüm/dirilme/yükleme için)
  function clearProjectiles() {
    bullets.length = 0;
    dynamites.length = 0;
    reloading = false;
    reloadTimer = 0;
    fireCooldown = 0;
    hitstopTimer = 0;
    shakeMag = 0;
    shakeX = 0;
    shakeY = 0;
  }

  function clearDynamic() {
    enemies.length = 0;
    lootBags.length = 0;
    clearProjectiles();
  }

  // Aktif ödül avı değiştirildiğinde eski kontratın düşmanlarını temizler
  function removeBountyEnemies(bountyTag) {
    if (!bountyTag) return;
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].bountyTag === bountyTag) enemies.splice(i, 1);
    }
  }

  function addShake(mag, angle) {
    const cfg = PF.Game.settings;
    if (!cfg.screenShake) return;
    shakeMag = Math.min(22, shakeMag + mag);
    if (angle != null) {
      shakeX = -Math.cos(angle) * mag * 0.9;
      shakeY = -Math.sin(angle) * mag * 0.9;
    }
  }

  function triggerHitstop(sec) {
    if (!PF.Game.settings.screenShake) return;
    hitstopTimer = Math.max(hitstopTimer, sec);
  }

  function spawnFloatText(x, y, text, color, isCrit) {
    floatingTexts.push({
      x, y, text, color, isCrit: !!isCrit,
      vy: isCrit ? -68 : -46,
      life: isCrit ? 1.05 : 0.78,
      maxLife: isCrit ? 1.05 : 0.78
    });
  }

  function spawnShell(x, y, aimAngle, weaponId) {
    if (weaponId === "dynamite") return;
    const ejectAng = aimAngle + Math.PI * 0.55 + (Math.random() - 0.5) * 0.4;
    const spd = 65 + Math.random() * 50;
    shells.push({
      x, y: y - 10,
      vx: Math.cos(ejectAng) * spd,
      vy: Math.sin(ejectAng) * spd - 35,
      z: 10, vz: 55,
      rot: Math.random() * 6,
      vrot: (Math.random() - 0.5) * 18,
      color: weaponId === "shotgun" ? "#b83226" : "#d8ac4e",
      life: 14
    });
    if (shells.length > 90) shells.shift();
  }

  function spawnMuzzleFX(x, y, angle, count) {
    for (let i = 0; i < count; i++) {
      const a = angle + (Math.random() - 0.5) * 0.65;
      const spd = 120 + Math.random() * 190;
      particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        size: 3 + Math.random() * 2,
        color: i % 2 === 0 ? "#fff08a" : "#ff8b33",
        life: 0.14 + Math.random() * 0.1,
        maxLife: 0.24,
        drag: 0.88
      });
    }
    for (let i = 0; i < Math.ceil(count * 0.6); i++) {
      const a = angle + (Math.random() - 0.5) * 0.9;
      const spd = 25 + Math.random() * 45;
      particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 12,
        size: 5 + Math.random() * 5,
        color: "rgba(195,188,180,0.55)",
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        drag: 0.94,
        smoke: true
      });
    }
  }

  function spawnImpactFX(x, y, color, count) {
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 50 + Math.random() * 140;
      particles.push({
        x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        size: 2.5 + Math.random() * 2.5,
        color,
        life: 0.22 + Math.random() * 0.18,
        maxLife: 0.4,
        drag: 0.88
      });
    }
  }

  function spawnEnemy(cfg) {
    const presets = {
      guard: {
        skin: "#d8b090", coatStyle: "duster", coatColor: "#263345", hatStyle: "cavalry", hatColor: "#1d2533", bandanaColor: "#8f2c24",
        speed: 108, fireRate: 1.45, range: 440, damage: 12
      },
      sniper: {
        skin: "#c79a76", coatStyle: "poncho", coatColor: "#3d3a35", hatStyle: "flat", hatColor: "#29231f", bandanaColor: "#b88a44",
        speed: 85, fireRate: 2.0, range: 640, damage: 20
      },
      bandit: {
        skin: "#cca07c", coatStyle: "vest", coatColor: "#5c3424", hatStyle: "cowboy", hatColor: "#382418", bandanaColor: "#9c251d",
        speed: 125, fireRate: 1.25, range: 380, damage: 11
      },
      gatling: {
        skin: "#d4ae8e", coatStyle: "duster", coatColor: "#1e232b", hatStyle: "cavalry", hatColor: "#181d24", bandanaColor: "#d8ac4e",
        speed: 55, fireRate: 0.34, range: 520, damage: 9
      },
      boss_frost: {
        ...PF.CHARACTERS.frost.appearance,
        speed: 132, fireRate: 0.65, range: 580, damage: 18
      }
    };
    const pr = presets[cfg.kind] || presets.guard;
    // Binaların veya trenlerin içine spawn olmayı önle
    const safe = PF.World.findSafePosNear ? PF.World.findSafePosNear(cfg.x, cfg.y, 16) : { x: cfg.x, y: cfg.y };
    enemies.push({
      id: "en_" + Math.random().toString(36).slice(2, 9),
      x: safe.x, y: safe.y,
      homeX: safe.x, homeY: safe.y,
      vx: 0, vy: 0,
      kind: cfg.kind || "guard",
      name: cfg.name || "Demir Tel Muhafızı",
      hp: cfg.hp || 75,
      maxHp: cfg.hp || 75,
      weaponId: cfg.weaponId || "schofield",
      speed: pr.speed,
      fireRate: pr.fireRate,
      range: pr.range,
      damage: pr.damage,
      fireTimer: 0.6 + Math.random() * 0.8,
      aimAngle: 0,
      walkFrame: 0, walkTimer: 0,
      hitFlash: 0, recoil: 0,
      missionTag: cfg.missionTag || null,
      bountyTag: cfg.bountyTag || null,
      isBoss: cfg.kind === "boss_frost",
      alerted: false,
      barkTimer: 1 + Math.random() * 4,
      bubble: "", bubbleTimer: 0,
      appearance: {
        skin: pr.skin, coatStyle: pr.coatStyle, coatColor: pr.coatColor,
        hatStyle: pr.hatStyle, hatColor: pr.hatColor, bandanaColor: pr.bandanaColor,
        hairColor: "#261b14", beard: "stubble"
      }
    });
  }

  function startReload() {
    const p = PF.Player.state;
    const w = PF.WEAPONS[p.activeWeapon];
    if (!w || reloading || p.hp <= 0) return;
    if (p.mag[w.id] >= w.magSize) return;
    if ((p.ammo[w.ammoType] || 0) <= 0) {
      PF.Game.showToast("Yedek mermi yok!");
      return;
    }
    reloading = true;
    const agilFactor = Math.max(0.65, 1 - (p.stats.ceviklik - 2) * 0.05);
    reloadTimer = w.reloadTime * agilFactor;
    PF.Audio.playReload();
  }

  function switchWeapon(slotNum) {
    const p = PF.Player.state;
    const w = Object.values(PF.WEAPONS).find(x => x.slot === slotNum);
    if (!w) return;
    if (!p.unlockedWeapons.includes(w.id)) {
      PF.Game.showToast(`${w.shortName} henüz açılmadı (Hikâyede ilerle).`);
      return;
    }
    if (p.activeWeapon !== w.id) {
      p.activeWeapon = w.id;
      reloading = false;
      reloadTimer = 0;
      PF.Audio.playUI("click");
    }
  }

  function playerShoot() {
    const p = PF.Player.state;
    const w = PF.WEAPONS[p.activeWeapon];
    if (!w || fireCooldown > 0 || reloading || p.hp <= 0) return;

    if (p.mag[w.id] <= 0) {
      startReload();
      return;
    }

    p.mag[w.id]--;
    fireCooldown = w.fireRate;
    p.recoil = w.recoil;
    addShake(w.shake, p.aimAngle);
    PF.Audio.playGunshot(w.id);

    // Kasaba sivillerini paniklet
    PF.World.alertCivilians(p.x, p.y, 460);

    const mx = p.x + Math.cos(p.aimAngle) * 26;
    const my = p.y - 12 + Math.sin(p.aimAngle) * 26;

    if (w.isThrowable) {
      dynamites.push({
        x: mx, y: my,
        vx: Math.cos(p.aimAngle) * w.bulletSpeed,
        vy: Math.sin(p.aimAngle) * w.bulletSpeed,
        fuse: w.fuseTime,
        radius: w.blastRadius,
        damage: w.damage + p.stats.nisancilik * 8
      });
      if (p.mag[w.id] === 0 && (p.ammo[w.ammoType] || 0) > 0) startReload();
      return;
    }

    spawnMuzzleFX(mx, my, p.aimAngle, w.id === "shotgun" ? 14 : 8);
    spawnShell(p.x, p.y, p.aimAngle, w.id);

    const steadySpread = p.steadyBuffTimer > 0 ? 0.55 : 1.0;
    const dmgMult = (1 + (p.stats.nisancilik - 2) * 0.08) * (p.damageBuffTimer > 0 ? 1.35 : 1.0);
    const critChance = w.critChance + (p.stats.nisancilik - 2) * 0.03 + (p.steadyBuffTimer > 0 ? 0.2 : 0);

    for (let i = 0; i < w.pellets; i++) {
      const ang = p.aimAngle + (Math.random() - 0.5) * w.spread * steadySpread;
      const isCrit = Math.random() < critChance;
      const dmg = Math.round(w.damage * dmgMult * (isCrit ? 1.75 : 1));
      bullets.push({
        x: mx, y: my,
        vx: Math.cos(ang) * w.bulletSpeed,
        vy: Math.sin(ang) * w.bulletSpeed,
        fromPlayer: true,
        damage: dmg,
        isCrit,
        knockback: w.id === "shotgun" ? 190 : (w.id === "winchester" ? 120 : 75),
        hitstop: w.hitstop,
        distLeft: w.range
      });
    }

    if (p.mag[w.id] === 0 && (p.ammo[w.ammoType] || 0) > 0) {
      startReload();
    }
  }

  function explodeDynamite(d) {
    PF.Audio.playExplosion();
    addShake(18);
    triggerHitstop(0.08);
    PF.World.alertCivilians(d.x, d.y, 700);

    for (let i = 0; i < 36; i++) {
      const a = Math.random() * Math.PI * 2;
      const spd = 60 + Math.random() * 280;
      particles.push({
        x: d.x, y: d.y,
        vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
        size: 5 + Math.random() * 8,
        color: i % 3 === 0 ? "#fff275" : (i % 3 === 1 ? "#ff681f" : "#3a3532"),
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        drag: 0.9
      });
    }

    for (let i = enemies.length - 1; i >= 0; i--) {
      const e = enemies[i];
      const dist = Math.hypot(e.x - d.x, e.y - d.y);
      if (dist < d.radius) {
        const falloff = 1 - (dist / d.radius) * 0.5;
        const dmg = Math.round(d.damage * falloff);
        const ang = Math.atan2(e.y - d.y, e.x - d.x);
        damageEnemy(e, dmg, true, Math.cos(ang) * 260, Math.sin(ang) * 260);
      }
    }
  }

  function damageEnemy(e, dmg, isCrit, kbX, kbY) {
    e.hp -= dmg;
    e.hitFlash = 0.14;
    e.alerted = true;
    e.vx += kbX;
    e.vy += kbY;
    PF.Audio.playHit(isCrit);
    spawnImpactFX(e.x, e.y - 10, "#b82820", isCrit ? 10 : 6);
    spawnFloatText(e.x, e.y - 34, isCrit ? `KRİTİK! -${dmg}` : `-${dmg}`, isCrit ? "#ffde59" : "#f5e6cc", isCrit);

    if (e.hp <= 0) {
      const idx = enemies.indexOf(e);
      if (idx !== -1) enemies.splice(idx, 1);
      onEnemyKilled(e);
    }
  }

  function onEnemyKilled(e) {
    const p = PF.Player.state;
    const roll = Math.random();
    const rarity = e.isBoss ? "epic" : (roll < 0.2 ? "epic" : (roll < 0.55 ? "rare" : "common"));
    const pool = rarity === "epic" ? ["silver_bar", "whiskey", "ammo_rifle"] : (rarity === "rare" ? ["bandage", "ammo_shotgun", "oats"] : ["ammo_revolver", "coffee"]);
    lootBags.push({
      id: "bag_" + Math.random().toString(36).slice(2, 8),
      x: e.x, y: e.y,
      rarity,
      money: e.isBoss ? 120 : (8 + Math.floor(Math.random() * 16)),
      item: pool[Math.floor(Math.random() * pool.length)]
    });

    if (e.missionTag) {
      p.missionKills = (p.missionKills || 0) + 1;
      PF.Game.onMissionEnemyKilled(e.missionTag, e.isBoss);
    }
    if (e.bountyTag && p.activeBountyId === e.bountyTag) {
      p.bountyKills = (p.bountyKills || 0) + 1;
      const b = PF.BOUNTIES.find(x => x.id === e.bountyTag);
      const remainingBounty = enemies.filter(en => en.bountyTag === e.bountyTag).length;
      if (b && (p.bountyKills >= b.enemies || remainingBounty === 0)) {
        if (!p.completedBounties.includes(b.id)) p.completedBounties.push(b.id);
        p.activeBountyId = null;
        p.bountyKills = 0;
        p.money += b.rewardMoney;
        PF.Player.addHonor(b.honorReward);
        PF.Game.showToast(`⭐ ARANANLAR KONTRATI TAMAMLANDI: ${b.targetName} (+$${b.rewardMoney})`);
      }
    }
  }

  function damagePlayer(dmg) {
    const p = PF.Player.state;
    if (p.hp <= 0) return;
    const defMult = Math.max(0.65, 1 - (p.stats.dayaniklilik - 2) * 0.05);
    const actual = Math.max(2, Math.round(dmg * defMult));
    p.hp = Math.max(0, p.hp - actual);
    p.hitFlash = 0.2;
    addShake(7);
    spawnImpactFX(p.x, p.y - 10, "#d4332a", 6);
    spawnFloatText(p.x, p.y - 36, `-${actual}`, "#ff6659", false);
    if (p.hp <= 0) {
      PF.Game.onPlayerDeath();
    }
  }

  function update(dt) {
    if (hitstopTimer > 0) {
      hitstopTimer -= dt;
      return;
    }

    if (shakeMag > 0.1) {
      shakeMag *= Math.pow(0.02, dt);
      shakeX = (Math.random() * 2 - 1) * shakeMag;
      shakeY = (Math.random() * 2 - 1) * shakeMag;
    } else {
      shakeMag = 0; shakeX = 0; shakeY = 0;
    }

    const p = PF.Player.state;
    if (fireCooldown > 0) fireCooldown -= dt;

    if (reloading) {
      reloadTimer -= dt;
      if (reloadTimer <= 0) {
        reloading = false;
        const w = PF.WEAPONS[p.activeWeapon];
        const need = w.magSize - p.mag[w.id];
        const avail = p.ammo[w.ammoType] || 0;
        const take = Math.min(need, avail);
        p.mag[w.id] += take;
        p.ammo[w.ammoType] = avail - take;
      }
    }

    // MERMİLER (Alt adımlı çarpışma kontrolü ile duvar/tren delme bugı giderildi)
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      const totalStepX = b.vx * dt;
      const totalStepY = b.vy * dt;
      const moveDist = Math.hypot(totalStepX, totalStepY);
      const substeps = Math.max(1, Math.ceil(moveDist / 14));
      const sx = totalStepX / substeps;
      const sy = totalStepY / substeps;

      let removed = false;
      for (let st = 0; st < substeps; st++) {
        b.x += sx;
        b.y += sy;
        b.distLeft -= moveDist / substeps;

        if (b.distLeft <= 0 || PF.World.isSolidAt(b.x, b.y, 3)) {
          spawnImpactFX(b.x, b.y, "#d4c2a3", 4);
          bullets.splice(i, 1);
          removed = true;
          break;
        }

        if (b.fromPlayer) {
          for (let j = enemies.length - 1; j >= 0; j--) {
            const e = enemies[j];
            if (Math.hypot(e.x - b.x, (e.y - 12) - b.y) < 22) {
              const ang = Math.atan2(b.vy, b.vx);
              triggerHitstop(b.hitstop * (b.isCrit ? 1.4 : 1));
              damageEnemy(e, b.damage, b.isCrit, Math.cos(ang) * b.knockback, Math.sin(ang) * b.knockback);
              bullets.splice(i, 1);
              removed = true;
              break;
            }
          }
          if (removed) break;
        } else {
          if (Math.hypot(p.x - b.x, (p.y - 12) - b.y) < 18) {
            damagePlayer(b.damage);
            bullets.splice(i, 1);
            removed = true;
            break;
          }
        }
      }
      if (removed) continue;
    }

    // FİTİLLİ DİNAMİTLER
    for (let i = dynamites.length - 1; i >= 0; i--) {
      const d = dynamites[i];
      const nx = d.x + d.vx * dt;
      const ny = d.y + d.vy * dt;
      if (!PF.World.isSolidAt(nx, ny, 6)) {
        d.x = nx; d.y = ny;
      } else {
        d.vx *= -0.3; d.vy *= -0.3;
      }
      d.vx *= Math.pow(0.18, dt);
      d.vy *= Math.pow(0.18, dt);
      d.fuse -= dt;
      if (Math.random() < dt * 20) {
        particles.push({ x: d.x, y: d.y - 4, vx: (Math.random() - 0.5) * 40, vy: -30 - Math.random() * 30, size: 3, color: "#ffda55", life: 0.16, maxLife: 0.16, drag: 0.9 });
      }
      if (d.fuse <= 0) {
        explodeDynamite(d);
        dynamites.splice(i, 1);
      }
    }

    // DÜŞMAN YAPAY ZEKASI
    for (const e of enemies) {
      if (e.hitFlash > 0) e.hitFlash -= dt;
      if (e.recoil > 0) e.recoil = Math.max(0, e.recoil - dt * 28);
      if (e.bubbleTimer > 0) e.bubbleTimer -= dt;

      if (Math.abs(e.vx) > 2 || Math.abs(e.vy) > 2) {
        if (!PF.World.isSolidAt(e.x + e.vx * dt, e.y, 14)) e.x += e.vx * dt;
        if (!PF.World.isSolidAt(e.x, e.y + e.vy * dt, 14)) e.y += e.vy * dt;
        e.vx *= Math.pow(0.01, dt);
        e.vy *= Math.pow(0.01, dt);
      }

      const dx = p.x - e.x, dy = p.y - e.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 1400) continue;

      if (dist < 560) e.alerted = true;
      if (!e.alerted) continue;

      e.aimAngle = Math.atan2(dy, dx);

      e.barkTimer -= dt;
      if (e.barkTimer <= 0 && dist < 480) {
        e.barkTimer = 5 + Math.random() * 6;
        const pool = e.isBoss ? PF.BARKS.frost_duel : PF.BARKS.enemy_spot;
        e.bubble = pool[Math.floor(Math.random() * pool.length)];
        e.bubbleTimer = 2.6;
      }

      const desired = e.kind === "sniper" ? 360 : (e.kind === "gatling" ? 280 : 210);
      let moveX = 0, moveY = 0;
      if (dist > desired + 40) {
        moveX = dx / dist; moveY = dy / dist;
      } else if (dist < desired - 65) {
        moveX = -dx / dist; moveY = -dy / dist;
      } else {
        const strafe = (Math.floor(performance.now() / 1600) % 2 === 0 ? 1 : -1);
        moveX = (-dy / dist) * 0.55 * strafe;
        moveY = (dx / dist) * 0.55 * strafe;
      }

      const mx = moveX * e.speed * dt;
      const my = moveY * e.speed * dt;
      if (!PF.World.isSolidAt(e.x + mx, e.y, 14)) e.x += mx;
      if (!PF.World.isSolidAt(e.x, e.y + my, 14)) e.y += my;
      e.walkTimer += dt * 7;
      e.walkFrame = Math.floor(e.walkTimer) % 4;

      e.fireTimer -= dt;
      if (e.fireTimer <= 0 && dist < e.range && p.hp > 0) {
        e.fireTimer = e.fireRate * (0.85 + Math.random() * 0.35);
        e.recoil = 6;
        const spread = e.isBoss ? 0.06 : 0.14;
        const ang = e.aimAngle + (Math.random() - 0.5) * spread;
        const bSpd = e.isBoss ? 680 : 520;
        const sx = e.x + Math.cos(ang) * 22;
        const sy = e.y - 12 + Math.sin(ang) * 22;
        spawnMuzzleFX(sx, sy, ang, 5);
        PF.Audio.playGunshot(e.weaponId === "winchester" ? "winchester" : "schofield");
        bullets.push({
          x: sx, y: sy,
          vx: Math.cos(ang) * bSpd,
          vy: Math.sin(ang) * bSpd,
          fromPlayer: false,
          damage: e.damage,
          distLeft: e.range
        });
      }
    }

    // BOŞ MERMİ KOVANLARI
    for (let i = shells.length - 1; i >= 0; i--) {
      const sh = shells[i];
      sh.life -= dt;
      if (sh.life <= 0) { shells.splice(i, 1); continue; }
      if (sh.z > 0 || sh.vz > 0) {
        sh.x += sh.vx * dt;
        sh.y += sh.vy * dt;
        sh.vz -= 240 * dt;
        sh.z += sh.vz * dt;
        sh.rot += sh.vrot * dt;
        if (sh.z <= 0) {
          sh.z = 0;
          sh.vz = Math.abs(sh.vz) > 25 ? -sh.vz * 0.35 : 0;
          sh.vx *= 0.45; sh.vy *= 0.45; sh.vrot *= 0.4;
        }
      }
    }

    // PARÇACIKLAR & HASAR SAYILARI
    for (let i = particles.length - 1; i >= 0; i--) {
      const pt = particles[i];
      pt.x += pt.vx * dt; pt.y += pt.vy * dt;
      pt.vx *= Math.pow(pt.drag, dt * 10);
      pt.vy *= Math.pow(pt.drag, dt * 10);
      pt.life -= dt;
      if (pt.life <= 0) particles.splice(i, 1);
    }
    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.y += ft.vy * dt;
      ft.life -= dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }
  }

  function renderFloorEffects(ctx, camX, camY, vw, vh) {
    for (const sh of shells) {
      if (sh.x < camX - 20 || sh.x > camX + vw + 20 || sh.y < camY - 20 || sh.y > camY + vh + 20) continue;
      ctx.save();
      ctx.translate(sh.x, sh.y - sh.z);
      ctx.rotate(sh.rot);
      ctx.fillStyle = sh.color;
      ctx.fillRect(-3, -1.5, 6, 3);
      ctx.restore();
    }

    for (const bag of lootBags) {
      if (bag.x < camX - 40 || bag.x > camX + vw + 40 || bag.y < camY - 40 || bag.y > camY + vh + 40) continue;
      const col = PF.RARITY[bag.rarity].color;
      ctx.fillStyle = "rgba(0,0,0,0.35)";
      ctx.beginPath(); ctx.ellipse(bag.x, bag.y + 6, 11, 5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#5c3b20";
      ctx.fillRect(bag.x - 8, bag.y - 6, 16, 12);
      ctx.strokeStyle = col;
      ctx.lineWidth = 2;
      ctx.strokeRect(bag.x - 9, bag.y - 7, 18, 14);
    }
  }

  function renderProjectilesAndFX(ctx, camX, camY, vw, vh) {
    for (const b of bullets) {
      if (b.x < camX - 40 || b.x > camX + vw + 40 || b.y < camY - 40 || b.y > camY + vh + 40) continue;
      ctx.strokeStyle = b.fromPlayer ? "#fff09c" : "#ff7359";
      ctx.lineWidth = b.isCrit ? 3 : 2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * 0.022, b.y - b.vy * 0.022);
      ctx.stroke();
    }

    for (const d of dynamites) {
      ctx.fillStyle = "#c93226";
      ctx.fillRect(d.x - 6, d.y - 4, 12, 6);
      ctx.fillStyle = "#fff176";
      ctx.fillRect(d.x + 5, d.y - 6, 4, 4);
      ctx.strokeStyle = "rgba(255, 95, 45, 0.45)";
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(d.x, d.y, d.radius * (1 - d.fuse / 1.35), 0, Math.PI * 2); ctx.stroke();
    }

    for (const pt of particles) {
      if (pt.x < camX - 40 || pt.x > camX + vw + 40 || pt.y < camY - 40 || pt.y > camY + vh + 40) continue;
      ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
      ctx.fillStyle = pt.color;
      ctx.fillRect(pt.x - pt.size / 2, pt.y - pt.size / 2, pt.size, pt.size);
    }
    ctx.globalAlpha = 1;

    for (const ft of floatingTexts) {
      ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
      ctx.font = ft.isCrit ? "bold 15px Georgia" : "bold 12px Georgia";
      ctx.textAlign = "center";
      ctx.fillStyle = "#000";
      ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, ft.x, ft.y);
    }
    ctx.globalAlpha = 1;
  }

  return {
    enemies, bullets, dynamites, lootBags,
    get shakeX() { return shakeX; },
    get shakeY() { return shakeY; },
    get isReloading() { return reloading; },
    clearProjectiles,
    clearDynamic,
    removeBountyEnemies,
    spawnEnemy,
    playerShoot,
    startReload,
    switchWeapon,
    update,
    renderFloorEffects,
    renderProjectilesAndFX
  };
})();