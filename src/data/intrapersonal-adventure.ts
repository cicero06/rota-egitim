import {
  AgeAdaptationGuide,
  PreschoolAgeBand,
  SceneBehaviorOption,
} from "@/data/pofuduk-adventure";

export interface IntrapersonalSceneMeta {
  id: number;
  slug: "ic-hava" | "kose-secimi" | "sakinlesme-cantasi" | "gurur-agaci";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const INTRAPERSONAL_ADVENTURE_META = {
  id: "icimdeki-hava-durumu",
  title: "İçimdeki Hava Durumu & Seçim Köşesi",
  seriesLabel: "Meşe Ormanı · İçsel-Öze Dönük Keşif · Macera 07",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const INTRAPERSONAL_SCENES: IntrapersonalSceneMeta[] = [
  {
    id: 1,
    slug: "ic-hava",
    chapterLabel: "Bölüm 01",
    title: "Bugün İçimdeki Hava Nasıl?",
    skillFocus: "Kendi duygusunu fark etme ve adlandırma",
    meseNarration:
      "Tıpkı gökyüzü gibi bizim içimizde de bazen güneş açar, bazen bulutlar geçer! Gözlerimizi 3 saniye kapatıp kendimizi dinleyelim — bugün senin içindeki hava durumu hangisine benziyor?",
    hintText:
      "Çocuklara her duygunun normal olduğunu hatırlatın: 'Güneşli olmak da güzel, yağmurlu veya rüzgârlı hissetmek de çok doğal!'",
    teacherPromptHint:
      "Hiçbir çocuğu paylaşmaya zorlamayın; yalnızca parmakla işaret etmek isteyenler de rahatça katılabilir.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Güneşli (mutlu) ve yağmurlu (üzgün) arasındaki farkı seçerek gösterebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Kendi duygusunu hava durumu metaforuyla eşleştirip 1 kelimeyle adlandırabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Neden öyle hissettiğini ('sabah sevdiğim oyunu oynadığım için güneşliyim') açıklayabilir.",
      },
    },
    behaviors: [
      { id: "i1-name", label: "Kendi duygusunu hava durumu kartıyla eşleştirip ifade etti." },
      { id: "i1-pause", label: "Kısa sessizlik anında kendi içini dinlemeye özen gösterdi." },
      { id: "i1-reason", label: "Hissettiği duygunun nedenini kısa bir cümleyle paylaştı." },
      { id: "i1-accept", label: "Farklı duyguların doğal olduğunu fark etti." },
      { id: "i1-support", label: "Öğretmen sorusuyla kendi duygusunu seçti." },
    ],
  },
  {
    id: 2,
    slug: "kose-secimi",
    chapterLabel: "Bölüm 02",
    title: "Bugün Bu Köşeyi Neden Seçtin?",
    skillFocus: "Bağımsız tercih yapma ve seçim gerekçesi sunma",
    meseNarration:
      "Sınıfımızda üç harika köşe var: Kitap Köşesi, Boyama Köşesi ve Doğa Köşesi! Bugün bunlardan birini seçsen hangisine giderdin ve senin için nedeni ne olurdu?",
    hintText:
      "Burada herkesin tercihi farklı olabilir! 'Çünkü resim yaparken rahatlıyorum' veya 'Çünkü yaprakları incelemeyi merak ediyorum' gibi kendi nedenlerini dinleyelim.",
    teacherPromptHint:
      "Çocuğun arkadaşından etkilenmeden kendi tercihini ifade etmesini destekleyin: 'Senin seçimin çok özel, nedeni neydi?'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Sevdiği bir etkinlik köşesini seçip 'bunu seviyorum' diyebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Seçiminin kişisel nedenini ('çünkü boyama yapmayı seviyorum') söyleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Tercihini kendi ruh hali veya merakıyla ('bugün sakinleşmek istedim') ilişkilendirebilir.",
      },
    },
    behaviors: [
      { id: "i2-choose", label: "Kendi isteğine göre bağımsız bir köşe seçimi yaptı." },
      { id: "i2-why", label: "Seçiminin kişisel nedenini kendi kelimeleriyle açıkladı." },
      { id: "i2-interest", label: "Kendi ilgi alanını veya merakını fark ettiğini gösterdi." },
      { id: "i2-respect", label: "Başkalarının farklı tercihlerine saygı duydu." },
      { id: "i2-support", label: "Öğretmen yönlendirmesiyle tercihini paylaştı." },
    ],
  },
  {
    id: 3,
    slug: "sakinlesme-cantasi",
    chapterLabel: "Bölüm 03",
    title: "Sakinleşme Çantam",
    skillFocus: "Öz-düzenleme ve sakinleşme stratejisi seçme",
    meseNarration:
      "Bazen içimizde rüzgârlar esebilir veya bir şeye üzülebiliriz. Böyle anlarda seni en çok hangisi sakinleştirir? Gelin Çiçek Nefesi'ni hep birlikte deneyelim!",
    hintText:
      "'🌸 Çiçek Nefesi' kartına tıklayınca ekrandaki nefes halkası büyüyüp küçülür — tüm sınıf burnundan çiçek koklar gibi nefes alıp üfleyerek deneyebilir!",
    teacherPromptHint:
      "Her çocuğun sakinleşme yolu farklıdır (kimi nefes alır, kimi su içer, kimi resim çizer). Çocukların kendi yolunu keşfetmesini destekleyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Sınıfça yapılan 'çiçek kokla – mumu üfle' nefes oyununa eşlik edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Üzüldüğünde veya kızdığında kendine iyi gelen 1 sakinleşme yolunu seçebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Zorlandığı bir anı hatırlayıp o anda hangi stratejiyi kullanabileceğini anlatabilir.",
      },
    },
    behaviors: [
      { id: "i3-breathe", label: "Çiçek nefesi sakinleşme egzersizine dikkatle eşlik etti." },
      { id: "i3-tool", label: "Kendine iyi gelen sakinleşme yöntemini seçip söyledi." },
      { id: "i3-reflect", label: "Zorlandığı bir anda ne yapabileceğini düşündü." },
      { id: "i3-body", label: "Nefes sonrası bedenindeki rahatlamayı fark etti." },
      { id: "i3-support", label: "Öğretmen modellemesiyle egzersize katıldı." },
    ],
  },
  {
    id: 4,
    slug: "gurur-agaci",
    chapterLabel: "Bölüm 04",
    title: "Kendimle Gurur Duyduğum An",
    skillFocus: "Öz-yeterlik, çabayı fark etme ve büyüme zihniyeti",
    meseNarration:
      "Meşe Ağacı her yeni denememizde biraz daha büyür! Bugün tek başına denediğin, çabaladığın veya kendinde sevdiğin bir özelliğini paylaşır mısın? Her paylaşımla ağacımıza bir yıldız ekleyelim!",
    hintText:
      "Aşağıdaki 3 cümle başlangıcından birine dokunun ve gönüllü çocukların küçük başarılarını dinleyip '+ Yıldız Ekle' butonuna basın!",
    teacherPromptHint:
      "Sonuçtan çok ÇABAYI övün ('Başta zorlandın ama tekrar denedin!'). Final sorusu: 'Yarın yeni bir şey denerken kendine cesaret vermek için ne söylerdin?'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Yapabildiği basit bir beceriyi ('ayakkabımı giydim / resim yaptım') gururla söyleyebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Çabalayarak başardığı bir anı veya kendinde sevdiği bir yönü paylaşabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Zorlandığında kendine cesaret verecek olumlu iç konuşma ('Deneyerek öğrenebilirim') üretebilir.",
      },
    },
    behaviors: [
      { id: "i4-pride", label: "Kendi çabasını veya başardığı bir işi gururla ifade etti." },
      { id: "i4-growth", label: "Zorlandığında tekrar deneyebileceğini fark etti." },
      { id: "i4-selftalk", label: "Kendine cesaret veren olumlu bir cümle kurdu." },
      { id: "i4-strength", label: "Kendinde sevdiği bir özelliği adlandırdı." },
      { id: "i4-support", label: "Öğretmen hatırlatmasıyla kendi başarısını fark etti." },
    ],
  },
];
