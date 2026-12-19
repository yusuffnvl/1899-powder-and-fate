/* ==========================================================================
   data/quests.js — 3 PERDE, 9 ANA GÖREV, YAN GÖREVLER VE ARANANLAR PANOSU
   ========================================================================== */
window.PF = window.PF || {};

PF.MAIN_QUESTS = [
  {
    id: "m1_frozen_wire",
    num: 1,
    act: "PERDE I — KATILIM VE GÜVEN",
    title: "Görev 1: Donmuş Telgraf",
    shortTitle: "Donmuş Telgraf",
    regionId: "bitterroot_pass",
    targetPos: { x: 1850, y: 2050 },
    turnInNpc: "martha",
    summary: "Kasım 1899 fırtınasında Demir Tel Muhafızları'ndan kaçarken çığ geçidinde sıkışan Inez Delgado ve Tomasz Kowalski'yi kurtar, Kül Hattı'nın terk edilmiş bakır madeni kampına ulaş.",
    objectives: [
      "Bitterroot Geçidi'ndeki Demir Tel Muhafızları devriyesini etkisiz hale getir (0/3).",
      "Kızak yanında sıkışan Inez Delgado ile konuş.",
      "Kül Hattı Maden Kampı'nda Martha Vance ile görüş."
    ],
    reward: { money: 35, unlockWeapons: ["winchester"] }
  },
  {
    id: "m2_iron_horse",
    num: 2,
    act: "PERDE I — KATILIM VE GÜVEN",
    title: "Görev 2: Demir Atın Nabzı",
    shortTitle: "Demir Atın Nabzı",
    regionId: "blackpine_gorge",
    targetPos: { x: 8400, y: 2800 },
    turnInNpc: "martha",
    summary: "Blackpine Boğazı'nda CCTS'nin gece trenini durdur, vagonlardaki muhafızları aş ve zırhlı posta vagonundaki kasayı aç.",
    objectives: [
      "Blackpine Boğazı demiryoluna git ve gece trenindeki CCTS muhafızlarını temizle (0/5).",
      "Zırhlı posta vagonundaki çelik kasayı [E] ile aç ve sevk makbuzunu al.",
      "Kül Hattı Kampı'nda veya vagon başında Martha Vance ile yüzleş."
    ],
    reward: { money: 65, unlockWeapons: ["shotgun"], item: "quest_helena_receipt" }
  },
  {
    id: "m3_oakhaven_ashes",
    num: 3,
    act: "PERDE I — KATILIM VE GÜVEN",
    title: "Görev 3: Oakhaven'ın Külleri",
    shortTitle: "Oakhaven'ın Külleri",
    regionId: "oakhaven",
    targetPos: { x: 5200, y: 5400 },
    turnInNpc: "tomasz",
    summary: "Susuz bırakılan Oakhaven kasabasına erzak götür, CCTS'nin kilitlediği su kulesinin vanasını aç, şifre defterini al ve Albay Frost'un müfrezesini püskürt.",
    objectives: [
      "Oakhaven Su Kulesi'ndeki muhafızları temizle ve vanayı [E] ile aç.",
      "Şerif bürosu yanındaki CCTS Şifre Defteri sandığını [E] ile al.",
      "Kasaba ahırında Tomasz Kowalski ile 1894 künyesi üzerine konuş."
    ],
    reward: { money: 70, unlockWeapons: ["dynamite"], item: "quest_cipher_book" }
  },
  {
    id: "m4_split_tracks",
    num: 4,
    act: "PERDE II — ÇATLAKLAR VE İHANET",
    title: "Görev 4: Çifte İz",
    shortTitle: "Çifte İz",
    regionId: "red_canyon",
    targetPos: { x: 6800, y: 9800 },
    turnInNpc: "inez",
    summary: "Kızıl Kanyon Köprüsü'nde Frost'un gözcülerini temizle ve 1. Büyük Seçim'le yüzleş: Köprüyü havaya uçurup Inez'in ailesinin kış hattını mı yok edeceksin, yoksa yalnızca ray makasını mı bozacaksın?",
    objectives: [
      "Kızıl Kanyon Köprüsü'ndeki Frost gözcülerini etkisiz hale getir (0/5).",
      "Köprü başındaki Inez Delgado ile konuş ve Büyük Seçim 1'i ver."
    ],
    reward: { money: 85 }
  },
  {
    id: "m5_blind_station",
    num: 5,
    act: "PERDE II — ÇATLAKLAR VE İHANET",
    title: "Görev 5: Kör İstasyon",
    shortTitle: "Kör İstasyon",
    regionId: "blind_station",
    targetPos: { x: 10800, y: 5400 },
    turnInNpc: "operator",
    summary: "CCTS'nin dağ eteğindeki aktarma telgraf istasyonuna baskın düzenle. İçerideki pusudan sağ çık ve baskını kimin ihbar ettiğini telgraf operatöründen öğren.",
    objectives: [
      "Kör Telgraf İstasyonu'ndaki pusu birliğini ortadan kaldır (0/6).",
      "Yaralı Telgraf Operatörü ile [E] konuşarak Mors ritminin sırrını öğren."
    ],
    reward: { money: 95 }
  },
  {
    id: "m6_black_charter",
    num: 6,
    act: "PERDE II — ÇATLAKLAR VE İHANET",
    title: "Görev 6: Siyah Anlaşma",
    shortTitle: "Siyah Anlaşma",
    regionId: "old_church",
    targetPos: { x: 3200, y: 10400 },
    turnInNpc: "martha_church",
    summary: "Ters Köşe 1: Gece karda bıraktığı izlerden Martha'yı Eski Taş Kilise'ye kadar takip et. Gizli federal anlaşmaya tanık ol ve kilise pususunu yararak sağ kurtul.",
    objectives: [
      "Eski Taş Kilise'de Martha Vance ile yüzleş (1. Büyük Ters Köşe).",
      "Kilise avlusunu saran Albay Frost'un pususunu kır (0/6)."
    ],
    reward: { money: 100 }
  },
  {
    id: "m7_ghost_of_94",
    num: 7,
    act: "PERDE III — HESAPLAŞMA VE KADER",
    title: "Görev 7: 1894'ün Hayaleti",
    shortTitle: "1894'ün Hayaleti",
    regionId: "silver_switch",
    targetPos: { x: 13200, y: 8400 },
    turnInNpc: "gideon_train",
    summary: "Ters Köşe 2: Gümüşpınar Makası'ndaki Helena Zırhlı Arşiv Treni'ne baskın yap, Gatling vagonunu sustur ve 1894 Silver Creek katliamının gerçek dosyasını ele geçir.",
    objectives: [
      "Zırhlı Arşiv Treni'ndeki muhafızları ve Gatling topçusunu etkisiz hale getir (0/6).",
      "Arşiv vagonundaki çelik kasayı [E] ile açıp 1894 Silver Creek dosyasını al.",
      "Vagonda köşeye sıkışan Gideon Mercer ile yüzleş."
    ],
    reward: { money: 120, item: "quest_silver_creek_file" }
  },
  {
    id: "m8_powder_confession",
    num: 8,
    act: "PERDE III — HESAPLAŞMA VE KADER",
    title: "Görev 8: Barut ve İtiraf",
    shortTitle: "Barut ve İtiraf",
    regionId: "fort_ironwood",
    targetPos: { x: 14800, y: 3000 },
    turnInNpc: "tomasz_fort",
    summary: "Şafaktan önce CCTS demiryolu kalesi Fort Ironwood'a sız, Tomasz ile Martha'yı hücreden kurtar ve cephanelikte 2. Büyük Seçim olan 1894 itirafıyla yüzleş.",
    objectives: [
      "Fort Ironwood garnizonunu temizle (0/7).",
      "Hücre kapısını [E] ile aç ve cephanelikte Tomasz Kowalski ile yüzleş (Büyük Seçim 2)."
    ],
    reward: { money: 140 }
  },
  {
    id: "m9_final_switch",
    num: 9,
    act: "PERDE III — HESAPLAŞMA VE KADER",
    title: "Görev 9: Son Makas",
    shortTitle: "Son Makas",
    regionId: "viaduct",
    targetPos: { x: 15200, y: 10800 },
    turnInNpc: "frost_boss",
    summary: "FİNAL: Şafak sökerken alevler içindeki Bitterroot Viyadüğü'nde Albay Harlan Frost'un zırhlı yıkım lokomotifini durdur, son düelloyu yap ve 3. Büyük Seçim ile kaderi mühürle.",
    objectives: [
      "Bitterroot Viyadüğü'ndeki Frost elit muhafızlarını etkisiz hale getir (0/4).",
      "Albay Harlan Frost'u son düelloda alt et.",
      "Çökmekte olan viyadük makasında [E] ile Son Karar'ı ver (4 Finalden biri)."
    ],
    reward: { money: 250, item: "quest_oakhaven_deeds" }
  }
];

