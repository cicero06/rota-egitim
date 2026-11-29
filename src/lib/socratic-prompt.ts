import { LEARNING_DOMAINS } from "@/data/intelligences";
import { AgeStage, LearningDomainId } from "@/types/mese";

export interface SocraticRequestPayload {
  studentName: string;
  ageStage: AgeStage;
  observedInterestDomains: LearningDomainId[];
  explorationDomain: LearningDomainId;
  topic: string;
  studentMessage?: string;
  historyCount?: number;
}

export interface SocraticResponsePayload {
  question: string;
  pedagogicalReason: string;
  bridgedDomain: LearningDomainId;
  classroomFollowUp: string;
  suggestedQuickReplies: string[];
  curatedByEducator: true;
}

function detectTopicKey(topic: string): "fractions" | "water" | "buoyancy" | "empathy" {
  const t = topic.toLowerCase();
  if (t.includes("kesir") || t.includes("paylaş")) return "fractions";
  if (t.includes("su") || t.includes("döngü") || t.includes("doğa")) return "water";
  if (t.includes("yüzme") || t.includes("batma")) return "buoyancy";
  return "empathy";
}

function buildDynamicFollowUp(
  payload: SocraticRequestPayload,
  familiarId: LearningDomainId,
  exploreId: LearningDomainId
): SocraticResponsePayload {
  const rawMsg = (payload.studentMessage || "").trim();
  const msg = rawMsg.toLowerCase();
  const topicKey = detectTopicKey(payload.topic);
  const familiar = LEARNING_DOMAINS[familiarId];
  const explore = LEARNING_DOMAINS[exploreId];
  const turn = Math.floor((payload.historyCount ?? 1) / 2);

  // 0. Natural conversational greetings, acknowledgments, thanks & short replies
  if (/^(selam|merhaba|slm|mrb|hey|günaydın|iyi akşamlar|iyi günler|nasılsın|naber|meraba)\b/.test(msg)) {
    return {
      question: `Selam ${payload.studentName}! Hoş geldin, harikayım! Bugün "${payload.topic}" konusunu senin güçlü ${familiar.shortLabel.toLowerCase()} bakışınla birlikte keşfedelim. Yukarıdaki sorumuz için ilk tahminin ne olur?`,
      pedagogicalReason: `Doğal Karşılama: Selamlaşmayı sıcak biçimde yanıtlayıp öğrenciyi baskı kurmadan "${payload.topic}" sorusuna davet ediyor.`,
      bridgedDomain: familiarId,
      classroomFollowUp: "İlk aklına gelen tahmini yazabilir ya da alttaki hızlı yanıtlardan seçebilirsin.",
      suggestedQuickReplies: [
        "Hazırım, bir tahminim var!",
        "Bana küçük bir ipucu verir misin?",
        "Önce örnekle başlayalım",
      ],
      curatedByEducator: true,
    };
  }

  if (/^(evet|tamam|olur|peki|ok|hadi|başlayalım|hazırım|anladım|süper|güzel|harika)[!.?]*$/.test(msg)) {
    const stepQuestions: Record<typeof topicKey, string> = {
      fractions: `Süper enerji ${payload.studentName}! O zaman hemen deneyelim: 1 bütün pastayı 2 arkadaş arasında paylaşsak her birine yarım düşer. Peki 4 arkadaş olsaydı her birinin dilimi yarım dilimden büyük mü olurdu, küçük mü?`,
      water: `Harika ${payload.studentName}! İlk adımımız: Güneş denizdeki suyu ısıtınca su görünmez buhara dönüşüp gökyüzüne çıkar. Sence gökyüzünde buharlar birleşince ne oluşturur?`,
      buoyancy: `Süper ${payload.studentName}! İlk tahminimizi yapalım: Aynı büyüklükte bir tahta parçası ve bir taş düşünelim. Suya bıraktığımızda hangisi yüzeyde kalır ve sence neden?`,
      empathy: `Harika ${payload.studentName}! O zaman hayal edelim: İki arkadaş aynı anda tek bir topu istiyor. Sence ikisinin de üzülmemesi için ilk hangi soruyu sormalılar?`,
    };
    return {
      question: stepQuestions[topicKey],
      pedagogicalReason: `Akıcı İlerleme: Öğrencinin onayı üzerine konunun somut ilk Sokratik sorusuna doğal geçiş yaptı.`,
      bridgedDomain: familiarId,
      classroomFollowUp: "Kısa bir tahmin ve 'çünkü...' ile nedenini ekle!",
      suggestedQuickReplies: [
        "Küçük olur çünkü daha çok parçaya bölünür",
        "Bence şöyle olur...",
        "Emin değilim, ipucu ver",
      ],
      curatedByEducator: true,
    };
  }

  if (/^(hayır|yok|olmaz|istemiyorum)[!.?]*$/.test(msg)) {
    return {
      question: `Anladım ${payload.studentName}, hiç sorun değil! Peki "${payload.topic}" konusuna başka bir kapıdan bakalım mı — örneğin ${explore.label.toLowerCase()} üzerinden küçük bir oyun gibi düşünsek nasıl olur?`,
      pedagogicalReason: `Esnek Yönlendirme: Öğrencinin reddetme tepkisine saygı gösterip farklı bir öğrenme kapısı (${explore.shortLabel}) önerdi.`,
      bridgedDomain: exploreId,
      classroomFollowUp: "İstersen soldan farklı bir ders konusu da seçebilirsin.",
      suggestedQuickReplies: [
        "Olur, farklı bir açıdan deneyelim",
        "Başka bir örnek sor",
        "Bana ipucu ver",
      ],
      curatedByEducator: true,
    };
  }

  if (/teşekkür|sağ ol|sağol|eyvallah|görüşürüz|bay bay/.test(msg)) {
    return {
      question: `Rica ederim ${payload.studentName}, bugün çok güzel düşündün ve kendi fikirlerini ürettin! Yeni bir konuyu keşfetmek istediğinde soldan seçmen yeterli.`,
      pedagogicalReason: `Olumlu Kapanış: Çabayı takdir ederek öğrencinin kendi kendine öğrenme motivasyonunu pekiştirdi.`,
      bridgedDomain: familiarId,
      classroomFollowUp: "Bugün öğrendiğin en ilginç şeyi bir arkadaşına anlatabilirsin!",
      suggestedQuickReplies: ["Yeni bir soruya geçelim!", "Başka bir konu seçeceğim"],
      curatedByEducator: true,
    };
  }

  // 1. Uncertain / Stuck / Asking for help
  if (
    /bilmiyor|emin değil|anlamad|zor|yardım|karışt|hatırlam|fikrim yok/.test(msg)
  ) {
    const scaffolds: Record<
      typeof topicKey,
      { q: string; followUp: string; replies: string[] }
    > = {
      fractions: {
        q: `Hiç sorun değil ${payload.studentName}, birlikte en küçük adımdan bakalım! Elinde tek bir simit var ve 2 arkadaşsınız. İkinize eşit düşmesi için simidi kaç parçaya bölersin?`,
        followUp: "Bir kağıdı ortadan ikiye katlayıp iki eş parçayı yan yana gör.",
        replies: ["İki eşit parçaya bölerim", "Tam ortadan ikiye ayırırım", "Biri yarım olur"],
      },
      water: {
        q: `Merak etme ${payload.studentName}, günlük hayattan bir ipucuyla başlayalım! Islak bir çamaşır güneşte asılı durunca bir süre sonra neden kuruyor, sence su nereye gidiyor?`,
        followUp: "Eline bir damla su sürüp üflediğinde suyun nasıl kaybolduğunu gözlemle.",
        replies: ["Güneş suyu ısıtıp havaya kaldırır", "Buhar olup gökyüzüne çıkar", "Rüzgâr kurutur"],
      },
      buoyancy: {
        q: `Hiç sorun değil ${payload.studentName}, somut düşünelim! Bir kova suya bir yaprak ve bir taş bıraksan, hangisi suyun üstünde kalır, hangisi dibe iner?`,
        followUp: "Evde bir kap suda kaşık ile mantar/yaprağı karşılaştır.",
        replies: ["Yaprak yüzer, taş batar", "Hafif olan üstte kalır", "Taş ağır olduğu için batar"],
      },
      empathy: {
        q: `Çok normal ${payload.studentName}, birlikte düşünelim! Diyelim ki en sevdiğin kalemini kaybettin ve çok üzgünsün. Bir arkadaşın yanına gelip ne yapsa kendini daha iyi hissedersin?`,
        followUp: "Kendi yaşadığın küçük bir anıyı 1 cümleyle düşün.",
        replies: ["Beni dinlese rahatlarım", "Birlikte aramayı teklif etse", "Bana nazik davransa"],
      },
    };
    const sc = scaffolds[topicKey];
    return {
      question: sc.q,
      pedagogicalReason: `İskele (Scaffolding) Desteği: Öğrencinin zorlandığını fark etti; hazır cevap vermeden daha somut, küçük bir Sokratik basamağa indi.`,
      bridgedDomain: familiarId,
      classroomFollowUp: sc.followUp,
      suggestedQuickReplies: sc.replies,
      curatedByEducator: true,
    };
  }

  // 2. Asking AI for direct answer
  if (/cevabı söyle|sen söyle|direkt söyle|örnek ver|nasıl yani/.test(msg)) {
    return {
      question: `Hazır cevabı hemen söylersem keşfin tadı kaçar ${payload.studentName}! Onun yerine senin güçlü ${familiar.shortLabel.toLowerCase()} bakışınla bir ipucu vereyim: "${payload.topic}" konusunu evdeki veya okuldaki gerçek bir nesneye benzetsen ilk aklına ne gelir?`,
      pedagogicalReason: `Sokratik İlke Koruması: Doğrudan cevap isteğini nazikçe geri çevirip ${familiar.label} ilgisinden benzetme kurdurarak düşünmeyi öğrenciye bıraktı.`,
      bridgedDomain: familiarId,
      classroomFollowUp: "Aklına gelen ilk nesneyi söyle, oradan birlikte çözelim!",
      suggestedQuickReplies: [
        "Pizza veya pasta dilimi gibi",
        "Yağmur ve bulut gibi",
        "Oyuncak paylaşımı gibi",
      ],
      curatedByEducator: true,
    };
  }

  // 3. Topic-specific deep reasoning / causal / numeric response
  if (
    topicKey === "fractions" &&
    /böl|parça|eşit|yarım|çeyrek|dilim|say|4|2|8|payda|pay/.test(msg)
  ) {
    return {
      question: `"${rawMsg}" — çok sağlam bir akıl yürütme ${payload.studentName}! Peki şimdi bir karşı-örnek düşünelim: Aynı bütünü 4 yerine 8 arkadaş arasında eşit paylaşsaydık, her bir kişinin alacağı parça büyür müydü yoksa küçülür müydü? Neden?`,
      pedagogicalReason: `Derinleştirme & Karşı-Örnek: Öğrencinin "${rawMsg}" cevabındaki eşit bölme mantığını yakalayıp parça sayısı–parça boyutu ters orantısını kendi kendine keşfettiriyor.`,
      bridgedDomain: "logical",
      classroomFollowUp: "Bir kağıdı önce 4'e sonra 8'e katlayıp tek bir parçanın boyutunu kıyasla.",
      suggestedQuickReplies: [
        "Küçülür, çünkü aynı bütün daha çok kişiye bölünür",
        "Dilimler incelir ama toplam bütün değişmez",
        "Kağıt katlayarak kanıtlayabilirim",
      ],
      curatedByEducator: true,
    };
  }

  if (
    topicKey === "water" &&
    /güneş|buhar|bulut|yağmur|soğu|ısın|döngü|deniz|göl|su/.test(msg)
  ) {
    return {
      question: `Harika yakaladın ${payload.studentName}! "${rawMsg}" dedin ya — peki gökyüzüne çıkan su buharı yukarıda soğuk havayla karşılaşınca neden tekrar su damlacığına dönüşüp yağmur olarak geri yağıyor sence?`,
      pedagogicalReason: `Neden-Sonuç Zinciri: Öğrencinin su döngüsü adımını onaylayıp yoğuşma ve yağış bağlantısını Sokratik soruyla kurduruyor.`,
      bridgedDomain: "naturalistic",
      classroomFollowUp: "Sıcak bir bardağın üstüne soğuk kapak koyunca oluşan damlacıkları düşün.",
      suggestedQuickReplies: [
        "Soğuyunca damlacıklar ağırlaşıp yere düşer",
        "Bulutlar dolunca yağmur başlar",
        "Banyo aynasındaki buğu gibi olur",
      ],
      curatedByEducator: true,
    };
  }

  if (
    topicKey === "buoyancy" &&
    /ağır|hafif|bat|yüz|taş|yaprak|tahta|gemi|su|şekil/.test(msg)
  ) {
    return {
      question: `Çok keskin bir gözlem ${payload.studentName}! "${rawMsg}" dedin — peki seni şaşırtacak bir soru: Küçücük bir taş suda hemen batarken, tonlarca ağırlıktaki kocaman demir gemiler neden batmıyor sence?`,
      pedagogicalReason: `Bilişsel Çelişki (Sokratik Merak): Öğrencinin ağırlık sezgisine gemi karşı-örneğini sunarak hacim ve şekil kavramını keşfettiriyor.`,
      bridgedDomain: "logical",
      classroomFollowUp: "Bir oyun hamurunu önce top, sonra kayık şekline getirip suda dene.",
      suggestedQuickReplies: [
        "Çünkü geminin içi hava dolu ve şekli geniş",
        "Suya yayıldığı için su onu kaldırıyor",
        "Hamuru kayık yapınca yüzebilir",
      ],
      curatedByEducator: true,
    };
  }

  if (
    topicKey === "empathy" &&
    /dinle|paylaş|sıra|üzül|konuş|anlaş|yardım|takım|adil|sor/.test(msg)
  ) {
    return {
      question: `"${rawMsg}" yaklaşımın çok güçlü ${payload.studentName}! Peki ya iki arkadaşın ikisi de kendi fikrinin en doğrusu olduğunu düşünüyor ve kimse geri adım atmıyorsa, aralarında nasıl bir ortak yol bulursun?`,
      pedagogicalReason: `Perspektif Alma & Çatışma Çözümü: Öğrencinin empatik yanıtını bir üst basamağa taşıyıp çok taraflı uzlaşma becerisini sorgulatıyor.`,
      bridgedDomain: "interpersonal",
      classroomFollowUp: "İki farklı fikri birleştiren 3. bir çözüm önerisi üret.",
      suggestedQuickReplies: [
        "İkisinin fikrinden birer parça birleştiririz",
        "Önce birinin, sonra diğerinin fikrini deneriz",
        "Oylama veya adil kura yaparız",
      ],
      curatedByEducator: true,
    };
  }

  // 4. Multi-turn varied Socratic progression for any other free-form response
  const strategy = turn % 3;

  if (strategy === 0) {
    return {
      question: `"${rawMsg}" fikrin çok ilgimi çekti ${payload.studentName}! Peki bu fikrin doğru olduğunu hiç bilmeyen bir arkadaşına göstermek istesen, ona hangi somut örneği veya kanıtı sunardın?`,
      pedagogicalReason: `Kanıt ve Gerekçelendirme (Tur ${turn + 1}): Öğrencinin kendi ifadesinden yola çıkarak düşüncesini somut örnekle temellendirmesini istiyor.`,
      bridgedDomain: familiarId,
      classroomFollowUp: "Örneğini 1 cümleyle veya küçük bir çizim/hareketle göster.",
      suggestedQuickReplies: [
        "Günlük hayattan bir örnekle gösteririm",
        "Deney yaparak kanıtlarım",
        "Adım adım anlatırım",
      ],
      curatedByEducator: true,
    };
  }

  if (strategy === 1) {
    return {
      question: `Harika ilerliyorsun ${payload.studentName}! "${rawMsg}" düşünceni şimdi bir de ${explore.label.toLowerCase()} açısından bakalım: Eğer bu durumun tam tersi olsaydı, ilk ne değişirdi sence?`,
      pedagogicalReason: `Çok Yönlü Keşif Köprüsü (Tur ${turn + 1}): Öğrenciyi tek bir stile hapsetmeden, alışık olduğu ${familiar.shortLabel} ilgisinden yeni bir keşif alanı olan ${explore.label} açısına ve tersini düşünmeye yönlendiriyor.`,
      bridgedDomain: exploreId,
      classroomFollowUp: "Tersi durumda olacak en ilginç değişikliği söyle.",
      suggestedQuickReplies: [
        "Tam tersi olsaydı sonuç değişirdi",
        "İki durumu karşılaştırabiliriz",
        "Bunu bir örnekle test edelim",
      ],
      curatedByEducator: true,
    };
  }

  return {
    question: `Çok güzel bir yolculuk oldu ${payload.studentName}! "${rawMsg}" dedikten sonra, bugün "${payload.topic}" konusunda kendi keşfettiğin en önemli kuralı 5 yaşındaki küçük bir çocuğa tek cümleyle nasıl özetlerdin?`,
    pedagogicalReason: `Sentez & Öğreterek Öğrenme (Feynman Tekniği): Öğrencinin kendi cümlesiyle kavramı özetleyip kalıcı öğrenmeye dönüştürmesini sağlıyor.`,
    bridgedDomain: "verbal",
    classroomFollowUp: "Kendi keşif cümleni yüksek sesle söyle ve öğretmeninle paylaş!",
    suggestedQuickReplies: [
      "Eşit ve adil olunca herkes kazanır",
      "Deneyip gözlemleyerek gerçeği buluruz",
      "Başka bir konuya geçelim!",
    ],
    curatedByEducator: true,
  };
}

