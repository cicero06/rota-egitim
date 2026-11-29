"use client";

import { GoogleGenAI } from "@google/genai";
import { LEARNING_DOMAINS } from "@/data/intelligences";
import {
  buildEducatorApprovedSocraticResponse,
  SocraticRequestPayload,
  SocraticResponsePayload,
} from "@/lib/socratic-prompt";
import { SocraticMessage } from "@/types/mese";

const GEMINI_KEY_STORAGE = "rota_gemini_api_key_v1";
export const GEMINI_MODEL_CANDIDATES = [
  "gemini-2.5-flash",
  "gemini-2.5-flash-lite",
  "gemini-2.0-flash",
];

export function getStoredGeminiKey(): string {
  if (typeof window === "undefined") return "";
  try {
    return window.localStorage.getItem(GEMINI_KEY_STORAGE) || "";
  } catch {
    return "";
  }
}

export function setStoredGeminiKey(key: string): void {
  if (typeof window === "undefined") return;
  try {
    const trimmed = key.trim();
    if (!trimmed) {
      window.localStorage.removeItem(GEMINI_KEY_STORAGE);
    } else {
      window.localStorage.setItem(GEMINI_KEY_STORAGE, trimmed);
    }
  } catch {
    // Ignore storage errors
  }
}

export interface LiveSocraticResult extends SocraticResponsePayload {
  usedLiveGemini: boolean;
  modelName: string;
  errorDetail?: string;
}

function cleanJsonResponse(text: string): string {
  return text
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

export async function generateLiveSocraticTurn(
  payload: SocraticRequestPayload,
  history: SocraticMessage[]
): Promise<LiveSocraticResult> {
  const apiKey = getStoredGeminiKey();
  if (!apiKey) {
    return {
      ...buildEducatorApprovedSocraticResponse(payload),
      usedLiveGemini: false,
      modelName: "Yerel Kontrollü Motor",
    };
  }

  const ai = new GoogleGenAI({ apiKey });
  const primaryId = payload.observedInterestDomains[0] || "interpersonal";
  const secondaryId = payload.observedInterestDomains[1] || "kinesthetic";
  const exploreId = payload.explorationDomain || "musical";
  const primary = LEARNING_DOMAINS[primaryId];
  const secondary = LEARNING_DOMAINS[secondaryId];
  const explore = LEARNING_DOMAINS[exploreId];

  const ageLabel =
    payload.ageStage === "primary"
      ? "7–10 yaş (İlkokul)"
      : payload.ageStage === "middle_plus"
      ? "11+ yaş (Ortaokul+)"
      : "3–6 yaş (Okul Öncesi)";

  const systemInstruction = `Sen Rota Eğitim platformunun Sokratik Öğrenme Rehberisin.
Görev: Öğrenciye ASLA hazır cevap vermeden, kendi kendine keşfetmesini sağlayan sıcak, doğal ve akıllı Sokratik sorular sormak.

ÖĞRENCİNİN YAŞAYAN ÖĞRENME PASAPORTU (Kesin etiket değil, bağlamsal ipucudur):
- Öğrenci adı: ${payload.studentName}
- Yaş grubu: ${ageLabel}
- Gözlemlenen ilgi alanları: ${primary.label} (${primary.socraticBridgeHint}) ve ${secondary.label}
- Yeni keşif fırsatı alanı: ${explore.label}
- Aktif ders konusu: ${payload.topic}

KURALLAR:
1. Öğrencinin yazdığı mesaja (selamlaşma, "bilmiyorum", yanlış tahmin, doğru akıl yürütme, şaka veya soru) GERÇEKTEN doğal, bağlama uygun ve insani bir Türkçe ile karşılık ver. Asla kalıp cümle tekrarlama.
2. En fazla 2–3 kısa, akıcı cümle kur; yaş grubuna uygun sade Türkçe kullan.
3. İlk turlarda ${primary.label} ilgisinden tanıdık bir kapı aç; ilerleyen turlarda öğrenciyi tek bir stile hapsetmeden ${explore.label} açısından da düşündür.
4. %100 pozitif, yargılamayan, çocuk güvenliğine uygun dil kullan.
5. SADECE şu JSON nesnesini döndür:
{
  "question": "Öğrenciye vereceğin doğal yanıt ve Sokratik soru",
  "pedagogicalReason": "Bu yanıtın pedagojik gerekçesini açıklayan 1 kısa öğretmen notu",
  "classroomFollowUp": "Öğrencinin hemen yapabileceği 1 cümlelik somut deney/uygulama adımı",
  "suggestedQuickReplies": ["Kısa yanıt 1", "Kısa yanıt 2", "Kısa yanıt 3"]
}`;

  const formattedHistory = history
    .slice(-8)
    .map((m) => `${m.role === "student" ? payload.studentName : "Rehber"}: ${m.content}`)
    .join("\n");

  const promptText = payload.studentMessage
    ? `Önceki konuşma:\n${formattedHistory}\n\n${payload.studentName}'nin son mesajı: "${payload.studentMessage}"\nBu mesaja doğrudan ve doğal biçimde karşılık verip Sokratik olarak devam et.`
    : `Konu: "${payload.topic}". ${payload.studentName} için Öğrenme Pasaportuna uygun ilk Sokratik giriş sorusunu oluştur.`;

  let lastError = "Bilinmeyen API hatası";

  for (const model of GEMINI_MODEL_CANDIDATES) {
    try {
      const response = await ai.models.generateContent({
        model,
        contents: promptText,
        config: {
          systemInstruction,
          responseMimeType: "application/json",
          temperature: 0.75,
        },
      });

      const rawText = response.text?.trim();
      if (!rawText) continue;

      const parsed = JSON.parse(cleanJsonResponse(rawText)) as {
        question?: string;
        pedagogicalReason?: string;
        classroomFollowUp?: string;
        suggestedQuickReplies?: string[];
      };

      if (!parsed.question) continue;

      return {
        question: parsed.question.trim(),
        pedagogicalReason:
          parsed.pedagogicalReason?.trim() ||
          `${model} · ${primary.label} bağlamından canlı Sokratik yönlendirme.`,
        bridgedDomain: primaryId,
        classroomFollowUp:
          parsed.classroomFollowUp?.trim() ||
          "Tahminini küçük bir örnekle veya çizimle test et.",
        suggestedQuickReplies:
          Array.isArray(parsed.suggestedQuickReplies) &&
          parsed.suggestedQuickReplies.length > 0
            ? parsed.suggestedQuickReplies.slice(0, 3)
            : ["Bir fikrim var!", "Küçük bir ipucu verir misin?", "Örnekle deneyelim"],
        curatedByEducator: true,
        usedLiveGemini: true,
        modelName: `${model} (Canlı)`,
      };
    } catch (err) {
      lastError = err instanceof Error ? err.message : String(err);
      console.warn(`Model ${model} failed, trying next:`, lastError);
    }
  }

  return {
    ...buildEducatorApprovedSocraticResponse(payload),
    usedLiveGemini: false,
    modelName: "Yerel Yedek Motor",
    errorDetail: lastError,
  };
}
