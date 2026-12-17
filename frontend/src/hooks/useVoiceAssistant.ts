import { useCallback, useState } from "react";
import type { LanguageCode } from "../types";

export const LANGUAGE_LABELS: Record<LanguageCode, { name: string; bcp47: string }> = {
  en: { name: "English", bcp47: "en-IN" },
  hi: { name: "हिन्दी (Hindi)", bcp47: "hi-IN" },
  bn: { name: "বাংলা (Bengali)", bcp47: "bn-IN" },
  ta: { name: "தமிழ் (Tamil)", bcp47: "ta-IN" },
  te: { name: "తెలుగు (Telugu)", bcp47: "te-IN" },
  mr: { name: "मराठी (Marathi)", bcp47: "mr-IN" },
};

export type SafetyPromptKey =
  | "fasten_strap"
  | "passenger_incomplete"
  | "manual_check"
  | "checks_completed";

export const VOICE_PROMPTS: Record<LanguageCode, Record<SafetyPromptKey, string>> = {
  en: {
    fasten_strap: "Please fasten your helmet chin strap.",
    passenger_incomplete: "Passenger helmet verification is incomplete.",
    manual_check: "The camera cannot clearly see your chin strap. Please check it manually.",
    checks_completed: "Pre-ride safety checks completed. Stay alert and ride safely.",
  },
  hi: {
    fasten_strap: "कृपया अपने हेलमेट की ठोड़ी की पट्टी बांध लें।",
    passenger_incomplete: "पीछे बैठने वाले यात्री के हेलमेट की जांच अधूरी है।",
    manual_check: "कैमरा आपकी ठोड़ी की पट्टी स्पष्ट नहीं देख पा रहा है। कृपया हाथ से जांच करें।",
    checks_completed: "सवारी से पहले की सुरक्षा जांच पूरी हुई। सतर्क रहें और सुरक्षित चलाएं।",
  },
  bn: {
    fasten_strap: "অনুগ্রহ করে আপনার হেলমেটের চিন স্ট্র্যাপটি বেঁধে নিন।",
    passenger_incomplete: "পিছনের যাত্রীর হেলমেট যাচাইকরণ সম্পূর্ণ হয়নি।",
    manual_check: "ক্যামেরা আপনার চিন স্ট্র্যাপ স্পষ্ট দেখতে পাচ্ছে না। অনুগ্রহ করে নিজে পরীক্ষা করুন।",
    checks_completed: "রাইডের পূর্ববর্তী নিরাপত্তা পরীক্ষা সম্পূর্ণ হয়েছে। সতর্ক থাকুন।",
  },
  ta: {
    fasten_strap: "தயவுசெய்து உங்கள் ஹெல்மெட் சின் ஸ்ட்ராப்பைக் கட்டவும்.",
    passenger_incomplete: "பின்னால் அமர்ந்திருக்கும் பயணியின் ஹெல்மெட் சரிபார்ப்பு முழுமையடையவில்லை.",
    manual_check: "கேமராவால் உங்கள் சின் ஸ்ட்ராப்பைத் தெளிவாகப் பார்க்க முடியவில்லை. கையால் சரிபார்க்கவும்.",
    checks_completed: "பயணத்திற்கு முந்தைய பாதுகாப்பு சோதனைகள் முடிந்தன. கவனமாக ஓட்டவும்.",
  },
  te: {
    fasten_strap: "దయచేసి మీ హెల్మెట్ చిన్ స్ట్రాప్‌ను బిగించండి.",
    passenger_incomplete: "వెనుక కూర్చున్న ప్రయాణికుడి హెల్మెట్ తనిఖీ అసంపూర్తిగా ఉంది.",
    manual_check: "కెమెరా మీ చిన్ స్ట్రాప్‌ను స్పష్టంగా చూడలేకపోతోంది. దయచేసి చేతితో తనిఖీ చేయండి.",
    checks_completed: "రైడ్‌కు ముందు భద్రతా తనిఖీలు పూర్తయ్యాయి. అప్రమత్తంగా నడపండి.",
  },
  mr: {
    fasten_strap: "कृपया तुमच्या हेल्मेटचा हनुवटीचा पट्टा नीट बांधा.",
    passenger_incomplete: "मागील प्रवाशाच्या हेल्मेटची तपासणी अपूर्ण आहे.",
    manual_check: "कॅमेरा तुमचा हनुवटीचा पट्टा स्पष्टपणे पाहू शकत नाही. कृपया हाताने तपासा.",
    checks_completed: "प्रवासापूर्वीची सुरक्षा तपासणी पूर्ण झाली आहे. सावध रहा आणि सुरक्षित चालवा.",
  },
};

export function useVoiceAssistant(defaultLang: LanguageCode = "en") {
  const [language, setLanguage] = useState<LanguageCode>(defaultLang);
  const [muted, setMuted] = useState<boolean>(false);
  const [listening, setListening] = useState<boolean>(false);
  const [lastSpoken, setLastSpoken] = useState<string>("");

  const speak = useCallback(
    (textOrKey: SafetyPromptKey | string, isKey = false) => {
      const text = isKey
        ? VOICE_PROMPTS[language][textOrKey as SafetyPromptKey]
        : textOrKey;
      setLastSpoken(text);
      if (muted || typeof window === "undefined" || !("speechSynthesis" in window)) {
        return text;
      }
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = LANGUAGE_LABELS[language].bcp47;
      utterance.rate = 0.96;
      window.speechSynthesis.speak(utterance);
      return text;
    },
    [language, muted]
  );

  const startVoiceCommand = useCallback(
    (onTranscript: (transcript: string) => void) => {
      const SpeechRecognitionCtor =
        (window as unknown as Record<string, unknown>).SpeechRecognition ||
        (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
      if (!SpeechRecognitionCtor) {
        onTranscript("Voice recognition is not supported in this browser.");
        return;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const recognition = new (SpeechRecognitionCtor as any)();
      recognition.lang = LANGUAGE_LABELS[language].bcp47;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      setListening(true);
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      recognition.onresult = (event: any) => {
        const transcript = event.results?.[0]?.[0]?.transcript || "";
        onTranscript(transcript);
        setListening(false);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);
      recognition.start();
    },
    [language]
  );

  return {
    language,
    setLanguage,
    muted,
    setMuted,
    listening,
    lastSpoken,
    speak,
    startVoiceCommand,
  };
}
