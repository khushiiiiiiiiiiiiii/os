import { useEffect, useRef, useState } from 'react';
import { Loader2, Mic, Send } from 'lucide-react';
import { ASSETS } from '../data/assets';
import { ALL_LESSONS } from '../data/syllabus';
import { UserProgress } from '../types';
import { MediaImage } from './MediaImage';

interface ChatMsg {
  role: 'user' | 'assistant';
  text: string;
}

interface ProfessorViewProps {
  progress: UserProgress;
  seedContext: { topicTitle: string; moduleTitle: string; level: 1 | 2 | 3; prompt?: string } | null;
  onClearSeed: () => void;
  onSpeakText: (text: string) => void;
}

export function ProfessorView({
  progress,
  seedContext,
  onClearSeed,
  onSpeakText,
}: ProfessorViewProps) {
  const [level, setLevel] = useState<1 | 2 | 3>(1);
  const [topicTitle, setTopicTitle] = useState('Operating Systems Fundamentals');
  const [moduleTitle, setModuleTitle] = useState('General GATE CSE OS');
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'assistant',
      text: "Hey there — I'm your Personal OS Professor. Don't worry if you're starting from absolute zero; we're going to turn every single GATE Operating Systems topic into pure intuition. Pick any topic or ask me anything, and I'll break it down step by step with real analogies and zero skipped math.",
    },
  ]);

  const endRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textOverride?: string, lvlOverride?: 1 | 2 | 3, mode = 'explain') => {
    const query = (textOverride ?? input).trim();
    if (!query || loading) return;

    const targetLevel = lvlOverride ?? level;
    setError(null);
    setInput('');
    const nextHistory = [...messages, { role: 'user' as const, text: query }];
    setMessages(nextHistory);
    setLoading(true);

    try {
      const completedTitles = progress.completedLessons
        .map((id) => ALL_LESSONS.find((l) => l.id === id)?.title || id)
        .slice(0, 12);

      const weakModIds = Array.from(
        new Set(
          progress.quizAttempts
            .filter((a) => !a.isCorrect)
            .map((a) => a.moduleId),
        ),
      );

      const res = await fetch('/api/professor', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          topicTitle,
          moduleTitle,
          level: targetLevel,
          mode,
          completedTopics: completedTitles,
          weakTopics: weakModIds,
          history: messages.slice(-6),
        }),
      });

      const data = (await res.json()) as { reply?: string; error?: string };
      if (!res.ok || !data.reply) {
        throw new Error(data.error || 'Could not reach your OS Professor.');
      }

      setMessages((prev) => [...prev, { role: 'assistant', text: data.reply! }]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send message.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!seedContext) return;
    setTopicTitle(seedContext.topicTitle);
    setModuleTitle(seedContext.moduleTitle);
    setLevel(seedContext.level);
    if (seedContext.prompt) {
      void sendMessage(seedContext.prompt, seedContext.level, 'guided');
    }
    onClearSeed();
  }, [seedContext]);

  return (
    <div className="grid lg:grid-cols-[290px_1fr] gap-6 items-start">
      {/* Professor Profile Panel */}
      <aside className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] overflow-hidden">
        <div className="relative h-64 overflow-hidden">
          <MediaImage
            src={ASSETS.professorPortrait}
            alt="Your Personal OS Professor"
            className="w-full h-full object-cover object-top"
            fallbackTitle="OS Professor"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0B1024] via-transparent to-transparent" />
          <div className="absolute bottom-4 left-4 right-4">
            <h2 className="text-lg font-bold text-white">Your Personal OS Professor</h2>
            <p className="text-xs text-sky-300">GATE CSE Mentor · Adaptive Levels 1–3</p>
          </div>
        </div>
        <div className="p-5 space-y-4">
          <div className="space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Current Explanation Level
            </p>
            <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
              {([1, 2, 3] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLevel(l)}
                  className={`py-1.5 rounded-lg text-xs font-semibold ${
                    level === l
                      ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                      : 'text-slate-500 dark:text-slate-400'
                  }`}
                >
                  Lvl {l}
                </button>
              ))}
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-snug">
              {level === 1
                ? 'Zero-jargon intuition & real-world analogies.'
                : level === 2
                ? 'Detailed technical textbook explanation.'
                : 'Deep GATE numericals, edge cases & exam traps.'}
            </p>
          </div>

          <div className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Quick Teaching Prompts
            </p>
            {[
              ['Explain it more simply', 'Explain the last concept more simply using a real-world analogy and zero jargon.'],
              ['Give me another example', 'Give me another step-by-step worked numerical example like a GATE question.'],
              ['Common GATE traps', `List the top GATE exam traps and misconceptions in ${topicTitle}.`],
              ['Quiz me right now', `Give me one tricky GATE-style MCQ on ${topicTitle} and wait for my answer.`],
            ].map(([label, prompt]) => (
              <button
                key={label}
                onClick={() => void sendMessage(prompt, level)}
                className="w-full text-left px-3 py-2 rounded-lg text-xs border border-slate-200 dark:border-slate-800 hover:border-sky-400 text-slate-700 dark:text-slate-300 transition-colors"
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Live Chat Workspace */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] flex flex-col h-[74vh] min-h-[520px] overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="truncate">
            Topic Focus: <strong className="text-slate-900 dark:text-white">{topicTitle}</strong>
          </span>
          <span className="shrink-0 ml-2">Level {level}</span>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((m, idx) => (
            <div
              key={idx}
              className={`flex flex-col ${m.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[85%] px-4 py-3 rounded-2xl text-sm leading-relaxed whitespace-pre-wrap ${
                  m.role === 'user'
                    ? 'bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 font-medium'
                    : 'bg-slate-100 dark:bg-[#121933] text-slate-800 dark:text-slate-100 border border-slate-200/70 dark:border-slate-700/60'
                }`}
              >
                {m.text}
              </div>
              {m.role === 'assistant' && (
                <button
                  onClick={() => onSpeakText(m.text.slice(0, 750))}
                  className="mt-1.5 ml-1 inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-sky-500"
                >
                  <Mic className="w-3 h-3" /> Hear Explanation
                </button>
              )}
            </div>
          ))}

          {loading && (
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Loader2 className="w-4 h-4 animate-spin text-sky-500" />
              Preparing your step-by-step explanation...
            </div>
          )}

          {error && (
            <div className="p-3.5 rounded-xl border border-rose-500/40 bg-rose-500/10 text-xs text-rose-700 dark:text-rose-300">
              {error}
            </div>
          )}

          <div ref={endRef} />
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void sendMessage();
          }}
          className="p-4 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2.5"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask anything — e.g. 'Teach me SRTF from absolute zero' or 'Derive TLB EAT'..."
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#060917] text-sm outline-none focus:border-sky-500"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-sky-500 text-slate-950 font-semibold text-sm hover:bg-sky-400 disabled:opacity-40 whitespace-nowrap"
          >
            <Send className="w-4 h-4" />
            Ask
          </button>
        </form>
      </section>
    </div>
  );
}
