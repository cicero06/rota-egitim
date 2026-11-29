import {
  AgeAdaptationGuide,
  PreschoolAgeBand,
  SceneBehaviorOption,
} from "@/data/pofuduk-adventure";

export interface VisualSceneMeta {
  id: number;
  slug: "hazine-yolu" | "eksik-parca" | "farki-bul" | "hayal-adasi";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const VISUAL_ADVENTURE_META = {
  id: "mese-hazine-haritasi",
  title: "Meşe'nin Kayıp Hazine Haritası",
  seriesLabel: "Meşe Ormanı · Görsel-Uzamsal Keşif · Macera 03",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const VISUAL_SCENES: VisualSceneMeta[] = [
  {
    id: 1,
    slug: "hazine-yolu",
    chapterLabel: "Bölüm 01",
    title: "Hazineye Giden Yol",
    skillFocus: "Harita okuma ve yön/konum algısı",
    meseNarration:
      "Meşe eski bir hazine haritası buldu! Ama dere ve büyük kayaya çarpmadan hazine sandığına ulaşmamız gerekiyor. Haydi yön tuşlarıyla Meşe'ye yol tarif edelim: Yukarı mı, sağa mı gidelim?",
    hintText:
      "Önce sandığın haritanın neresinde olduğuna bakalım (sağ üstte!). Mavi dere ve gri kayanın etrafından dolaşabiliriz.",
    teacherPromptHint:
      "Çocuklardan sadece parmakla göstermek yerine 'yukarı git', 'sağa dön' gibi yön sözcüklerini kullanmalarını isteyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Tek tek adımlarda 'yukarı' veya 'yana' diyerek haritada ilerlemeye katılabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Engeli fark edip etrafından dolaşacak yönü ('dere var, yukarı gidelim') seçebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Birden fazla adımı önceden planlayıp ('iki sağa, iki yukarı') en kısa yolu tarif edebilir.",
      },
    },
    behaviors: [
      { id: "v1-direction", label: "Yukarı, aşağı, sağa veya sola yön sözcüklerini kullandı." },
      { id: "v1-obstacle", label: "Haritadaki engeli (dere/kaya) fark edip yeni yol önerdi." },
      { id: "v1-plan", label: "Birden fazla adımı önceden zihninde planladı." },
      { id: "v1-spatial", label: "Hedefin konumunu ('sağ üstte') tarif etti." },
      { id: "v1-support", label: "Öğretmen desteğiyle yön seçimine katıldı." },
    ],
  },
  {
    id: 2,
    slug: "eksik-parca",
    chapterLabel: "Bölüm 02",
    title: "Kapıdaki Eksik Parça",
    skillFocus: "Parça-bütün ilişkisi ve şekil eşleştirme",
    meseNarration:
      "Hazine kapısına ulaştık! Ama kapıdaki renkli şekil penceresinin bir parçası düşmüş. Boşluğun şekline ve rengine dikkatle bakalım — hangi parça buraya tam oturur?",
    hintText:
      "Boşluğun kenarlarına bakalım: Köşeli bir yıldız mı, yuvarlak bir daire mi yoksa üçgen çatı mı? Şekli parmağımızla havada çizip karşılaştıralım!",
    teacherPromptHint:
      "Çocuklara 'Neden bu parçayı seçtin? Diğer parça neden uymaz?' diye sorarak şekil özelliklerini sözel olarak pekiştirin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Temel şekil ve renk benzerliğine bakarak doğru parçayı işaret edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Boşluğun kenar ve köşe yapısını tarif ederek eşleştirebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Diğer parçaların neden uymayacağını ('köşesi farklı / ters duruyor') açıklayabilir.",
      },
    },
    behaviors: [
      { id: "v2-match", label: "Eksik şekil parçasını doğru eşleştirdi." },
      { id: "v2-describe", label: "Şeklin köşe, kenar veya renk özelliklerini tarif etti." },
      { id: "v2-eliminate", label: "Diğer parçaların neden uymayacağını açıkladı." },
      { id: "v2-airdraw", label: "Parmağıyla havada şekli çizerek kontrol etti." },
      { id: "v2-support", label: "Öğretmen desteğiyle eşleştirmeye katıldı." },
    ],
  },
  {
    id: 3,
    slug: "farki-bul",
    chapterLabel: "Bölüm 03",
    title: "İki Orman Arasındaki 3 Fark",
    skillFocus: "Görsel dikkat ve detay ayırt etme",
    meseNarration:
      "Sandığın kilidi iki orman resmi arasındaki 3 küçük farkı bulunca açılacak! İki resme gözlerimizi büyüteç gibi açıp bakalım — sağdaki resimde neler farklı?",
    hintText:
      "Gökyüzüne, ağacın dibindeki mantara ve patikanın ortasına tek tek bakalım!",
    teacherPromptHint:
      "Farkı bulan çocuktan yerini konum sözcükleriyle tarif etmesini isteyin: 'Sağdaki resmin üst tarafında kelebek var!'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Belirgin görsel farklardan en az birini fark edip gösterebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "İki resmi karşılaştırıp 2–3 farkı nesne adıyla söyleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Tüm farkları konumuyla birlikte ('üstte, ağacın yanında') sistematik tarayarak bulabilir.",
      },
    },
    behaviors: [
      { id: "v3-detail", label: "İki görsel arasındaki küçük bir detayı fark etti." },
      { id: "v3-location", label: "Bulduğu farkın yerini konum sözcükleriyle tarif etti." },
      { id: "v3-scan", label: "Görseli dikkatle tarayarak birden fazla fark buldu." },
      { id: "v3-compare", label: "'Soldakinde yok ama sağdakinde var' karşılaştırması yaptı." },
      { id: "v3-support", label: "Öğretmen ipucuyla farkı gördü." },
    ],
  },
  {
    id: 4,
    slug: "hayal-adasi",
    chapterLabel: "Bölüm 04",
    title: "Sınıfımızın Hayal Adası",
    skillFocus: "Zihinde canlandırma ve mekansal tasarım",
    meseNarration:
      "Hazine sandığı açıldı! İçinden sihirli bir tasarım haritası çıktı. Şimdi hep birlikte sınıfımızın hayal adasını tasarlayalım: Ağaç evi, köprüyü, göleti ve gökkuşağını nerelere yerleştirelim?",
    hintText:
      "Önce aşağıdan bir öğe seçin, sonra haritada koymak istediğiniz kutucuğa dokunun! 'Gökkuşağını üst tarafa, göleti alt tarafa koyalım' gibi konuşabiliriz.",
    teacherPromptHint:
      "Doğru veya yanlış yerleşim yoktur! Çocukların kendi mekansal kararlarını ('ağaç evi göletin yanına koyalım ki manzarası olsun') açıklamalarını teşvik edin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Sevdiği bir öğeyi seçip haritada istediği yere yerleştirebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Öğeleri mantıklı konumlara ('gökkuşağı yukarıda') yerleştirip nedenini söyleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Öğeler arasında uzamsal ilişki ('köprüyü göletin yanına koyalım') kurup hayali ekleme önerebilir.",
      },
    },
    behaviors: [
      { id: "v4-design", label: "Harita üzerinde bilinçli bir yerleşim kararı verdi." },
      { id: "v4-relation", label: "Öğeler arasında konum ilişkisi ('yanında / üstünde') kurdu." },
      { id: "v4-imagine", label: "Zihninde canlandırdığı yeni bir öğe/köşe önerdi." },
      { id: "v4-collab", label: "Arkadaşlarının tasarım fikrine uyum sağladı." },
      { id: "v4-support", label: "Öğretmen yönlendirmesiyle tasarıma katıldı." },
    ],
  },
];

export interface IslandItem {
  id: string;
  emoji: string;
  label: string;
}

export const ISLAND_DESIGN_ITEMS: IslandItem[] = [
  { id: "treehouse", emoji: "🏠", label: "Ağaç Ev" },
  { id: "rainbow", emoji: "🌈", label: "Gökkuşağı" },
  { id: "pond", emoji: "🌊", label: "Gölet" },
  { id: "bridge", emoji: "🌉", label: "Köprü" },
  { id: "trees", emoji: "🌳", label: "Meşe Korusu" },
  { id: "flowers", emoji: "🌻", label: "Çiçek Bahçesi" },
];
