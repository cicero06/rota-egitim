import { PreschoolAgeBand, SceneBehaviorOption, AgeAdaptationGuide } from "@/data/pofuduk-adventure";

export interface LogicSceneMeta {
  id: number;
  slug: "kopru-oruntu" | "kac-tabak" | "yuzer-batar" | "adil-paylasim";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const LOGIC_ADVENTURE_META = {
  id: "findik-kopru-macerasi",
  title: "Sincap Fındık'ın Köprü Macerası",
  seriesLabel: "Meşe Ormanı · Mantıksal-Matematiksel Keşif · Macera 02",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const LOGIC_SCENES: LogicSceneMeta[] = [
  {
    id: 1,
    slug: "kopru-oruntu",
    chapterLabel: "Bölüm 01",
    title: "Taş Köprü Örüntüsü",
    skillFocus: "Örüntü fark etme ve kural bulma",
    meseNarration:
      "Sincap Fındık karşı yakadaki piknik alanına geçmek istiyor ama taş köprünün son taşı eksilmiş! Taşlara dikkatle bakalım: Kırmızı daire, mavi üçgen, kırmızı daire, mavi üçgen... Sence sıradaki taş hangisi olmalı?",
    hintText:
      "Taşları baştan sona ritimle okuyalım: Kırmızı – Mavi – Kırmızı – Mavi... Mavi üçgenden sonra hep hangi taş gelmiş?",
    teacherPromptHint:
      "Doğru taşa basmadan önce çocuklara 'Neden o taş geldi?' diye sorun. Örüntüyü sesli ritimle (kırmızı-mavi-kırmızı-mavi) okutmak kuralı somutlaştırır.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Sadece renk sırasını ('kırmızı') söyleyerek veya işaret ederek katılabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Renk ve şekli birlikte ('kırmızı daire') söyleyerek örüntüyü tamamlayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Kuralı açıklayabilir ('bir kırmızı bir mavi gidiyor') ve sonraki iki taşı da tahmin edebilir.",
      },
    },
    behaviors: [
      { id: "l1-pattern", label: "Renk ve şekil örüntüsündeki kuralı fark etti." },
      { id: "l1-predict", label: "Sıradaki eksik taşı doğru tahmin etti." },
      { id: "l1-reason", label: "Tahmininin nedenini ('sırayla değişiyor') açıkladı." },
      { id: "l1-rhythm", label: "Örüntüyü sesli saymaya/okumaya eşlik etti." },
      { id: "l1-support", label: "Öğretmen desteğiyle veya ipucuyla tamamladı." },
    ],
  },
  {
    id: 2,
    slug: "kac-tabak",
    chapterLabel: "Bölüm 02",
    title: "Herkese Bir Yaprak Tabak!",
    skillFocus: "Sayma ve bire-bir eşleştirme",
    meseNarration:
      "Köprüden geçtik! Piknik masasında 4 orman arkadaşımız var ama şu an sadece 2 yaprak tabak görünüyor. Herkese birer tabak olması için kaç tabak daha eklemeliyiz?",
    hintText:
      "Önce arkadaşları parmağımızla tek tek sayalım: 1, 2, 3, 4! Şimdi boşta kalan arkadaşları sayıp '+ Tabak Ekle' butonuna basalım.",
    teacherPromptHint:
      "Çocukların hem eksik sayıyı ('2 tane daha!') tahmin etmesini hem de eklerken 1'er 1'er saymasını sağlayın.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Arkadaşları 1'den 4'e saymaya eşlik edip her karaktere bir tabak verebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Eksik tabak sayısını ('2 tabak eksik') fark edip ekleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "'2 tabağımız vardı, 2 daha ekledik, 4 oldu' şeklinde toplama ilişkisi kurabilir.",
      },
    },
    behaviors: [
      { id: "l2-count", label: "Karakterleri veya tabakları sırayla doğru saydı." },
      { id: "l2-match", label: "Bire-bir eşleştirme yaparak eksik sayıyı fark etti." },
      { id: "l2-add", label: "'2'ye 2 eklersek 4 olur' ilişkisini sözel ifade etti." },
      { id: "l2-check", label: "Sonuçta herkesin tabağı olduğunu kontrol etti." },
      { id: "l2-support", label: "Öğretmen desteğiyle saymaya katıldı." },
    ],
  },
  {
    id: 3,
    slug: "yuzer-batar",
    chapterLabel: "Bölüm 03",
    title: "Yüzer mi, Batar mı?",
    skillFocus: "Hipotez kurma ve neden-sonuç testi",
    meseNarration:
      "Şimdi dereden küçük bir sal yüzdürelim! Sence yaprak, büyük taş ve küçük tahta daldan hangileri suda yüzer, hangileri batar? Önce tahmin edelim, sonra suya bırakıp test edelim!",
    hintText:
      "Eline aldığında hangisi çok ağır gelir, hangisi tüy gibi hafiftir? Her nesne için 'Yüzer' veya 'Batar' tahminini seçip 'Suya Bırakalım'a basalım!",
    teacherPromptHint:
      "Yanlış tahminler harika bir öğrenme fırsatıdır! Suya bıraktıktan sonra 'Tahminimizle aynı mı oldu, neden?' sorusunu sorun ve mümkünse sınıfta bir kap suyla gerçek deney yapın.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Ağır ve hafif kavramlarını fark edip 'yüzer / batar' tahmini yapabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Tahmininin nedenini ('taş ağır olduğu için batar') kısa cümleyle söyleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Tahmin ile deney sonucunu karşılaştırıp malzeme özelliğiyle (tahta/taş) ilişkilendirebilir.",
      },
    },
    behaviors: [
      { id: "l3-hypothesis", label: "Deneyden önce nesne için tahmin (hipotez) yürüttü." },
      { id: "l3-why", label: "'Ağır / hafif' gibi neden-sonuç gerekçesi sundu." },
      { id: "l3-compare", label: "Tahmini ile deney sonucunu karşılaştırdı." },
      { id: "l3-curiosity", label: "Sınıfta başka nesneleri denemek için merak gösterdi." },
      { id: "l3-support", label: "Öğretmen desteğiyle tahmine katıldı." },
    ],
  },
  {
    id: 4,
    slug: "adil-paylasim",
    chapterLabel: "Bölüm 04",
    title: "Adil Fındık Paylaşımı",
    skillFocus: "Eşit paylaştırma ve problem çözme",
    meseNarration:
      "Piknik zamanı! Elimizde 6 lezzetli fındık var. Sincap Fındık ve Tavşan Pofuduk'un sepetlerine fındıkları kimse üzülmeden eşit şekilde nasıl paylaştırırız?",
    hintText:
      "Bir tane Sincap'ın sepetine, bir tane Tavşan'ın sepetine koyarak sırayla dağıtalım! Her iki sepette kaç fındık oldu?",
    teacherPromptHint:
      "Eşit paylaşım (3 – 3) tamamlandığında yaratıcı final sorusunu sorun: '3 arkadaş olsalardı ve 7 fındık olsaydı artan 1 fındığı ne yapardınız?' (Doğru-yanlış yok!).",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "'Bir sana, bir bana' diyerek sırayla paylaşım yapmaya katılabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "6 fındığın iki sepete 3'er 3'er eşit dağıldığını sayarak doğrulayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Artan 1 fındık problemi için yaratıcı çözüm ('ortadan böleriz', 'ortaya koyarız') üretebilir.",
      },
    },
    behaviors: [
      { id: "l4-share", label: "Sırayla dağıtarak eşit paylaşım (3–3) stratejisi kurdu." },
      { id: "l4-equal", label: "İki sepetteki miktarın eşitliğini sayarak kontrol etti." },
      { id: "l4-creative", label: "Artan fındık problemi için yaratıcı çözüm önerdi." },
      { id: "l4-explain", label: "Çözümünün neden adil olduğunu arkadaşlarına anlattı." },
      { id: "l4-support", label: "Öğretmen desteğiyle paylaşıma katıldı." },
    ],
  },
];

export interface WaterTestItem {
  id: "leaf" | "stone" | "wood";
  label: string;
  emoji: string;
  actualOutcome: "float" | "sink";
  explanation: string;
}

export const WATER_TEST_ITEMS: WaterTestItem[] = [
  {
    id: "leaf",
    label: "Yaprak",
    emoji: "🍃",
    actualOutcome: "float",
    explanation: "Yaprak çok hafif ve geniş olduğu için suyun üstünde yüzer!",
  },
  {
    id: "stone",
    label: "Büyük Taş",
    emoji: "🪨",
    actualOutcome: "sink",
    explanation: "Taş yoğun ve ağır olduğu için suyun dibine batar!",
  },
  {
    id: "wood",
    label: "Tahta Dal",
    emoji: "🪵",
    actualOutcome: "float",
    explanation: "Tahta dal suyun kaldırma kuvvetiyle yüzeyde yüzer!",
  },
];
