import { useMemo, useState } from 'react';
import { RotateCcw, StepForward } from 'lucide-react';

// --- Banker's Algorithm + RAG ---
export function BankerLab() {
  const [alloc, setAlloc] = useState([
    [0, 1, 0],
    [2, 0, 0],
    [3, 0, 2],
    [2, 1, 1],
    [0, 0, 2],
  ]);
  const [max, setMax] = useState([
    [7, 5, 3],
    [3, 2, 2],
    [9, 0, 2],
    [2, 2, 2],
    [4, 3, 3],
  ]);
  const [avail, setAvail] = useState([3, 3, 2]);

  const analysis = useMemo(() => {
    const n = alloc.length;
    const m = 3;
    const need = alloc.map((row, i) => row.map((a, j) => Math.max(0, max[i][j] - a)));
    const work = [...avail];
    const finish = Array(n).fill(false);
    const seq: string[] = [];
    const steps: string[] = [];

    let progress = true;
    while (progress && seq.length < n) {
      progress = false;
      for (let i = 0; i < n; i++) {
        if (!finish[i] && need[i].every((val, j) => val <= work[j])) {
          steps.push(
            `P${i}: Need [${need[i].join(', ')}] ≤ Work [${work.join(', ')}] → executes & releases [${alloc[i].join(', ')}] → Work becomes [${work.map((w, j) => w + alloc[i][j]).join(', ')}]`,
          );
          for (let j = 0; j < m; j++) work[j] += alloc[i][j];
          finish[i] = true;
          seq.push(`P${i}`);
          progress = true;
        }
      }
    }

    return { need, safe: seq.length === n, seq, steps };
  }, [alloc, max, avail]);

  const loadUnsafePreset = () => {
    setAvail([1, 0, 0]);
  };
  const loadSafePreset = () => {
    setAvail([3, 3, 2]);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Banker’s Algorithm & Safe Sequence Lab
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Classic Silberschatz 5-process / 3-resource (A, B, C) matrix. Edit any cell to re-check safety instantly.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={loadSafePreset}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300"
          >
            Safe Preset
          </button>
          <button
            onClick={loadUnsafePreset}
            className="px-3.5 py-2 rounded-lg text-xs font-medium border border-rose-500/40 bg-rose-500/10 text-rose-700 dark:text-rose-300"
          >
            Unsafe Preset
          </button>
        </div>
      </div>

      {/* Status Banner */}
      <div
        className={`p-4 rounded-xl border ${
          analysis.safe
            ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-800 dark:text-emerald-200'
            : 'border-rose-500/40 bg-rose-500/10 text-rose-800 dark:text-rose-200'
        }`}
      >
        <p className="text-sm font-semibold">
          {analysis.safe
            ? `SAFE STATE — Valid Sequence: ${analysis.seq.join(' → ')}`
            : 'UNSAFE STATE — No safe sequence found (deadlock risk if all request max).'}
        </p>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        {/* Available */}
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Available (A, B, C)</h4>
          <div className="grid grid-cols-3 gap-2">
            {['A', 'B', 'C'].map((lbl, j) => (
              <label key={lbl} className="text-xs space-y-1">
                <span className="text-slate-500">{lbl}</span>
                <input
                  type="number"
                  min={0}
                  max={20}
                  value={avail[j]}
                  onChange={(e) =>
                    setAvail(avail.map((v, idx) => (idx === j ? Math.max(0, Number(e.target.value) || 0) : v)))
                  }
                  className="w-full px-2 py-1.5 rounded border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono tabular-nums"
                />
              </label>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-200 dark:border-slate-800 space-y-1.5">
            <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400">Safety Trace</h4>
            {analysis.steps.map((s, idx) => (
              <p key={idx} className="text-xs font-mono text-slate-700 dark:text-slate-300 leading-snug">
                {s}
              </p>
            ))}
            {!analysis.safe && (
              <p className="text-xs text-rose-600 dark:text-rose-400">
                Halted with {5 - analysis.seq.length} unfinished process(es).
              </p>
            )}
          </div>
        </div>

        {/* Allocation + Max */}
        <div className="lg:col-span-2 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] overflow-x-auto">
          <table className="w-full text-xs font-mono tabular-nums min-w-[460px]">
            <thead>
              <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-sans">
                <th className="py-2 text-left">Proc</th>
                <th className="py-2 text-center" colSpan={3}>Allocation (A B C)</th>
                <th className="py-2 text-center" colSpan={3}>Max (A B C)</th>
                <th className="py-2 text-center">Need (Max−Alloc)</th>
              </tr>
            </thead>
            <tbody>
              {alloc.map((row, i) => (
                <tr key={i} className="border-b border-slate-100 dark:border-slate-800/70">
                  <td className="py-2 font-semibold text-slate-900 dark:text-white">P{i}</td>
                  {row.map((val, j) => (
                    <td key={`a-${j}`} className="py-1 px-1 text-center">
                      <input
                        type="number"
                        min={0}
                        max={9}
                        value={val}
                        onChange={(e) => {
                          const next = alloc.map((r, ri) =>
                            ri === i ? r.map((c, ci) => (ci === j ? Math.max(0, Number(e.target.value) || 0) : c)) : r,
                          );
                          setAlloc(next);
                        }}
                        className="w-11 px-1 py-1 text-center rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      />
                    </td>
                  ))}
                  {max[i].map((val, j) => (
                    <td key={`m-${j}`} className="py-1 px-1 text-center">
                      <input
                        type="number"
                        min={0}
                        max={12}
                        value={val}
                        onChange={(e) => {
                          const next = max.map((r, ri) =>
                            ri === i ? r.map((c, ci) => (ci === j ? Math.max(0, Number(e.target.value) || 0) : c)) : r,
                          );
                          setMax(next);
                        }}
                        className="w-11 px-1 py-1 text-center rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900"
                      />
                    </td>
                  ))}
                  <td className="py-2 text-center text-sky-600 dark:text-sky-400 font-semibold">
                    [{analysis.need[i].join(', ')}]
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mini RAG SVG Illustration */}
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20]">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-3">
          Single-Instance Resource Allocation Graph (Circular Wait = Deadlock)
        </p>
        <svg viewBox="0 0 600 130" className="w-full h-auto max-w-2xl">
          <defs>
            <marker id="rag-arr" markerWidth="7" markerHeight="6" refX="6" refY="3" orient="auto">
              <polygon points="0 0, 7 3, 0 6" fill={analysis.safe ? '#10b981' : '#f43f5e'} />
            </marker>
          </defs>
          <circle cx="110" cy="65" r="24" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2" />
          <text x="110" y="70" textAnchor="middle" fill="currentColor" className="text-xs font-mono font-bold">P1</text>

          <rect x="275" y="42" width="50" height="46" rx="6" fill="rgba(168,85,247,0.18)" stroke="#a855f7" strokeWidth="2" />
          <text x="300" y="70" textAnchor="middle" fill="currentColor" className="text-xs font-mono font-bold">R1</text>

          <circle cx="490" cy="65" r="24" fill="rgba(56,189,248,0.18)" stroke="#38bdf8" strokeWidth="2" />
          <text x="490" y="70" textAnchor="middle" fill="currentColor" className="text-xs font-mono font-bold">P2</text>

          <line x1="136" y1="56" x2="273" y2="56" stroke={analysis.safe ? '#10b981' : '#f43f5e'} strokeWidth="2" markerEnd="url(#rag-arr)" />
          <text x="205" y="48" textAnchor="middle" fill="#94a3b8" className="text-[10px]">Requests</text>

          <line x1="327" y1="56" x2="464" y2="56" stroke={analysis.safe ? '#10b981' : '#f43f5e'} strokeWidth="2" markerEnd="url(#rag-arr)" />
          <text x="395" y="48" textAnchor="middle" fill="#94a3b8" className="text-[10px]">Held by</text>

          {!analysis.safe && (
            <>
              <path d="M 480 90 Q 300 130 120 90" fill="none" stroke="#f43f5e" strokeWidth="2" strokeDasharray="5 3" markerEnd="url(#rag-arr)" />
              <text x="300" y="122" textAnchor="middle" fill="#f43f5e" className="text-[10px] font-semibold">Circular Wait Cycle</text>
            </>
          )}
        </svg>
      </div>
    </div>
  );
}

// --- Synchronization Lab (Producer-Consumer + Dining Philosophers) ---
export function SyncLab() {
  const [buffer, setBuffer] = useState<string[]>(['Item 1', 'Item 2']);
  const [mutex, setMutex] = useState(1);
  const capacity = 5;
  const [status, setStatus] = useState('Buffer ready. Producer waits on empty; Consumer waits on full.');
  const [nextItem, setNextItem] = useState(3);

  const [phils, setPhils] = useState<('Thinking' | 'Hungry' | 'Eating')[]>([
    'Thinking', 'Thinking', 'Thinking', 'Thinking', 'Thinking',
  ]);

  const produce = () => {
    if (buffer.length >= capacity) {
      setStatus('Blocked on wait(empty): Buffer is FULL (empty = 0). Consumer must run first!');
      return;
    }
    setMutex(0);
    setBuffer([...buffer, `Item ${nextItem}`]);
    setStatus(`wait(empty) → wait(mutex) → Added Item ${nextItem} → signal(mutex) → signal(full).`);
    setNextItem((n) => n + 1);
    window.setTimeout(() => setMutex(1), 220);
  };

  const consume = () => {
    if (buffer.length === 0) {
      setStatus('Blocked on wait(full): Buffer is EMPTY (full = 0). Producer must run first!');
      return;
    }
    const [removed, ...rest] = buffer;
    setMutex(0);
    setBuffer(rest);
    setStatus(`wait(full) → wait(mutex) → Removed ${removed} → signal(mutex) → signal(empty).`);
    window.setTimeout(() => setMutex(1), 220);
  };

  const togglePhil = (i: number) => {
    const left = (i + 4) % 5;
    const right = (i + 1) % 5;
    if (phils[i] === 'Eating') {
      setPhils(phils.map((p, idx) => (idx === i ? 'Thinking' : p)));
      return;
    }
    if (phils[left] === 'Eating' || phils[right] === 'Eating') {
      setPhils(phils.map((p, idx) => (idx === i ? 'Hungry' : p)));
      return;
    }
    setPhils(phils.map((p, idx) => (idx === i ? 'Eating' : p)));
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
          Synchronization Lab: Producer-Consumer & Dining Philosophers
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manipulate semaphore counts and neighbor chopsticks interactively.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-5">
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Bounded Buffer (N = {capacity})
            </h4>
            <div className="flex gap-3 text-xs font-mono tabular-nums">
              <span>mutex={mutex}</span>
              <span className="text-emerald-500">empty={capacity - buffer.length}</span>
              <span className="text-sky-500">full={buffer.length}</span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: capacity }).map((_, i) => (
              <div
                key={i}
                className={`h-14 rounded-xl border flex items-center justify-center text-xs font-mono ${
                  buffer[i]
                    ? 'border-sky-500 bg-sky-500/15 text-sky-700 dark:text-sky-200 font-semibold'
                    : 'border-dashed border-slate-300 dark:border-slate-700 text-slate-400'
                }`}
              >
                {buffer[i] || 'Empty'}
              </div>
            ))}
          </div>

          <div className="flex gap-2">
            <button onClick={produce} className="px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950">
              Produce Item
            </button>
            <button onClick={consume} className="px-4 py-2 rounded-lg text-xs font-semibold bg-violet-600 text-white">
              Consume Item
            </button>
            <button
              onClick={() => {
                setBuffer([]);
                setStatus('Buffer cleared.');
              }}
              className="px-3 py-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700"
            >
              Reset
            </button>
          </div>
          <p className="text-xs text-slate-600 dark:text-slate-400">{status}</p>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Dining Philosophers (Max Concurrent = ⌊5/2⌋ = 2)
            </h4>
            <button
              onClick={() => setPhils(['Thinking', 'Thinking', 'Thinking', 'Thinking', 'Thinking'])}
              className="text-xs text-slate-500 hover:text-sky-400 inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Click a philosopher to pick up both adjacent chopsticks (only allowed if neither neighbor is eating).
          </p>
          <div className="grid grid-cols-5 gap-2">
            {phils.map((st, i) => (
              <button
                key={i}
                onClick={() => togglePhil(i)}
                className={`p-3 rounded-xl border text-center transition-colors ${
                  st === 'Eating'
                    ? 'border-emerald-500 bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                    : st === 'Hungry'
                    ? 'border-amber-500 bg-amber-500/15 text-amber-700 dark:text-amber-300'
                    : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900'
                }`}
              >
                <p className="text-xs font-mono font-bold">P{i}</p>
                <p className="text-[11px] mt-1">{st}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

// --- File Allocation Lab ---
export function FileAllocationLab() {
  const [method, setMethod] = useState<'contiguous' | 'linked' | 'indexed'>('indexed');

  const descriptions = {
    contiguous: 'Blocks 2, 3, 4, 5 sit side-by-side. Lightning-fast sequential & random reads, but external fragmentation makes file growth painful.',
    linked: 'Blocks 2 → 7 → 11 → 14 chained via pointers. Zero external fragmentation, but random access takes O(n) hops.',
    indexed: 'Index Block 1 stores [4, 7, 10, 14] directly! Zero external fragmentation AND instant O(1) random access.',
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            File Allocation Methods Visualizer
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">{descriptions[method]}</p>
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['contiguous', 'linked', 'indexed'] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMethod(m)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium capitalize ${
                method === m
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20]">
        {Array.from({ length: 16 }).map((_, b) => {
          const isContig = method === 'contiguous' && b >= 2 && b <= 5;
          const isLinked = method === 'linked' && [2, 7, 11, 14].includes(b);
          const isIndexHead = method === 'indexed' && b === 1;
          const isIndexData = method === 'indexed' && [4, 7, 10, 14].includes(b);
          const nextPtr = b === 2 ? '→7' : b === 7 ? '→11' : b === 11 ? '→14' : b === 14 ? 'END' : '';

          return (
            <div
              key={b}
              className={`h-16 rounded-xl border flex flex-col items-center justify-center font-mono text-xs ${
                isIndexHead
                  ? 'border-violet-500 bg-violet-500/20 text-violet-700 dark:text-violet-200 font-bold'
                  : isContig || isLinked || isIndexData
                  ? 'border-sky-500 bg-sky-500/20 text-sky-700 dark:text-sky-200 font-semibold'
                  : 'border-slate-200 dark:border-slate-800 text-slate-400'
              }`}
            >
              <span>Blk {b}</span>
              {isIndexHead && <span className="text-[10px]">[4,7,10,14]</span>}
              {isLinked && <span className="text-[10px]">{nextPtr}</span>}
              {(isContig || isIndexData) && <span className="text-[10px]">Data</span>}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// --- Interrupt & DMA I/O Flow Lab ---
export function IoFlowLab() {
  const [mode, setMode] = useState<'polling' | 'interrupt' | 'dma'>('dma');
  const [step, setStep] = useState(0);

  const stepsByMode = {
    polling: [
      'CPU tells controller: start reading byte 1.',
      'CPU loops constantly checking status register (BUSY... BUSY... wasted cycles!).',
      'Byte ready → CPU copies byte 1 to RAM manually.',
      'Repeat entire loop for every single byte in the 4 KB sector!',
    ],
    interrupt: [
      'CPU starts I/O and immediately switches to another useful process.',
      'When 1 byte/word is ready, controller fires a Hardware Interrupt.',
      'CPU pauses user process, enters Kernel Mode, copies 1 word via ISR.',
      'Repeats interrupt 4096 times for a 4 KB block (moderate overhead).',
    ],
    dma: [
      'CPU programs DMA controller with source, RAM address, and count (4 KB), then goes back to work.',
      'DMA controller steals brief bus cycles and moves the ENTIRE 4 KB block directly to RAM.',
      'CPU never touches individual bytes!',
      'Once all 4 KB arrive, DMA sends exactly ONE completion interrupt to CPU.',
    ],
  };

  const list = stepsByMode[mode];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Interrupt Handling & DMA Flow Visualizer
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Step through how a 4 KB sector moves from disk to RAM under all three I/O techniques.
          </p>
        </div>
        <div className="flex gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {([
            ['polling', 'Programmed (Polling)'],
            ['interrupt', 'Interrupt-Driven'],
            ['dma', 'DMA'],
          ] as const).map(([k, lbl]) => (
            <button
              key={k}
              onClick={() => {
                setMode(k);
                setStep(0);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                mode === k
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-4">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setStep((s) => (s + 1) % list.length)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-sky-500 text-slate-950"
          >
            <StepForward className="w-3.5 h-3.5" /> Next Step ({step + 1}/{list.length})
          </button>
          <button
            onClick={() => setStep(0)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs border border-slate-300 dark:border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>

        <ol className="space-y-2.5">
          {list.map((txt, idx) => (
            <li
              key={idx}
              className={`p-3.5 rounded-xl border text-sm transition-colors ${
                idx === step
                  ? 'border-sky-500 bg-sky-500/12 text-slate-900 dark:text-white font-medium'
                  : idx < step
                  ? 'border-emerald-500/30 bg-emerald-500/5 text-slate-700 dark:text-slate-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-500'
              }`}
            >
              <span className="font-mono text-xs mr-2 opacity-70">0{idx + 1}.</span>
              {txt}
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
