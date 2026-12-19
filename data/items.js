/* ==========================================================================
   data/items.js — SİLAHLAR, EŞYALAR, AT IRKLARI VE EKONOMİ VERİLERİ
   ========================================================================== */
window.PF = window.PF || {};

PF.RARITY = {
  common: { id: "common", label: "Sıradan", color: "#d4cbbd", cls: "rarity-common" },
  rare:   { id: "rare",   label: "Nadir",   color: "#6bb2f2", cls: "rarity-rare" },
  epic:   { id: "epic",   label: "Destansı",color: "#e6a84c", cls: "rarity-epic" }
};

PF.WEAPONS = {
  schofield: {
    id: "schofield",
    slot: 1,
    name: "Altın Kabza Schofield Altıpatlar",
    shortName: "Altıpatlar",
    rarity: "rare",
    damage: 28,
    critChance: 0.20,
    fireRate: 0.34,
    reloadTime: 1.35,
    magSize: 6,
    pellets: 1,
    spread: 0.04,
    range: 520,
    bulletSpeed: 980,
    recoil: 6,
    shake: 4.5,
    hitstop: 0.032,
    ammoType: "revolver",
    desc: "Seri numarası kazınmış, pirinç kabzalı .45 Schofield altıpatlar. Yakın ve orta mesafede dengeli, hızlı doldurulur.",
    stats: { hasar: 62, hiz: 78, menzil: 65, isabet: 82 }
  },
  winchester: {
    id: "winchester",
    slot: 2,
    name: "Winchester 1894 Tüfeği",
    shortName: "Winchester",
    rarity: "epic",
    damage: 48,
    critChance: 0.32,
    fireRate: 0.62,
    reloadTime: 1.85,
    magSize: 8,
    pellets: 1,
    spread: 0.015,
    range: 820,
    bulletSpeed: 1280,
    recoil: 10,
    shake: 6.8,
    hitstop: 0.048,
    ammoType: "rifle",
    desc: "Kaldıraçlı (lever-action) 1894 model uzun namlulu tüfek. Kanyon ve tren çatışmalarında ölümcül keskinlik sağlar.",
    stats: { hasar: 88, hiz: 54, menzil: 96, isabet: 95 }
  },
  shotgun: {
    id: "shotgun",
    slot: 3,
    name: "5 Saçmalı Çifte Av Tüfeği",
    shortName: "Çifte",
    rarity: "rare",
    damage: 19,
    critChance: 0.14,
    fireRate: 0.78,
    reloadTime: 1.65,
    magSize: 2,
    pellets: 5,
    spread: 0.24,
    range: 340,
    bulletSpeed: 840,
    recoil: 15,
    shake: 10.5,
    hitstop: 0.062,
    ammoType: "shotgun",
    desc: "Her tetikte 5 ağır kurşun saçması fırlatan kısa namlulu çifte. Vagon içi ve yakın pusu çatışmalarında düşmanı savurur.",
    stats: { hasar: 95, hiz: 45, menzil: 38, isabet: 48 }
  },
  dynamite: {
    id: "dynamite",
    slot: 4,
    name: "Fitilli Dinamit",
    shortName: "Dinamit",
    rarity: "epic",
    damage: 115,
    critChance: 0.10,
    fireRate: 1.15,
    reloadTime: 0.5,
    magSize: 1,
    pellets: 1,
    spread: 0.02,
    range: 380,
    bulletSpeed: 420,
    recoil: 4,
    shake: 18,
    hitstop: 0.085,
    blastRadius: 145,
    fuseTime: 1.35,
    isThrowable: true,
    ammoType: "dynamite",
    desc: "Tomasz'ın el yapımı nitro-lokumu. Fitili ateşlenir, 1.35 saniye sonra geniş alanda barikatları ve düşman gruplarını dağıtır.",
    stats: { hasar: 100, hiz: 30, menzil: 52, isabet: 70 }
  }
};

