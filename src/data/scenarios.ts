import { ClassroomActivity } from "@/types/mese";

/**
 * Sınıf Tahtası · 8 Öğrenme Alanı Mini Etkinlikleri (Meşe 2.0).
 * Tüm sınıf aynı ders oturumunda akıllı tahtadan ilgili alanın mini etkinliğini başlatır;
 * öğretmen gözlemlerini kanıta dayalı Öğrenme Pasaportuna kaydeder (etiketleme yok).
 */
export const CLASSROOM_ACTIVITIES: ClassroomActivity[] = [
  {
    id: "sozel-tavsan",
    title: "Sözel-Dilsel Alan",
    subtitle: "Hikaye Tamamlama & Sözlü İfade",
    primaryDomain: "verbal",
    coveredDomains: ["verbal", "interpersonal"],
    modality: "story",
    modalityLabel: "Hikaye & İfade",
    sceneTheme: "Tavşan Ormanı",
    bgGradient: "from-[#d96b62] via-[#c85a53] to-[#a9443e]",
    learningGoal: "Düşüncesini sözlü ifade etme, kelime merakı ve hikaye tamamlama.",
    mesePrompt: "Ormandaki tavşan sence ne dedi?",
    teacherGuide:
      "Tahtadaki tavşanı ve T-A-V-Ş-A-N harf kartlarını sınıfa gösterin. Çocukların kurduğu cümleleri dinleyip hikaye tamamlamaya istekli olanları gözlem panelinden işaretleyin.",
    stimulusVisual: {
      mainEmoji: "🐰",
      secondaryEmojis: ["💬", "📖", "🌲"],
    },
    branches: [
      {
        id: "v-1",
        label: "Arkadaşlarına oyun oynamaya çağrı yaptı!",
        emoji: "🗣️",
        focusDomain: "verbal",
        secondaryDomain: "interpersonal",
        socraticQuestion:
          "Çok güzel! Peki tavşan arkadaşlarını çağırmak için hangi sihirli cümleyi kurmuş olabilir?",
        classroomActionStep:
          "İki gönüllü öğrenci tavşan ve sincap olup 1 cümleyle selamlaşsın!",
        teacherCue: "Zengin kelimeler veya diyalog kuran öğrencileri işaretleyin.",
      },
      {
        id: "v-2",
        label: "Ormanda kaybolan havucunu sordu!",
        emoji: "🥕",
        focusDomain: "verbal",
        secondaryDomain: "logical",
        socraticQuestion:
          "Harika bir hikaye! Tavşan havucunu bulmak için ilk hangi soruyu sormalı?",
        classroomActionStep:
          "Sınıfça 'Nerede olabilir?' sorusunu 3 farklı ses tonuyla deneyelim!",
        teacherCue: "Soru sorma ve hikaye devam ettirme ilgisini işaretleyin.",
      },
      {
        id: "v-3",
        label: "Kafiyeli küçük bir tekerleme söyledi!",
        emoji: "🎶",
        focusDomain: "verbal",
        secondaryDomain: "musical",
        socraticQuestion:
          "Bayıldım! 'Tavşan' kelimesine benzeyen başka hangi kelimeleri bulabiliriz?",
        classroomActionStep:
          "Tüm sınıf hep birlikte 'T-A-V-Ş-A-N' hecelerini alkışlayarak söylesin!",
        teacherCue: "Ses-kelime ilgisi ve ritmik konuşma gösterenleri işaretleyin.",
      },
    ],
  },
  {
    id: "mantiksal-oruntu",
    title: "Mantıksal-Matematiksel Alan",
    subtitle: "Örüntü Tamamlama & Neden-Sonuç",
    primaryDomain: "logical",
    coveredDomains: ["logical", "visual"],
    modality: "visual",
    modalityLabel: "Örüntü & Akıl Yürütme",
    sceneTheme: "Blok Atölyesi",
    bgGradient: "from-[#d99526] via-[#c7821b] to-[#a66612]",
    learningGoal: "Renk-şekil örüntüsünü fark etme ve tahmininin nedenini açıklama.",
    mesePrompt: "Kırmızı, mavi, kırmızıdan sonra ne gelir?",
    teacherGuide:
      "Ekrandaki Kırmızı Daire – Mavi Üçgen örüntüsünü tüm sınıfla yüksek sesle okuyun. 'Neden mavi üçgen dedin?' sorusuyla akıl yürütmeyi gözlemleyin.",
    stimulusVisual: {
      mainEmoji: "🧩",
      secondaryEmojis: ["🔴", "🔷", "🔴", "🔷", "❓"],
    },
    branches: [
      {
        id: "l-1",
        label: "Mavi üçgen gelir, çünkü sırayla değişiyor!",
        emoji: "🔷",
        focusDomain: "logical",
        secondaryDomain: "visual",
        socraticQuestion:
          "Süper yakaladın! Peki bundan sonraki İKİ şekil ne olur sence?",
        classroomActionStep:
          "Sınıftan 4 öğrenci öne çıkıp 'otur – kalk – otur – kalk' canlı örüntüsü kursun!",
        teacherCue: "Kuralı ('çünkü sırayla gidiyor') açıklayan öğrencileri işaretleyin.",
      },
      {
        id: "l-2",
        label: "Blokları sayıp kaç tane olduğunu bulalım!",
        emoji: "🧱",
        focusDomain: "logical",
        secondaryDomain: "kinesthetic",
        socraticQuestion:
          "Çok iyi fikir! Kırmızı bloklarla mavi bloklar eşit mi, nasıl anlarız?",
        classroomActionStep:
          "Parmaklarımızla kırmızı ve mavi şekilleri sınıfça birlikte sayalım!",
        teacherCue: "Sayma ve karşılaştırma ilgisi gösteren öğrencileri işaretleyin.",
      },
      {
        id: "l-3",
        label: "Kendi yeni örüntü kuralımızı kuralım!",
        emoji: "✨",
        focusDomain: "logical",
        secondaryDomain: "verbal",
        socraticQuestion:
          "Harika! Üç renkli bir örüntü kursak üçüncü renk hangisi olsun?",
        classroomActionStep:
          "Sınıftaki 3 farklı renkli kalemle masada yeni bir dizi oluşturalım!",
        teacherCue: "Yeni kural üreten ve tahmin yürüten öğrencileri işaretleyin.",
      },
    ],
  },
  {
    id: "gorsel-hazine",
    title: "Görsel-Uzamsal Alan",
    subtitle: "Harita Okuma & Yön Hayal Etme",
    primaryDomain: "visual",
    coveredDomains: ["visual", "logical"],
    modality: "visual",
    modalityLabel: "Harita & Uzamsal",
    sceneTheme: "Hazine Haritası",
    bgGradient: "from-[#3f8fd2] via-[#2f78b8] to-[#235e94]",
    learningGoal: "Yön, konum ve görsel yol ilişkilerini zihinde canlandırma.",
    mesePrompt: "Hazineye giden yolu çizsen nasıl olurdu?",
    teacherGuide:
      "Haritadaki başlangıç noktasını (Meşe) ve hazine sandığını gösterin. Çocuklardan yön tarifi ('ağacın üstünden, nehrin yanından') alarak uzamsal ifadeleri gözlemleyin.",
    stimulusVisual: {
      mainEmoji: "🗺️",
      secondaryEmojis: ["🌰", "🌲", "⛰️", "🧰"],
    },
    branches: [
      {
        id: "vi-1",
        label: "Ağaçların arasından kıvrımlı bir patika çizelim!",
        emoji: "✏️",
        focusDomain: "visual",
        secondaryDomain: "naturalistic",
        socraticQuestion:
          "Çok güzel bir rota! Peki bu yolda kaybolmamak için hangi işaretleri koyardın?",
        classroomActionStep:
          "Parmağımızla havada kıvrımlı hazine yolunu tüm sınıf birlikte çizelim!",
        teacherCue: "Yön, şekil ve konum detaylarını tarif eden öğrencileri işaretleyin.",
      },
      {
        id: "vi-2",
        label: "En kısa düz yolu bulup köprü yapalım!",
        emoji: "🌉",
        focusDomain: "visual",
        secondaryDomain: "logical",
        socraticQuestion:
          "Zekice! Düz yol neden kıvrımlı yoldan daha hızlı ulaştırır sence?",
        classroomActionStep:
          "Sınıfın iki ucu arasında en kısa yolu gözümüzle tahmin edip adımlayalım!",
        teacherCue: "Mesafe ve kısalık karşılaştırması yapan öğrencileri işaretleyin.",
      },
      {
        id: "vi-3",
        label: "Haritaya gizli renkli ipuçları saklayalım!",
        emoji: "🎨",
        focusDomain: "visual",
        secondaryDomain: "verbal",
        socraticQuestion:
          "Harika tasarım! Hangi renk 'dur', hangi renk 'devam et' anlamına gelsin?",
        classroomActionStep:
          "Etkinlik sonrası köşede kendi 3 adımlı sınıf haritamızı çizelim!",
        teacherCue: "Sembol ve renk eşleştirmesi öneren öğrencileri işaretleyin.",
      },
    ],
  },
  {
    id: "bedensel-ruzgar",
    title: "Bedensel-Kinestetik Alan",
    subtitle: "Hareketle Canlandırma & Koordinasyon",
    primaryDomain: "kinesthetic",
    coveredDomains: ["kinesthetic", "naturalistic"],
    modality: "kinesthetic",
    modalityLabel: "Hareket & Drama",
    sceneTheme: "Rüzgâr Parkuru",
    bgGradient: "from-[#7a68d6] via-[#6654c2] to-[#4e3fa0]",
    learningGoal: "Doğa olayını beden hareketiyle canlandırma ve denge koordinasyonu.",
    mesePrompt: "Rüzgâr nasıl eser, hareketinle gösterir misin?",
    teacherGuide:
      "Çocukları ayağa kaldırın! Önce hafif meltem, sonra güçlü fırtına canlandırması yaptırın. Hareketle öğrenmeye yüksek katılım gösterenleri işaretleyin.",
    stimulusVisual: {
      mainEmoji: "🌬️",
      secondaryEmojis: ["🤸", "🍃", "🌀"],
    },
    branches: [
      {
        id: "k-1",
        label: "Kollarımızı açıp hafif rüzgâr gibi salınalım!",
        emoji: "🌿",
        focusDomain: "kinesthetic",
        secondaryDomain: "naturalistic",
        socraticQuestion:
          "Harika salınım! Peki rüzgâr hızlanınca ağaç dalları nasıl hareket eder?",
        classroomActionStep:
          "Tüm sınıf 5 saniye hafif meltem, 5 saniye güçlü rüzgâr olup sonra durgunlaşsın!",
        teacherCue: "Beden kontrolü ve hareketle canlandırmaya istekli olanları işaretleyin.",
      },
      {
        id: "k-2",
        label: "Renkli taşların üstünden zıplayarak geçelim!",
        emoji: "👟",
        focusDomain: "kinesthetic",
        secondaryDomain: "logical",
        socraticQuestion:
          "Süper denge! Tek ayakla mı yoksa çift ayakla mı daha rahat zıpladın?",
        classroomActionStep:
          "Olduğumuz yerde 3 minik zıplama yapıp ellerimizle dizlerimize dokunalım!",
        teacherCue: "Denge ve el-ayak koordinasyonuyla öne çıkanları işaretleyin.",
      },
      {
        id: "k-3",
        label: "Rüzgârın sesini ve hareketini birlikte yapalım!",
        emoji: "💨",
        focusDomain: "kinesthetic",
        secondaryDomain: "musical",
        socraticQuestion:
          "Müthiş! Yavaş dönerken çıkardığımız sesle hızlı dönerkenki ses nasıl değişti?",
        classroomActionStep:
          "Sınıfça 'vuuu' sesiyle kollarımızı yavaşça yukarı kaldırıp indirelim!",
        teacherCue: "Hareket + ses eşleştirmesi yapan öğrencileri işaretleyin.",
      },
    ],
  },
  {
    id: "muzikal-yagmur",
    title: "Müzikal-Ritmik Alan",
    subtitle: "Ses Dizisi, Ritim & Orff Atölyesi",
    primaryDomain: "musical",
    coveredDomains: ["musical", "kinesthetic", "logical"],
    modality: "auditory",
    modalityLabel: "Müzik & Ritim",
    sceneTheme: "Yağmur Ritmi",
    bgGradient: "from-[#3ca374] via-[#2e8a60] to-[#216b49]",
    learningGoal: "Ritim kalıbını dinleme, tekrar etme ve kendi yağmur ritmini üretme.",
    mesePrompt: "Yağmur damlaları nasıl bir ritim tutar?",
    teacherGuide:
      "Ritmi Çal butonuna basın! Önce tek parmakla 'çiseleyen yağmur', sonra iki elle 'sağanak' ritmi yapın. Ritim tutamayanları olumsuz işaretlemeyin.",
    stimulusVisual: {
      mainEmoji: "🌧️",
      secondaryEmojis: ["🥁", "🎵", "👏"],
      rhythmPattern: ["● Tık", "● Tık", "— Dur", "○ Şıp", "○ Şıp"],
    },
    branches: [
      {
        id: "m-1",
        label: "Parmaklarımızla hafif yağmur ritmi çalalım!",
        emoji: "🌧️",
        focusDomain: "musical",
        secondaryDomain: "kinesthetic",
        socraticQuestion:
          "Kulağın çok keskin! Peki yağmur hızlanıp gök gürlerse ritmimiz nasıl değişir?",
        classroomActionStep:
          "Tüm sınıf dizlerine önce tek parmakla yavaş, sonra avuç içiyle hızlı vursun!",
        teacherCue: "Hız ve şiddet değişimine ritimle eşlik edenleri işaretleyin.",
      },
      {
        id: "m-2",
        label: "Ritim çubuklarıyla kendi yağmur şarkımızı yapalım!",
        emoji: "🎶",
        focusDomain: "musical",
        secondaryDomain: "verbal",
        socraticQuestion:
          "Harika beste! Bu ritme 2 kelimelik bir yağmur nakaratı eklesek ne olur?",
        classroomActionStep:
          "Sınıfça 'Şıp şıp damla, gel oyna!' sözünü alkış ritmiyle söyleyelim!",
        teacherCue: "Kendi ritmini veya melodisini üreten öğrencileri işaretleyin.",
      },
      {
        id: "m-3",
        label: "Kaç damla sesi duyduğumuzu sayalım!",
        emoji: "🔢",
        focusDomain: "logical",
        secondaryDomain: "musical",
        socraticQuestion:
          "Süper dikkat! İki hızlı, bir yavaş vuruşta toplam kaç ses saydık?",
        classroomActionStep:
          "Gözlerimizi kapatıp öğretmenin alkış sayısını parmaklarımızla gösterelim!",
        teacherCue: "İşitsel örüntü ve sayı eşleştirmesi yapanları işaretleyin.",
      },
    ],
  },
  {
    id: "sosyal-oyuncak",
    title: "Sosyal-Kişilerarası Alan",
    subtitle: "Empati, Paylaşma & Yardımlaşma",
    primaryDomain: "interpersonal",
    coveredDomains: ["interpersonal", "intrapersonal", "verbal"],
    modality: "story",
    modalityLabel: "Empati & İş Birliği",
    sceneTheme: "Paylaşım Köşesi",
    bgGradient: "from-[#e67e3c] via-[#d26a2b] to-[#b0521c]",
    learningGoal: "Başkasının duygusunu fark etme ve destekleyici iletişim kurma.",
    mesePrompt: "Oyuncağı düşen arkadaşın şu an ne hissediyor olabilir?",
    teacherGuide:
      "Ekrandaki 3 duygu yüzünü (üzgün, şaşkın, mutlu) sınıfa gösterin. Çocukların empati cümlelerini ve çözüm önerilerini gözlemleyin.",
    stimulusVisual: {
      mainEmoji: "🤝",
      secondaryEmojis: ["😢", "😐", "😊", "🚗"],
    },
    branches: [
      {
        id: "s-1",
        label: "Üzülmüş olabilir, yanına gidip birlikte toplayalım!",
        emoji: "🤗",
        focusDomain: "interpersonal",
        secondaryDomain: "kinesthetic",
        socraticQuestion:
          "Çok sıcacık bir davranış! Yanına gittiğinde ona kendini iyi hissettirecek ne söylersin?",
        classroomActionStep:
          "Yanındaki arkadaşına dönüp 'İstersen sana yardım edebilirim!' cümlesini deneyelim!",
        teacherCue: "Empati ve yardımlaşma öneren öğrencileri işaretleyin.",
      },
      {
        id: "s-2",
        label: "Kendi oyuncağımı onunla sırayla paylaşırım!",
        emoji: "🚗",
        focusDomain: "interpersonal",
        secondaryDomain: "logical",
        socraticQuestion:
          "Harika paylaşım! İki kişi tek oyuncakla oynarken sıranın adil olması için ne yapalım?",
        classroomActionStep:
          "Sınıfta 'sırayla oynama' kuralı için 1 cümlelik ortak fikir seçelim!",
        teacherCue: "Adil paylaşım ve iş birliği öneren öğrencileri işaretleyin.",
      },
      {
        id: "s-3",
        label: "Önce nasıl hissettiğini sorup onu dinlerim.",
        emoji: "💬",
        focusDomain: "interpersonal",
        secondaryDomain: "intrapersonal",
        socraticQuestion:
          "Ne kadar düşüncelisin! Dinlenildiğini görmek arkadaşını neden rahatlatır?",
        classroomActionStep:
          "Yüz ifadelerimizle 'üzgün' ve 'mutlu' halimizi aynada gibi gösterelim!",
        teacherCue: "Duygu tanıma ve dinleme becerisi gösterenleri işaretleyin.",
      },
    ],
  },
  {
    id: "icsel-kose",
    title: "İçsel-Öze Dönük Alan",
    subtitle: "Öz Farkındalık & Seçim Gerekçesi",
    primaryDomain: "intrapersonal",
    coveredDomains: ["intrapersonal", "verbal"],
    modality: "story",
    modalityLabel: "Duygu & Yansıtma",
    sceneTheme: "Düşünme Köşesi",
    bgGradient: "from-[#a166cc] via-[#8b50b8] to-[#6f3a99]",
    learningGoal: "Kendi tercihini fark etme, duygusunu adlandırma ve nedenini paylaşma.",
    mesePrompt: "Bugün bu köşeyi seçmenin senin için nedeni neydi?",
    teacherGuide:
      "Kitap, boyama ve doğa köşesi simgelerini gösterin. Her çocuğun kendi seçimini yargılamadan dinleyin; sakin düşünme ve öz farkındalık gösterenleri işaretleyin.",
    stimulusVisual: {
      mainEmoji: "💭",
      secondaryEmojis: ["🌱", "📖", "🎨", "🌿"],
    },
    branches: [
      {
        id: "in-1",
        label: "Çünkü orada sakinleşip hayal kurmayı seviyorum.",
        emoji: "🌱",
        focusDomain: "intrapersonal",
        secondaryDomain: "verbal",
        socraticQuestion:
          "Kendini ne güzel tanıyorsun! Peki biraz enerjik hissettiğin günlerde hangi köşe sana iyi gelir?",
        classroomActionStep:
          "Tüm sınıf gözlerini 5 saniye kapatıp bugün içinde hangi 'hava durumu' olduğunu düşünsün!",
        teacherCue: "Kendi duygusunu ve ihtiyacını adlandıran öğrencileri işaretleyin.",
      },
      {
        id: "in-2",
        label: "Yeni bir şey denemek istedim!",
        emoji: "✨",
        focusDomain: "intrapersonal",
        secondaryDomain: "logical",
        socraticQuestion:
          "Çok cesur bir seçim! Yeni bir şey denerken ilk başta zorlanırsan kendine ne söylersin?",
        classroomActionStep:
          "Elimizi kalbimize koyup 'Deneyerek öğrenebilirim!' diyelim!",
        teacherCue: "Bağımsız karar verme ve özgüvenli yansıtma gösterenleri işaretleyin.",
      },
      {
        id: "in-3",
        label: "Resim veya kitapla kendi hikayemi yapmak istedim.",
        emoji: "🎨",
        focusDomain: "intrapersonal",
        secondaryDomain: "visual",
        socraticQuestion:
          "Harika! Bugün yaptığın çalışmada en çok hangi bölüm seni mutlu etti?",
        classroomActionStep:
          "Bugün en sevdiğimiz etkinliği parmak işaretiyle (1-2-3) sessizce gösterelim!",
        teacherCue: "Kendi çalışmasını değerlendirebilen öğrencileri işaretleyin.",
      },
    ],
  },
  {
    id: "dogaci-yaprak",
    title: "Doğacı Alan",
    subtitle: "Doğa Gözlemi & Özellik Karşılaştırma",
    primaryDomain: "naturalistic",
    coveredDomains: ["naturalistic", "visual", "logical"],
    modality: "visual",
    modalityLabel: "Doğa & Gözlem",
    sceneTheme: "Yaprak Laboratuvarı",
    bgGradient: "from-[#589c3c] via-[#47832f] to-[#346421]",
    learningGoal: "Doğal nesneleri boyut, doku, renk ve şekil yönünden karşılaştırma.",
    mesePrompt: "Bu iki yaprak hangi yönleriyle birbirinden ayrılıyor?",
    teacherGuide:
      "Tahtadaki meşe yaprağı ile düz yaprağı (ve 4 gözlem kartını: Boyut, Doku, Renk, Şekil) gösterin. Çocukların gözlem cümlelerini dinleyin.",
    stimulusVisual: {
      mainEmoji: "🌿",
      secondaryEmojis: ["🍃", "🔍", "🌳"],
      matchingPairs: [
        { item: "🔍 Boyut", habitat: "Büyük mü, küçük mü?" },
        { item: "✋ Doku", habitat: "Damarlı mı, pürüzsüz mü?" },
        { item: "🎨 Renk & Şekil", habitat: "Kenarları tırtıklı mı, düz mü?" },
      ],
    },
    branches: [
      {
        id: "n-1",
        label: "Birinin kenarları kıvrımlı, diğerinin düz!",
        emoji: "🍃",
        focusDomain: "naturalistic",
        secondaryDomain: "visual",
        socraticQuestion:
          "Doğa dedektifi gibisin! Sence ağaçlar neden farklı şekillerde yapraklara sahip?",
        classroomActionStep:
          "Ellerimizle tırtıklı meşe yaprağı ve düz yaprak şeklini havada çizelim!",
        teacherCue: "Bitki/doğa detaylarını dikkatle karşılaştıranları işaretleyin.",
      },
      {
        id: "n-2",
        label: "Renk tonları ve damar çizgileri farklı!",
        emoji: "🔍",
        focusDomain: "naturalistic",
        secondaryDomain: "logical",
        socraticQuestion:
          "Harika gözlem! Yaprağın içindeki o ince damarlar sence ne işe yarıyor olabilir?",
        classroomActionStep:
          "Bahçe yürüyüşünde 2 farklı yaprak toplayıp sınıfta büyüteçle inceleyelim!",
        teacherCue: "Doğa olayları ve canlı işlevlerine merak duyanları işaretleyin.",
      },
      {
        id: "n-3",
        label: "Sonbaharda yapraklar neden renk değiştirir?",
        emoji: "🍂",
        focusDomain: "naturalistic",
        secondaryDomain: "verbal",
        socraticQuestion:
          "Müthiş bir soru! Kış gelmeden ağaçlar sence neden yapraklarını döker?",
        classroomActionStep:
          "Sınıfça sonbahar yaprağı gibi yavaşça süzülüp yere konma oyunu oynayalım!",
        teacherCue: "Mevsim ve çevre döngüsü bağlantısı kuranları işaretleyin.",
      },
    ],
  },
];
