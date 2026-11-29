import {
  AgeAdaptationGuide,
  PreschoolAgeBand,
  SceneBehaviorOption,
} from "@/data/pofuduk-adventure";

export interface MusicalSceneMeta {
  id: number;
  slug: "yagmur-temposu" | "ince-kalin" | "ritim-yankisi" | "sinif-bestesi";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const MUSICAL_ADVENTURE_META = {
  id: "yagmur-damlalari-orkestrasi",
  title: "Yağmur Damlaları Orkestrası",
  seriesLabel: "Meşe Ormanı · Müzikal-Ritmik Keşif · Macera 05",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const MUSICAL_SCENES: MusicalSceneMeta[] = [
  {
    id: 1,
    slug: "yagmur-temposu",
    chapterLabel: "Bölüm 01",
    title: "Yağmurun Hızı Nasıl?",
    skillFocus: "Tempo (yavaş, orta, hızlı) algısı ve uyum",
    meseNarration:
      "Meşe Ormanı'nda yağmur damlaları müzik yapmaya başladı! Önce dinleyelim, sonra dizlerimize vurarak yağmurun hızına eşlik edelim: Bazen yavaş çiseliyor, bazen hızlı yağıyor!",
    hintText:
      "Önce 'Çiseleyen Yağmur (Yavaş)' butonuna basıp tek parmakla yavaşça vurun, sonra 'Sağanak (Hızlı)' ile hızlanın!",
    teacherPromptHint:
      "Ritim hızına tam yetişemeyen çocukları kesinlikle olumsuz değerlendirmeyin; amaç tempo değişimini fark edip keyifle eşlik etmektir.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Yavaş ve hızlı arasındaki büyük farkı fark edip alkışla eşlik edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Yavaş, orta ve hızlı tempoya el/diz vuruşuyla uyum sağlayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Hız geçişlerini anında yakalayıp ses şiddetini (hafif/güçlü) de ayarlayabilir.",
      },
    },
    behaviors: [
      { id: "m1-tempo", label: "Yavaş ve hızlı tempo değişimini fark edip eşlik etti." },
      { id: "m1-steady", label: "Vuruşları düzenli bir ritim akışıyla sürdürdü." },
      { id: "m1-dynamics", label: "Hafif (çiseleyen) ve güçlü (sağanak) ses farkını yansıttı." },
      { id: "m1-enjoy", label: "Müzikli etkinliğe gönüllü ve neşeyle katıldı." },
      { id: "m1-support", label: "Öğretmen/arkadaşlarını izleyerek eşlik etti." },
    ],
  },
  {
    id: 2,
    slug: "ince-kalin",
    chapterLabel: "Bölüm 02",
    title: "İnce Ses mi, Kalın Ses mi?",
    skillFocus: "Ses yüksekliği (tiz/pes) ve işitsel ayırt etme",
    meseNarration:
      "Yağmur dinince üç orman dostu ses verdi: Minik kuş incecik ötüyor, kurbağa orta sesle vıraklıyor, büyük ayı ise kalın bir ses çıkarıyor! Gizemli sesi çalalım — bakalım kim ses veriyor?",
    hintText:
      "Önce 3 dostun sesini tek tek dinletin, ardından 'Gizemli Sesi Çal' butonuyla gözleri kapatıp tahmin oyunu oynayın!",
    teacherPromptHint:
      "Çocuklardan sadece doğru hayvanı değil, 'İnce olduğu için kuş!' şeklinde ses özelliğini de söylemelerini isteyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Çok ince (kuş) ve çok kalın (ayı) sesleri birbirinden ayırt edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "3 farklı ses yüksekliğini tanıyıp sesi kendi sesiyle taklit edebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "'İnce/tiz' ve 'kalın/pes' kavramlarını kullanarak sesler arasında karşılaştırma yapabilir.",
      },
    },
    behaviors: [
      { id: "m2-pitch", label: "İnce ve kalın ses farkını kulakla doğru ayırt etti." },
      { id: "m2-imitate", label: "Duyduğu sesi kendi ses tonuyla taklit etti." },
      { id: "m2-describe", label: "'İnce / kalın / yüksek' gibi işitsel sözcükler kullandı." },
      { id: "m2-focus", label: "Sesi dinlerken sessizce dikkatini odakladı." },
      { id: "m2-support", label: "İkinci dinlemede veya ipucuyla eşleştirdi." },
    ],
  },
  {
    id: 3,
    slug: "ritim-yankisi",
    chapterLabel: "Bölüm 03",
    title: "Yankı Deresi Ritimleri",
    skillFocus: "Ritmik örüntü takibi ve sessiz vuruş (es) farkındalığı",
    meseNarration:
      "Yankı Deresi'nde sırayla 3 küçük ritim çalacağız! Önce dikkatle dinleyelim, ışıklar yanıp sönsün, sonra tüm sınıf yankı gibi aynı ritmi tekrar edelim!",
    hintText:
      "1. Kalıpla başlayın (Alkış – Alkış – Şık). 3. Kalıptaki '🤫 Sessiz' vuruşta ellerimizi yana açıp susmak çocuklar için çok eğlencelidir!",
    teacherPromptHint:
      "Ritim çalarken çocukların hem işitsel hem görsel (yanan daireler) takibini gözlemleyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "3 vuruşluk kısa alkış kalıbına (Kalıp 1) sınıfça eşlik edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "İki farklı sesi (güm – alkış) sırasıyla tekrarlayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "İçinde sessiz vuruş (es) bulunan 4 vuruşluk kalıbı doğru zamanlamayla yapabilir.",
      },
    },
    behaviors: [
      { id: "m3-echo", label: "Dinlediği ritim kalıbını doğru sırayla tekrar etti." },
      { id: "m3-pause", label: "Sessiz vuruş (es) anında bekleyebildi." },
      { id: "m3-switch", label: "Alkış ve davul/diz vuruşu arasında akıcı geçiş yaptı." },
      { id: "m3-lead", label: "Sınıfın ritmi tutmasına öncülük etti." },
      { id: "m3-support", label: "Öğretmenle birlikte yavaş tempoda tekrar etti." },
    ],
  },
  {
    id: 4,
    slug: "sinif-bestesi",
    chapterLabel: "Bölüm 04",
    title: "Sınıfımızın Yağmur Bestesi",
    skillFocus: "Yaratıcı ritim üretimi ve müzikle ifade",
    meseNarration:
      "Şimdi orkestra şefi sizsiniz! Aşağıdaki 4 vuruş kutusuna dokunarak Alkış, Davul, Su Damlası veya Sessiz seçin ve sınıfımızın kendi yağmur bestesini çalalım!",
    hintText:
      "Her kutuya tıklayarak sesini değiştirin, sonra 'Bestemizi Çal!' butonuna basın! İsterseniz üstüne 2 kelimelik bir yağmur nakaratı uydurun.",
    teacherPromptHint:
      "Besteyi çaldıktan sonra yaratıcı soruyu sorun: 'Bu besteye 2 kelimelik bir yağmur şarkısı sözü ekleseydiniz ne söylerdiniz?' (Doğru-yanlış yok!).",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Kutulara dokunup farklı sesleri keşfedebilir ve çalarken eşlik edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "4 vuruşluk kendi ritmini oluşturup sınıfça çalmaya katılabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Bestesine kısa kafiyeli bir nakarat veya melodi ekleyerek özgün üretim yapabilir.",
      },
    },
    behaviors: [
      { id: "m4-compose", label: "Kendi 4 vuruşluk ritim dizisini oluşturmada fikir verdi." },
      { id: "m4-perform", label: "Oluşturulan sınıf bestesini ışıklarla birlikte çaldı." },
      { id: "m4-lyric", label: "Beste için kafiyeli söz veya melodi önerdi." },
      { id: "m4-listen", label: "Arkadaşının oluşturduğu ritmi dinleyip alkışladı." },
      { id: "m4-support", label: "Öğretmen desteğiyle beste kurmaya katıldı." },
    ],
  },
];
