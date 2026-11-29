import {
  AgeAdaptationGuide,
  PreschoolAgeBand,
  SceneBehaviorOption,
} from "@/data/pofuduk-adventure";

export interface NaturalisticSceneMeta {
  id: number;
  slug: "iki-yaprak" | "yasam-alani" | "dort-mevsim" | "ormani-koru";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const NATURALISTIC_ADVENTURE_META = {
  id: "yaprak-dedektifi-ormani",
  title: "Yaprak Dedektifi & Dört Mevsim Ormanı",
  seriesLabel: "Meşe Ormanı · Doğacı Keşif · Macera 08",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const NATURALISTIC_SCENES: NaturalisticSceneMeta[] = [
  {
    id: 1,
    slug: "iki-yaprak",
    chapterLabel: "Bölüm 01",
    title: "Bu İki Yaprak Nasıl Ayrılıyor?",
    skillFocus: "Doğa gözlemi ve özellik karşılaştırma",
    meseNarration:
      "Büyüteçlerimizi elimize alalım! Ekranda iki farklı yaprak var: Bir Meşe yaprağı ve bir düz yaprak. Boyut, doku, renk ve şekil yönünden bu iki yaprak hangi yönleriyle birbirinden ayrılıyor?",
    hintText:
      "Alttaki 4 inceleme kartına (Boyut, Doku, Renk, Şekil) sırayla dokunup kenarlarındaki kıvrımlara ve damarlara birlikte bakalım!",
    teacherPromptHint:
      "Çocukların sadece 'farklı' demesi yerine 'birinin kenarı tırtıklı/dalgalı, diğerinin düz' gibi gözlem sözcükleri kullanmasını destekleyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "İki yaprağın renk tonu veya büyüklük farkını işaret ederek söyleyebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Kenar şekli ('kıvrımlı / düz') ve damar çizgileri gibi en az 2 özelliği karşılaştırabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Yaprak damarlarının ne işe yarayabileceğine dair ('su taşır') doğa hipotezi kurabilir.",
      },
    },
    behaviors: [
      { id: "n1-compare", label: "İki yaprak arasındaki şekil veya kenar farkını fark etti." },
      { id: "n1-texture", label: "Renk tonu, boyut veya damar dokusunu tarif etti." },
      { id: "n1-curiosity", label: "Yaprakların neden farklı olduğuna dair merak sorusu sordu." },
      { id: "n1-detail", label: "4 inceleme boyutunun birden fazlasına dikkatini verdi." },
      { id: "n1-support", label: "Öğretmen sorusuyla yaprak özelliğini fark etti." },
    ],
  },
  {
    id: 2,
    slug: "yasam-alani",
    chapterLabel: "Bölüm 02",
    title: "Kim Nerede Yaşar?",
    skillFocus: "Canlıları sınıflandırma ve yaşam alanı ilişkisi",
    meseNarration:
      "Üç orman dostumuz evine dönmek istiyor: Ördek, Sincap ve Arı! Haydi her dostumuzu seçip onun için en uygun yaşam alanıyla eşleştirelim ve nedenini konuşalım.",
    hintText:
      "Önce bir canlıya dokunun, sonra yaşam alanına (Gölet, Meşe Ağacı veya Çiçek Bahçesi) tıklayın!",
    teacherPromptHint:
      "Her eşleşmede 'Ördek neden göleti seçti? Arı çiçeklerin yanında ne yapar?' diye sorarak canlı-çevre ilişkisini derinleştirin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Ördeği suya, sincabı ağaca doğru biçimde eşleştirebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Canlının fiziksel özelliğiyle ('yüzebilir / tırmanabilir / uçar') yaşam alanını bağlayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Arıların çiçeklere nasıl yardım ettiğini (ekosistem bağı) basitçe açıklayabilir.",
      },
    },
    behaviors: [
      { id: "n2-match", label: "Canlıları doğal yaşam alanlarıyla doğru eşleştirdi." },
      { id: "n2-adapt", label: "Canlının özelliğiyle yuvası arasında neden-sonuç kurdu." },
      { id: "n2-classify", label: "Su, ağaç ve çiçek canlılarını sınıflandırabildi." },
      { id: "n2-example", label: "Listede olmayan başka bir canlı ve yuvasından örnek verdi." },
      { id: "n2-support", label: "Öğretmen ipucuyla eşleştirmeye katıldı." },
    ],
  },
  {
    id: 3,
    slug: "dort-mevsim",
    chapterLabel: "Bölüm 03",
    title: "Meşe Ağacı'nın Dört Mevsimi",
    skillFocus: "Mevsim döngüsü ve doğa olaylarını gözlemleme",
    meseNarration:
      "Meşe Ağacımız yıl boyunca 4 farklı elbiseye bürünür! İlkbahar, Yaz, Sonbahar ve Kış kartlarına dokunarak ağacımızın nasıl değiştiğini birlikte izleyelim.",
    hintText:
      "Her mevsime dokunduğunuzda ortadaki ağaç dönüşür! Çocuklara 'Şu an dışarıdaki hava hangi mevsime benziyor?' diye sorabilirsiniz.",
    teacherPromptHint:
      "Mevsimler arasında geçiş yaparken 'Sonbaharda yapraklar neden dökülür? Kışın hayvanlar ne yapar?' sorularıyla döngü bilincini pekiştirin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Karlı (kış) ve güneşli/çiçekli (yaz/ilkbahar) mevsim görsellerini tanıyabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Dört mevsimde ağaçta yaşanan temel değişimi ('çiçek açar, sararır, kar yağar') anlatabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Mevsimlerin döngüsel sırasını ve kıyafet/doğa uyumunu gerekçeleriyle açıklayabilir.",
      },
    },
    behaviors: [
      { id: "n3-seasons", label: "Mevsimlere göre doğadaki değişimleri doğru tanımladı." },
      { id: "n3-cycle", label: "Mevsimlerin birbirini izleyen bir döngü olduğunu fark etti." },
      { id: "n3-connect", label: "Bugünkü hava durumunu veya kendi gözlemini bağladı." },
      { id: "n3-why", label: "Yaprak dökümü veya çiçek açma hakkında neden sorusu kurdu." },
      { id: "n3-support", label: "Görsel ipuçlarıyla mevsimleri adlandırdı." },
    ],
  },
  {
    id: 4,
    slug: "ormani-koru",
    chapterLabel: "Bölüm 04",
    title: "Ormanımızı Birlikte Koruyalım!",
    skillFocus: "Çevre bilinci ve ekolojik sorumluluk",
    meseNarration:
      "Piknikten sonra çimenlerin üstünde birkaç eşya unutulmuş! Haydi dikkatle bakalım: Hangilerini geri dönüşüm ve çöp kutusuna toplayalım, hangisi doğaya ait olduğu için yerinde kalmalı?",
    hintText:
      "Plastik şişe, kağıt ve muz kabuğuna dokunup doğayı temizleyin — ama canlı papatyaya dokununca ne olacağına dikkat edin!",
    teacherPromptHint:
      "Temizlik bittikten sonra final sorusunu sorun: 'Okulumuzun bahçesindeki ağaçları ve minik canlıları korumak için bugün birlikte ne yapabiliriz?'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Çöplerin yere değil kutuya atılması gerektiğini fark edip temizliğe katılabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Canlı çiçeği koparmamak gerektiğini ve çöplerin hayvanlara zarar verebileceğini söyleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Geri dönüşüm, su tasarrufu veya ağaç koruma için somut sınıf önerisi geliştirebilir.",
      },
    },
    behaviors: [
      { id: "n4-clean", label: "Doğaya ait olmayan atıkları doğru biçimde ayırt etti." },
      { id: "n4-living", label: "Canlı çiçeğin doğada kalması gerektiğini fark etti." },
      { id: "n4-care", label: "Çevreyi ve canlıları koruma sorumluluğunu sözlü ifade etti." },
      { id: "n4-action", label: "Okul bahçesi veya ev için somut bir çevre fikri önerdi." },
      { id: "n4-support", label: "Öğretmen yönlendirmesiyle çevre etkinliğine katıldı." },
    ],
  },
];