/**
 * %100 Eğitimci Onaylı Kontrollü Sokratik Akış (Rota Eğitim).
 * Kullanıcının yazdığı mesajın niyetine, konusuna ve konuşma turuna göre
 * dinamik Sokratik takip soruları üretir; hazır cevap vermez.
 */
export function buildEducatorApprovedSocraticResponse(
  payload: SocraticRequestPayload
): SocraticResponsePayload {
  const familiarId = payload.observedInterestDomains[0] || "interpersonal";
  const exploreId = payload.explorationDomain || "musical";
  const familiar = LEARNING_DOMAINS[familiarId];

  // If the student sent a message, generate a dynamic context-aware Socratic follow-up!
  if (payload.studentMessage && payload.studentMessage.trim().length > 0) {
    return buildDynamicFollowUp(payload, familiarId, exploreId);
  }

  if (payload.ageStage === "preschool") {
    return {
      question: `Harika ${payload.studentName}! "${payload.topic}" etkinliğinde sence önce tahmin edelim: Bunu denediğimizde ne olacak?`,
      pedagogicalReason:
        "3–6 yaş eğitimci onaylı somut Sokratik akış: Kısa tahmin ve öğretmen eşliğinde gerçek sınıf deneyine yönlendirir.",
      bridgedDomain: familiarId,
      classroomFollowUp:
        "Peki bunu şimdi öğretmenimiz ve sınıf arkadaşlarımızla birlikte deneyelim mi?",
      suggestedQuickReplies: [
        "Bence yüzer!",
        "Bence batar!",
        "Öğretmenimizle deneyelim!",
      ],
      curatedByEducator: true,
    };
  }

  if (payload.ageStage === "primary") {
    const primaryCuratedBank: Record<
      LearningDomainId,
      { q: string; followUp: string; replies: string[] }
    > = {
      interpersonal: {
        q: `Merhaba ${payload.studentName}! Öğrenme pasaportunda takım ve paylaşım oyunlarına yüksek ilgi gösterdiğin görünüyor. "${payload.topic}" konusunu 4 arkadaş arasında adil paylaşacağımız bir görev gibi düşünsek, herkesin eşit pay aldığını nasıl kanıtlarsın?`,
        followUp: "Sınıf veya evdeki 4 nesneyi masada bölerek tahminini test et.",
        replies: [
          "Önce 4 eşit parçaya bölerim",
          "Herkese sırayla birer parça veririm",
          "Emin değilim, ipucu verir misin?",
        ],
      },
      kinesthetic: {
        q: `Selam ${payload.studentName}! Hareketle keşfetmeyi sevdiğini biliyoruz. "${payload.topic}" kavramını 8 eşit adımla yürüyerek canlandırsak, yolun tam yarısına kaçıncı adımda ulaşırsın ve bunu nasıl kontrol edersin?`,
        followUp: "Odada 8 adım yürüyüp 4. adıma küçük bir işaret koyarak doğrula.",
        replies: [
          "4. adımda çünkü 8 ikiye bölünür",
          "Adımları geriye sayarak kontrol ederim",
          "Emin değilim, birlikte bakalım",
        ],
      },
      visual: {
        q: `Merhaba ${payload.studentName}! Görsel eşleştirmelerde çok dikkatlisin. "${payload.topic}" konusunu kağıtta renkli bir diyagram veya dilimlenmiş bir bütün olarak çizsen, parça sayısı arttıkça her bir parça neden küçülür?`,
        followUp: "Bir kağıdı önce 2'ye, sonra 4'e katlayıp parçaları üst üste koy.",
        replies: [
          "Aynı bütün daha çok parçaya ayrılır",
          "Dilimler incelir ama toplam değişmez",
          "Kağıdı katlayarak gösterebilirim",
        ],
      },
      logical: {
        q: `Merhaba ${payload.studentName}! Örüntü ve neden-sonuç etkinliklerine ilgin yüksek. "${payload.topic}" konusundaki kuralı tek bir deneyle test edecek olsan, önce hangi etkeni sabit tutardın?`,
        followUp: "Tahminini ve deney sonucunu iki sütunlu mini tabloya yaz.",
        replies: [
          "Önce tek bir değişkeni değiştiririm",
          "Sonuçları karşılaştırırım",
          "Ters örnekle test ederim",
        ],
      },
      musical: {
        q: `Selam ${payload.studentName}! Ritim ve ses örüntülerine ilgin çok güzel. "${payload.topic}" konusunu 4 vuruşluk bir alkış ölçüsü gibi düşünsek, her vuruşu ikiye böldüğümüzde toplam süre değişir mi?`,
        followUp: "Önce 4 yavaş alkış, sonra aynı sürede 8 hızlı alkışla test et.",
        replies: [
          "Toplam süre aynı kalır, vuruş hızlanır",
          "8 kısa parça 4 uzun parçaya eşittir",
          "Alkışla deneyip göstereyim",
        ],
      },
      verbal: {
        q: `Merhaba ${payload.studentName}! Hikaye ve anlatım etkinliklerine yüksek katılım gösteriyorsun. "${payload.topic}" kavramını 5 yaşındaki küçük bir kardeşe 2 cümlelik bir örnekle anlatacak olsan hangi benzetmeyi seçerdin?`,
        followUp: "Kurduğun örneği yüksek sesle okuyup anlaşılır olup olmadığını test et.",
        replies: [
          "Günlük hayattan bir paylaşım hikayesi kurarım",
          "Ona soru sorarak buldururum",
          "İki durumu karşılaştırırım",
        ],
      },
      intrapersonal: {
        q: `Merhaba ${payload.studentName}! Sakin düşünüp kendi fikirlerini kurmayı seviyorsun. "${payload.topic}" konusunda sana ilk bakışta en şaşırtıcı gelen nokta hangisi ve bunu nasıl doğrulamak istersin?`,
        followUp: "Kendi merak sorunu 1 cümleyle yazıp öğretmenle paylaş.",
        replies: [
          "Kendi örneğimi kurup test ederim",
          "Adım adım nedenini sorgularım",
          "Önce tahminimi not alırım",
        ],
      },
      naturalistic: {
        q: `Merhaba ${payload.studentName}! Doğa ve canlılar konusundaki gözlem merakın dikkat çekiyor. "${payload.topic}" kavramının doğada (su, yapraklar veya mevsimler) çalışan bir karşılığını düşünsen hangi örneği seçerdin?`,
        followUp: "Pencereden veya parktan gözlemlediğin bir doğa olayıyla bağ kur.",
        replies: [
          "Yağmur ve bulut döngüsü",
          "Yaprakların ve mevsimlerin değişimi",
          "Canlıların yaşam alanına uyumu",
        ],
      },
    };

    const selected = primaryCuratedBank[familiarId];
    return {
      question: selected.q,
      pedagogicalReason: `İlkokul (7–10 yaş) Bağlamsal Öğrenme Pasaportu: Geçmiş gözlemler kesin etiket değil bağlam olarak kullanıldı; ${familiar.label} ilgisinden köprü kurularak eğitimci onaylı Sokratik soru sunuldu.`,
      bridgedDomain: familiarId,
      classroomFollowUp: selected.followUp,
      suggestedQuickReplies: selected.replies,
      curatedByEducator: true,
    };
  }

  // middle_plus (11+ yaş)
  return {
    question: `${payload.studentName}, "${payload.topic}" konusunda bir varsayım testi yapalım: Bu kuralın geçerli olmadığı tek bir karşı-örnek düşünebilir misin? Bunu ${familiar.label.toLowerCase()} veya ${LEARNING_DOMAINS[exploreId].label.toLowerCase()} açısından nasıl açıklarsın?`,
    pedagogicalReason: `Ortaokul+ (11+ yaş) Kontrollü Sokratik Mentor: Öğrenciyi tek bir stille sınırlamadan varsayım testi ve çoklu bakış açısı sorgulaması sunar.`,
    bridgedDomain: familiarId,
    classroomFollowUp:
      "Karşı-örneğini 2 maddede not alıp sınıf tartışmasında test et.",
    suggestedQuickReplies: [
      "Bir karşı-örnek buldum",
      "Koşullardan birini değiştirip test edelim",
      "Emin değilim, bir ipucu verir misin?",
    ],
    curatedByEducator: true,
  };
}
