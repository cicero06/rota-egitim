import {
  AgeAdaptationGuide,
  PreschoolAgeBand,
  SceneBehaviorOption,
} from "@/data/pofuduk-adventure";

export interface KinestheticSceneMeta {
  id: number;
  slug: "ruzgar-kontrol" | "denge-taslari" | "hayvan-yuruyusu" | "hareket-dansi";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const KINESTHETIC_ADVENTURE_META = {
  id: "ruzgarla-dans-eden-orman",
  title: "Rüzgârla Dans Eden Orman",
  seriesLabel: "Meşe Ormanı · Bedensel-Kinestetik Keşif · Macera 04",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const KINESTHETIC_SCENES: KinestheticSceneMeta[] = [
  {
    id: 1,
    slug: "ruzgar-kontrol",
    chapterLabel: "Bölüm 01",
    title: "Rüzgâr Nasıl Eser?",
    skillFocus: "Beden farkındalığı, hız ve durma kontrolü",
    meseNarration:
      "Meşe Ormanı'nda rüzgâr oyunu başlıyor! Haydi ayağa kalkalım. Ekrandaki kartlara dokundukça bazen hafif meltem gibi yavaşça sallanacağız, bazen güçlü rüzgâr gibi eseceğiz, bazen de heykel gibi duracağız!",
    hintText:
      "Önce 'Hafif Meltem' ile kolları yavaşça sallayın, ardından 'Durgun Hava'ya basarak tüm sınıfla 3 saniye kıpırdamadan durma (öz-kontrol) oyunu oynayın.",
    teacherPromptHint:
      "Hareketin hızını değiştirirken 'Yavaş eserken bedenimiz nasıl hissetti, durunca ne oldu?' diye sorarak beden farkındalığını destekleyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Hızlı ve yavaş kol hareketlerine eşlik edip 'dur' komutunda durmayı deneyebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Hız değişimlerine (meltem → fırtına → durgun) bedeniyle akıcı biçimde uyum sağlayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Kendi alanını koruyarak hareket şiddetini bilinçli kontrol edebilir ve hissini tarif edebilir.",
      },
    },
    behaviors: [
      { id: "k1-speed", label: "Hızlı ve yavaş hareket geçişlerine bedeniyle uyum sağladı." },
      { id: "k1-freeze", label: "'Durgun Hava' komutunda bedenini kontrol edip durabildi." },
      { id: "k1-space", label: "Arkadaşlarına çarpmadan kendi hareket alanını korudu." },
      { id: "k1-express", label: "Rüzgârı yaratıcı kol ve gövde hareketleriyle canlandırdı." },
      { id: "k1-support", label: "Öğretmen modellemesiyle harekete katıldı." },
    ],
  },
  {
    id: 2,
    slug: "denge-taslari",
    chapterLabel: "Bölüm 02",
    title: "Dere Taşlarında Denge",
    skillFocus: "Denge ve büyük kas koordinasyonu",
    meseNarration:
      "Dereyi geçmek için 4 sihirli adım taşı var! Her taşa dokunduğumuzda yeni bir denge hareketi açılacak. Haydi hep birlikte 4 taşı da sırayla geçelim!",
    hintText:
      "Taşlara sırayla dokunun: Tek ayak dengesi, iki büyük adım, üç minik zıplama ve elleri dizlere dokundurma! Her adımda çocukların kendi hızında yapmasına izin verin.",
    teacherPromptHint:
      "Denge kurmakta zorlanan öğrencilere kollarını uçak kanadı gibi yanlara açmalarını önerebilirsiniz; başarı baskısı olmadan denemeyi kutlayın.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Çift ayak zıplama ve büyük adım hareketlerini rahatça taklit edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Kısa süreli tek ayak dengesi kurup 4 adımı sırayla tamamlayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Dengeli ve ritmik geçişler yapıp hangi hareketin daha kolay/zor olduğunu söyleyebilir.",
      },
    },
    behaviors: [
      { id: "k2-balance", label: "Tek ayak veya duruş dengesini korumaya çabaladı." },
      { id: "k2-jump", label: "Zıplama ve adım koordinasyonunu akıcı biçimde yaptı." },
      { id: "k2-cross", label: "El-diz dokunma gibi çapraz koordinasyon hareketine katıldı." },
      { id: "k2-persist", label: "Zorlandığı denge hareketini gülümseyerek tekrar denedi." },
      { id: "k2-support", label: "Öğretmen desteğiyle adımları tamamladı." },
    ],
  },
  {
    id: 3,
    slug: "hayvan-yuruyusu",
    chapterLabel: "Bölüm 03",
    title: "Gizemli Hareket Kutusu",
    skillFocus: "Drama, taklit ve hareketle ifade",
    meseNarration:
      "Orman patikasında gizemli bir hareket kutusu bulduk! Kutuya dokunalım ve içinden çıkan orman dostunun yürüyüşünü tüm sınıf birlikte canlandıralım!",
    hintText:
      "Kutuya her bastığınızda yeni bir hayvan açılır (Kurbağa, Ayı, Kelebek, Yengeç). 'Ayı yürüyüşü ile kelebek uçuşu arasında nasıl bir fark vardı?' diye sorun.",
    teacherPromptHint:
      "Çocukların sadece yürümekle kalmayıp yüz ifadesi ve kol hareketleriyle de canlandırma yapmasını teşvik edin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Tanıdık hayvanların (kurbağa, kelebek) temel hareketini taklit edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Ağır (ayı) ve hafif (kelebek) hareket farkını bedeniyle gösterebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Yana yürüme (yengeç) gibi karmaşık hareketleri canlandırıp yeni hayvan hareketi icat edebilir.",
      },
    },
    behaviors: [
      { id: "k3-imitate", label: "Seçilen hayvanın yürüyüşünü bedeniyle başarıyla canlandırdı." },
      { id: "k3-contrast", label: "Ağır (ayı) ve hafif (kelebek) hareket farkını yansıttı." },
      { id: "k3-drama", label: "Jest ve mimiklerini canlandırmaya kattı." },
      { id: "k3-invent", label: "Listede olmayan yeni bir hayvan hareketi önerdi." },
      { id: "k3-support", label: "Arkadaşlarını izleyerek harekete eşlik etti." },
    ],
  },
  {
    id: 4,
    slug: "hareket-dansi",
    chapterLabel: "Bölüm 04",
    title: "Sınıfımızın 3 Adımlı Dansı",
    skillFocus: "Hareket dizisi oluşturma ve yaratıcı beden ifadesi",
    meseNarration:
      "Harika hareket ettik! Şimdi aşağıdan 3 hareket seçip sınıfımızın kendi mini dansını kuralım, birlikte uygulayalım ve sonunda derin bir çiçek nefesiyle sakinleşelim!",
    hintText:
      "3 kutuyu doldurduktan sonra 'Dansı Birlikte Yapalım!' butonuna basın; tahta 1-2-3 sırayla hareketleri seslendirerek vurgulayacak!",
    teacherPromptHint:
      "Dans bittikten sonra yaratıcı soruyu sorun: 'Bu dansa 4. bir hareket ekleseydiniz kendi icat ettiğiniz hareket nasıl olurdu?' (Doğru-yanlış yok!).",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Seçilen 3 hareketi öğretmeni izleyerek sırayla taklit edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "3 adımlı hareket dizisini sırasını karıştırmadan uygulayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Kendi özgün 4. hareketini tasarlayıp arkadaşlarına gösterebilir.",
      },
    },
    behaviors: [
      { id: "k4-sequence", label: "3 adımlı hareket dizisini doğru sırayla uyguladı." },
      { id: "k4-choose", label: "Dans sırasına hareket seçiminde aktif fikir verdi." },
      { id: "k4-creative", label: "Kendi icat ettiği özgün bir hareketi arkadaşlarına gösterdi." },
      { id: "k4-cooldown", label: "Finaldeki derin nefes / sakinleşme anına uyum sağladı." },
      { id: "k4-support", label: "Öğretmen rehberliğiyle dansa eşlik etti." },
    ],
  },
];

export interface DanceMoveItem {
  id: string;
  emoji: string;
  label: string;
}

export const DANCE_MOVES: DanceMoveItem[] = [
  { id: "arms-up", emoji: "🙌", label: "Kolları Kaldır" },
  { id: "two-claps", emoji: "👏", label: "İki Alkış" },
  { id: "spin", emoji: "🌀", label: "Yavaşça Dön" },
  { id: "hop", emoji: "🐸", label: "Minik Zıpla" },
  { id: "balance", emoji: "🦩", label: "Tek Ayak Denge" },
  { id: "breathe", emoji: "🌸", label: "Çiçek Nefesi" },
];
