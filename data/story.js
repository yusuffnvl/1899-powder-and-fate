/* ==========================================================================
   data/story.js — KARAKTERLER, 2 SEÇENEKLİ DİYALOGLAR, BAYRAKLAR VE 4 FİNAL
   ========================================================================== */
window.PF = window.PF || {};

PF.CHARACTERS = {
  martha: {
    id: "martha",
    name: "Martha Vance",
    role: "Kül Hattı Lideri • Eski Telgraf Şefi (47)",
    voice: "martha",
    appearance: {
      skin: "#d8ae8d", hairStyle: "bun", hairColor: "#635c59", beard: "none",
      hatStyle: "flat", hatColor: "#26211e", coatStyle: "duster", coatColor: "#30363d", bandanaColor: "#752520"
    }
  },
  tomasz: {
    id: "tomasz",
    name: "Tomasz Kowalski",
    role: "Patlayıcı Uzmanı • Eski Tünel Madencisi (39)",
    voice: "tomasz",
    appearance: {
      skin: "#dfb595", hairStyle: "short", hairColor: "#5e3e27", beard: "mustache",
      hatStyle: "bowler", hatColor: "#3a2b1e", coatStyle: "vest", coatColor: "#543a24", bandanaColor: "#9c6b2f"
    }
  },
  inez: {
    id: "inez",
    name: "Inez Delgado",
    role: "İzci & Keskin Nişancı • At Terbiyecisi (26)",
    voice: "inez",
    appearance: {
      skin: "#b9835e", hairStyle: "long", hairColor: "#1b1411", beard: "none",
      hatStyle: "sombrero", hatColor: "#4b3120", coatStyle: "poncho", coatColor: "#7d2c22", bandanaColor: "#d99d3b"
    }
  },
  gideon: {
    id: "gideon",
    name: "Gideon Mercer",
    role: "Cerrah & Sahtekâr • Eski Şirket Muhasebecisi (52)",
    voice: "gideon",
    appearance: {
      skin: "#e5c3a8", hairStyle: "parted", hairColor: "#9c948c", beard: "goatee",
      hatStyle: "bowler", hatColor: "#222126", coatStyle: "duster", coatColor: "#45403a", bandanaColor: "#3d5163"
    }
  },
  frost: {
    id: "frost",
    name: "Albay Harlan Frost",
    role: "CCTS Güvenlik & Genişleme Direktörü (51)",
    voice: "frost",
    appearance: {
      skin: "#d9b498", hairStyle: "short", hairColor: "#b8b4ae", beard: "full",
      hatStyle: "cavalry", hatColor: "#1e2430", coatStyle: "duster", coatColor: "#1d2533", bandanaColor: "#a6823c"
    }
  },
  gus: {
    id: "gus",
    name: "Tüccar Gus",
    role: "Oakhaven Genel Tedarik Dükkanı",
    voice: "elder",
    appearance: {
      skin: "#d8ae8d", hairStyle: "bald", hairColor: "#8c847c", beard: "full",
      hatStyle: "none", hatColor: "#3b2c1d", coatStyle: "vest", coatColor: "#5e462d", bandanaColor: "#49694b"
    }
  },
  cole: {
    id: "cole",
    name: "Seyis Cole",
    role: "Oakhaven Ahır & At Yetiştiricisi",
    voice: "male",
    appearance: {
      skin: "#a87450", hairStyle: "short", hairColor: "#211915", beard: "stubble",
      hatStyle: "cowboy", hatColor: "#5c4028", coatStyle: "vest", coatColor: "#3f2e22", bandanaColor: "#b03a2a"
    }
  },
  smuggler: {
    id: "smuggler",
    name: "Kör Vinnie (Karaborsa)",
    role: "Blackpine Kaçak Mühimmat Satıcısı",
    voice: "elder",
    appearance: {
      skin: "#c79978", hairStyle: "long", hairColor: "#352a24", beard: "goatee",
      hatStyle: "flat", hatColor: "#241d1a", coatStyle: "poncho", coatColor: "#2d332d", bandanaColor: "#591d1d"
    }
  },
  operator: {
    id: "operator",
    name: "Telgrafçı Silas",
    role: "Kör İstasyon Mors Operatörü",
    voice: "gideon",
    appearance: {
      skin: "#e1be9e", hairStyle: "parted", hairColor: "#59473a", beard: "mustache",
      hatStyle: "none", hatColor: "#2e241d", coatStyle: "vest", coatColor: "#38414a", bandanaColor: "#756547"
    }
  }
};

