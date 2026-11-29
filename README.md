# Rota Eğitim

Okul öncesinden 7+ yaşa uzanan, çocukları puanlamadan veya etiketlemeden oyun içi gerçek gözlem izleriyle tanıyan öğrenme pasaportu ve Sokratik rehberlik platformu.

**Canlı Demo:** [https://rota-egitim-odtu.web.app](https://rota-egitim-odtu.web.app)

> **Demo Öğretmen Girişi:** `zeynep@rotaegitim.edu.tr` / `rota2026`

---

## Problem ve Yaklaşım

Erken çocukluk döneminde yapılan standart testler çocukları tek bir skorla etiketleme riski taşır. **Rota Eğitim**, skor ve teşhis yerine sınıf içi etkileşimli oyunlarda öğretmenin gözlemlediği somut katılım izlerini kaydeder:

- **Etiketsiz & Kanıta Dayalı:** Keyfi IQ veya zekâ puanı üretmez; her alan `gözlenen etkinlik / toplam gözlem` şeffaflığıyla sunulur. Gözlenmeyen alanlar `"Henüz gözlenmedi"` olarak ayrılır.
- **Akıllı Tahta Merkezli Sınıf Deneyimi:** 8 farklı öğrenme alanında toplam **32 tam ekran etkileşimli sahne** (`3–4`, `4–5`, `5–6` yaş uyarlaması, Türkçe sesli anlatım ve Web Audio ritim/melodi sentezi).
- **Sahneye Özel Gözlem Çekmecesi:** Öğretmen dersten kopmadan her sahneye özel somut davranışları tek dokunuşla kaydeder.
- **Veli Raporu ve Ev Oyunları:** Aileler çocuğun sınıf içi eğilimlerini sade bir dille görür ve evde oynayabilecekleri somut oyun önerileri alır.
- **7+ Yaş Sokratik Öğrenme Rehberi:** Yaşayan Öğrenme Pasaportu'nu bağlam olarak okuyan rehber, hazır cevap vermek yerine çocuğa kendi çözümünü bulduran Sokratik sorular sorar (isteğe bağlı canlı Gemini Flash bağlantısı + yerel yedek motor).

---

## Teknoloji Yığını

- **Frontend:** Next.js 15 (App Router, Static Export), React 19, TypeScript, Tailwind CSS v4
- **Ses & Etkileşim:** Web Speech API (Türkçe TTS) + Web Audio API (ritim ve perde sentezi)
- **Yapay Zekâ (7+ Sokratik Mod):** Google Gemini Flash REST API (isteğe bağlı, anahtar yalnızca tarayıcı `localStorage` üzerinde tutulur) + çok turlu yerel Sokratik yedek motor
- **Barındırma:** Firebase Hosting (`out/` statik yayın)

---

## Kurulum ve Çalıştırma

```bash
# Bağımlılıkları yükle
npm install

# Geliştirme sunucusunu başlat
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

### Test ve Derleme

```bash
# Puanlama / kanıt motoru birim testleri
npm run test:scoring

# Tip kontrolü
npm run typecheck

# Statik üretim çıktısı (out/)
npm run build
```

---

## Proje Yapısı

```text
src/
├── app/
│   ├── page.tsx                 # Ana sayfa
│   ├── play/page.tsx            # Akıllı Tahta Merkezi (8 macera) & 7+ Sokratik Rehber
│   ├── teacher/page.tsx         # Öğretmen Paneli & Yaşayan Öğrenme Pasaportu
│   └── parent/[studentId]/      # Veli Raporu ve Ev Oyunları
├── components/
│   ├── adventure/               # 8 öğrenme alanının tam ekran etkileşimli sahneleri
│   ├── parent/                  # Veli raporu istemci bileşenleri
│   ├── TeacherAuthGate.tsx      # Öğretmen giriş kapısı
│   └── TopNav.tsx               # Üst gezinme çubuğu
├── data/                        # 8 macera senaryosu, ev oyunları ve sentetik sınıf verisi
├── lib/                         # Kanıt motoru, yerel depolama, ses sentezi, Sokratik istemci
└── types/                       # TypeScript veri modelleri
```

---

## Gizlilik Notu

Platformdaki sınıf kayıtları tamamen sentetik demo verileridir. Öğretmen gözlemleri ve isteğe bağlı Gemini API anahtarı yalnızca kullanıcının kendi tarayıcısında (`localStorage`) saklanır; sunucuya gönderilmez.