PF.ITEMS = {
  bandage: {
    id: "bandage",
    name: "Temiz Bandaj",
    type: "consumable",
    rarity: "common",
    price: 12,
    heal: 42,
    desc: "Kanamayı durdurur ve +42 Can yeniler. Yaralandığında Kuzgun'a sararak bağı güçlendirebilirsin.",
    stats: { iyilestirme: 42 }
  },
  coffee: {
    id: "coffee",
    name: "Demli Kamp Kahvesi",
    type: "consumable",
    rarity: "common",
    price: 10,
    stamina: 100,
    heal: 15,
    desc: "Soğuk Montana gecesinde sinirleri toplar: +15 Can, tam Dayanıklılık ve geçici nişan dengesi.",
    stats: { enerji: 100, iyilestirme: 15 }
  },
  whiskey: {
    id: "whiskey",
    name: "Bitterroot Viskisi",
    type: "consumable",
    rarity: "rare",
    price: 22,
    heal: 30,
    steadyBonus: 18,
    desc: "Caleb'in sağ elindeki barut yanığı seğirmesini 18 saniyeliğine yatıştırır (+%20 kritik şansı) ve +30 Can verir.",
    stats: { iyilestirme: 30, odak: 80 }
  },
  oats: {
    id: "oats",
    name: "Yulaf Torbası",
    type: "horse_care",
    rarity: "common",
    price: 14,
    horseStamina: 100,
    bondGain: 16,
    desc: "Kuzgun'u besler, at dayanıklılığını tamamen doldurur ve At Bağını +16 artırır.",
    stats: { atEnerji: 100, bagArtisi: 16 }
  },
  brush: {
    id: "brush",
    name: "Tımar Fırçası & Yağ",
    type: "horse_care",
    rarity: "rare",
    price: 25,
    bondGain: 22,
    reusable: true,
    desc: "Çatışma sonrası barut isini temizlemek için kullanılır. At Bağını güçlendirir (tükenmez, bekleme süreli).",
    stats: { bagArtisi: 22 }
  },
  ammo_revolver: {
    id: "ammo_revolver",
    name: ".45 Altıpatlar Mermisi (x18)",
    type: "ammo",
    ammoType: "revolver",
    amount: 18,
    rarity: "common",
    price: 15,
    desc: "Schofield altıpatlar için 18 adet pirinç kovanlı mermi.",
    stats: { miktar: 18 }
  },
  ammo_rifle: {
    id: "ammo_rifle",
    name: ".30-30 Winchester Mermisi (x16)",
    type: "ammo",
    ammoType: "rifle",
    amount: 16,
    rarity: "rare",
    price: 24,
    desc: "Winchester 1894 için 16 adet yüksek hızlı tüfek mermisi.",
    stats: { miktar: 16 }
  },
  ammo_shotgun: {
    id: "ammo_shotgun",
    name: "12 Kalibre Av Fişeği (x10)",
    type: "ammo",
    ammoType: "shotgun",
    amount: 10,
    rarity: "common",
    price: 20,
    desc: "Çifte av tüfeği için 10 adet ağır saçmalı fişek.",
    stats: { miktar: 10 }
  },
  ammo_dynamite: {
    id: "ammo_dynamite",
    name: "Dinamit Lokumu (x2)",
    type: "ammo",
    ammoType: "dynamite",
    amount: 2,
    rarity: "epic",
    price: 40,
    desc: "Fitilli yüksek patlayıcı dinamit paketi (2 adet).",
    stats: { miktar: 2 }
  },
  ap_rounds: {
    id: "ap_rounds",
    name: "Zırh Delici Karaborsa Mermisi",
    type: "consumable",
    rarity: "epic",
    price: 55,
    damageBuff: 35,
    desc: "Karaborsadan temin edilen çelik çekirdekli mühimmat. 35 saniye boyunca tüm silah hasarını +%35 artırır.",
    stats: { hasarBonusu: 35 }
  },
  silver_bar: {
    id: "silver_bar",
    name: "CCTS Maaş Gümüşü",
    type: "treasure",
    rarity: "rare",
    price: 45,
    desc: "Continental Copper & Telegraph Syndicate damgalı gümüş külçe. Tüccar Gus'ta satılabilir.",
    stats: { deger: 45 }
  },
  // HİKÂYE EŞYALARI
  quest_helena_receipt: {
    id: "quest_helena_receipt",
    name: "Helena Mühürlü Sevk Makbuzu",
    type: "quest",
    rarity: "epic",
    price: 0,
    desc: "Gece treninin kasasından çıkan, Albay Harlan Frost'un demir mührünü taşıyan şifreli belge.",
    stats: { hikaye: 100 }
  },
  quest_marek_tag: {
    id: "quest_marek_tag",
    name: "1894 Silver Creek Yanık Künye",
    type: "quest",
    rarity: "epic",
    price: 0,
    desc: "Tomasz'ın kardeşi Marek Kowalski'ye ait pirinç maden künyesi. Üzerinde 1894 barut isi var.",
    stats: { hikaye: 100 }
  },
  quest_cipher_book: {
    id: "quest_cipher_book",
    name: "CCTS Telgraf Şifre Defteri",
    type: "quest",
    rarity: "rare",
    price: 0,
    desc: "Oakhaven şerif bürosundan kopyalanan demiryolu şifre anahtarı.",
    stats: { hikaye: 100 }
  },
  quest_silver_creek_file: {
    id: "quest_silver_creek_file",
    name: "1894 Silver Creek Sabotaj Dosyası",
    type: "quest",
    rarity: "epic",
    price: 0,
    desc: "Gideon Mercer'in imzasını ve Albay Frost'un uzaktan ateşleme emrini taşıyan orijinal gizli dosya.",
    stats: { hikaye: 100 }
  },
  quest_oakhaven_deeds: {
    id: "quest_oakhaven_deeds",
    name: "Oakhaven Tapuları & Zofia Tahliye Belgesi",
    type: "quest",
    rarity: "epic",
    price: 0,
    desc: "Oakhaven'ın su hakları, arazi tapuları ve Tomasz'ın kızı Zofia'nın yasal serbest bırakma mührü.",
    stats: { hikaye: 100 }
  }
};

