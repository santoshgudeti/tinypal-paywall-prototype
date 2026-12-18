import { type ChildCount, PLAN_TIERS, type TierId, formatPrice } from '../data/pricing';

export interface TinuRecommendation {
  transcript: string;
  reply: string;
  recommendedTier: TierId;
  recommendedChildren: ChildCount;
  highlightSpecialist: boolean;
  reasonTags: string[];
}

export const SAMPLE_PARENT_PROMPTS = [
  'We have a 4-year-old and a 6-year-old, and my husband also checks the app.',
  'Just 1 kid, mainly need bedtime stories and reading practice.',
  'I have 3 kids and want to ask a specialist about speech milestones.',
];

interface SpeechRecognitionAlternativeLike {
  transcript: string;
}

interface SpeechRecognitionResultLike {
  0: SpeechRecognitionAlternativeLike;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<SpeechRecognitionResultLike>;
}

interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error?: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

type SpeechRecognitionCtor = new () => SpeechRecognitionLike;

function getSpeechRecognitionCtor(): SpeechRecognitionCtor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: SpeechRecognitionCtor;
    webkitSpeechRecognition?: SpeechRecognitionCtor;
  };
  return win.SpeechRecognition ?? win.webkitSpeechRecognition ?? null;
}

export function isSpeechRecognitionSupported(): boolean {
  return getSpeechRecognitionCtor() !== null;
}

export function isSpeechSynthesisSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
}

export function speakTinuReply(text: string): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1.02;
    utterance.pitch = 1.05;
    window.speechSynthesis.speak(utterance);
  } catch {
    // Ignore speech synthesis errors in restricted environments
  }
}

export function stopTinuSpeech(): void {
  if (!isSpeechSynthesisSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore
  }
}

export function listenOnceForParent(
  onResult: (transcript: string) => void,
  onError: (message: string) => void,
  onEnd: () => void
): () => void {
  const Ctor = getSpeechRecognitionCtor();
  if (!Ctor) {
    onError('Browser voice input is unavailable here. Tap a sample prompt below!');
    onEnd();
    return () => {};
  }

  const recognition = new Ctor();
  recognition.lang = 'en-US';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results[0]?.[0]?.transcript?.trim();
    if (transcript) {
      onResult(transcript);
    } else {
      onError("I didn't catch that. Try tapping a sample prompt below.");
    }
  };

  recognition.onerror = () => {
    onError('Microphone access was blocked or unavailable. Tap a sample prompt below.');
  };

  recognition.onend = () => {
    onEnd();
  };

  try {
    recognition.start();
  } catch {
    onError('Could not start voice input. Tap a sample prompt below.');
    onEnd();
  }

  return () => {
    try {
      recognition.stop();
    } catch {
      // Ignore
    }
  };
}

function detectChildCount(text: string): ChildCount {
  const lower = text.toLowerCase();

  // Check explicit child counts first (requiring a child/kid noun so ages like "4-year-old" don't match)
  if (/\b(4|four)\s+(kids|children|child|little ones)\b/.test(lower)) return 4;
  if (/\b(3|three)\s+(kids|children|child|little ones)\b/.test(lower)) return 3;
  if (/\b(2|two)\s+(kids|children|child|little ones)\b/.test(lower)) return 2;
  if (/\b(twins|both kids|both children|couple of kids|couple of children)\b/.test(lower)) return 2;

  // Detect multiple ages like "4-year-old and a 6-year-old"
  const ageMatches = lower.match(/\b\d{1,2}[\s-]*year[\s-]*old\b/g);
  if (ageMatches && ageMatches.length >= 2) {
    return Math.min(4, ageMatches.length) as ChildCount;
  }

  if (/\b(1|one|single|only one)\s+(kid|child)\b/.test(lower)) return 1;
  return 1;
}

export function interpretParentQuery(transcript: string): TinuRecommendation {
  const lower = transcript.toLowerCase();
  const recommendedChildren = detectChildCount(lower);

  const wantsReadingOrBedtime =
    /\b(read|reading|bedtime|sleep|story|stories|night|partner)\b/.test(lower);
  const wantsCaregiver =
    /\b(husband|wife|spouse|partner|dad|mom|caregiver|nanny|grandma|grandpa|co-parent|share|both of us)\b/.test(
      lower
    );
  const wantsCoreOnly =
    /\b(just goals|only goals|basic|core|simple|no reading|no bedtime)\b/.test(lower) &&
    !wantsReadingOrBedtime &&
    !wantsCaregiver;
  const highlightSpecialist =
    /\b(specialist|therapist|doctor|expert|speech|delay|milestone|behavior|consult|consultation)\b/.test(
      lower
    );

  const recommendedTier: TierId = wantsCoreOnly ? 'core' : 'family_plus';
  const tier = PLAN_TIERS[recommendedTier];
  const monthlyPrice = formatPrice(tier.pricesByChildCount[recommendedChildren]);

  const reasonTags: string[] = [
    `${recommendedChildren} ${recommendedChildren === 1 ? 'child' : 'children'}`,
  ];
  if (recommendedTier === 'family_plus') {
    if (wantsReadingOrBedtime) reasonTags.push('Reading & Bedtime');
    if (wantsCaregiver) reasonTags.push('2nd Caregiver');
    if (!wantsReadingOrBedtime && !wantsCaregiver) reasonTags.push('Full AI Co-pilot');
  } else {
    reasonTags.push('Unlimited Goals');
  }
  if (highlightSpecialist) reasonTags.push('1:1 Specialist Add-on');

  const childPhrase =
    recommendedChildren === 1 ? '1 child' : `${recommendedChildren} children`;

  let reply = '';
  if (recommendedTier === 'family_plus') {
    const extras: string[] = [];
    if (wantsReadingOrBedtime) extras.push('Reading & Bedtime partners');
    if (wantsCaregiver) extras.push('a 2nd caregiver login');
    if (extras.length === 0) extras.push('Reading, Bedtime & 2nd caregiver');

    reply = `I've selected Family Plus for ${childPhrase} at ${monthlyPrice}/mo—it covers ${extras.join(
      ' plus '
    )}.${
      highlightSpecialist
        ? ' Once you subscribe to Family Plus, you’ll be eligible for the $39 member rate. Otherwise, the standard one-time price is $49.'
        : ' Tap Subscribe below whenever you’re ready.'
    }`;
  } else {
    reply = `Core for ${childPhrase} is ${monthlyPrice}/mo and keeps unlimited goal tracking simple.${
      highlightSpecialist
        ? ' You can still add a one-time 1:1 Specialist session below.'
        : ''
    }`;
  }

  return {
    transcript,
    reply,
    recommendedTier,
    recommendedChildren,
    highlightSpecialist,
    reasonTags,
  };
}
