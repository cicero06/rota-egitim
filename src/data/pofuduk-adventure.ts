export type PreschoolAgeBand = "3-4" | "4-5" | "5-6";

export interface SceneBehaviorOption {
  id: string;
  label: string;
}

export interface AgeAdaptationGuide {
  promptLabel: string;
  expectation: string;
}

export interface AdventureSceneMeta {
  id: number;
  slug: "kayip" | "baykus" | "ipucu" | "hikaye-treni";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const POFUDUK_ADVENTURE_META = {
  id: "pofuduk-kayip-havuc",
  title: "Pofuduk'un Kayıp Havucu",
  seriesLabel: "Meşe Ormanı · Sözel-Dilsel Keşif · Macera 01",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
  mebReference:
    "2024 MEB Okul Öncesi Eğitim Programı — Dinleme/İzleme, Konuşma ve Diyaloglu Okuma uyumlu",
};

export const POFUDUK_SCENES: AdventureSceneMeta[] = [
  {
    id: 1,
    slug: "kayip",
    chapterLabel: "Bölüm 01",
    title: "Bir şey kayboldu!",
    skillFocus: "Dinleme ve anlama",
    meseNarration:
      "Pofuduk bugün arkadaşlarıyla pikniğe gidiyordu. Ama küçük bir taşa takıldı ve sepeti devrildi! Şimdi boş sepetine bakıyor. Sence Pofuduk neyi kaybetti?",
    hintText:
      "Pofuduk uzun kulaklı, turuncu renkli çıtır çıtır bir sebzeyi çok sever! İstersen alttan 3 görsel seçeneği açabiliriz.",
    teacherPromptHint:
      "Önce çocukların kendi sözlü yanıtlarını bekleyin. İsterseniz derinleştirmek için: 'Pofuduk neden üzgün? Sepetine ne oldu? Şimdi ne yapabilir?' diye sorun.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Tek kelimeyle ('havuç') veya görseli işaret ederek katılabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Kısa cümleyle ('Sepeti düştü, havucu kayboldu') düşüncesini ifade edebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Neden-sonuç bağlacı ('Taşa takıldığı için...') kullanarak olayı açıklayabilir.",
      },
    },
    behaviors: [
      { id: "s1-remember", label: "Hikâyedeki olayı ve kaybolan nesneyi hatırladı." },
      { id: "s1-cause", label: "Neden-sonuç ilişkisini sözel olarak ifade etti." },
      { id: "s1-emotion", label: "Pofuduk'un duygusunu (üzgün/şaşkın) fark etti." },
      { id: "s1-syllable", label: "İsteğe bağlı 'ha-vuç' hece alkışına eşlik etti." },
      { id: "s1-support", label: "Öğretmen desteğiyle veya görsel ipucuyla cevap verdi." },
    ],
  },
  {
    id: 2,
    slug: "baykus",
    chapterLabel: "Bölüm 02",
    title: "Baykuş'a ne soralım?",
    skillFocus: "Soru sorma ve cümle kurma",
    meseNarration:
      "Pofuduk yolun kenarında yüksek bir dalda oturan Baykuş'u gördü. Baykuş yukarıdan her şeyi görmüş olabilir! Sence Pofuduk, Baykuş'a ne söylemeli?",
    hintText:
      "Örnek başlangıçlar: 'Merhaba Baykuş, benim havucumu gördün mü?' veya 'Baykuş arkadaş, sepetim devrildi, yardım eder misin?'",
    teacherPromptHint:
      "Çocukların önüne hemen hazır şık koymayın; önce kendi cümlelerini kurmalarına fırsat verin. Cümleyi yazmak zorunlu değildir — sözlü ifadeden sonra 'Baykuş'a soralım' ile devam edebilirsiniz.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "2–3 kelimelik basit rica/soru ('Havuç nerede?') kurabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Bağlama uygun tam bir soru cümlesi oluşturabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Nezaket ifadesi ekleyerek ('Merhaba Baykuş, acaba...') diyalog kurabilir.",
      },
    },
    behaviors: [
      { id: "s2-question", label: "Baykuş'a bağlama uygun bir soru oluşturdu." },
      { id: "s2-sentence", label: "Sözcükleri anlamlı bir cümle içinde birleştirdi." },
      { id: "s2-role", label: "Karakter adına (Pofuduk gibi) konuştu." },
      { id: "s2-polite", label: "Selamlaşma veya nezaket ifadesi kullandı." },
      { id: "s2-support", label: "Öğretmen desteğiyle veya ipucuyla cümle kurdu." },
    ],
  },
  {
    id: 3,
    slug: "ipucu",
    chapterLabel: "Bölüm 03",
    title: "İpucunun peşinde",
    skillFocus: "Kelime bilgisi ve betimleme",
    meseNarration:
      "Baykuş gülümsedi ve şöyle dedi: 'Büyük, sarı yapraklı ağacın arkasına bakın!' Haydi ipucunu hatırlayalım — hangi ağaca bakmalıyız?",
    hintText:
      "Baykuş'un iki önemli ipucu vardı: Hem 'büyük' hem de 'sarı yapraklı'! Tahtadaki üç ağacı birlikte karşılaştıralım.",
    teacherPromptHint:
      "Çocuk sadece 'sarı' derse cümleyi genişletin: 'Evet, sarı yapraklı bir ağaç. Peki büyük mü, küçük mü? Neresine bakacağız? Arkasına!'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Tek bir özelliği ('sarı' veya 'büyük') söyleyerek ağacı gösterebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Renk ve büyüklük gibi iki özelliği bir arada ('büyük sarı ağaç') söyleyebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Renk, büyüklük ve konum sözcüğünü ('büyük sarı ağacın arkası') birlikte açıklayabilir.",
      },
    },
    behaviors: [
      { id: "s3-color", label: "Nesnenin rengini ifade etti." },
      { id: "s3-size", label: "Büyüklüğünü tarif etti." },
      { id: "s3-location", label: "Konum bildiren sözcük ('arkasında') kullandı." },
      { id: "s3-reason", label: "Seçiminin nedenini açıkladı." },
      { id: "s3-support", label: "Öğretmen desteğiyle cevap verdi." },
    ],
  },
  {
    id: 4,
    slug: "hikaye-treni",
    chapterLabel: "Bölüm 04",
    title: "Bizim hikâyemiz",
    skillFocus: "Olay sıralama, anlatma ve yaratıcı ifade",
    meseNarration:
      "Yaşasın! Pofuduk havucunu büyük sarı ağacın arkasında buldu! Şimdi yaşadığımız macerayı Hikâye Treni'ne sırayla dizip birlikte yeniden anlatalım.",
    hintText:
      "Önce ormanda ne olmuştu? Sonra kimden yardım istedik? En sonunda havucu nerede bulduk?",
    teacherPromptHint:
      "Sıralama bittikten sonra 1–2 gönüllü çocuk hikayeyi kendi kelimeleriyle anlatsın. Ardından yaratıcı final sorusunu sorun: 'Pofuduk havucunu bulamasaydı hikâyemiz nasıl devam ederdi?'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Görselleri göstererek 'önce düştü, sonra buldu' şeklinde eşlik edebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Üç olayı doğru sıraya koyup kısa cümlelerle anlatabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Olayları akıcı biçimde anlatıp alternatif yaratıcı hikâye sonu üretebilir.",
      },
    },
    behaviors: [
      { id: "s4-order", label: "Önce, sonra ve en sonunda ilişkisini kurdu." },
      { id: "s4-retell", label: "Yaşanan olayları kendi kelimeleriyle anlattı." },
      { id: "s4-creative", label: "Alternatif hikâye sonu için yaratıcı fikir üretti." },
      { id: "s4-listen", label: "Arkadaşının anlatımını dikkatle dinledi." },
      { id: "s4-support", label: "Öğretmen desteğiyle sıralamaya katıldı." },
    ],
  },
];

export interface StoryTrainCard {
  id: string;
  orderIndex: number; // 0 = Önce, 1 = Sonra, 2 = En sonunda
  emoji: string;
  text: string;
}

export const STORY_TRAIN_CARDS: StoryTrainCard[] = [
  {
    id: "card-found",
    orderIndex: 2,
    emoji: "🥕",
    text: "Havucunu büyük sarı ağacın arkasında buldu.",
  },
  {
    id: "card-lost",
    orderIndex: 0,
    emoji: "🐰",
    text: "Pofuduk pikniğe giderken havucunu kaybetti.",
  },
  {
    id: "card-owl",
    orderIndex: 1,
    emoji: "🦉",
    text: "Ağaçtaki Baykuş'a yardım sordu.",
  },
];
