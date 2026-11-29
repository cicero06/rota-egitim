import { HomeGame, LearningDomainId } from "@/types/mese";

/**
 * Veli raporu için 3 net, evde 10 dakikada uygulanabilir aile etkinliği.
 */
export const HOME_GAMES: HomeGame[] = [
  {
    id: "game-empati-istasyonu",
    title: "Empati İstasyonu",
    domain: "interpersonal",
    duration: "10 dk",
    emoji: "💞",
    description:
      "Evdeki 2-3 oyuncağın bugün nasıl hissettiğini birlikte tahmin edin ve onları mutlu edecek küçük bir paylaşım planı yapın.",
    materials: "2-3 sevilen oyuncak",
    whySuggested: "Sosyal paylaşım ve duygu ifade etme gözlemlerini evde oyunla destekler.",
  },
  {
    id: "game-dans-eden-ayaklar",
    title: "Dans Eden Ayaklar & Ritim",
    domain: "kinesthetic",
    duration: "10 dk",
    emoji: "🩰",
    description:
      "Alkışla basit bir ritim tutun; çocuğunuz bu ritme göre sincap, ördek veya kurbağa gibi hareket ederek odada küçük bir parkur geçsin.",
    materials: "Yastıklar veya bant",
    whySuggested: "Hareketle katılım ilgisini müzik ve ritim keşfiyle birleştirir.",
  },
  {
    id: "game-yaprak-dedektifi",
    title: "Doğa & Şekil Dedektifi",
    domain: "naturalistic",
    duration: "12 dk",
    emoji: "🍃",
    description:
      "Park yürüyüşünde veya balkonda 4 farklı yaprak/nesne bulup renklerine, boyutlarına ve dokularına göre birlikte gruplayın.",
    materials: "Park yürüyüşü veya ev nesneleri",
    whySuggested: "Görsel eşleştirme, doğa merakı ve sınıflandırma becerisini birlikte besler.",
  },
];

export function getRecommendedHomeGames(
  observedDomains: LearningDomainId[],
  count = 3
): HomeGame[] {
  const prioritized = [...HOME_GAMES].sort((a, b) => {
    const aMatch = observedDomains.includes(a.domain) ? 1 : 0;
    const bMatch = observedDomains.includes(b.domain) ? 1 : 0;
    return bMatch - aMatch;
  });
  return prioritized.slice(0, count);
}
