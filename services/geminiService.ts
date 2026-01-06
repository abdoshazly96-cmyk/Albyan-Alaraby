
import { GoogleGenAI, Modality, Type } from "@google/genai";
import { WordDetail, QuizQuestion } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// Audio Decoding Helper
function decodeBase64(base64: string): Uint8Array {
  const binaryString = atob(base64);
  const bytes = new Uint8Array(binaryString.length);
  for (let i = 0; i < binaryString.length; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

async function decodeAudioData(
  data: Uint8Array,
  ctx: AudioContext,
  sampleRate: number = 24000,
  numChannels: number = 1
): Promise<AudioBuffer> {
  const dataInt16 = new Int16Array(data.buffer);
  const frameCount = dataInt16.length / numChannels;
  const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);

  for (let channel = 0; channel < numChannels; channel++) {
    const channelData = buffer.getChannelData(channel);
    for (let i = 0; i < frameCount; i++) {
      channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
    }
  }
  return buffer;
}

export const speakArabic = async (text: string, audioContext: AudioContext): Promise<AudioBuffer | null> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-preview-tts",
      contents: [{ parts: [{ text: `تحدث بوضوح وفصاحة وهدوء مع مراعاة الشكل التام: ${text}` }] }],
      config: {
        responseModalities: [Modality.AUDIO],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    if (base64Audio) {
      const audioBytes = decodeBase64(base64Audio);
      return await decodeAudioData(audioBytes, audioContext);
    }
  } catch (error) {
    console.error("TTS Error:", error);
  }
  return null;
};

export const analyzeWord = async (word: string): Promise<WordDetail | null> => {
  try {
    const systemInstruction = `أنت مساعد لغوي لتعليم العربية للناطقين بغيرها.
عندما يضغط المستخدم على كلمة مفردة:
1. أعد الكلمة العربية مشكولة كما هي.
2. أعد ترجمتها الدقيقة إلى الإنجليزية.
3. أعد شرحًا عربيًا مبسطًا مناسبًا لمتعلم مبتدئ.
4. أنشئ مثالين عربيين قصيرين جدًا، واضحين وسهلين.
5. لا تفترض أنك تتذكر الكلمات السابقة.
6. أعد النتيجة دائمًا بصيغة JSON منظمة.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: word,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            word: { type: Type.STRING },
            translation_en: { type: Type.STRING },
            arabic_explanation: { type: Type.STRING },
            examples: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  sentence_ar: { type: Type.STRING }
                },
                required: ["sentence_ar"]
              }
            }
          },
          required: ["word", "translation_en", "arabic_explanation", "examples"]
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Word Analysis Error:", error);
    return null;
  }
};

export const generateQuiz = async (text: string): Promise<QuizQuestion[]> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a 15-question multiple choice reading comprehension quiz based on the following Arabic text. The output MUST be in JSON format.
      Text: ${text}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              question: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctIndex: { type: Type.NUMBER }
            },
            required: ["question", "options", "correctIndex"]
          }
        }
      }
    });

    return JSON.parse(response.text);
  } catch (error) {
    console.error("Quiz Generation Error:", error);
    return [];
  }
};