PF.BOUNTIES = [
  {
    id: "bounty_red_jack",
    title: "Kızıl Jack'in Demir Çetesi",
    targetName: "Kızıl Jack",
    regionId: "red_canyon",
    pos: { x: 7500, y: 8300 },
    rewardMoney: 90,
    honorReward: 12,
    desc: "CCTS'nin eski taşeronu Kızıl Jack, Oakhaven posta arabalarını yağmalıyor. Kanyon kuzeyindeki kampta saklanıyor.",
    enemies: 4
  },
  {
    id: "bounty_black_spur",
    title: "Kara Mahmuz Keskin Nişancısı",
    targetName: "Tek Göz Silas",
    regionId: "old_church",
    pos: { x: 4300, y: 8900 },
    rewardMoney: 115,
    honorReward: 15,
    desc: "Kültepe yolundaki çiftçilere haraç kesen kaçak keskin nişancı. Ölü ya da diri yakalanması isteniyor.",
    enemies: 4
  },
  {
    id: "bounty_iron_warden",
    title: "Demir Tel Tahsildarı",
    targetName: "Yüzbaşı Vance-Kırıcı Pike",
    regionId: "silver_switch",
    pos: { x: 11900, y: 7400 },
    rewardMoney: 145,
    honorReward: 18,
    desc: "Gümüşpınar madencilerinin maaşlarına el koyan acımasız CCTS tahsildarı. Zırhlı muhafızlarla geziyor.",
    enemies: 5
  }
];

PF.SIDE_QUESTS = [
  {
    id: "side_oakhaven_meds",
    title: "Oakhaven'a İlaç Sandığı",
    giver: "gus",
    targetPos: { x: 6400, y: 6900 },
    rewardMoney: 55,
    honorReward: 15,
    desc: "Tüccar Gus'ın kırılan posta arabasındaki tıbbi kinin sandığını haydutların elinden kurtar."
  },
  {
    id: "side_kuzgun_oats",
    title: "Kışlık Yulaf Zulası",
    giver: "cole",
    targetPos: { x: 3900, y: 4200 },
    rewardMoney: 45,
    bondReward: 25,
    desc: "Seyis Cole, dağ patikasındaki gizli ahırda kalan yüksek kaliteli yulaf çuvallarını getirmeni istiyor."
  }
];