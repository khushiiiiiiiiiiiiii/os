import { useEffect, useRef, useState } from 'react';
import {
  Headphones,
  Pause,
  Play,
  SkipForward,
  Volume2,
  VolumeX,
  X,
  Loader2,
  Mic,
} from 'lucide-react';
import { GOJO_QUOTES } from '../data/quotes';
import { SOUNDTRACKS, soundEngine, type SoundtrackId } from '../lib/soundEngine';
import { ASSETS } from '../data/assets';
import { MediaImage } from './MediaImage';
import { UserProgress } from '../types';

export type VoiceName = UserProgress['preferredVoice'];

const VOICE_OPTIONS: { id: VoiceName; label: string }[] = [
  { id: 'Charon', label: 'Charon (Deep & Cool)' },
  { id: 'Fenrir', label: 'Fenrir (Bold Mentor)' },
  { id: 'Puck', label: 'Puck (Playful Bright)' },
  { id: 'Zephyr', label: 'Zephyr (Calm Smooth)' },
  { id: 'Kore', label: 'Kore (Crisp Clear)' },
];

interface VoiceDockProps {
  preferredVoice: VoiceName;
  onChangeVoice: (voice: VoiceName) => void;
  externalSpeech: { text: string; id: number } | null;
}

export function VoiceDock({ preferredVoice, onChangeVoice, externalSpeech }: VoiceDockProps) {
  const [open, setOpen] = useState(false);
  const [trackIdx, setTrackIdx] = useState(0);
  const [playingMusic, setPlayingMusic] = useState(false);
  const [volume, setVolume] = useState(0.28);
  const [quoteIdx, setQuoteIdx] = useState(0);

  const [ttsLoading, setTtsLoading] = useState(false);
  const [ttsPlaying, setTtsPlaying] = useState(false);
  const [ttsError, setTtsError] = useState<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const currentTrack = SOUNDTRACKS[trackIdx];
  const currentQuote = GOJO_QUOTES[quoteIdx];

  useEffect(() => {
    return () => {
      soundEngine.stop();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, []);

  const toggleMusic = () => {
    if (playingMusic) {
      soundEngine.stop();
      setPlayingMusic(false);
    } else {
      soundEngine.start(currentTrack.id as SoundtrackId, volume);
      setPlayingMusic(true);
    }
  };

  const nextTrack = () => {
    const next = (trackIdx + 1) % SOUNDTRACKS.length;
    setTrackIdx(next);
    if (playingMusic) {
      soundEngine.start(SOUNDTRACKS[next].id as SoundtrackId, volume);
    }
  };

  const handleVolume = (v: number) => {
    setVolume(v);
    soundEngine.setVolume(v);
  };

  const stopVoice = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
    setTtsPlaying(false);
  };

  const speakText = async (text: string) => {
    stopVoice();
    setTtsError(null);
    setTtsLoading(true);
    try {
      const res = await fetch('/api/professor/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text,
          voice: preferredVoice,
        }),
      });
      const data = (await res.json()) as {
        audioBase64?: string;
        mimeType?: string;
        error?: string;
      };
      if (!res.ok || !data.audioBase64) {
        throw new Error(data.error || 'Could not generate voice narration.');
      }

      const audio = new Audio(`data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`);
      audio.volume = 0.9;
      audioRef.current = audio;
      audio.onended = () => setTtsPlaying(false);
      audio.onerror = () => {
        setTtsPlaying(false);
        setTtsError('Audio playback failed in this browser.');
      };
      setTtsPlaying(true);
      await audio.play();
    } catch (err) {
      setTtsPlaying(false);
      setTtsError(err instanceof Error ? err.message : 'Voice service unavailable.');
    } finally {
      setTtsLoading(false);
    }
  };

  // Triggered whenever another page clicks "Hear Voice" / "Read Quote"
  const lastExternalId = useRef<number | null>(null);
  useEffect(() => {
    if (externalSpeech && externalSpeech.id !== lastExternalId.current) {
      lastExternalId.current = externalSpeech.id;
      setOpen(true);
      void speakText(externalSpeech.text);
    }
  }, [externalSpeech]);

  return (
    <div className="fixed bottom-4 right-4 z-40 flex flex-col items-end gap-2">
      {open && (
        <div className="w-[320px] sm:w-[344px] rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-white/95 dark:bg-[#0B0F22]/95 backdrop-blur-md shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200/80 dark:border-slate-800">
            <div className="flex items-center gap-2.5 min-w-0">
              <MediaImage
                src={ASSETS.professorPortrait}
                alt="OS Professor Voice"
                className="w-8 h-8 rounded-full object-cover shrink-0"
              />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  Soundtrack & Voice
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Study ambience & AI narration
                </p>
              </div>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Close soundtrack panel"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 space-y-4">
            {/* Ambient Soundtrack */}
            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Ambient Track
                </span>
                <span className="text-xs text-sky-600 dark:text-sky-400 font-medium">
                  {trackIdx + 1} / {SOUNDTRACKS.length}
                </span>
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {currentTrack.title}
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {currentTrack.subtitle}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleMusic}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 hover:opacity-90 transition-opacity whitespace-nowrap shrink-0"
                >
                  {playingMusic ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                  {playingMusic ? 'Pause' : 'Play'}
                </button>
                <button
                  onClick={nextTrack}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  <SkipForward className="w-3.5 h-3.5" />
                  Next
                </button>
                <div className="flex items-center gap-1.5 flex-1 ml-1">
                  {volume === 0 ? (
                    <VolumeX className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  )}
                  <input
                    type="range"
                    min={0}
                    max={1}
                    step={0.02}
                    value={volume}
                    onChange={(e) => handleVolume(Number(e.target.value))}
                    aria-label="Ambient soundtrack volume"
                    className="w-full accent-sky-500"
                  />
                </div>
              </div>
            </div>

            <div className="border-t border-slate-200/80 dark:border-slate-800 pt-3 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Professor Voice
                </span>
                <select
                  value={preferredVoice}
                  onChange={(e) => onChangeVoice(e.target.value as VoiceName)}
                  className="text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 px-2 py-1"
                  aria-label="Select narrator voice"
                >
                  {VOICE_OPTIONS.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.label}
                    </option>
                  ))}
                </select>
              </div>

              <p className="text-xs italic text-slate-700 dark:text-slate-300 leading-relaxed">
                “{currentQuote.text}”
              </p>

              <div className="flex items-center gap-2">
                <button
                  onClick={() =>
                    ttsPlaying ? stopVoice() : void speakText(currentQuote.voicePrompt)
                  }
                  disabled={ttsLoading}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-violet-600 text-white hover:bg-violet-500 disabled:opacity-60 transition-colors whitespace-nowrap shrink-0"
                >
                  {ttsLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : ttsPlaying ? (
                    <Pause className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5" />
                  )}
                  {ttsLoading ? 'Generating...' : ttsPlaying ? 'Stop Voice' : 'Hear Quote'}
                </button>
                <button
                  onClick={() => setQuoteIdx((i) => (i + 1) % GOJO_QUOTES.length)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
                >
                  Next Quote
                </button>
              </div>

              {ttsError && (
                <p className="text-xs text-rose-600 dark:text-rose-400 leading-snug">
                  {ttsError}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      <button
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-slate-300/80 dark:border-slate-700 bg-white/95 dark:bg-[#0C1228]/95 backdrop-blur-md text-slate-900 dark:text-slate-100 shadow-lg hover:border-sky-400 transition-colors text-xs font-semibold whitespace-nowrap shrink-0"
      >
        <Headphones className="w-4 h-4 text-sky-500" />
        {playingMusic ? 'Playing Audio' : 'Audio & Voice'}
      </button>
    </div>
  );
}