PF.BARKS = {
  caleb_reload: ["Şarjör!", "Bir saniye...", "Kovanlar sıkışıyor!"],
  caleb_kill: ["Biri eksildi.", "Buraya kadarmış.", "Barutun bitti."],
  caleb_horse: ["Sakin ol Kuzgun...", "Aferin oğlum.", "Hadi Kuzgun, fırtınayı yaralım."],
  enemy_spot: ["Kaçak göründü! Ateş!", "Albay'ın emri: Canlı bırakmayın!", "Siper alın!"],
  enemy_hit: ["Ah! Vuruldum!", "Lanet olsun!", "Geri çekilin!"],
  frost_duel: ["20. yüzyılın çivisini çakıyorum Vane!", "Eski Batı öldü!", "Bakalım hangimizin barutu kuru!"],
  civ_greet: ["Soğuk kemiklere işliyor yabancı.", "CCTS suyumuzu kesti, Allah belalarını versin.", "İyi günler kovboy.", "Oakhaven hâlâ ayakta.", "Kuzgun iyi at, gözün gibi bak."],
  civ_panic: ["SİLAH SESİ! KAÇIN!", "İMDAT! SİPER ALIN!", "ÇOCUKLARI İÇERİ ALIN!", "YİNE ŞİRKET ADAMLARI!"]
};

