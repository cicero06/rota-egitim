import {
  AgeAdaptationGuide,
  PreschoolAgeBand,
  SceneBehaviorOption,
} from "@/data/pofuduk-adventure";

export interface SocialSceneMeta {
  id: number;
  slug: "duygu-tanima" | "destek-cumlesi" | "tek-salincak" | "takim-kulesi";
  chapterLabel: string;
  title: string;
  skillFocus: string;
  meseNarration: string;
  hintText: string;
  teacherPromptHint: string;
  ageGuides: Record<PreschoolAgeBand, AgeAdaptationGuide>;
  behaviors: SceneBehaviorOption[];
}

export const SOCIAL_ADVENTURE_META = {
  id: "oyuncak-paylasim-meydani",
  title: "Oyuncak Paylaşım Meydanı",
  seriesLabel: "Meşe Ormanı · Sosyal-Kişilerarası Keşif · Macera 06",
  targetAge: "3–6 yaş",
  duration: "8–12 dakika",
  format: "Tüm sınıf katılımı",
  facilitation: "Öğretmen + sesli Meşe",
};

export const SOCIAL_SCENES: SocialSceneMeta[] = [
  {
    id: 1,
    slug: "duygu-tanima",
    chapterLabel: "Bölüm 01",
    title: "Arkadaşım Ne Hissediyor?",
    skillFocus: "Duygu tanıma ve empati kurma",
    meseNarration:
      "Oyun meydanında arkadaşımızın sevdiği oyuncak araba elinden düşüverdi! Yüzüne bakalım — sence arkadaşımız şu an ne hissediyor olabilir?",
    hintText:
      "Yüz ifadesine ve omuzlarına bakalım: Gözleri aşağı bakıyor, ağzı bükülmüş. Sen sevdiğin bir oyuncağı düşürsen nasıl hissederdin?",
    teacherPromptHint:
      "Doğru duygu seçildikten sonra 'Bunu yüzündeki hangi ipucundan anladın?' diye sorarak sosyal ipucu okuma becerisini destekleyin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Temel duyguları ('üzgün', 'mutlu') yüz ifadesinden tanıyıp gösterebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Arkadaşının neden üzüldüğünü ('oyuncağı düştüğü için') bağlamla açıklayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Aynı anda birden fazla duyguyu ('hem üzgün hem şaşkın') fark edip empati kurabilir.",
      },
    },
    behaviors: [
      { id: "so1-emotion", label: "Arkadaşının duygusunu (üzgün/şaşkın) doğru adlandırdı." },
      { id: "so1-cue", label: "Yüz ifadesi veya beden dilindeki ipucunu fark etti." },
      { id: "so1-empathy", label: "Kendini arkadaşının yerine koyarak empati cümlesi kurdu." },
      { id: "so1-mimic", label: "Duyguyu kendi yüz ifadesiyle canlandırdı." },
      { id: "so1-support", label: "Öğretmen sorusuyla duyguyu fark etti." },
    ],
  },
  {
    id: 2,
    slug: "destek-cumlesi",
    chapterLabel: "Bölüm 02",
    title: "Ona Ne Söyleyelim?",
    skillFocus: "Destekleyici iletişim ve teselli etme",
    meseNarration:
      "Arkadaşımızın üzgün olduğunu fark ettik! Şimdi yanına gitsek ona kendini daha iyi hissettirecek ne söyleyebilir veya ne yapabiliriz?",
    hintText:
      "Örnek destek sözleri: 'Üzülme, birlikte toplayalım!', 'İstersen benim oyuncağımla sırayla oynayalım!' veya 'Sana sarılabilir miyim?'",
    teacherPromptHint:
      "Önce çocukların kendi özgün destek sözlerini dinleyin. İsterseniz sınıftan 2 gönüllü çocukla 10 saniyelik mini canlandırma yaptırabilirsiniz.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "'Üzülme', 'al oyna' gibi kısa teselli veya paylaşım sözü söyleyebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Somut bir yardım teklifi ('Birlikte tamir edelim mi?') cümlesi kurabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Önce arkadaşının duygusunu onaylayıp ('Üzüldüğünü anlıyorum') sonra çözüm önerebilir.",
      },
    },
    behaviors: [
      { id: "so2-comfort", label: "Arkadaşını rahatlatacak nazik bir destek sözü kurdu." },
      { id: "so2-help", label: "Somut bir yardım veya paylaşım teklifi sundu." },
      { id: "so2-listen", label: "Arkadaşının söylediği fikri saygıyla dinledi." },
      { id: "so2-roleplay", label: "Canlandırma veya ses tonuyla sıcak iletişim kurdu." },
      { id: "so2-support", label: "Örnek sözlerden seçerek katılmayı tercih etti." },
    ],
  },
  {
    id: 3,
    slug: "tek-salincak",
    chapterLabel: "Bölüm 03",
    title: "İki Arkadaş, Tek Salıncak!",
    skillFocus: "Çatışma çözümü ve adil sıra bekleme",
    meseNarration:
      "Bahçede Sincap Fındık ve Tavşan Pofuduk aynı anda tek salıncağa binmek istiyor! İkisinin de mutlu olması için nasıl bir anlaşma yapabilirler?",
    hintText:
      "Üç çözüm kartına birlikte bakalım: Sırayla binmek, başka oyun kurmak veya konuşup anlaşmak! Her çözümde iki arkadaşın da nasıl hissedeceğini soralım.",
    teacherPromptHint:
      "Burada tek bir doğru cevap yok; çocuklara 'Bu çözüm neden adil?' ve 'Sıra beklerken neler yapabiliriz?' sorularını yöneltin.",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "'Sırayla binelim' fikrini anlayıp adil çözüm kartını seçebilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Sıra beklemenin iki arkadaşı da neden mutlu edeceğini açıklayabilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Kendi barışçıl çözüm kuralını ('5'e kadar sayıp değişelim') tasarlayabilir.",
      },
    },
    behaviors: [
      { id: "so3-turn", label: "Sıra bekleme veya paylaşma çözümünü benimsedi." },
      { id: "so3-fair", label: "Çözümün neden iki taraf için de adil olduğunu açıkladı." },
      { id: "so3-negotiate", label: "Kendi barışçıl anlaşma kuralını önerdi." },
      { id: "so3-perspective", label: "Her iki karakterin bakış açısını birlikte düşündü." },
      { id: "so3-support", label: "Öğretmen rehberliğiyle çözüme katıldı." },
    ],
  },
  {
    id: 4,
    slug: "takim-kulesi",
    chapterLabel: "Bölüm 04",
    title: "3 Katlı Dostluk Kulesi",
    skillFocus: "İş birliği, görev paylaşımı ve gruba dahil etme",
    meseNarration:
      "Şimdi hep birlikte 3 katlı Dostluk Kulesi'ni kuruyoruz! Her kat için farklı bir takım görevi var: Taşıyıcı, Yerleştirici ve Destekçi. Haydi görevleri paylaşıp kulemizi yükseltelim!",
    hintText:
      "3 görev kartına sırayla tıklayıp sınıftan gönüllülerle eşleştirin! Kule tamamlandığında çekingen bir arkadaşı oyuna nasıl davet edeceğimizi konuşun.",
    teacherPromptHint:
      "Finaldeki açık uçlu soru: 'Bir arkadaşınız oyuna katılmak isteyip çekinirse onu takımınıza nasıl davet edersiniz?'",
    ageGuides: {
      "3-4": {
        promptLabel: "36–48 ay (3–4 yaş)",
        expectation: "Grup alkışına ve basit görev paylaşımına neşeyle katılabilir.",
      },
      "4-5": {
        promptLabel: "48–60 ay (4–5 yaş)",
        expectation: "Takım içinde farklı rollerin ('biri taşır, biri koyar') önemini fark edebilir.",
      },
      "5-6": {
        promptLabel: "60–72 ay (5–6 yaş)",
        expectation: "Çekingen bir arkadaşını gruba nazikçe davet etme stratejisi geliştirebilir.",
      },
    },
    behaviors: [
      { id: "so4-team", label: "Ortak hedef için görev paylaşımına istekli katıldı." },
      { id: "so4-include", label: "Çekingen bir arkadaşı oyuna davet etme fikri sundu." },
      { id: "so4-cheer", label: "Arkadaşlarının başarısını alkışlayıp destekledi." },
      { id: "so4-lead", label: "Grubu nazikçe organize etme veya uzlaştırma gösterdi." },
      { id: "so4-support", label: "Öğretmen yönlendirmesiyle grup etkinliğine katıldı." },
    ],
  },
];
