/* ==========================================================================
   js/pixelArt.js — PROSEDÜREL PİKSEL-ART GRAFİK MOTORU
   40x58 Tam Boy Portreler • 4 Kare 3/4 Karakter/At Animasyonu • Silah/Eşya/Dünya
   ========================================================================== */
window.PF = window.PF || {};

PF.PixelArt = (function () {
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  function hexToRgb(hex) {
    if (!hex || hex[0] !== "#") return { r: 120, g: 90, b: 65 };
    const n = parseInt(hex.slice(1), 16);
    return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
  }

  function shade(hex, delta) {
    const c = hexToRgb(hex);
    const r = clamp(Math.round(c.r + delta), 0, 255);
    const g = clamp(Math.round(c.g + delta), 0, 255);
    const b = clamp(Math.round(c.b + delta), 0, 255);
    return `rgb(${r},${g},${b})`;
  }

  // Piksel ızgara yardımcı çizici
  function px(ctx, ox, oy, s, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(Math.floor(ox + x * s), Math.floor(oy + y * s), Math.ceil(w * s), Math.ceil(h * s));
  }

  // =========================================================================
  // 1. 40x58 TAM BOY NEFES ALMA ANİMASYONLU PİKSEL-ART PORTRE
  // =========================================================================
  function drawPortrait(ctx, app, pose, time, canvasW, canvasH) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, canvasW, canvasH);

    // Arka plan dokulu Western stüdyo ışığı
    const grad = ctx.createRadialGradient(canvasW * 0.5, canvasH * 0.45, 8, canvasW * 0.5, canvasH * 0.5, canvasH * 0.65);
    grad.addColorStop(0, "#3b281c");
    grad.addColorStop(1, "#120c08");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasW, canvasH);

    const s = Math.floor(Math.min(canvasW / 40, canvasH / 58));
    const ox = Math.floor((canvasW - 40 * s) / 2);
    const oy = Math.floor((canvasH - 58 * s) / 2);

    const breath = Math.sin((time || 0) * 2.5) > 0.25 ? 1 : 0; // 1px nefes hareketi
    const skin = app.skin || "#d8ae8d";
    const skinD = shade(skin, -30);
    const skinL = shade(skin, 20);
    const hair = app.hairColor || "#35251a";
    const hairD = shade(hair, -25);
    const hat = app.hatColor || "#382519";
    const hatD = shade(hat, -32);
    const hatL = shade(hat, 22);
    const coat = app.coatColor || "#4b3222";
    const coatD = shade(coat, -32);
    const coatL = shade(coat, 24);
    const bandana = app.bandanaColor || "#a82923";
    const bandanaD = shade(bandana, -35);
    const pants = "#2d2a2e";
    const pantsD = "#1a181c";
    const boot = "#2e1c13";
    const bootL = "#4e3121";
    const shirt = "#dfd0b4";
    const shirtD = "#b3a184";

    // Zemin gölgesi
    px(ctx, ox, oy, s, 9, 53, 22, 3, "rgba(0,0,0,0.45)");

    // Omuzda tüfek arkada (pose === 'rifle')
    if (pose === "rifle") {
      // Namlu (omuz üstünden çapraz)
      for (let i = 0; i < 16; i++) {
        px(ctx, ox, oy, s, 27 + Math.floor(i * 0.5), 14 - Math.floor(i * 0.7) + breath, 2, 2, "#59606b");
        px(ctx, ox, oy, s, 28 + Math.floor(i * 0.5), 14 - Math.floor(i * 0.7) + breath, 1, 1, "#8d96a6");
      }
    }

    // ÇİZMELER VE MAHMUZLAR
    // Sol çizme
    px(ctx, ox, oy, s, 13, 46, 5, 7, boot);
    px(ctx, ox, oy, s, 12, 51, 6, 3, boot);
    px(ctx, ox, oy, s, 14, 47, 2, 4, bootL);
    px(ctx, ox, oy, s, 17, 52, 2, 1, "#c9a452"); // mahmuz
    // Sağ çizme
    px(ctx, ox, oy, s, 22, 46, 5, 7, boot);
    px(ctx, ox, oy, s, 22, 51, 6, 3, boot);
    px(ctx, ox, oy, s, 23, 47, 2, 4, bootL);
    px(ctx, ox, oy, s, 21, 52, 2, 1, "#c9a452"); // mahmuz

    // PANTOLON
    px(ctx, ox, oy, s, 13, 35, 6, 12, pants);
    px(ctx, ox, oy, s, 21, 35, 6, 12, pants);
    px(ctx, ox, oy, s, 14, 34, 12, 4, pants);
    px(ctx, ox, oy, s, 13, 36, 1, 10, pantsD);
    px(ctx, ox, oy, s, 26, 36, 1, 10, pantsD);

    // PALTO ETEĞİ (duster ise uzun)
    if (app.coatStyle === "duster") {
      px(ctx, ox, oy, s, 10, 33 + breath, 4, 15, coat);
      px(ctx, ox, oy, s, 10, 33 + breath, 1, 15, coatD);
      px(ctx, ox, oy, s, 26, 33 + breath, 4, 15, coat);
      px(ctx, ox, oy, s, 29, 33 + breath, 1, 15, coatD);
    }

    // ÇİFT TABANCA KEMERİ & KILIFLAR
    px(ctx, ox, oy, s, 12, 33 + breath, 16, 2, "#3a2214");
    px(ctx, ox, oy, s, 18, 33 + breath, 4, 2, "#d8ac4e"); // pirinç toka
    px(ctx, ox, oy, s, 19, 33 + breath, 2, 1, "#fff0a8");
    // Sol kılıf + fişekler
    px(ctx, ox, oy, s, 11, 35 + breath, 3, 6, "#2c190e");
    px(ctx, ox, oy, s, 14, 34 + breath, 1, 1, "#d9b04c");
    px(ctx, ox, oy, s, 16, 34 + breath, 1, 1, "#d9b04c");
    // Sağ kılıf
    px(ctx, ox, oy, s, 26, 35 + breath, 3, 6, "#2c190e");
    px(ctx, ox, oy, s, 24, 34 + breath, 1, 1, "#d9b04c");

    // GÖVDE (GÖMLEK + PALTO/YELEK/PANÇO)
    px(ctx, ox, oy, s, 14, 21 + breath, 12, 12, shirt);
    px(ctx, ox, oy, s, 19, 22 + breath, 2, 11, shirtD); // düğme hattı

    if (app.coatStyle === "poncho") {
      // Desenli panço
      px(ctx, ox, oy, s, 9, 20 + breath, 22, 12, coat);
      px(ctx, ox, oy, s, 11, 31 + breath, 18, 3, coat);
      px(ctx, ox, oy, s, 14, 34 + breath, 12, 2, coatD);
      // Geometrik Western şerit
      px(ctx, ox, oy, s, 10, 27 + breath, 20, 2, "#d8a84e");
      px(ctx, ox, oy, s, 11, 29 + breath, 18, 1, bandana);
      px(ctx, ox, oy, s, 9, 20 + breath, 22, 1, coatL);
    } else if (app.coatStyle === "vest") {
      // Deri yelek + gömlek kolları
      px(ctx, ox, oy, s, 13, 20 + breath, 5, 13, coat);
      px(ctx, ox, oy, s, 22, 20 + breath, 5, 13, coat);
      px(ctx, ox, oy, s, 13, 20 + breath, 1, 13, coatD);
      px(ctx, ox, oy, s, 26, 20 + breath, 1, 13, coatD);
      px(ctx, ox, oy, s, 17, 24 + breath, 1, 1, "#d9b04c");
      px(ctx, ox, oy, s, 17, 28 + breath, 1, 1, "#d9b04c");
      // Kollar (gömlek)
      px(ctx, ox, oy, s, 10, 21 + breath, 3, 12, shirt);
      px(ctx, ox, oy, s, 27, 21 + breath, 3, 12, shirt);
      px(ctx, ox, oy, s, 10, 21 + breath, 1, 12, shirtD);
    } else {
      // Uzun deri palto (duster)
      px(ctx, ox, oy, s, 10, 20 + breath, 7, 14, coat);
      px(ctx, ox, oy, s, 23, 20 + breath, 7, 14, coat);
      px(ctx, ox, oy, s, 11, 20 + breath, 2, 12, coatL); // omuz ışığı
      px(ctx, ox, oy, s, 16, 21 + breath, 2, 10, coatD); // yaka kıvrımı
      px(ctx, ox, oy, s, 22, 21 + breath, 2, 10, coatD);
      px(ctx, ox, oy, s, 10, 21 + breath, 1, 13, coatD);
      px(ctx, ox, oy, s, 29, 21 + breath, 1, 13, coatD);
    }

    // ELLER VE POZ SİLAHI
    if (pose === "pistol") {
      // Sol el kemer kenarında
      px(ctx, ox, oy, s, 10, 32 + breath, 3, 3, skin);
      // Sağ kol ileri/yana tabanca hazır
      px(ctx, ox, oy, s, 27, 25 + breath, 4, 4, app.coatStyle === "vest" ? shirt : coat);
      px(ctx, ox, oy, s, 29, 27 + breath, 3, 3, skin);
      // Altın kabza Schofield altıpatlar
      px(ctx, ox, oy, s, 30, 26 + breath, 2, 3, "#d6a442"); // altın kabza
      px(ctx, ox, oy, s, 31, 25 + breath, 6, 2, "#596370"); // namlu
      px(ctx, ox, oy, s, 32, 25 + breath, 4, 1, "#a0aab8"); // metal parlama
      px(ctx, ox, oy, s, 31, 27 + breath, 2, 1, "#3c434d"); // tambur
    } else {
      // Tüfek Omuzda pozu
      px(ctx, ox, oy, s, 10, 32 + breath, 3, 3, skin);
      px(ctx, ox, oy, s, 26, 22 + breath, 4, 5, app.coatStyle === "vest" ? shirt : coat);
      px(ctx, ox, oy, s, 25, 23 + breath, 3, 3, skin);
      // Ahşap dipçik omuz/göğüs hattında
      px(ctx, ox, oy, s, 23, 22 + breath, 5, 3, "#7a4424");
      px(ctx, ox, oy, s, 24, 21 + breath, 4, 1, "#a66338");
      px(ctx, ox, oy, s, 26, 18 + breath, 3, 4, "#575f6b"); // mekanizma
      px(ctx, ox, oy, s, 27, 19 + breath, 1, 2, "#d8ac4e"); // pirinç kasa
    }

    // BANDANA (BOYNUNDA)
    px(ctx, ox, oy, s, 15, 19 + breath, 10, 3, bandana);
    px(ctx, ox, oy, s, 17, 22 + breath, 6, 2, bandana);
    px(ctx, ox, oy, s, 18, 24 + breath, 4, 1, bandanaD);
    px(ctx, ox, oy, s, 16, 20 + breath, 8, 1, shade(bandana, 25));

    // BOYUN VE KAFA
    px(ctx, ox, oy, s, 18, 17 + breath, 4, 3, skinD);
    px(ctx, ox, oy, s, 15, 10 + breath, 10, 9, skin);
    px(ctx, ox, oy, s, 15, 10 + breath, 10, 2, skinD); // şapka gölgesi
    px(ctx, ox, oy, s, 16, 13 + breath, 2, 2, skinL);  // elmacık ışığı
    px(ctx, ox, oy, s, 22, 13 + breath, 2, 2, skinL);

    // GÖZLER VE KAŞLAR
    px(ctx, ox, oy, s, 17, 13 + breath, 2, 1, "#1e1612");
    px(ctx, ox, oy, s, 21, 13 + breath, 2, 1, "#1e1612");
    px(ctx, ox, oy, s, 17, 12 + breath, 2, 1, hairD);
    px(ctx, ox, oy, s, 21, 12 + breath, 2, 1, hairD);

    // SAÇ STİLLERİ
    if (app.hairStyle === "long") {
      px(ctx, ox, oy, s, 13, 11 + breath, 2, 9, hair);
      px(ctx, ox, oy, s, 25, 11 + breath, 2, 9, hair);
    } else if (app.hairStyle === "bun") {
      px(ctx, ox, oy, s, 14, 11 + breath, 1, 5, hair);
      px(ctx, ox, oy, s, 25, 11 + breath, 3, 4, hairD);
    } else if (app.hairStyle !== "bald") {
      px(ctx, ox, oy, s, 14, 10 + breath, 1, 4, hair);
      px(ctx, ox, oy, s, 25, 10 + breath, 1, 4, hair);
      if (app.hatStyle === "none") {
        px(ctx, ox, oy, s, 15, 8 + breath, 10, 3, hair);
      }
    }

    // SAKAL / BIYIK
    if (app.beard === "stubble") {
      px(ctx, ox, oy, s, 16, 16 + breath, 8, 3, "rgba(40,28,20,0.35)");
    } else if (app.beard === "mustache") {
      px(ctx, ox, oy, s, 17, 15 + breath, 6, 2, hair);
    } else if (app.beard === "goatee") {
      px(ctx, ox, oy, s, 17, 15 + breath, 6, 1, hair);
      px(ctx, ox, oy, s, 18, 17 + breath, 4, 3, hairD);
    } else if (app.beard === "full") {
      px(ctx, ox, oy, s, 15, 15 + breath, 10, 4, hair);
      px(ctx, ox, oy, s, 16, 18 + breath, 8, 2, hairD);
    }

    // ŞAPKA MODELLERİ (GÖLGELENDİRMELİ)
    if (app.hatStyle !== "none") {
      if (app.hatStyle === "bowler") {
        px(ctx, ox, oy, s, 13, 9 + breath, 14, 2, hatD);
        px(ctx, ox, oy, s, 15, 5 + breath, 10, 5, hat);
        px(ctx, ox, oy, s, 16, 5 + breath, 8, 2, hatL);
        px(ctx, ox, oy, s, 15, 8 + breath, 10, 1, "#261a12");
      } else if (app.hatStyle === "sombrero") {
        px(ctx, ox, oy, s, 8, 9 + breath, 24, 2, hat);
        px(ctx, ox, oy, s, 9, 10 + breath, 22, 1, "#d9a745");
        px(ctx, ox, oy, s, 15, 4 + breath, 10, 5, hat);
        px(ctx, ox, oy, s, 16, 4 + breath, 8, 2, hatL);
      } else if (app.hatStyle === "cavalry") {
        px(ctx, ox, oy, s, 10, 9 + breath, 20, 2, hatD);
        px(ctx, ox, oy, s, 14, 4 + breath, 12, 6, hat);
        px(ctx, ox, oy, s, 14, 8 + breath, 12, 1, "#e5b85c"); // süvari altın şeridi
        px(ctx, ox, oy, s, 19, 6 + breath, 2, 2, "#e5b85c");   // amblem
      } else if (app.hatStyle === "flat") {
        px(ctx, ox, oy, s, 10, 9 + breath, 20, 2, hatD);
        px(ctx, ox, oy, s, 14, 6 + breath, 12, 4, hat);
        px(ctx, ox, oy, s, 14, 6 + breath, 12, 1, hatL);
        px(ctx, ox, oy, s, 14, 8 + breath, 12, 1, bandana);
      } else {
        // Klasik Kovboy Şapkası
        px(ctx, ox, oy, s, 9, 9 + breath, 22, 2, hatD);
        px(ctx, ox, oy, s, 10, 8 + breath, 20, 2, hat);
        px(ctx, ox, oy, s, 14, 4 + breath, 12, 5, hat);
        px(ctx, ox, oy, s, 15, 4 + breath, 4, 2, hatL);
        px(ctx, ox, oy, s, 21, 4 + breath, 4, 2, hatL);
        px(ctx, ox, oy, s, 19, 4 + breath, 2, 2, hatD); // orta oyuk
        px(ctx, ox, oy, s, 14, 8 + breath, 12, 1, "#b88a44"); // şapka bandı
      }
    }
  }

  // =========================================================================
  // 2. 3/4 ÜSTTEN GÖRÜNÜMLÜ 4 KARE ANİMASYONLU KARAKTER SPRITE
  // =========================================================================
  function drawTopDownChar(ctx, x, y, app, opts) {
    opts = opts || {};
    const walkFrame = opts.walkFrame || 0; // 0..3
    const moving = !!opts.moving;
    const aimAngle = opts.aimAngle != null ? opts.aimAngle : 0;
    const weaponId = opts.weaponId || "schofield";
    const scale = opts.scale || 2;
    const recoil = opts.recoil || 0;
    const flash = opts.hitFlash > 0;

    const s = scale;
    const ox = Math.floor(x - 10 * s);
    const oy = Math.floor(y - 20 * s);

    const skin = flash ? "#ffffff" : (app.skin || "#d8ae8d");
    const coat = flash ? "#ffd5c2" : (app.coatColor || "#4b3222");
    const coatD = shade(coat, -30);
    const coatL = shade(coat, 20);
    const hat = flash ? "#ffffff" : (app.hatColor || "#382519");
    const hatD = shade(hat, -30);
    const hatL = shade(hat, 22);
    const bandana = app.bandanaColor || "#a82923";

    // Zemin gölgesi
    ctx.fillStyle = "rgba(0,0,0,0.34)";
    ctx.beginPath();
    ctx.ellipse(x, y + 4 * s, 8 * s, 4 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    // 4 kare bacak animasyonu
    const stride = moving ? [0, 2, 0, -2][walkFrame % 4] : 0;
    const bob = moving ? [0, -1, 0, -1][walkFrame % 4] : 0;

    // Çizmeler
    px(ctx, ox, oy, s, 6, 18 + stride, 3, 5, "#2b1a10");
    px(ctx, ox, oy, s, 11, 18 - stride, 3, 5, "#2b1a10");
    px(ctx, ox, oy, s, 6, 17, 8, 3, "#262328"); // pantolon

    // Palto / Panço gövdesi
    px(ctx, ox, oy, s, 4, 9 + bob, 12, 10, coat);
    px(ctx, ox, oy, s, 4, 9 + bob, 2, 10, coatD);
    px(ctx, ox, oy, s, 14, 9 + bob, 2, 10, coatD);
    px(ctx, ox, oy, s, 6, 10 + bob, 8, 2, coatL);
    if (app.coatStyle === "poncho") {
      px(ctx, ox, oy, s, 5, 14 + bob, 10, 2, "#d8a84e");
    } else {
      // Kemer
      px(ctx, ox, oy, s, 5, 16 + bob, 10, 2, "#352012");
      px(ctx, ox, oy, s, 9, 16 + bob, 2, 2, "#d8ac4e");
    }

    // Bandana
    px(ctx, ox, oy, s, 6, 8 + bob, 8, 2, bandana);

    // Kafa
    px(ctx, ox, oy, s, 6, 3 + bob, 8, 6, skin);
    const facingLeft = Math.cos(aimAngle) < 0;
    // Gözler
    if (Math.sin(aimAngle) > -0.65) {
      const ex = facingLeft ? 7 : 8;
      px(ctx, ox, oy, s, ex, 6 + bob, 1, 1, "#1a120e");
      px(ctx, ox, oy, s, ex + 3, 6 + bob, 1, 1, "#1a120e");
    }

    // Şapka
    if (app.hatStyle !== "none") {
      px(ctx, ox, oy, s, 3, 2 + bob, 14, 3, hatD);
      px(ctx, ox, oy, s, 4, 1 + bob, 12, 3, hat);
      px(ctx, ox, oy, s, 6, -1 + bob, 8, 3, hatL);
      px(ctx, ox, oy, s, 6, 2 + bob, 8, 1, app.hatStyle === "cavalry" ? "#e5b85c" : "#b88a44");
    } else {
      px(ctx, ox, oy, s, 6, 2 + bob, 8, 2, app.hairColor || "#35251a");
    }

    // ELDEKİ DETAYLI SİLAH (Nişan açısına döner)
    if (weaponId && weaponId !== "none") {
      ctx.save();
      ctx.translate(x, y - 6 * s + bob * s);
      ctx.rotate(aimAngle);
      const rx = -recoil;
      if (weaponId === "schofield") {
        // El + Altın Kabza Schofield
        ctx.fillStyle = skin;
        ctx.fillRect(6 + rx, -2, 5, 5);
        ctx.fillStyle = "#d9a841"; // altın kabza
        ctx.fillRect(9 + rx, 0, 4, 4);
        ctx.fillStyle = "#5b6573"; // namlu
        ctx.fillRect(11 + rx, -2, 12, 3);
        ctx.fillStyle = "#a9b3c2"; // parlama
        ctx.fillRect(12 + rx, -2, 10, 1);
      } else if (weaponId === "winchester") {
        // Uzun Winchester 1894
        ctx.fillStyle = "#7a4424"; // ahşap dipçik
        ctx.fillRect(2 + rx, -2, 11, 4);
        ctx.fillStyle = "#d9a841"; // pirinç mekanizma
        ctx.fillRect(12 + rx, -2, 5, 4);
        ctx.fillStyle = "#48515c"; // uzun namlu
        ctx.fillRect(17 + rx, -2, 17, 3);
        ctx.fillStyle = "#95a0b0";
        ctx.fillRect(17 + rx, -2, 15, 1);
        ctx.fillStyle = skin;
        ctx.fillRect(13 + rx, 1, 4, 4);
      } else if (weaponId === "shotgun") {
        // Çifte Av Tüfeği (kalın çift namlu)
        ctx.fillStyle = "#69381d";
        ctx.fillRect(2 + rx, -2, 9, 5);
        ctx.fillStyle = "#3f464f";
        ctx.fillRect(11 + rx, -3, 15, 5);
        ctx.fillStyle = "#8a94a3";
        ctx.fillRect(11 + rx, -3, 14, 1);
        ctx.fillRect(11 + rx, 0, 14, 1);
        ctx.fillStyle = skin;
        ctx.fillRect(12 + rx, 1, 4, 4);
      } else if (weaponId === "dynamite") {
        // Fitilli Kırmızı Dinamit Lokumu
        ctx.fillStyle = skin;
        ctx.fillRect(6 + rx, -2, 5, 5);
        ctx.fillStyle = "#c93226";
        ctx.fillRect(9 + rx, -4, 9, 5);
        ctx.fillStyle = "#222";
        ctx.fillRect(12 + rx, -4, 2, 5);
        ctx.fillStyle = "#e8c87d"; // fitil
        ctx.fillRect(18 + rx, -3, 4, 2);
        // Kıvılcım
        ctx.fillStyle = (Math.floor(performance.now() / 80) % 2 === 0) ? "#fff078" : "#ff6b2b";
        ctx.fillRect(21 + rx, -5, 4, 4);
      }
      ctx.restore();
    }
  }

  // =========================================================================
  // 3. 3/4 ÜSTTEN GÖRÜNÜMLÜ AT (KUZGUN VE DİĞER IRKLAR)
  // =========================================================================
  function drawHorse(ctx, x, y, horseData, opts) {
    opts = opts || {};
    const h = horseData || PF.HORSES.kuzgun;
    const facingLeft = opts.facingLeft;
    const moving = !!opts.moving;
    const walkFrame = opts.walkFrame || 0;
    const s = opts.scale || 2;

    const coat = h.coat || "#3b2316";
    const coatD = shade(coat, -24);
    const coatL = shade(coat, 24);
    const mane = h.mane || "#140e0b";

    // Gölge
    ctx.fillStyle = "rgba(0,0,0,0.36)";
    ctx.beginPath();
    ctx.ellipse(x, y + 10 * s, 16 * s, 6 * s, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.save();
    ctx.translate(x, y);
    if (facingLeft) ctx.scale(-1, 1);

    const legA = moving ? [-3, 2, 3, -2][walkFrame % 4] : 0;
    const legB = moving ? [3, -2, -3, 2][walkFrame % 4] : 0;
    const bob = moving ? [0, -1, 0, 1][walkFrame % 4] : 0;

    // Arka bacaklar
    px(ctx, -14 * s, -10 * s, s, 4, 12 + legB, 3, 9, coatD);
    px(ctx, -14 * s, -10 * s, s, 4, 20 + legB, 3, 2, "#1a1410");
    px(ctx, -14 * s, -10 * s, s, 18, 12 + legA, 3, 9, coatD);
    px(ctx, -14 * s, -10 * s, s, 18, 20 + legA, 3, 2, "#1a1410");

    // Kuyruk
    px(ctx, -14 * s, -10 * s, s, 0, 6 + bob, 4, 8, mane);
    px(ctx, -14 * s, -10 * s, s, -1, 11 + bob, 3, 5, mane);

    // Gövde
    px(ctx, -14 * s, -10 * s, s, 3, 5 + bob, 20, 9, coat);
    px(ctx, -14 * s, -10 * s, s, 4, 5 + bob, 18, 2, coatL);
    px(ctx, -14 * s, -10 * s, s, 4, 12 + bob, 18, 2, coatD);

    // Appaloosa benekleri
    if (h.spotted) {
      px(ctx, -14 * s, -10 * s, s, 5, 7 + bob, 2, 2, "#3a3532");
      px(ctx, -14 * s, -10 * s, s, 8, 9 + bob, 2, 2, "#3a3532");
      px(ctx, -14 * s, -10 * s, s, 10, 6 + bob, 2, 2, "#3a3532");
    }

    // Ön bacaklar
    px(ctx, -14 * s, -10 * s, s, 7, 13 + legA, 3, 9, coat);
    px(ctx, -14 * s, -10 * s, s, 7, 21 + legA, 3, 2, "#1a1410");
    px(ctx, -14 * s, -10 * s, s, 20, 13 + legB, 3, 9, coat);
    px(ctx, -14 * s, -10 * s, s, 20, 21 + legB, 3, 2, "#1a1410");

    // Deri Eyer ve Heybe
    px(ctx, -14 * s, -10 * s, s, 9, 4 + bob, 8, 5, "#6b3c1e");
    px(ctx, -14 * s, -10 * s, s, 10, 5 + bob, 6, 3, "#8f522b");
    px(ctx, -14 * s, -10 * s, s, 7, 6 + bob, 3, 4, "#4a2a15"); // heybe (belgeler!)
    px(ctx, -14 * s, -10 * s, s, 12, 8 + bob, 2, 3, "#d8ac4e"); // üzengi

    // Boyun, Yele, Kafa
    px(ctx, -14 * s, -10 * s, s, 20, 0 + bob, 5, 8, coat);
    px(ctx, -14 * s, -10 * s, s, 19, 0 + bob, 2, 7, mane);
    px(ctx, -14 * s, -10 * s, s, 22, -2 + bob, 7, 5, coat);
    px(ctx, -14 * s, -10 * s, s, 23, -4 + bob, 2, 2, coatD); // kulak
    px(ctx, -14 * s, -10 * s, s, 27, 0 + bob, 3, 3, coatD);  // burun
    px(ctx, -14 * s, -10 * s, s, 25, -1 + bob, 1, 1, "#111"); // göz
    // Kuzgun'un alnındaki beyaz yıldız!
    if (h.star) {
      px(ctx, -14 * s, -10 * s, s, 26, -2 + bob, 2, 2, "#f7f3e8");
    }

    ctx.restore();
  }

  // =========================================================================
  // 4. TAB MENÜSÜ & DÜKKAN İÇİN BÜYÜK ÖZEL PİKSEL-ART ÖNİZLEMELER
  // =========================================================================
  function drawWeaponPreview(ctx, weaponId, w, h) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const s = 5;
    const ox = Math.floor(w / 2 - 26 * s);
    const oy = Math.floor(h / 2 - 12 * s);

    if (weaponId === "schofield") {
      // Altın Kabza Schofield Altıpatlar
      px(ctx, ox, oy, s, 8, 12, 7, 9, "#c99232");
      px(ctx, ox, oy, s, 9, 13, 5, 7, "#ecc25e");
      px(ctx, ox, oy, s, 12, 10, 6, 4, "#8a6220");
      px(ctx, ox, oy, s, 16, 6, 10, 7, "#4d5561"); // gövde & tambur
      px(ctx, ox, oy, s, 18, 7, 6, 5, "#6b7585");
      px(ctx, ox, oy, s, 18, 9, 6, 1, "#2f353d");
      px(ctx, ox, oy, s, 26, 6, 20, 4, "#545d6b"); // uzun namlu
      px(ctx, ox, oy, s, 26, 6, 20, 1, "#a7b3c4"); // üst ışık
      px(ctx, ox, oy, s, 43, 4, 2, 2, "#d8ac4e");  // arpacık
      px(ctx, ox, oy, s, 18, 13, 5, 3, "#3b424c"); // tetik korkuluğu
      px(ctx, ox, oy, s, 20, 13, 1, 2, "#d8ac4e");
    } else if (weaponId === "winchester") {
      // Winchester 1894 Kaldıraçlı Tüfek
      px(ctx, ox, oy, s, 2, 11, 13, 6, "#6e3b1e");
      px(ctx, ox, oy, s, 3, 12, 11, 2, "#9c5932");
      px(ctx, ox, oy, s, 15, 9, 10, 5, "#c9973e"); // pirinç gövde
      px(ctx, ox, oy, s, 16, 10, 8, 2, "#f0ca6e");
      px(ctx, ox, oy, s, 16, 14, 7, 3, "#49525e"); // kaldıraç halkası
      px(ctx, ox, oy, s, 25, 9, 25, 2, "#464f5c"); // namlu
      px(ctx, ox, oy, s, 25, 9, 24, 1, "#9aa6b8");
      px(ctx, ox, oy, s, 25, 11, 16, 2, "#7a4424"); // el kundağı
      px(ctx, ox, oy, s, 41, 11, 8, 1, "#353c47");
    } else if (weaponId === "shotgun") {
      // 5 Saçmalı Çifte Av Tüfeği
      px(ctx, ox, oy, s, 4, 12, 12, 6, "#5e3119");
      px(ctx, ox, oy, s, 5, 13, 10, 2, "#874b2a");
      px(ctx, ox, oy, s, 16, 10, 6, 5, "#616a78");
      px(ctx, ox, oy, s, 22, 8, 24, 3, "#424a54"); // üst namlu
      px(ctx, ox, oy, s, 22, 11, 24, 3, "#313740"); // alt namlu
      px(ctx, ox, oy, s, 22, 8, 23, 1, "#9aa6b8");
      px(ctx, ox, oy, s, 22, 13, 11, 2, "#7a4424");
    } else if (weaponId === "dynamite") {
      // 3'lü Fitilli Dinamit Demeti
      px(ctx, ox, oy, s, 16, 7, 20, 4, "#b82d23");
      px(ctx, ox, oy, s, 16, 11, 20, 4, "#d63b2f");
      px(ctx, ox, oy, s, 16, 15, 20, 4, "#962119");
      px(ctx, ox, oy, s, 20, 7, 2, 12, "#242120"); // siyah bant
      px(ctx, ox, oy, s, 30, 7, 2, 12, "#242120");
      px(ctx, ox, oy, s, 36, 11, 6, 2, "#e5c57a"); // fitil
      px(ctx, ox, oy, s, 41, 8, 5, 5, "#ff7b29");  // kıvılcım
      px(ctx, ox, oy, s, 42, 9, 3, 3, "#fff480");
    }
  }

  function drawItemPreview(ctx, itemId, w, h) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const s = 6;
    const ox = Math.floor(w / 2 - 12 * s);
    const oy = Math.floor(h / 2 - 10 * s);

    if (itemId === "bandage") {
      px(ctx, ox, oy, s, 5, 5, 14, 10, "#ece3d0");
      px(ctx, ox, oy, s, 6, 6, 12, 8, "#fffaf0");
      px(ctx, ox, oy, s, 11, 7, 2, 6, "#c23229");
      px(ctx, ox, oy, s, 9, 9, 6, 2, "#c23229");
    } else if (itemId === "whiskey" || itemId === "coffee") {
      const col = itemId === "whiskey" ? "#b86b24" : "#3b2316";
      px(ctx, ox, oy, s, 9, 2, 6, 4, "#543a24");
      px(ctx, ox, oy, s, 7, 6, 10, 12, col);
      px(ctx, ox, oy, s, 8, 9, 8, 5, "#e6d2a8");
      px(ctx, ox, oy, s, 10, 11, 4, 1, "#5c331c");
    } else if (itemId === "oats" || itemId === "brush") {
      px(ctx, ox, oy, s, 6, 5, 12, 12, "#b58d53");
      px(ctx, ox, oy, s, 7, 6, 10, 10, "#cfa669");
      px(ctx, ox, oy, s, 8, 3, 8, 3, "#8a6636");
      px(ctx, ox, oy, s, 9, 10, 6, 2, "#593b1c");
    } else if (itemId && itemId.startsWith("ammo") || itemId === "ap_rounds") {
      px(ctx, ox, oy, s, 4, 6, 16, 10, itemId === "ap_rounds" ? "#3b2525" : "#4a3826");
      px(ctx, ox, oy, s, 5, 7, 14, 8, itemId === "ap_rounds" ? "#5e2f2b" : "#6b5035");
      for (let i = 0; i < 4; i++) {
        px(ctx, ox, oy, s, 6 + i * 3, 9, 2, 5, "#d8a843");
        px(ctx, ox, oy, s, 6 + i * 3, 8, 2, 2, "#a3a9b3");
      }
    } else if (itemId === "silver_bar") {
      px(ctx, ox, oy, s, 4, 7, 16, 8, "#8c96a6");
      px(ctx, ox, oy, s, 6, 5, 12, 8, "#d4dce8");
      px(ctx, ox, oy, s, 8, 7, 8, 3, "#ffffff");
    } else {
      // Mühürlü Hikâye Belgesi / Künye
      px(ctx, ox, oy, s, 5, 3, 14, 15, "#e3cca0");
      px(ctx, ox, oy, s, 7, 5, 10, 1, "#4d3621");
      px(ctx, ox, oy, s, 7, 8, 10, 1, "#4d3621");
      px(ctx, ox, oy, s, 7, 11, 7, 1, "#4d3621");
      px(ctx, ox, oy, s, 13, 12, 4, 4, "#a8241d"); // kırmızı/kara mühür
    }
  }

  function drawHorsePreview(ctx, horseId, w, h) {
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, w, h);
    const horse = PF.HORSES[horseId] || PF.HORSES.kuzgun;
    drawHorse(ctx, w * 0.5, h * 0.52, horse, { scale: 5, moving: false });
  }

  // =========================================================================
  // 5. DÜNYA YAPILARI, TREN VAGONLARI, ÇEVRE DETAYLARI & SANDIKLAR
  // =========================================================================
  function drawBuilding(ctx, b, isNight) {
    const { x, y, w, h, kind, label } = b;
    // Zemin gölgesi
    ctx.fillStyle = "rgba(0,0,0,0.3)";
    ctx.fillRect(x + 8, y + 10, w, h);

    if (kind === "water_tower") {
      // Ahşap ayaklar + büyük su tankı
      ctx.fillStyle = "#4d321f";
      ctx.fillRect(x + 12, y + 40, 10, h - 40);
      ctx.fillRect(x + w - 22, y + 40, 10, h - 40);
      ctx.fillRect(x + w / 2 - 5, y + 40, 10, h - 40);
      ctx.fillStyle = "#6e492d";
      ctx.fillRect(x + 4, y + 10, w - 8, 42);
      ctx.fillStyle = "#2b2b30";
      ctx.fillRect(x + 4, y + 20, w - 8, 4);
      ctx.fillRect(x + 4, y + 36, w - 8, 4);
      ctx.fillStyle = "#3f291a";
      ctx.beginPath();
      ctx.moveTo(x, y + 12);
      ctx.lineTo(x + w / 2, y - 16);
      ctx.lineTo(x + w, y + 12);
      ctx.closePath();
      ctx.fill();
    } else if (kind === "church") {
      // Eski Taş Kilise
      ctx.fillStyle = "#5c5854";
      ctx.fillRect(x, y + 20, w, h - 20);
      ctx.fillStyle = "#44403c";
      ctx.fillRect(x, y, w, 26);
      // Kırık vitray pencere
      ctx.fillStyle = isNight ? "#c98b32" : "#3a566e";
      ctx.fillRect(x + w / 2 - 14, y + 36, 28, 34);
      ctx.fillStyle = "#2b1d14";
      ctx.fillRect(x + w / 2 - 16, y + h - 44, 32, 44);
      // Çan kulesi haçı
      ctx.fillStyle = "#8a847c";
      ctx.fillRect(x + w / 2 - 4, y - 28, 8, 30);
      ctx.fillRect(x + w / 2 - 12, y - 18, 24, 6);
    } else if (kind === "mine") {
      // Bakır Madeni Girişi
      ctx.fillStyle = "#4a433d";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#14100d";
      ctx.fillRect(x + 28, y + 32, w - 56, h - 32);
      ctx.fillStyle = "#633d20";
      ctx.fillRect(x + 22, y + 24, w - 44, 12);
      ctx.fillRect(x + 22, y + 24, 12, h - 24);
      ctx.fillRect(x + w - 34, y + 24, 12, h - 24);
    } else {
      // Standart Western Ahşap/Taş Bina (Saloon, Dükkan, Ahır, Şerif, Kale)
      const wallCol = kind === "fort" ? "#4f4a45" : (kind === "station" ? "#6e4232" : "#6b472c");
      const roofCol = kind === "fort" ? "#2d2a28" : (kind === "saloon" ? "#4e221a" : "#3d2618");
      ctx.fillStyle = wallCol;
      ctx.fillRect(x, y + 24, w, h - 24);
      // Ahşap tahta çizgileri
      ctx.fillStyle = "rgba(0,0,0,0.18)";
      for (let ly = y + 32; ly < y + h; ly += 10) {
        ctx.fillRect(x, ly, w, 2);
      }
      // Çatı / Saçak
      ctx.fillStyle = roofCol;
      ctx.fillRect(x - 6, y, w + 12, 28);
      ctx.fillStyle = "rgba(255,255,255,0.08)";
      ctx.fillRect(x - 6, y, w + 12, 4);
      // Sundurma (veranda)
      ctx.fillStyle = "#4d321d";
      ctx.fillRect(x - 4, y + h - 12, w + 8, 12);
      // Kapı
      ctx.fillStyle = "#2a180d";
      ctx.fillRect(x + w / 2 - 14, y + h - 42, 28, 32);
      // Pencereler (Gece sıcak ışık yanar!)
      const winCol = isNight ? "#f5be58" : "#2d3d4a";
      ctx.fillStyle = winCol;
      ctx.fillRect(x + 18, y + 44, 24, 22);
      ctx.fillRect(x + w - 42, y + 44, 24, 22);
      if (isNight) {
        ctx.fillStyle = "rgba(245, 184, 72, 0.16)";
        ctx.beginPath();
        ctx.arc(x + 30, y + 55, 44, 0, Math.PI * 2);
        ctx.arc(x + w - 30, y + 55, 44, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Tabela
    if (label) {
      ctx.fillStyle = "#24160d";
      ctx.fillRect(x + w / 2 - 58, y + 6, 116, 16);
      ctx.strokeStyle = "#b88a44";
      ctx.lineWidth = 1;
      ctx.strokeRect(x + w / 2 - 58, y + 6, 116, 16);
      ctx.fillStyle = "#f2dfb8";
      ctx.font = "bold 10px Georgia";
      ctx.textAlign = "center";
      ctx.fillText(label, x + w / 2, y + 18);
    }
  }

  function drawTrainCar(ctx, car, time) {
    const { x, y, w, h, kind, burning } = car;
    ctx.fillStyle = "rgba(0,0,0,0.4)";
    ctx.fillRect(x + 6, y + 10, w, h);

    if (kind === "locomotive") {
      ctx.fillStyle = "#1f2329";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#363d47";
      ctx.fillRect(x + 8, y + 6, w - 16, h - 18);
      ctx.fillStyle = "#b88a44"; // pirinç şeritler
      ctx.fillRect(x + 28, y + 6, 6, h - 18);
      ctx.fillRect(x + 66, y + 6, 6, h - 18);
      // Baca
      ctx.fillStyle = "#121417";
      ctx.fillRect(x + w - 34, y + 12, 18, 18);
      // Ocak ışığı
      ctx.fillStyle = "#ff7828";
      ctx.fillRect(x + 12, y + 16, 12, 18);
    } else if (kind === "vault") {
      // Zırhlı Arşiv/Posta Vagonu
      ctx.fillStyle = "#323942";
      ctx.fillRect(x, y, w, h);
      ctx.strokeStyle = "#1a1e24";
      ctx.lineWidth = 3;
      ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
      ctx.fillStyle = "#d8ac4e";
      ctx.font = "bold 11px Georgia";
      ctx.textAlign = "center";
      ctx.fillText("CCTS ZIRHLI ARŞİV", x + w / 2, y + h / 2 + 4);
    } else {
      ctx.fillStyle = "#5c2c22";
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "#3a1b14";
      ctx.fillRect(x, y, w, 10);
      ctx.fillStyle = "#e0b35e";
      for (let wx = x + 16; wx < x + w - 24; wx += 28) {
        ctx.fillRect(wx, y + 18, 16, 14);
      }
    }

    if (burning) {
      const f = Math.sin(time * 12 + x) * 4;
      ctx.fillStyle = "rgba(255, 110, 30, 0.72)";
      ctx.beginPath();
      ctx.arc(x + w * 0.3, y + 10 + f, 16, 0, Math.PI * 2);
      ctx.arc(x + w * 0.7, y + h - 8 - f, 14, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawChest(ctx, c) {
    const col = c.opened ? "#3a2a1d" : (c.rarity === "epic" ? "#8c5b1e" : "#5e3d21");
    ctx.fillStyle = "rgba(0,0,0,0.35)";
    ctx.fillRect(c.x - 14, c.y + 6, 28, 10);
    ctx.fillStyle = col;
    ctx.fillRect(c.x - 14, c.y - 10, 28, 20);
    ctx.fillStyle = c.opened ? "#221710" : "#d8ac4e";
    ctx.fillRect(c.x - 14, c.y - 2, 28, 3);
    ctx.fillRect(c.x - 3, c.y - 5, 6, 8);
    if (!c.opened) {
      ctx.strokeStyle = PF.RARITY[c.rarity || "common"].color;
      ctx.lineWidth = 1.5;
      ctx.strokeRect(c.x - 15, c.y - 11, 30, 22);
    }
  }

  return {
    shade,
    drawPortrait,
    drawTopDownChar,
    drawHorse,
    drawWeaponPreview,
    drawItemPreview,
    drawHorsePreview,
    drawBuilding,
    drawTrainCar,
    drawChest
  };
})();