PF.HORSES = {
  kuzgun: {
    id: "kuzgun",
    name: "Kuzgun (Doru Mustang)",
    rarity: "epic",
    coat: "#3b2316",
    mane: "#16100d",
    star: true,
    speed: 335,
    maxStamina: 120,
    bravery: 75,
    price: 0,
    desc: "Eski bir demiryolu yük atı damgası taşıyan, alnı beyaz yıldızlı koyu doru Mustang. Caleb'in tek gerçek dostu.",
    stats: { hiz: 78, dayaniklilik: 80, cesaret: 85 }
  },
  gece_arap: {
    id: "gece_arap",
    name: "Gece Arap (Siyah Safkan)",
    rarity: "epic",
    coat: "#1b191c",
    mane: "#0c0a0d",
    star: true,
    speed: 390,
    maxStamina: 155,
    bravery: 90,
    price: 180,
    desc: "Seyis Cole'un en hızlı biniti. Fırtınada rüzgârı yarar, uzun mesafe takiplerinde yorulmaz.",
    stats: { hiz: 96, dayaniklilik: 92, cesaret: 90 }
  },
  gumus_appaloosa: {
    id: "gumus_appaloosa",
    name: "Gümüş Appaloosa",
    rarity: "rare",
    coat: "#9a9590",
    mane: "#36312e",
    spotted: true,
    star: false,
    speed: 360,
    maxStamina: 145,
    bravery: 88,
    price: 120,
    desc: "Benekli kürkü ve sağlam toynaklarıyla kanyon patikalarında üstün denge ve yüksek dayanıklılık sunar.",
    stats: { hiz: 85, dayaniklilik: 90, cesaret: 88 }
  },
  demir_kir: {
    id: "demir_kir",
    name: "Demir Kır (Süvari Biniti)",
    rarity: "rare",
    coat: "#686d75",
    mane: "#26282c",
    star: false,
    speed: 350,
    maxStamina: 170,
    bravery: 98,
    price: 145,
    desc: "Eski süvari eğitimi almış iri savaş atı. Dinamit ve makineli tüfek ateşinde bile asla ürkmez.",
    stats: { hiz: 80, dayaniklilik: 98, cesaret: 98 }
  }
};

PF.BOND_LEVELS = [
  { level: 1, xp: 0,   name: "Mesafeli",  desc: "Temel komutlara uyar. Şiddetli çatışmada ürkebilir." },
  { level: 2, xp: 25,  name: "Güvenilir", desc: "Silah sesinde paniklemez; ıslıkla tehlikeli bölgeye hızla gelir." },
  { level: 3, xp: 60,  name: "Yoldaş",    desc: "Yaralandığında siper gibi yanında durur, alevli barikatlardan atlar." },
  { level: 4, xp: 100, name: "Tek Yürek", desc: "Yanan Viyadük'te alevlerin içinden geçer. Gizli Final 'Son Telgraf'ın anahtarıdır." }
];

PF.SHOP_STOCK = [
  "bandage", "coffee", "whiskey", "oats", "brush",
  "ammo_revolver", "ammo_rifle", "ammo_shotgun"
];

PF.BLACKMARKET_STOCK = [
  "ap_rounds", "ammo_dynamite", "ammo_rifle", "ammo_shotgun", "whiskey"
];
