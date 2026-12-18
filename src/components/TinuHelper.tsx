import { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, Sparkles, Volume2, VolumeX, ChevronDown, ChevronUp } from 'lucide-react';
import {
  SAMPLE_PARENT_PROMPTS,
  type TinuRecommendation,
  interpretParentQuery,
  isSpeechRecognitionSupported,
  isSpeechSynthesisSupported,
  listenOnceForParent,
  speakTinuReply,
  stopTinuSpeech,
} from '../utils/tinuVoice';
import { type ChildCount, type TierId } from '../data/pricing';

interface TinuHelperProps {
  onApplyRecommendation: (
    tier: TierId,
    children: ChildCount,
    highlightSpecialist: boolean
  ) => void;
}

export function TinuHelper({ onApplyRecommendation }: TinuHelperProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [exchange, setExchange] = useState<TinuRecommendation>(() =>
    interpretParentQuery(SAMPLE_PARENT_PROMPTS[0])
  );
  const stopListeningRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    return () => {
      stopListeningRef.current?.();
      stopTinuSpeech();
    };
  }, []);

  const handleQuery = (transcript: string, speak = true) => {
    setErrorMsg(null);
    const result = interpretParentQuery(transcript);
    setExchange(result);
    onApplyRecommendation(
      result.recommendedTier,
      result.recommendedChildren,
      result.highlightSpecialist
    );
    if (speak && voiceOutputEnabled) {
      speakTinuReply(result.reply);
    }
  };

  const handleMicToggle = () => {
    if (isListening) {
      stopListeningRef.current?.();
      setIsListening(false);
      return;
    }

    setErrorMsg(null);
    setIsOpen(true);
    setIsListening(true);

    stopListeningRef.current = listenOnceForParent(
      (transcript) => {
        handleQuery(transcript, true);
      },
      (err) => {
        setErrorMsg(err);
      },
      () => {
        setIsListening(false);
      }
    );
  };

  const speechSupported = isSpeechRecognitionSupported();
  const ttsSupported = isSpeechSynthesisSupported();

  return (
    <section
      aria-label="Tinu voice assistant"
      className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 transition-all"
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="flex flex-1 items-center gap-2.5 text-left"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-indigo-600 text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900">
              Not sure which plan? Ask Tinu
            </p>
            <p className="text-xs text-slate-600">
              Optional 1-tap voice helper · Never required to subscribe
            </p>
          </div>
          {isOpen ? (
            <ChevronUp className="h-4 w-4 shrink-0 text-slate-500" />
          ) : (
            <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
          )}
        </button>

        <button
          type="button"
          onClick={handleMicToggle}
          aria-label={isListening ? 'Stop listening' : 'Speak to Tinu'}
          className={`flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
            isListening
              ? 'bg-rose-600 text-white animate-pulse'
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isListening ? (
            <>
              <MicOff className="h-3.5 w-3.5" />
              Listening…
            </>
          ) : (
            <>
              <Mic className="h-3.5 w-3.5" />
              Talk
            </>
          )}
        </button>
      </div>

      {isOpen && (
        <div className="mt-3 space-y-2.5 border-t border-indigo-200/80 pt-3">
          {errorMsg && (
            <p className="rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-800 border border-amber-200">
              {errorMsg}
            </p>
          )}

          {/* Single concise parent <-> Tinu exchange */}
          <div className="space-y-2">
            <div className="rounded-xl bg-white px-3 py-2 text-xs text-slate-700 shadow-2xs border border-slate-200/80">
              <span className="font-semibold text-slate-900">Parent: </span>“
              {exchange.transcript}”
            </div>

            <div className="rounded-xl bg-indigo-600 px-3 py-2.5 text-xs text-white shadow-2xs">
              <div className="flex items-start justify-between gap-2">
                <p className="leading-relaxed">
                  <span className="font-semibold">Tinu: </span>
                  {exchange.reply}
                </p>
                {ttsSupported && (
                  <button
                    type="button"
                    onClick={() => {
                      const next = !voiceOutputEnabled;
                      setVoiceOutputEnabled(next);
                      if (!next) stopTinuSpeech();
                      else speakTinuReply(exchange.reply);
                    }}
                    aria-label={voiceOutputEnabled ? 'Mute Tinu voice' : 'Play Tinu voice'}
                    className="shrink-0 rounded-md p-1 text-indigo-100 hover:bg-indigo-500"
                  >
                    {voiceOutputEnabled ? (
                      <Volume2 className="h-3.5 w-3.5" />
                    ) : (
                      <VolumeX className="h-3.5 w-3.5" />
                    )}
                  </button>
                )}
              </div>

              <div className="mt-2 flex flex-wrap gap-1.5">
                {exchange.reasonTags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-indigo-500/70 px-2 py-0.5 text-[11px] font-medium text-white"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Zero-cost quick simulation chips */}
          <div>
            <p className="mb-1.5 text-[11px] font-medium text-slate-500">
              {speechSupported
                ? 'Or tap a sample question to preview Tinu:'
                : 'Tap a sample question to preview Tinu:'}
            </p>
            <div className="flex flex-wrap gap-1.5">
              {SAMPLE_PARENT_PROMPTS.map((prompt, idx) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => handleQuery(prompt, true)}
                  className={`rounded-lg border px-2.5 py-1 text-left text-[11px] transition ${
                    exchange.transcript === prompt
                      ? 'border-indigo-400 bg-indigo-100 font-medium text-indigo-900'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-indigo-300'
                  }`}
                >
                  Sample {idx + 1}: “{prompt.slice(0, 38)}…”
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
