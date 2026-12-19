/* ==========================================================================
   js/world.js — 17.600 x 13.200 PX CHUNK_SIZE=800 DEV AÇIK DÜNYA MOTORU
   9 Bölge • Yaşayan Siviller • Gün/Gece Döngüsü • Fener/Duman/Akbaba • Yol Olayları
   ========================================================================== */
window.PF = window.PF || {};

PF.World = (function () {
  const WIDTH = 17600;
  const HEIGHT = 13200;
  const CHUNK_SIZE = 800;

  // 9 BENZERSİZ YERLEŞİM / BÖLGE (NDD İLE BİREBİR UYUMLU)
  const REGIONS = [
    { id: "bitterroot_pass", name: "Bitterroot Geçidi & Kül Hattı Kampı", x: 2400, y: 2400, r: 1700, biome: "snow", desc: "Kar fırtınalı geçit ve terk edilmiş bakır madeni sığınağı." },
    { id: "oakhaven",        name: "Oakhaven Kasabası",                    x: 5200, y: 5600, r: 1650, biome: "frontier", desc: "CCTS'nin suyunu kestiği direnişçi sınır kasabası. Dükkan, Ahır ve Arananlar Panosu." },
    { id: "blackpine_gorge", name: "Blackpine Boğazı & Eski İstasyon",     x: 8400, y: 2800, r: 1550, biome: "pine", desc: "Gece trenlerinin geçtiği çam kaplı demiryolu boğazı ve Karaborsa." },
    { id: "red_canyon",      name: "Kızıl Kanyon Köprüsü",                 x: 6800, y: 9800, r: 1700, biome: "canyon", desc: "Inez'in ailesinin kışlık katır yolunun geçtiği derin kızıl kanyon." },
    { id: "blind_station",   name: "Kör Telgraf İstasyonu",                x: 10800, y: 5400, r: 1450, biome: "foothills", desc: "CCTS'nin dağ eteğindeki aktarma telgraf merkezi." },
    { id: "old_church",      name: "Kültepe & Eski Taş Kilise",            x: 3200, y: 10400, r: 1550, biome: "ruins", desc: "Hayalet kasaba harabeleri ve kırık vitraylı taş kilise." },
    { id: "silver_switch",   name: "Gümüşpınar Makası (Arşiv Treni)",      x: 13200, y: 8400, r: 1600, biome: "mining", desc: "Helena Zırhlı Arşiv Treni'nin durakladığı gümüş maden hattı." },
    { id: "fort_ironwood",   name: "Fort Ironwood Kalesi",                 x: 14800, y: 3000, r: 1600, biome: "snow", desc: "CCTS'nin demiryolu kalesi, hücre bloğu ve cephaneliği." },
    { id: "viaduct",         name: "Bitterroot Viyadüğü (Altın Nehir)",    x: 15200, y: 10800, r: 1750, biome: "river", desc: "Altın Nehir üzerindeki dev ahşap tren viyadüğü. Son hesaplaşma." }
  ];

  // ANA YOLLAR (Kasabaları birbirine bağlar)
  const ROADS = [
    [{ x: 1600, y: 1800 }, { x: 2400, y: 2400 }, { x: 3800, y: 4000 }, { x: 5200, y: 5600 }],
    [{ x: 5200, y: 5600 }, { x: 7000, y: 4200 }, { x: 8400, y: 2800 }],
    [{ x: 5200, y: 5600 }, { x: 6000, y: 7800 }, { x: 6800, y: 9800 }],
    [{ x: 5200, y: 5600 }, { x: 4200, y: 8000 }, { x: 3200, y: 10400 }],
    [{ x: 5200, y: 5600 }, { x: 8200, y: 5500 }, { x: 10800, y: 5400 }],
    [{ x: 10800, y: 5400 }, { x: 12800, y: 4200 }, { x: 14800, y: 3000 }],
    [{ x: 10800, y: 5400 }, { x: 12000, y: 7000 }, { x: 13200, y: 8400 }, { x: 15200, y: 10800 }],
    [{ x: 6800, y: 9800 }, { x: 10200, y: 9600 }, { x: 13200, y: 8400 }]
  ];

  // DEMİRYOLU HATLARI
  const RAILS = [
    [{ x: 600, y: 2800 }, { x: 8400, y: 2800 }, { x: 14800, y: 2800 }, { x: 17200, y: 2800 }],
    [{ x: 13200, y: 2800 }, { x: 13200, y: 8400 }, { x: 15200, y: 10800 }, { x: 17200, y: 10800 }],
    [{ x: 4800, y: 9800 }, { x: 6800, y: 9800 }, { x: 13200, y: 8400 }]
  ];

  // ALTIN NEHİR (Güneydoğu köprülü nehir)
  const RIVER_POINTS = [
    { x: 14200, y: 7200 }, { x: 14700, y: 9200 }, { x: 15200, y: 10800 }, { x: 15600, y: 13200 }
  ];

  const buildings = [];
  const trains = [];
  const chests = [];
  const interactables = [];
  const campfires = [];
  const npcs = [];
  const civilians = [];
  const vultures = [];
  const tumbleweeds = [];
  const smokeParticles = [];
  const chunkCache = new Map();
  let discoveredRegions = new Set(["bitterroot_pass", "oakhaven"]);
  let timeOfDay = 15.5; // 0..24 (15:30 başlangıç)
  let encounterCooldown = 20;

  function seededRand(seed) {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return function () {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  }

  function getRegionAt(x, y) {
    let closest = REGIONS[0];
    let bestD = Infinity;
    for (const r of REGIONS) {
      const d = Math.hypot(x - r.x, y - r.y);
      if (d < r.r) return r;
      if (d < bestD) { bestD = d; closest = r; }
    }
    return bestD < 2600 ? closest : { id: "wild", name: "Bitterroot Vahşi Koridoru", biome: y < 4400 ? "snow" : (y > 8800 ? "canyon" : "frontier") };
  }

  function getSurfaceAt(x, y) {
    // Viyadük veya köprü üstü ahşap
    if (Math.hypot(x - 15200, y - 10800) < 420 || Math.hypot(x - 6800, y - 9800) < 260) return "wood";
    const reg = getRegionAt(x, y);
    if (reg.biome === "snow") return "snow";
    if (reg.biome === "canyon" || reg.biome === "mining" || reg.biome === "ruins") return "stone";
    return "dirt";
  }

  function initWorld() {
    buildings.length = 0;
    trains.length = 0;
    chests.length = 0;
    interactables.length = 0;
    campfires.length = 0;
    npcs.length = 0;
    civilians.length = 0;
    vultures.length = 0;
    tumbleweeds.length = 0;
    smokeParticles.length = 0;
    chunkCache.clear();
    discoveredRegions = new Set(["bitterroot_pass", "oakhaven"]);
    timeOfDay = 15.5;
    encounterCooldown = 20;

    // 1. KÜL HATTI MADEN KAMPI (2400, 2400)
    buildings.push({ x: 2280, y: 2140, w: 220, h: 120, kind: "mine", label: "KÜL HATTI MADENİ", solid: true });
    campfires.push({ x: 2400, y: 2430, label: "Kamp Ateşi (Dinlen & Kuzgun Bakımı)" });
    chests.push({ id: "c_camp_1", x: 2540, y: 2360, rarity: "rare", opened: false, loot: { money: 25, items: ["bandage", "oats", "ammo_revolver"] } });

    // 2. OAKHAVEN KASABASI (5200, 5600)
    buildings.push({ x: 4860, y: 5340, w: 180, h: 120, kind: "store", label: "TÜCCAR GUS", solid: true });
    buildings.push({ x: 5110, y: 5300, w: 210, h: 130, kind: "saloon", label: "OAKHAVEN SALOON", solid: true });
    buildings.push({ x: 5390, y: 5340, w: 170, h: 120, kind: "sheriff", label: "ŞERİF BÜROSU", solid: true });
    buildings.push({ x: 4860, y: 5720, w: 200, h: 125, kind: "stable", label: "SEYİS COLE AHIRI", solid: true });
    buildings.push({ x: 5180, y: 5750, w: 96, h: 110, kind: "water_tower", label: "SU KULESİ", solid: true });
    buildings.push({ x: 5390, y: 5720, w: 170, h: 120, kind: "house", label: "KASABA AHIRI", solid: true });
    campfires.push({ x: 5070, y: 5610, label: "Oakhaven Meydan Ateşi" });

    interactables.push(
      { id: "shop_gus", x: 4950, y: 5495, r: 64, type: "shop", label: "[E] Tüccar Gus'ın Dükkanı" },
      { id: "stable_cole", x: 4960, y: 5875, r: 64, type: "stable", label: "[E] Seyis Cole'un Ahırı (At Al / Bakım)" },
      { id: "bounty_board", x: 5475, y: 5485, r: 60, type: "bounty", label: "[E] Arananlar Panosu (Ödül Avı)" },
      { id: "oakhaven_valve", x: 5228, y: 5875, r: 65, type: "mission_obj", missionId: "m3_oakhaven_ashes", step: 0, label: "[E] Su Kulesi Vanasını Aç" },
      { id: "oakhaven_cipher", x: 5555, y: 5475, r: 64, type: "mission_obj", missionId: "m3_oakhaven_ashes", step: 1, label: "[E] CCTS Şifre Defterini Al" }
    );

    // 3. BLACKPINE BOĞAZI & GECE TRENİ (8400, 2800)
    buildings.push({ x: 8220, y: 2540, w: 190, h: 115, kind: "station", label: "ESKİ TREN İSTASYONU", solid: true });
    trains.push(
      { x: 8140, y: 2770, w: 160, h: 64, kind: "locomotive", solid: true },
      { x: 8310, y: 2770, w: 165, h: 64, kind: "vault", solid: true },
      { x: 8485, y: 2770, w: 160, h: 64, kind: "passenger", solid: true }
    );
    interactables.push(
      { id: "blackmarket_vinnie", x: 8315, y: 2680, r: 64, type: "blackmarket", label: "[E] Kör Vinnie (Karaborsa)" },
      { id: "m2_vault", x: 8392, y: 2855, r: 68, type: "mission_obj", missionId: "m2_iron_horse", step: 1, label: "[E] Zırhlı Posta Kasasını Patlat/Aç" }
    );

    // 4. KIZIL KANYON KÖPRÜSÜ (6800, 9800)
    buildings.push({ x: 6620, y: 9540, w: 130, h: 90, kind: "house", label: "KANYON GÖZCÜ KULÜBESİ", solid: true });
    campfires.push({ x: 6780, y: 9660, label: "Kanyon Gözetleme Ateşi" });

    // 5. KÖR TELGRAF İSTASYONU (10800, 5400)
    buildings.push({ x: 10680, y: 5240, w: 240, h: 145, kind: "station", label: "KÖR TELGRAF İSTASYONU", solid: true });

    // 6. KÜLTEPE & ESKİ TAŞ KİLİSE (3200, 10400)
    buildings.push({ x: 3110, y: 10180, w: 190, h: 165, kind: "church", label: "ESKİ TAŞ KİLİSE", solid: true });
    buildings.push({ x: 2860, y: 10340, w: 140, h: 100, kind: "house", label: "HARABE HAN", solid: true });
    campfires.push({ x: 3040, y: 10460, label: "Kültepe Ateşi" });

    // 7. GÜMÜŞPINAR MAKASI — HELENA ZIRHLI ARŞİV TRENİ (13200, 8400)
    buildings.push({ x: 12960, y: 8140, w: 180, h: 110, kind: "station", label: "GÜMÜŞPINAR MAKASI", solid: true });
    trains.push(
      { x: 13040, y: 8380, w: 160, h: 64, kind: "locomotive", solid: true },
      { x: 13210, y: 8380, w: 175, h: 64, kind: "vault", solid: true },
      { x: 13395, y: 8380, w: 160, h: 64, kind: "passenger", solid: true }
    );
    interactables.push(
      { id: "m7_archive_vault", x: 13295, y: 8465, r: 72, type: "mission_obj", missionId: "m7_ghost_of_94", step: 1, label: "[E] 1894 Arşiv Çelik Kasasını Aç" }
    );

    // 8. FORT IRONWOOD KALESİ (14800, 3000)
    buildings.push({ x: 14600, y: 2800, w: 220, h: 130, kind: "fort", label: "HÜCRE BLOĞU", solid: true });
    buildings.push({ x: 14880, y: 2800, w: 220, h: 130, kind: "fort", label: "CEPHANELİK", solid: true });
    buildings.push({ x: 14740, y: 3120, w: 180, h: 100, kind: "fort", label: "GÖZETLEME KULESİ", solid: true });
    interactables.push(
      { id: "m8_cell_door", x: 14710, y: 2960, r: 70, type: "mission_obj", missionId: "m8_powder_confession", step: 1, label: "[E] Hücreleri Aç ve Cephaneliğe Gir" }
    );

    // 9. BİTTERROOT VİYADÜĞÜ — FİNAL TRENİ (15200, 10800)
    trains.push(
      { x: 14980, y: 10760, w: 165, h: 66, kind: "locomotive", burning: true, solid: true },
      { x: 15155, y: 10760, w: 170, h: 66, kind: "vault", burning: true, solid: true },
      { x: 15335, y: 10760, w: 165, h: 66, kind: "passenger", burning: true, solid: true }
    );
    interactables.push(
      { id: "m9_final_switch_obj", x: 15240, y: 10855, r: 80, type: "mission_obj", missionId: "m9_final_switch", step: 2, label: "[E] Viyadük Son Makası — KADERİ BELİRLE" }
    );

    // AÇIK DÜNYA GANİMET SANDIKLARI & GİZLİ ZULALAR
    const stashSpots = [
      { id: "c_pass_1", x: 1750, y: 2220, rarity: "common", loot: { money: 18, items: ["bandage", "ammo_revolver"] } },
      { id: "c_oak_1", x: 5600, y: 5560, rarity: "rare", loot: { money: 35, items: ["whiskey", "oats", "ammo_rifle"] } },
      { id: "c_bp_1", x: 8660, y: 2660, rarity: "epic", loot: { money: 55, items: ["silver_bar", "ammo_shotgun", "ap_rounds"] } },
      { id: "c_canyon_1", x: 7040, y: 9920, rarity: "rare", loot: { money: 40, items: ["ammo_rifle", "bandage", "coffee"] } },
      { id: "c_blind_1", x: 10980, y: 5480, rarity: "rare", loot: { money: 45, items: ["silver_bar", "ammo_revolver"] } },
      { id: "c_church_1", x: 2940, y: 10490, rarity: "epic", loot: { money: 65, items: ["silver_bar", "ammo_dynamite", "whiskey"] } },
      { id: "c_silver_1", x: 13580, y: 8280, rarity: "epic", loot: { money: 70, items: ["silver_bar", "ap_rounds", "ammo_rifle"] } },
      { id: "c_fort_1", x: 15140, y: 2980, rarity: "epic", loot: { money: 85, items: ["ammo_dynamite", "bandage", "ap_rounds"] } },
      { id: "c_road_1", x: 3900, y: 4200, rarity: "rare", loot: { money: 30, items: ["oats", "oats", "brush"] } },
      { id: "c_road_2", x: 6400, y: 6900, rarity: "rare", loot: { money: 35, items: ["bandage", "bandage", "whiskey"] } }
    ];
    stashSpots.forEach(s => chests.push({ ...s, opened: false }));

    // ANA NPC'LER (Her zaman yaşayan, görev sonrası da etkileşimli!)
    npcs.push(
      { id: "martha", charId: "martha", x: 2360, y: 2370, homeX: 2360, homeY: 2370, role: "story" },
      { id: "tomasz", charId: "tomasz", x: 2470, y: 2390, homeX: 2470, homeY: 2390, role: "story" },
      { id: "inez",   charId: "inez",   x: 1850, y: 2050, homeX: 2320, homeY: 2450, role: "story" },
      { id: "gideon", charId: "gideon", x: 2440, y: 2480, homeX: 2440, homeY: 2480, role: "story" },
      { id: "gus",    charId: "gus",    x: 4950, y: 5478, homeX: 4950, homeY: 5478, role: "shop" },
      { id: "cole",   charId: "cole",   x: 4960, y: 5862, homeX: 4960, homeY: 5862, role: "stable" },
      { id: "smuggler", charId: "smuggler", x: 8315, y: 2670, homeX: 8315, homeY: 2670, role: "blackmarket" },
      { id: "operator", charId: "operator", x: 10800, y: 5420, homeX: 10800, homeY: 5420, role: "story" }
    );

    // YAŞAYAN KASABA SİVİLLERİ (Rutinli, sundurmada oturan, selam veren, silah sesinde panikleyen)
    const civColors = ["#6e4b32", "#475866", "#7a3b34", "#546348", "#6b5a42", "#4a3b4f"];
    const townCenters = [
      { x: 5200, y: 5580, count: 14 }, // Oakhaven
      { x: 8350, y: 2690, count: 4 },  // Blackpine
      { x: 13100, y: 8260, count: 4 }  // Gümüşpınar
    ];
    let cid = 0;
    for (const tc of townCenters) {
      for (let i = 0; i < tc.count; i++) {
        const ang = (i / tc.count) * Math.PI * 2;
        const dist = 90 + (i % 4) * 65;
        const cx = tc.x + Math.cos(ang) * dist;
        const cy = tc.y + Math.sin(ang) * dist;
        const isSitting = i % 3 === 0;
        civilians.push({
          id: "civ_" + (cid++),
          x: cx, y: cy,
          homeX: cx, homeY: cy,
          tx: cx, ty: cy,
          sitting: isSitting,
          panicTimer: 0,
          waitTimer: 1 + Math.random() * 4,
          walkFrame: 0, walkTimer: 0,
          aimAngle: Math.random() * Math.PI * 2,
          bubble: "", bubbleTimer: 0,
          appearance: {
            skin: i % 2 === 0 ? "#dbb596" : "#b88966",
            hairColor: "#2e2018",
            hatStyle: i % 2 === 0 ? "cowboy" : (i % 3 === 0 ? "bowler" : "none"),
            hatColor: "#3d2c1e",
            coatStyle: i % 2 === 0 ? "vest" : "duster",
            coatColor: civColors[i % civColors.length],
            bandanaColor: civColors[(i + 2) % civColors.length]
          }
        });
      }
    }

    // TEPEDEN UÇAN AKBABALAR
    for (let i = 0; i < 16; i++) {
      const r = REGIONS[i % REGIONS.length];
      vultures.push({
        cx: r.x + (Math.random() - 0.5) * 1400,
        cy: r.y + (Math.random() - 0.5) * 1400,
        radius: 130 + Math.random() * 140,
        angle: Math.random() * Math.PI * 2,
        speed: 0.4 + Math.random() * 0.35
      });
    }

    // YUVARLANAN ÇALILAR / KAR FIRTINASI PARÇACIKLARI
    for (let i = 0; i < 24; i++) {
      tumbleweeds.push({
        x: Math.random() * WIDTH,
        y: Math.random() * HEIGHT,
        vx: 38 + Math.random() * 44,
        vy: 8 + Math.random() * 16,
        rot: 0
      });
    }
  }

  // CHUNK_SIZE = 800 PROSEDÜREL ÇEVRE ÜRETİMİ (Viewport Culling)
  function getChunk(cx, cy) {
    const key = cx + "," + cy;
    if (chunkCache.has(key)) return chunkCache.get(key);

    const rng = seededRand((cx + 13) * 73856093 ^ (cy + 29) * 19349663);
    const x0 = cx * CHUNK_SIZE;
    const y0 = cy * CHUNK_SIZE;
    const centerReg = getRegionAt(x0 + CHUNK_SIZE / 2, y0 + CHUNK_SIZE / 2);
    const biome = centerReg.biome || "frontier";

    const props = [];
    const propCount = 16 + Math.floor(rng() * 12);

    for (let i = 0; i < propCount; i++) {
      const px = x0 + 30 + rng() * (CHUNK_SIZE - 60);
      const py = y0 + 30 + rng() * (CHUNK_SIZE - 60);

      // Binaların çok yakınına ağaç/kaya koyma
      let blocked = false;
      for (const b of buildings) {
        if (px > b.x - 50 && px < b.x + b.w + 50 && py > b.y - 50 && py < b.y + b.h + 60) {
          blocked = true; break;
        }
      }
      if (blocked) continue;

      const rVal = rng();
      let type = "bush";
      if (biome === "snow" || biome === "pine") {
        type = rVal < 0.52 ? "pine" : (rVal < 0.78 ? "rock" : (rVal < 0.90 ? "snowdrift" : "fence"));
      } else if (biome === "canyon" || biome === "ruins") {
        type = rVal < 0.36 ? "cactus" : (rVal < 0.72 ? "canyon_rock" : (rVal < 0.88 ? "bush" : "wagon_wreck"));
      } else {
        type = rVal < 0.32 ? "pine" : (rVal < 0.56 ? "bush" : (rVal < 0.76 ? "rock" : (rVal < 0.88 ? "fence" : (rVal < 0.94 ? "windmill" : "well"))));
      }
      props.push({ x: px, y: py, type, variant: Math.floor(rng() * 3), scale: 0.85 + rng() * 0.4 });
    }

    // Zemin renk lekeleri (piksel doku)
    const patches = [];
    for (let i = 0; i < 18; i++) {
      patches.push({
        x: x0 + rng() * CHUNK_SIZE,
        y: y0 + rng() * CHUNK_SIZE,
        w: 24 + rng() * 64,
        h: 14 + rng() * 36,
        shade: rng() > 0.5 ? 1 : -1
      });
    }

    const chunk = { cx, cy, biome, props, patches };
    chunkCache.set(key, chunk);
    return chunk;
  }

  function alertCivilians(x, y, radius) {
    for (const c of civilians) {
      const d = Math.hypot(c.x - x, c.y - y);
      if (d < radius) {
        c.panicTimer = 8 + Math.random() * 4;
        c.sitting = false;
        const ang = Math.atan2(c.y - y, c.x - x) + (Math.random() - 0.5) * 0.8;
        c.tx = c.x + Math.cos(ang) * 260;
        c.ty = c.y + Math.sin(ang) * 260;
        c.bubble = PF.BARKS.civ_panic[Math.floor(Math.random() * PF.BARKS.civ_panic.length)];
        c.bubbleTimer = 3.2;
      }
    }
  }

  function update(dt) {
    // Gün/Gece döngüsü (1 oyun saati ≈ 24 gerçek saniye)
    timeOfDay = (timeOfDay + dt * 0.042) % 24;

    const p = PF.Player.state;
    const reg = getRegionAt(p.x, p.y);
    if (reg.id !== "wild" && !discoveredRegions.has(reg.id)) {
      discoveredRegions.add(reg.id);
      PF.Game.showToast(`Yeni Bölge Keşfedildi: ${reg.name}`);
    }

    // Yaşayan sivilleri güncelle (sadece oyuncuya 1600px yakın olanlar)
    for (const c of civilians) {
      const distP = Math.hypot(c.x - p.x, c.y - p.y);
      if (distP > 1600) continue;

      if (c.bubbleTimer > 0) c.bubbleTimer -= dt;

      if (c.panicTimer > 0) {
        c.panicTimer -= dt;
        const dx = c.tx - c.x, dy = c.ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d > 8) {
          c.x += (dx / d) * 145 * dt;
          c.y += (dy / d) * 145 * dt;
          c.aimAngle = Math.atan2(dy, dx);
          c.walkTimer += dt * 10;
          c.walkFrame = Math.floor(c.walkTimer) % 4;
        }
      } else if (!c.sitting) {
        const dx = c.tx - c.x, dy = c.ty - c.y;
        const d = Math.hypot(dx, dy);
        if (d > 6) {
          c.x += (dx / d) * 48 * dt;
          c.y += (dy / d) * 48 * dt;
          c.aimAngle = Math.atan2(dy, dx);
          c.walkTimer += dt * 5;
          c.walkFrame = Math.floor(c.walkTimer) % 4;
        } else {
          c.waitTimer -= dt;
          if (c.waitTimer <= 0) {
            c.waitTimer = 2 + Math.random() * 5;
            c.tx = c.homeX + (Math.random() - 0.5) * 180;
            c.ty = c.homeY + (Math.random() - 0.5) * 150;
          }
        }
      }

      // Oyuncu yaklaşınca selam ver
      if (c.panicTimer <= 0 && distP < 120 && c.bubbleTimer <= 0 && Math.random() < dt * 0.28) {
        c.bubble = PF.BARKS.civ_greet[Math.floor(Math.random() * PF.BARKS.civ_greet.length)];
        c.bubbleTimer = 3.5;
      }
    }

    // Akbabalar
    for (const v of vultures) v.angle += v.speed * dt;

    // Yuvarlanan çalılar
    for (const t of tumbleweeds) {
      t.x = (t.x + t.vx * dt) % WIDTH;
      t.y = (t.y + t.vy * dt) % HEIGHT;
      t.rot += dt * 3;
    }

    // Baca / Kamp ateşi dumanları
    if (Math.random() < dt * 9) {
      for (const cf of campfires) {
        if (Math.hypot(cf.x - p.x, cf.y - p.y) < 1100) {
          smokeParticles.push({ x: cf.x + (Math.random() - 0.5) * 8, y: cf.y - 8, vy: -24 - Math.random() * 14, vx: 8 + Math.random() * 8, life: 1.8, maxLife: 1.8, size: 5 });
        }
      }
    }
    for (let i = smokeParticles.length - 1; i >= 0; i--) {
      const sp = smokeParticles[i];
      sp.x += sp.vx * dt;
      sp.y += sp.vy * dt;
      sp.size += dt * 5;
      sp.life -= dt;
      if (sp.life <= 0) smokeParticles.splice(i, 1);
    }

    // Kasabalar arası yollarda RASTGELE KARŞILAŞMALAR
    encounterCooldown -= dt;
    if (encounterCooldown <= 0 && reg.id === "wild" && PF.Combat.enemies.length < 4) {
      encounterCooldown = 38 + Math.random() * 25;
      spawnRoadEncounter(p.x, p.y);
    }
  }

  function spawnRoadEncounter(px, py) {
    const ang = Math.random() * Math.PI * 2;
    const ex = Math.max(400, Math.min(WIDTH - 400, px + Math.cos(ang) * 520));
    const ey = Math.max(400, Math.min(HEIGHT - 400, py + Math.sin(ang) * 520));
    const roll = Math.random();
    if (roll < 0.55) {
      PF.Game.showToast("⚠ YOL KARŞILAŞMASI: Haydut Pususu!");
      for (let i = 0; i < 3; i++) {
        PF.Combat.spawnEnemy({
          x: ex + (i - 1) * 48, y: ey + (i % 2) * 36,
          kind: "bandit", name: "Yol Haydutu", hp: 65, weaponId: i === 0 ? "shotgun" : "schofield"
        });
      }
    } else if (roll < 0.85) {
      PF.Game.showToast("⚠ YOL KARŞILAŞMASI: CCTS Demir Tel Devriyesi!");
      for (let i = 0; i < 3; i++) {
        PF.Combat.spawnEnemy({
          x: ex + (i - 1) * 50, y: ey,
          kind: "guard", name: "Demir Tel Muhafızı", hp: 78, weaponId: "winchester"
        });
      }
    } else {
      PF.Game.showToast("📦 YOL OLAYI: Terk edilmiş kırık posta arabası bulundu!");
      const safe = findSafePosNear(ex, ey, 20);
      chests.push({
        id: "dyn_wagon_" + Date.now(),
        x: safe.x, y: safe.y, rarity: "rare", opened: false,
        loot: { money: 35, items: ["bandage", "oats", "silver_bar"] }
      });
    }
  }

  function isSolidAt(x, y, radius) {
    if (x < 60 || y < 60 || x > WIDTH - 60 || y > HEIGHT - 60) return true;
    for (const b of buildings) {
      if (!b.solid) continue;
      if (x + radius > b.x && x - radius < b.x + b.w && y + radius > b.y + 18 && y - radius < b.y + b.h - 4) {
        return true;
      }
    }
    for (const t of trains) {
      if (!t.solid) continue;
      if (x + radius > t.x && x - radius < t.x + t.w && y + radius > t.y && y - radius < t.y + t.h) {
        return true;
      }
    }
    return false;
  }

  // Bir koordinat bina/tren içindeyse en yakın güvenli noktayı bulur (Hızlı seyahat & spawn kilidi önleyici)
  function findSafePosNear(x, y, radius) {
    radius = radius || 16;
    const cx = Math.max(80, Math.min(WIDTH - 80, x));
    const cy = Math.max(80, Math.min(HEIGHT - 80, y));
    if (!isSolidAt(cx, cy, radius)) return { x: cx, y: cy };
    for (let dist = 24; dist <= 320; dist += 24) {
      for (let i = 0; i < 16; i++) {
        const ang = (i / 16) * Math.PI * 2;
        const tx = Math.max(80, Math.min(WIDTH - 80, cx + Math.cos(ang) * dist));
        const ty = Math.max(80, Math.min(HEIGHT - 80, cy + Math.sin(ang) * dist));
        if (!isSolidAt(tx, ty, radius)) return { x: tx, y: ty };
      }
    }
    return { x: cx, y: cy };
  }

  // =========================================================================
  // RENDER: VIEWPORT CULLING (CHUNK_SIZE = 800) + DETAYLI ÇEVRE + GECE FENERİ
  // =========================================================================
  const BIOME_BG = {
    snow:      { base: "#c8d0d6", alt1: "#dde4ea", alt2: "#a8b3bc" },
    pine:      { base: "#6f7a58", alt1: "#7f8c64", alt2: "#5d6847" },
    frontier:  { base: "#9c8259", alt1: "#ad9267", alt2: "#876f4a" },
    canyon:    { base: "#a86240", alt1: "#bd724d", alt2: "#8f4f32" },
    foothills: { base: "#867b63", alt1: "#968a70", alt2: "#736852" },
    ruins:     { base: "#736a5c", alt1: "#827868", alt2: "#5e564a" },
    mining:    { base: "#787066", alt1: "#877f75", alt2: "#635c53" },
    river:     { base: "#8a7554", alt1: "#9c8561", alt2: "#736043" }
  };

  function drawProp(ctx, p, time) {
    const s = p.scale || 1;
    if (p.type === "pine") {
      ctx.fillStyle = "rgba(0,0,0,0.24)";
      ctx.beginPath(); ctx.ellipse(p.x, p.y + 8, 18 * s, 7 * s, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#4d321d"; ctx.fillRect(p.x - 4 * s, p.y - 8 * s, 8 * s, 18 * s);
      ctx.fillStyle = "#243d28";
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 44 * s); ctx.lineTo(p.x - 20 * s, p.y - 4 * s); ctx.lineTo(p.x + 20 * s, p.y - 4 * s); ctx.fill();
      ctx.fillStyle = "#2f4f34";
      ctx.beginPath(); ctx.moveTo(p.x, p.y - 52 * s); ctx.lineTo(p.x - 15 * s, p.y - 18 * s); ctx.lineTo(p.x + 15 * s, p.y - 18 * s); ctx.fill();
    } else if (p.type === "cactus") {
      ctx.fillStyle = "#346338";
      ctx.fillRect(p.x - 4, p.y - 26, 8, 28);
      ctx.fillRect(p.x - 12, p.y - 18, 8, 5);
      ctx.fillRect(p.x - 12, p.y - 26, 5, 10);
      ctx.fillRect(p.x + 4, p.y - 15, 8, 5);
      ctx.fillRect(p.x + 8, p.y - 23, 5, 10);
    } else if (p.type === "canyon_rock" || p.type === "rock") {
      ctx.fillStyle = p.type === "canyon_rock" ? "#7d3f26" : "#615b54";
      ctx.fillRect(p.x - 16 * s, p.y - 10 * s, 32 * s, 18 * s);
      ctx.fillStyle = p.type === "canyon_rock" ? "#9e5334" : "#7c756c";
      ctx.fillRect(p.x - 12 * s, p.y - 14 * s, 22 * s, 8 * s);
    } else if (p.type === "bush") {
      ctx.fillStyle = "#4d5934";
      ctx.fillRect(p.x - 10, p.y - 6, 20, 10);
      ctx.fillStyle = "#667545";
      ctx.fillRect(p.x - 6, p.y - 9, 12, 6);
    } else if (p.type === "snowdrift") {
      ctx.fillStyle = "#e6eef2";
      ctx.fillRect(p.x - 22, p.y - 6, 44, 10);
    } else if (p.type === "fence") {
      ctx.fillStyle = "#593b22";
      ctx.fillRect(p.x - 26, p.y - 10, 5, 16);
      ctx.fillRect(p.x, p.y - 10, 5, 16);
      ctx.fillRect(p.x + 26, p.y - 10, 5, 16);
      ctx.fillRect(p.x - 26, p.y - 6, 56, 3);
      ctx.fillRect(p.x - 26, p.y, 56, 3);
    } else if (p.type === "windmill") {
      ctx.fillStyle = "#593c24";
      ctx.fillRect(p.x - 8, p.y - 46, 5, 52);
      ctx.fillRect(p.x + 4, p.y - 46, 5, 52);
      ctx.save();
      ctx.translate(p.x, p.y - 46);
      ctx.rotate(time * 0.9);
      ctx.fillStyle = "#c9b38c";
      ctx.fillRect(-20, -3, 40, 6);
      ctx.fillRect(-3, -20, 6, 40);
      ctx.restore();
    } else if (p.type === "well") {
      ctx.fillStyle = "#6e685f";
      ctx.fillRect(p.x - 14, p.y - 6, 28, 16);
      ctx.fillStyle = "#223b54";
      ctx.fillRect(p.x - 10, p.y - 4, 20, 8);
      ctx.fillStyle = "#593b22";
      ctx.fillRect(p.x - 14, p.y - 24, 4, 20);
      ctx.fillRect(p.x + 10, p.y - 24, 4, 20);
      ctx.fillRect(p.x - 16, p.y - 28, 32, 6);
    } else if (p.type === "wagon_wreck") {
      ctx.fillStyle = "#5c3b20";
      ctx.fillRect(p.x - 24, p.y - 12, 48, 20);
      ctx.strokeStyle = "#362010";
      ctx.lineWidth = 3;
      ctx.beginPath(); ctx.arc(p.x - 16, p.y + 10, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(p.x + 16, p.y + 10, 9, 0, Math.PI * 2); ctx.stroke();
    }
  }

  function renderBackground(ctx, camX, camY, vw, vh, time) {
    const startCX = Math.max(0, Math.floor(camX / CHUNK_SIZE));
    const endCX = Math.min(Math.floor(WIDTH / CHUNK_SIZE), Math.floor((camX + vw) / CHUNK_SIZE));
    const startCY = Math.max(0, Math.floor(camY / CHUNK_SIZE));
    const endCY = Math.min(Math.floor(HEIGHT / CHUNK_SIZE), Math.floor((camY + vh) / CHUNK_SIZE));

    // 1. CHUNK ZEMİNİ
    for (let cy = startCY; cy <= endCY; cy++) {
      for (let cx = startCX; cx <= endCX; cx++) {
        const ch = getChunk(cx, cy);
        const pal = BIOME_BG[ch.biome] || BIOME_BG.frontier;
        ctx.fillStyle = pal.base;
        ctx.fillRect(cx * CHUNK_SIZE, cy * CHUNK_SIZE, CHUNK_SIZE + 1, CHUNK_SIZE + 1);
        for (const pt of ch.patches) {
          ctx.fillStyle = pt.shade > 0 ? pal.alt1 : pal.alt2;
          ctx.fillRect(pt.x, pt.y, pt.w, pt.h);
        }
      }
    }

    // 2. ALTIN NEHİR
    ctx.strokeStyle = "#2f5f7a";
    ctx.lineWidth = 170;
    ctx.lineCap = "round";
    ctx.beginPath();
    RIVER_POINTS.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
    ctx.stroke();
    ctx.strokeStyle = "#4881a1";
    ctx.lineWidth = 110;
    ctx.stroke();

    // 3. KIZIL KANYON KÖPRÜSÜ & BİTTERROOT VİYADÜĞÜ AHŞAP TABLASI
    ctx.fillStyle = "#5c3b20";
    ctx.fillRect(6520, 9760, 560, 88);
    ctx.fillRect(14880, 10735, 720, 118);
    // Köprü kalasları
    ctx.fillStyle = "#3a2312";
    for (let bx = 6530; bx < 7070; bx += 18) ctx.fillRect(bx, 9760, 4, 88);
    for (let bx = 14890; bx < 15590; bx += 18) ctx.fillRect(bx, 10735, 4, 118);

    // 4. ANA YOLLAR & TELGRAF DİREKLERİ/TELLERİ
    ctx.strokeStyle = "#7a6142";
    ctx.lineWidth = 54;
    ctx.lineJoin = "round";
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
    }
    ctx.strokeStyle = "#8c724f";
    ctx.lineWidth = 34;
    for (const road of ROADS) {
      ctx.beginPath();
      road.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
    }

    // 5. DEMİRYOLU RAYLARI & TRAVERSLER
    for (const rail of RAILS) {
      ctx.strokeStyle = "#3d2a1b";
      ctx.lineWidth = 22;
      ctx.setLineDash([6, 12]);
      ctx.beginPath();
      rail.forEach((pt, i) => i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y));
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = "#8d96a3";
      ctx.lineWidth = 4;
      ctx.stroke();
    }

    // 6. CHUNK ÇEVRE DETAYLARI (Viewport Culling)
    for (let cy = startCY; cy <= endCY; cy++) {
      for (let cx = startCX; cx <= endCX; cx++) {
        const ch = getChunk(cx, cy);
        for (const prop of ch.props) {
          if (prop.x < camX - 80 || prop.x > camX + vw + 80 || prop.y < camY - 80 || prop.y > camY + vh + 80) continue;
          drawProp(ctx, prop, time);
        }
      }
    }

    // 7. TELGRAF DİREKLERİ (Yol kenarlarında)
    ctx.strokeStyle = "rgba(35,28,22,0.5)";
    ctx.lineWidth = 1.2;
    for (const road of ROADS) {
      for (let i = 0; i < road.length - 1; i++) {
        const a = road[i], b = road[i + 1];
        if (Math.max(a.x, b.x) < camX - 200 || Math.min(a.x, b.x) > camX + vw + 200 ||
            Math.max(a.y, b.y) < camY - 200 || Math.min(a.y, b.y) > camY + vh + 200) continue;
        const steps = Math.max(1, Math.floor(Math.hypot(b.x - a.x, b.y - a.y) / 360));
        let prevX = null, prevY = null;
        for (let k = 0; k <= steps; k++) {
          const t = k / steps;
          const px = a.x + (b.x - a.x) * t + 36;
          const py = a.y + (b.y - a.y) * t - 32;
          if (px > camX - 60 && px < camX + vw + 60 && py > camY - 60 && py < camY + vh + 60) {
            ctx.fillStyle = "#47301e";
            ctx.fillRect(px - 2, py - 34, 4, 38);
            ctx.fillRect(px - 10, py - 28, 20, 3);
          }
          if (prevX !== null) {
            ctx.beginPath(); ctx.moveTo(prevX, prevY - 28); ctx.lineTo(px, py - 28); ctx.stroke();
          }
          prevX = px; prevY = py;
        }
      }
    }

    // 8. KAMP ATEŞLERİ & SANDIKLAR
    const isNight = timeOfDay < 6 || timeOfDay > 19.5;
    for (const cf of campfires) {
      if (cf.x < camX - 100 || cf.x > camX + vw + 100 || cf.y < camY - 100 || cf.y > camY + vh + 100) continue;
      ctx.fillStyle = "#3b2718";
      ctx.fillRect(cf.x - 12, cf.y - 4, 24, 8);
      ctx.fillStyle = "#ff6a22";
      const fl = Math.sin(time * 14 + cf.x) * 3;
      ctx.fillRect(cf.x - 6, cf.y - 12 + fl * 0.5, 12, 12);
      ctx.fillStyle = "#ffeb78";
      ctx.fillRect(cf.x - 3, cf.y - 9 + fl * 0.3, 6, 7);
      if (isNight) {
        const g = ctx.createRadialGradient(cf.x, cf.y, 10, cf.x, cf.y, 130);
        g.addColorStop(0, "rgba(255, 165, 65, 0.35)");
        g.addColorStop(1, "rgba(255, 165, 65, 0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(cf.x, cf.y, 130, 0, Math.PI * 2); ctx.fill();
      }
    }

    for (const ch of chests) {
      if (ch.x < camX - 60 || ch.x > camX + vw + 60 || ch.y < camY - 60 || ch.y > camY + vh + 60) continue;
      PF.PixelArt.drawChest(ctx, ch);
    }

    // 9. BİNALAR VE TRENLER
    for (const b of buildings) {
      if (b.x + b.w < camX - 80 || b.x > camX + vw + 80 || b.y + b.h < camY - 80 || b.y > camY + vh + 80) continue;
      PF.PixelArt.drawBuilding(ctx, b, isNight);
    }
    for (const tr of trains) {
      if (tr.x + tr.w < camX - 80 || tr.x > camX + vw + 80 || tr.y + tr.h < camY - 80 || tr.y > camY + vh + 80) continue;
      PF.PixelArt.drawTrainCar(ctx, tr, time);
    }
  }

  function renderAtmosphere(ctx, camX, camY, vw, vh, time) {
    // Dumanlar
    for (const sp of smokeParticles) {
      if (sp.x < camX - 40 || sp.x > camX + vw + 40 || sp.y < camY - 40 || sp.y > camY + vh + 40) continue;
      ctx.fillStyle = `rgba(210, 200, 190, ${(sp.life / sp.maxLife) * 0.35})`;
      ctx.beginPath(); ctx.arc(sp.x, sp.y, sp.size, 0, Math.PI * 2); ctx.fill();
    }

    // Yuvarlanan çalılar
    ctx.strokeStyle = "#5e4629";
    ctx.lineWidth = 2;
    for (const t of tumbleweeds) {
      if (t.x < camX - 40 || t.x > camX + vw + 40 || t.y < camY - 40 || t.y > camY + vh + 40) continue;
      ctx.save();
      ctx.translate(t.x, t.y);
      ctx.rotate(t.rot);
      ctx.beginPath(); ctx.arc(0, 0, 9, 0, Math.PI * 2); ctx.stroke();
      ctx.restore();
    }

    // Tepeden uçan akbabalar
    for (const v of vultures) {
      const vx = v.cx + Math.cos(v.angle) * v.radius;
      const vy = v.cy + Math.sin(v.angle) * v.radius;
      if (vx < camX - 60 || vx > camX + vw + 60 || vy < camY - 60 || vy > camY + vh + 60) continue;
      ctx.fillStyle = "rgba(0,0,0,0.22)";
      ctx.fillRect(vx - 10, vy + 40, 20, 4); // gölge
      ctx.strokeStyle = "#1c1511";
      ctx.lineWidth = 3;
      const flap = Math.sin(time * 5 + v.angle) * 4;
      ctx.beginPath();
      ctx.moveTo(vx - 14, vy + flap);
      ctx.lineTo(vx, vy);
      ctx.lineTo(vx + 14, vy + flap);
      ctx.stroke();
    }
  }

  function renderDayNightOverlay(ctx, vw, vh) {
    // Akşam/gece atmosfer filtresi
    let alpha = 0;
    let tint = "10, 14, 28";
    if (timeOfDay >= 19 || timeOfDay < 5.5) {
      alpha = 0.42;
    } else if (timeOfDay >= 17 && timeOfDay < 19) {
      const t = (timeOfDay - 17) / 2;
      alpha = t * 0.34;
      tint = "42, 20, 14"; // gün batımı kızıllığı
    } else if (timeOfDay >= 5.5 && timeOfDay < 7.5) {
      const t = 1 - (timeOfDay - 5.5) / 2;
      alpha = t * 0.36;
      tint = "30, 24, 38";
    }
    if (alpha > 0.01) {
      ctx.fillStyle = `rgba(${tint}, ${alpha.toFixed(3)})`;
      ctx.fillRect(0, 0, vw, vh);
    }
  }

  return {
    WIDTH, HEIGHT, CHUNK_SIZE,
    REGIONS, ROADS, RAILS,
    buildings, trains, chests, interactables, campfires, npcs, civilians,
    get discoveredRegions() { return discoveredRegions; },
    set discoveredRegions(v) { discoveredRegions = v; },
    get timeOfDay() { return timeOfDay; },
    set timeOfDay(v) { timeOfDay = v; },
    initWorld,
    getRegionAt,
    getSurfaceAt,
    alertCivilians,
    isSolidAt,
    findSafePosNear,
    update,
    renderBackground,
    renderAtmosphere,
    renderDayNightOverlay
  };
})();