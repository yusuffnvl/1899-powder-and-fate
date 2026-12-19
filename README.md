# 1899: Powder & Fate

1899'un dondurucu sonbaharında Montana–Idaho sınırındaki **Bitterroot Koridoru**'nda geçen, üstten 3/4 görünümlü, açık dünyalı, ters köşeli ve çoklu finalli **2D Piksel-Art Western RPG**.

Saf **HTML5 Canvas + Vanilla JavaScript + CSS** ile geliştirilmiştir. Harici kütüphane veya kurulum gerektirmez — `index.html` dosyasını tarayıcıda açarak veya doğrudan **GitHub Pages** üzerinden oynayabilirsiniz.

## Özellikler

- **Prosedürel Piksel-Art Motoru (`js/pixelArt.js`):**
  - 40×58 nefes alma animasyonlu tam boy karakter portreleri (*Tabanca Hazır* / *Tüfek Omuzda* poz geçişli).
  - 4 kare yürüme animasyonlu 3/4 üstten görünümlü oyuncu, NPC, sivil, düşman ve at (Kuzgun) çizimleri.
  - Elde taşınan detaylı silahlar ve `Tab` menüsü için her silah, eşya ve at ırkına özel büyük piksel-art önizlemeleri.
- **4 Sekmeli Karakter Oluşturma:** Kimlik & Sınıf (*Silahşor, Ödül Avcısı, Kaçakçı, Eski Süvari*), Yüz & Saç, Kıyafet & Stil ve 5 puanlık Nitelik dağıtımı + Rastgele Oluştur.
- **Dev Açık Dünya (`17.600 × 13.200 px`, `CHUNK_SIZE = 800` Viewport Culling):**
  - 9 benzersiz yerleşim ve bölge: *Bitterroot Geçidi & Kül Hattı Maden Kampı*, *Oakhaven Kasabası*, *Blackpine Boğazı*, *Kızıl Kanyon Köprüsü*, *Kör Telgraf İstasyonu*, *Eski Taş Kilise*, *Gümüşpınar Makası (Arşiv Treni)*, *Fort Ironwood Kalesi* ve *Bitterroot Viyadüğü*.
  - Gün/gece döngüsü, yanan fenerler, baca dumanları, akbabalar, yuvarlanan çalılar/kar taneleri, rutinli kasaba sivilleri (silah sesinde panikleyen) ve kasabalar arası yol karşılaşmaları.
- **3 Perdeli, 9 Ana Görevli, Ters Köşeli Hikâye & 4 Final:**
  - *Caleb Vane, Martha Vance, Tomasz Kowalski, Inez Delgado, Gideon Mercer, Albay Harlan Frost* ve *Kuzgun*.
  - 2 seçenekli dallanan diyaloglar, **Onur Ekseni (Merhamet vs Hayatta Kalma)**, **Kuzgun 4 Seviyeli At Bağı**, **3 Büyük Seçim** ve **4 Farklı Final** (*Külün Üstünde Bahar, Demir Rayların Hayaleti, Gümüş ve Sessizlik, Son Telgraf*).
  - Yaşayan NPC'ler (`!` / `?` / `...`), Arananlar Panosu kontratları, Tüccar Gus, Karaborsa ve Seyis Cole'un Ahırı.
- **Vuruş Hissiyatı & Web Audio Ses Motoru (`js/combat.js`, `js/audio.js`):**
  - Hitstop (darbe donması), yönlü ekran sarsıntısı, geri tepme, yere düşen mermi kovanları, barut dumanı, knockback ve kritik hasar sayıları.
  - Her karaktere özel **Retro Cadence Synth** ses tınısı, katmanlı silah ateş sesleri ve zemin bazlı adım/nal sesleri.
- **Kayıt Sistemi (`js/saveSystem.js`):** 3 `localStorage` kayıt slotu + `.json` dışa/içe aktarma.

## Kontroller

| Tuş | İşlev |
|---|---|
| `W A S D` | Hareket / At sürme |
| `Shift` | Koşma / Dörtnala |
| `Fare` / `Sol Tık` | Nişan alma / Ateş etme |
| `R` | Şarjör değiştirme |
| `1 - 4` | Silah değiştirme (Altıpatlar, Winchester 1894, Çifte Av Tüfeği, Dinamit) |
| `E` | Etkileşim (NPC, sandık, kamp, ata bin/in, dükkan, Arananlar Panosu) |
| `H` | Islıkla atı (Kuzgun) çağırma |
| `Tab` veya `I` | 3 sekmeli Çanta & Ekipman Menüsü |
| `J` | Görev & Karar Günlüğü |
| `M` | Parşömen Dünya Haritası & Hızlı Seyahat |
| `ESC` | Pause Menüsü, Kayıt/Yükle ve Ayarlar |

## GitHub Pages ile Yayınlama

1. Bu klasörün içeriğini bir GitHub reposuna yükleyin.
2. Repo **Settings → Pages** bölümünden kaynağı `main` dalının kök dizini (`/`) olarak seçin.
3. Sayfanız birkaç saniye içinde tarayıcıda oynanabilir hale gelecektir.