PF.DIALOGUES = {
  // ================= GÖREV 1: DONMUŞ TELGRAF =================
  m1_inez_rescue: {
    speaker: "inez",
    layer: "Katman 2 • Dinamik Tepki + Sentez",
    text: "Kızak çığın altında sıkışmıştı... O Demir Tel köpeklerini üstümüzden çekmeseydin Tomasz'la donacaktık. Sağ elin titriyor yabancı, ama nişanın şaşmıyor. Kül Hattı kampı kuzeydoğudaki eski bakır madeninde. Bizi takip et, Martha seni görmek isteyecektir.",
    choices: [
      {
        text: "Yaralı mısın? Bandajım var, önce kızağı toplayalım.",
        tag: "Merhamet (+10 Onur, +Inez Güveni)",
        tagClass: "mercy",
        effects: { honor: 10, flag: "m1_helped_inez", questStep: 2 },
        next: null
      },
      {
        text: "İyilik için yapmadım. Sıcak bir ateş ve mermi karşılığı buradayım.",
        tag: "Hayatta Kalma (-8 Onur, +$20)",
        tagClass: "survival",
        effects: { honor: -8, money: 20, flag: "m1_mercenary", questStep: 2 },
        next: null
      }
    ]
  },

  m1_martha_meet: {
    speaker: "martha",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Gaz lambasının sarı halesi altında donmuş parmaklarına ve seri numarası kazınmış altıpatlarına bakar.)\n\n\"Adını sormayacağım yabancı. Bu dağda geçmişi temiz olanlar ya toprakta yatıyor ya da şirkete vergi ödüyor. Sadece şunu bil: Burada kimse kahramanlık için tetik çekmez. CCTS, Oakhaven'ın suyunu ve tapularını çaldı. Yarın gece Blackpine Boğazı'ndaki gece trenini durduruyoruz. Var mısın?\"",
    choices: [
      {
        text: "Oakhaven halkı aç kalmasın. Trende yerimi alırım, yanıma Winchester'ı verin.",
        tag: "Merhamet (+8 Onur)",
        tagClass: "mercy",
        effects: { honor: 8, completeMission: "m1_frozen_wire" },
        next: null
      },
      {
        text: "Gümüş payım sağlamsa ve soru sorulmayacaksa varım.",
        tag: "Hayatta Kalma (-8 Onur, +$25)",
        tagClass: "survival",
        effects: { honor: -8, money: 25, completeMission: "m1_frozen_wire" },
        next: null
      }
    ]
  },

  // ================= GÖREV 2: DEMİR ATIN NABZI =================
  m2_martha_after_vault: {
    speaker: "martha",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "Caleb: \"Boş kâğıt için üç adam vurduk Martha.\"\n\nMartha: \"Boş değil. Üstünde Helena mührü var. Albay Harlan Frost, Oakhaven tapularını kasaba mahkemesinden kaçırıp eyalet başkentine götürüyor. Trendeki maaş gümüşü ve bu makbuz elimizde. Kondüktörü ne yaptın?\"",
    choices: [
      {
        text: "Kondüktörü bağlayıp bıraktım. Sivil kanı dökmeyeceğiz; gümüşü Oakhaven'a götürelim.",
        tag: "Merhamet (+15 Onur, Görev 5 Yardım Kilidi)",
        tagClass: "mercy",
        effects: { honor: 15, flag: "spared_conductor", completeMission: "m2_iron_horse" },
        next: null
      },
      {
        text: "Tanık bırakmadım ve gümüş kasasının tamamını süpürdüm. Bize silah lazım.",
        tag: "Hayatta Kalma (-18 Onur, +$90, Karaborsa Erişimi)",
        tagClass: "survival",
        effects: { honor: -18, money: 90, flag: "executed_guards", completeMission: "m2_iron_horse" },
        next: null
      }
    ]
  },

  // ================= GÖREV 3: OAKHAVEN'IN KÜLLERİ =================
  m3_tomasz_barn: {
    speaker: "tomasz",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Çatışma sonrası ahırın karanlığında, yerden alıp ona uzattığın yanık pirinç maden künyesini avucunda sıkar.)\n\n\"Kardeşim Marek'indi. 94'te Silver Creek'te şirket kırmacıları dinamit barakasını üstlerine kilitledi. O kapıyı dışarıdan sürgüleyen köpeğin yüzünü gören olmamış. Ama dünya küçük... Elbet bir kış gecesi aynı ateşe otururuz. Su vanasını açtın, Oakhaven nefes aldı. Trendeki gümüşü kasabaya mı dağıtalım?\"",
    choices: [
      {
        text: "Gümüşü Oakhaven ailelerine dağıt. Kızın Zofia'yı da şirket okulundan çıkaracağız Tomasz.",
        tag: "Merhamet (+15 Onur, Tomasz Güveni + Final Desteği)",
        tagClass: "mercy",
        effects: { honor: 15, flag: "shared_silver_town", flag2: "cared_for_zofia", item: "quest_marek_tag", completeMission: "m3_oakhaven_ashes" },
        next: null
      },
      {
        text: "Gümüş bize cephane ve dinamit olarak lazım. Duygusallık bu kışı çıkarmaz.",
        tag: "Hayatta Kalma (-15 Onur, +$75)",
        tagClass: "survival",
        effects: { honor: -15, money: 75, item: "quest_marek_tag", completeMission: "m3_oakhaven_ashes" },
        next: null
      }
    ]
  },

  // ================= GÖREV 4: ÇİFTE İZ (BÜYÜK SEÇİM 1) =================
  m4_inez_bridge: {
    speaker: "inez",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Kanyon rüzgârının uğultusu altında Inez tüfeğinin namlusunu yere indirip sana döner.)\n\n\"Dur Caleb! Martha bu köprüyü tamamen havaya uçurmamızı emretti. Ama alt geçitteki dar katır yolu benim sınır ötesindeki akrabalarımın tek kışlık erzak hattı! Köprü çökerse vadi kapanır, ailem açlıktan ölür. Martha senin için değil, kendi vicdanındaki kasaba için yakıyor bu köprüyü. Benim halkım o taşın altında kalırsa, Frost'tan ne farkınız kalır?\"",
    choices: [
      {
        text: "[BÜYÜK SEÇİM] Inez haklı. Köprüyü yıkmayacağız, yalnızca ray makasını sabote edelim.",
        tag: "BÜYÜK SEÇİM 1 • Merhamet (+20 Onur, Inez Sadık)",
        tagClass: "major",
        effects: { honor: 20, flag: "choice1_sabotage_switch", completeMission: "m4_split_tracks" },
        next: null
      },
      {
        text: "[BÜYÜK SEÇİM] Frost'un takviye trenini durdurmanın tek yolu bu. Köprüyü patlatıyoruz.",
        tag: "BÜYÜK SEÇİM 1 • Hayatta Kalma (-22 Onur, Inez Kopar)",
        tagClass: "major",
        effects: { honor: -22, flag: "choice1_blow_bridge", completeMission: "m4_split_tracks" },
        next: null
      }
    ]
  },

  // ================= GÖREV 5: KÖR İSTASYON =================
  m5_operator_reveal: {
    speaker: "operator",
    layer: "Katman 3 • Analog Piksel Sentez",
    text: "(Yanan telgraf odasında, kulakları çınlayan operatör kanlı masaya parmağıyla vurarak fısıldar.)\n\n\"Bizi kimse dışarıdan satmadı... Üç saat önce sizin kendi şifreli Mors anahtarınızla baskın saati iletildi. O ritmi nerede duysam tanırım: Kısa-kısa-uzun. Eski Western Union şefi Martha Vance'in el ayarı bu!\"",
    choices: [
      {
        text: "Hareket çizelgesini ver ve buradan sağ çık. Kimse seni görmedi.",
        tag: "Merhamet (+12 Onur)",
        tagClass: "mercy",
        effects: { honor: 12, flag: "spared_operator", completeMission: "m5_blind_station" },
        next: null
      },
      {
        text: "Kaçış rotasını ve tüm telgraf kayıtlarını sökül yoksa bu odadan çıkamazsın!",
        tag: "Hayatta Kalma (-18 Onur, +$50)",
        tagClass: "survival",
        effects: { honor: -18, money: 50, flag: "tortured_operator", completeMission: "m5_blind_station" },
        next: null
      }
    ]
  },

  // ================= GÖREV 6: SİYAH ANLAŞMA (TERS KÖŞE 1) =================
  m6_martha_betrayal: {
    speaker: "martha",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Eski Taş Kilise mihrabında, elinde Federal Savcı Arthur Hale'in mühürlü af belgesiyle namlunun ucunda durur; sesi hiç titremez.)\n\n\"Bana hain deme Caleb. Beş yıl sonra bu dağlarda ne sen kalacaksın ne de benim gibi bir ihtiyar. Ama Oakhaven'ın iki yüz çocuğu bu su tapusuyla yaşayacak. Kül Hattı'nın dört silahşorunu savcıya verip kasabayı kurtardım. Eski dünyayı gömmeden yenisini kurtaramazsın; kanunla barış yapılmaz, kanuna kurban verilir!\"",
    choices: [
      {
        text: "Tomasz'ı kampa yapılan baskında yakaladılar Martha! Savcı sana da ihanet edecek!",
        tag: "Merhamet (+10 Onur, Pusu Başlar)",
        tagClass: "mercy",
        effects: { honor: 10, flag: "twist1_revealed", questStep: 1 },
        next: null
      },
      {
        text: "Bizi sattığın an bu anlaşmayı kanla mühürledin. Kiliseden çıkıp Frost'u da seni de gömeceğim.",
        tag: "Hayatta Kalma (-10 Onur, Pusu Başlar)",
        tagClass: "survival",
        effects: { honor: -10, flag: "twist1_revealed", questStep: 1 },
        next: null
      }
    ]
  },

  // ================= GÖREV 7: 1894'ÜN HAYALETİ (TERS KÖŞE 2) =================
  m7_gideon_truth: {
    speaker: "gideon",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Zırhlı arşiv vagonunda 1894 Silver Creek telgrafını okurken yakasına yapıştığın Gideon titreyerek haykırır.)\n\n\"Kapıyı sen kilitledin Caleb, ben sadece kâğıdı imzaladım! Ama patlamayı senin kibritin değil, Frost'un tepeden ateşlediği nitrogliserin düzeneği yaptı! Marek kabloları görünce Frost onu vurdu! Martha seni kampa girdiğin ilk gece tanıdı... Affetmek için değil, 1894'ün günah keçisi olarak darağacına sürmek için tuttu! Ama bak — Savcı Hale Martha'yı da tutukladı ve şafakta Oakhaven'ı yıkma emri verdi!\"",
    choices: [
      {
        text: "Hâlâ hayattasın Gideon, çünkü Zofia'nın tahliye belgesine sahte mühür basacak tek kişi sensin. Fort Ironwood'a gidiyoruz!",
        tag: "Merhamet (+12 Onur, Gideon Yaşar — Gizli Final Şartı)",
        tagClass: "mercy",
        effects: { honor: 12, flag: "gideon_alive", flag2: "twist2_revealed", completeMission: "m7_ghost_of_94" },
        next: null
      },
      {
        text: "Benim hayatımı da Marek'in kanını da imzaladın. Ama önce Tomasz'ı kurtaracağız, hesabın sonra!",
        tag: "Hayatta Kalma (-10 Onur, Gideon Korkar)",
        tagClass: "survival",
        effects: { honor: -10, flag: "gideon_alive", flag2: "twist2_revealed", completeMission: "m7_ghost_of_94" },
        next: null
      }
    ]
  },

  // ================= GÖREV 8: BARUT VE İTİRAF (BÜYÜK SEÇİM 2) =================
  m8_tomasz_confession: {
    speaker: "tomasz",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Fort Ironwood cephaneliğinde, dışarıda Albay Frost'un yıkım lokomotifi buhar basarken Tomasz elindeki dinamiti bırakıp 1894 dosyasına ve gözlerinin içine bakar.)\n\n\"Kardeşim Marek'in adı o dosyada ne arıyor Caleb? Ve senin gerçek adın neden iki kere geçiyor? Bana bir kez olsun yalan söyleme... O gece dinamit barakasının kapısını dışarıdan sen mi kilitledin?\"",
    choices: [
      {
        text: "[BÜYÜK SEÇİM] Evet Tomasz... Frost fitili çekti, Gideon imzaladı ama ikramiye uğruna kapıyı kilitleyen bendim. Tetiği çekeceksen çek, ama önce Oakhaven'ı ve Zofia'yı kurtaralım.",
        tag: "BÜYÜK SEÇİM 2 • Tam İtiraf (+22 Onur, Gizli Final Yolu)",
        tagClass: "major",
        effects: { honor: 22, flag: "choice2_confessed", completeMission: "m8_powder_confession" },
        next: null
      },
      {
        text: "[BÜYÜK SEÇİM] Hayır! Hepsi Gideon ile Frost'un tuzağıydı, adımı dosyaya sahte olarak yazmışlar!",
        tag: "BÜYÜK SEÇİM 2 • Yalan (-28 Onur, Gideon Ölür!)",
        tagClass: "major",
        effects: { honor: -28, flag: "choice2_lied", removeFlag: "gideon_alive", completeMission: "m8_powder_confession" },
        next: null
      }
    ]
  },

  // ================= GÖREV 9: SON MAKAS (BÜYÜK SEÇİM 3 & FİNALLER) =================
  m9_frost_preduel: {
    speaker: "frost",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "(Çatırdamaya başlayan Bitterroot Viyadüğü'nün ortasında, trenin buharı fırtınaya karışırken Albay Harlan Frost silahını yavaşça çeker.)\n\n\"Bana canavar diyorsun Vane. Ben sadece yirminci yüzyılın çivisini çakıyorum. Sizler ise demirin altında kalan son pas lekelerisiniz. Bakalım hangimizin barutu daha kuru.\"",
    choices: [
      {
        text: "O pas lekesi seni 1894'ten beri bekliyor Frost. Çek silahını!",
        tag: "Son Düello Başlar",
        tagClass: "major",
        effects: { startFrostDuel: true },
        next: null
      },
      {
        text: "Yüzyılın demirle değil, insan kanıyla kuruluyor. Bu tren Oakhaven'a ulaşmayacak!",
        tag: "Merhamet (+8 Onur) • Son Düello",
        tagClass: "mercy",
        effects: { honor: 8, startFrostDuel: true },
        next: null
      }
    ]
  },

  m9_final_choice: {
    speaker: "martha",
    layer: "Katman 1 • Tam Seslendirme (Full VO)",
    text: "Köprü ayakları 60 saniye içinde çökecek! Albay Frost ağır yaralı halde yanan lokomotifte sıkıştı. Arka vagonda Oakhaven'ın tapuları, Zofia'nın tahliye belgeleri ve yaralı yoldaşların var; yan kasada ise CCTS'nin dev gümüş sandığı duruyor. Makas kolu sıkışmış durumda!",
    dynamicFinalChoices: true,
    choices: []
  },

  // ================= YAŞAYAN NPC & KAMP DİYALOGLARI =================
  camp_kuzgun_care: {
    speaker: "inez",
    layer: "Katman 2 • At Bağı Etkileşimi",
    text: "Kuzgun seni bekliyor Caleb. Alnındaki beyaz yıldız fırtınada bile parlıyor. Onu tımar edip yulaf verirsen aranızdaki bağ güçlenir — unutma, Seviye 4 'Tek Yürek' bağ olmadan yanan viyadüğü at sırtında geçemezsin.",
    choices: [
      {
        text: "Kuzgun'u tımar et, sakinleştir ve fısılda (+18 At Bağı, Tam At Dayanıklılığı)",
        tag: "At Bağı +18 (3dk Bekleme)",
        tagClass: "bond",
        cooldownKey: "camp_bond",
        cooldownSec: 180,
        effects: { horseBond: 18, healHorse: true },
        next: null
      },
      {
        text: "Şimdi yola devam etmeliyiz, eyerini sıkılaştır.",
        tag: "Kapat",
        tagClass: "mercy",
        effects: {},
        next: null
      }
    ]
  },

  living_martha: {
    speaker: "martha",
    layer: "Katman 3 • Analog Piksel Sentez",
    text: "Telgraf hatları hâlâ vızıldıyor. Her adımı planlı atmalıyız; duygular bizi mezara götürür, strateji ise Oakhaven'ı yaşatır. Aktif görevini [J] Günlüğü'nden takip et.",
    choices: [
      { text: "Kamp ateşinde biraz dinlen ve yaraları sar (Tam Can & Dayanıklılık)", tag: "Dinlen", tagClass: "mercy", effects: { restHeal: true }, next: null },
      { text: "Anlaşıldı, yola çıkıyorum.", tag: "Kapat", tagClass: "mercy", effects: {}, next: null }
    ]
  },

  living_tomasz: {
    speaker: "tomasz",
    layer: "Katman 3 • Analog Piksel Sentez",
    text: "Kızım Zofia'yı o şirket okulundan çıkarmadan gözüme uyku girmeyecek. Dinamite ihtiyacın olursa dikkatli kullan, fitil 1.35 saniyede patlar.",
    choices: [
      { text: "Senden biraz ekstra barut ve 1 dinamit alabilir miyim? ($25)", tag: "Dinamit Al", tagClass: "survival", effects: { buyQuickDynamite: true }, next: null },
      { text: "Zofia'yı kurtaracağız Tomasz, söz.", tag: "Merhamet (+3 Onur • Görev Başına 1x)", tagClass: "mercy", oncePerMissionKey: "tomasz_honor", effects: { honor: 3 }, next: null }
    ]
  },

  living_inez: {
    speaker: "inez",
    layer: "Katman 3 • Analog Piksel Sentez",
    text: "Bitterroot rüzgârı yön değiştirdi. Kuzgun'la ilgilenmeyi unutma; iyi bir at, bu dağlarda bir altıpatlardan daha çok hayat kurtarır.",
    choices: [
      { text: "Kuzgun için binicilik ipucu ver ve onu sakinleştir (+12 At Bağı)", tag: "At Bağı +12 • Görev Başına 1x", tagClass: "bond", oncePerMissionKey: "inez_bond", effects: { horseBond: 12, healHorse: true }, next: null },
      { text: "Gözün kanyon yollarında olsun Inez.", tag: "Kapat", tagClass: "mercy", effects: {}, next: null }
    ]
  },

  living_gideon: {
    speaker: "gideon",
    layer: "Katman 3 • Analog Piksel Sentez",
    text: "Bakın, teknik olarak ben bir cerrah ve muhasebeciyim, silahşor değil! Yaralandıysanız dikiş atabilirim ama lütfen etrafımda ateş etmeyin.",
    choices: [
      { text: "Yaralarımı sar Gideon (Tam Can Yenileme)", tag: "İyileş", tagClass: "mercy", effects: { restHeal: true }, next: null },
      { text: "Şifre defterini ve belgeleri gözün gibi koru.", tag: "Kapat", tagClass: "mercy", effects: {}, next: null }
    ]
  },

  living_operator: {
    speaker: "operator",
    layer: "Katman 3 • Analog Piksel Sentez",
    text: "Telgraf odası hâlâ barut ve yanık kokuyor... Hatları yeniden bağlamaya çalışıyorum. Albay Frost'un adamları dönmeden işini bitir kovboy.",
    choices: [
      { text: "Kendine dikkat et Silas, bu hatlar yakında özgür olacak.", tag: "Kapat", tagClass: "mercy", effects: {}, next: null }
    ]
  }
};

PF.ENDINGS = {
  secret_last_telegraph: {
    id: "secret_last_telegraph",
    tag: "GİZLİ / FEDAKÂRLIK FİNALİ — FİNAL 4",
    title: "SON TELGRAF",
    subtitle: "Yüksek Onur • Kuzgun Tek Yürek (Sv.4) • Tam İtiraf • Inez & Gideon Hayatta",
    body: "Köprü ayakları çökerken lokomotifin fren makası sıkıştı; biri dışarıda kalıp kolu mekanik olarak kilitlemezse zırhlı tren Oakhaven istasyonuna dalacaktı.\n\nCaleb, yaralı Tomasz'ı, Inez'i ve tapu ile Zofia'nın mühürlü tahliye belgelerini güvenli yakaya geçirdi. Son saniyede Kuzgun alevlerin arasından geri dönüp sahibinin yanında durdu. Caleb, 1894 Silver Creek gerçeğini ve tapuların kopyasını içeren mühürlü mektubu Kuzgun'un eyer çantasına bağladı, başını atının alnındaki beyaz yıldıza yaslayıp fısıldadı:\n\n\"Git oğlum... Eve git.\"\n\nKuzgun son bir sıçrayışla yanan boşluğu aşarken Caleb makas koluna asıldı. Zırhlı yıkım treni kanyona devrildi, Oakhaven kurtuldu.\n\nŞafak ışığı Oakhaven'ın karlı meydanına düşerken binicisiz, yeleleri is kokan Kuzgun yavaşça kasabaya girdi. Son karede, Oakhaven'ın onarılan telgraf direğinin dibinde Tomasz'ın küçük kızı Zofia, Kuzgun'un alnındaki beyaz yıldıza elini koydu. Rüzgârda telgraf tellerinden tek bir ince, berrak melodi yükseldi."
  },
  high_honor_spring: {
    id: "high_honor_spring",
    tag: "YÜKSEK ONUR FİNALİ — FİNAL 1",
    title: "KÜLÜN ÜSTÜNDE BAHAR",
    subtitle: "Merhamet Ekseni • Belgeler ve Müttefikler Kurtarıldı",
    body: "Caleb, ağır yaralı Albay Frost'u yanan lokomotifin içinde kendi kaderine bırakıp Oakhaven tapu sandığını ve yaralı Tomasz'ı son anda çöken köprüden çıkardı. Martha Vance, kendi ihanetinin kefareti olarak makas kolunu son saniyeye kadar tuttu ve trenle birlikte kanyona gömüldü.\n\nİlkbaharın ilk haftasında Oakhaven'da su kulesinin vanası yeniden açıldı. Tomasz, kızı Zofia ile istasyon platformunda sarıldı; Inez uzaktan eyer üstünde başıyla selam verip kanyona döndü.\n\nCaleb sağ elindeki barut yanığı titremesinin hâlâ geçmediğine baktı; altıpatlarını eski bir kuyu duvarının taşına bırakıp Kuzgun'un dizginini batıya, telgraf direklerinin henüz ulaşmadığı sislere doğru çevirdi."
  },
  low_honor_ghost: {
    id: "low_honor_ghost",
    tag: "DÜŞÜK ONUR FİNALİ — FİNAL 2",
    title: "DEMİR RAYLARIN HAYALETİ",
    subtitle: "Hayatta Kalma Ekseni • Frost İnfaz Edildi",
    body: "Caleb, dumanların arasında lokomotife yürüyüp Albay Harlan Frost'un kafasına son kurşunu sıktı. İntikam alındı; ama kaybedilen o saniyeler yüzünden Oakhaven'ın tapu sandığı trenle birlikte kanyonun derinliklerine uçtu.\n\nKöprü çökerken Caleb sağ kurtuldu; ancak şafakta CCTS muhafızları Oakhaven'ı zorla tahliye etti. Tomasz ya kanyonda kaldı ya da Caleb ile tüm bağını kopardı.\n\nAylar sonra, 1900 yılının ilk kışında yeni döşenmiş bir demiryolu istasyonunun duvarında soluk bir 'Ölü ya da Diri' ilanı rüzgârda sallanıyor. Trenin geçişini tepeden izleyen tek bir siyah silüet var: Caleb hayatta, cebi dolu ama yanında ne bir dost ne de dönebileceği bir kasaba kalmış."
  },
  betrayal_silver: {
    id: "betrayal_silver",
    tag: "İHANET / BENCİLLİK FİNALİ — FİNAL 3",
    title: "GÜMÜŞ VE SESSİZLİK",
    subtitle: "Ganimetle Kaçış • Herkes Geride Bırakıldı",
    body: "Caleb, yanan Bitterroot Viyadüğü'nde ne Oakhaven tapularını ne de yoldaşlarını umursadı. Kasa vagonundaki ağır CCTS gümüş çuvallarını sırtlayıp köprü çökmeden karşı yakaya geçti. Martha, Tomasz ve Oakhaven'ın geleceği buhar ve alevlerin içinde yok oldu.\n\nAylar sonra San Francisco limanına yakın lüks ama soğuk bir otel odasında, yeni bir takım elbise giymiş Caleb masadaki gümüş sikkelere ve yeni sahte pasaportuna bakıyor. Pencereden 1900'ün elektrikli sokak lambaları sızıyor. Masadaki gazetede küçük bir haber: 'Oakhaven Tasfiye Edildi — Eski Telgraf Hattı Kapatıldı.'\n\nCaleb gazetenin sayfasını çevirdi. Sağ eli artık titremiyordu — çünkü hissedecek hiçbir şeyi kalmamıştı."
  }
};