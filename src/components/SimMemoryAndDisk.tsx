import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward } from 'lucide-react';

export function PagingTlbLab() {
  const [laBits, setLaBits] = useState(32);
  const [pageKb, setPageKb] = useState(4);
  const [paBits, setPaBits] = useState(30);
  const [pteBytes, setPteBytes] = useState(4);
  const [tlbNs, setTlbNs] = useState(10);
  const [ramNs, setRamNs] = useState(100);
  const [hitPct, setHitPct] = useState(90);
  const [levels, setLevels] = useState(2);

  const offsetBits = Math.round(Math.log2(pageKb * 1024));
  const vpnBits = Math.max(1, laBits - offsetBits);
  const pfnBits = Math.max(1, paBits - offsetBits);
  const entriesPerPage = (pageKb * 1024) / pteBytes;
  const bitsPerLevel = Math.max(1, Math.round(Math.log2(entriesPerPage)));
  const singleLevelPtBytes = Math.pow(2, vpnBits) * pteBytes;

  const h = hitPct / 100;
  const eatHit = tlbNs + ramNs;
  const eatMiss = tlbNs + (levels + 1) * ramNs;
  const eat = h * eatHit + (1 - h) * eatMiss;

  const formatBytes = (b: number) => {
    if (b >= 1024 * 1024 * 1024) return `${(b / (1024 * 1024 * 1024)).toFixed(2)} GB`;
    if (b >= 1024 * 1024) return `${(b / (1024 * 1024)).toFixed(2)} MB`;
    if (b >= 1024) return `${(b / 1024).toFixed(2)} KB`;
    return `${b} B`;
  };

  const levelSplit: number[] = [];
  let rem = vpnBits;
  for (let i = 0; i < levels; i++) {
    if (i === levels - 1) {
      levelSplit.unshift(Math.max(1, rem));
    } else {
      const take = Math.min(bitsPerLevel, Math.max(1, rem - 1));
      levelSplit.unshift(take);
      rem -= take;
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
          Paging, Multi-Level Split & TLB EAT Lab
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Adjust address bits, page size, levels, and TLB hit ratio to inspect live bit layouts and latency math.
        </p>
      </div>

      {/* Bit-Split Visual */}
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20] space-y-4">
        <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
          Logical Address Bit Breakdown ({laBits} bits total)
        </p>
        <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-14">
          {levelSplit.map((bits, idx) => (
            <div
              key={idx}
              style={{ flex: bits }}
              className={`flex flex-col items-center justify-center text-white text-xs font-semibold border-r border-white/20 ${
                idx % 2 === 0 ? 'bg-violet-600' : 'bg-indigo-600'
              }`}
            >
              <span>L{idx + 1} Index</span>
              <span className="font-mono text-[11px] tabular-nums">{bits} bits</span>
            </div>
          ))}
          <div
            style={{ flex: offsetBits }}
            className="flex flex-col items-center justify-center text-slate-950 bg-sky-400 text-xs font-semibold"
          >
            <span>Offset (d)</span>
            <span className="font-mono text-[11px] tabular-nums">{offsetBits} bits</span>
          </div>
        </div>

        <p className="text-xs font-medium text-slate-500 dark:text-slate-400 pt-1">
          Physical Address Bit Breakdown ({paBits} bits total — Offset never changes!)
        </p>
        <div className="flex rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700 h-12">
          <div
            style={{ flex: pfnBits }}
            className="flex flex-col items-center justify-center text-white bg-emerald-600 text-xs font-semibold border-r border-white/20"
          >
            <span>Frame Number (f) · {pfnBits} bits</span>
          </div>
          <div
            style={{ flex: offsetBits }}
            className="flex flex-col items-center justify-center text-slate-950 bg-sky-400 text-xs font-semibold"
          >
            <span>Offset (d) · {offsetBits} bits</span>
          </div>
        </div>
      </div>

      {/* Results Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          ['Single-Level PT Size', formatBytes(singleLevelPtBytes)],
          ['Entries / Page Frame', `${entriesPerPage.toLocaleString()} (${bitsPerLevel} bits)`],
          ['TLB Hit / Miss Latency', `${eatHit} ns / ${eatMiss} ns`],
          ['Effective Access Time', `${eat.toFixed(1)} ns`],
        ].map(([label, val]) => (
          <div
            key={label}
            className="p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024]"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {val}
            </p>
          </div>
        ))}
      </div>

      {/* Sliders */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024]">
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>Logical Address</span>
            <span className="font-mono tabular-nums text-sky-500">{laBits} bits</span>
          </span>
          <input type="range" min={16} max={40} value={laBits} onChange={(e) => setLaBits(Number(e.target.value))} className="w-full accent-sky-500" />
        </label>
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>Physical Address</span>
            <span className="font-mono tabular-nums text-sky-500">{paBits} bits</span>
          </span>
          <input type="range" min={16} max={36} value={paBits} onChange={(e) => setPaBits(Number(e.target.value))} className="w-full accent-sky-500" />
        </label>
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>Page Size</span>
            <span className="font-mono tabular-nums text-sky-500">{pageKb} KB</span>
          </span>
          <select
            value={pageKb}
            onChange={(e) => setPageKb(Number(e.target.value))}
            className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2.5 py-1.5 font-mono"
          >
            {[1, 2, 4, 8, 16, 32, 64].map((v) => (
              <option key={v} value={v}>{v} KB</option>
            ))}
          </select>
        </label>
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>PTE Size / Levels</span>
            <span className="font-mono tabular-nums text-sky-500">{pteBytes} B / {levels}-lvl</span>
          </span>
          <div className="flex gap-2">
            <select
              value={pteBytes}
              onChange={(e) => setPteBytes(Number(e.target.value))}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {[2, 4, 8].map((v) => (
                <option key={v} value={v}>{v} B</option>
              ))}
            </select>
            <select
              value={levels}
              onChange={(e) => setLevels(Number(e.target.value))}
              className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 py-1.5 font-mono"
            >
              {[1, 2, 3].map((v) => (
                <option key={v} value={v}>{v}-lvl</option>
              ))}
            </select>
          </div>
        </label>
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>TLB Hit Ratio</span>
            <span className="font-mono tabular-nums text-violet-500">{hitPct}%</span>
          </span>
          <input type="range" min={0} max={100} value={hitPct} onChange={(e) => setHitPct(Number(e.target.value))} className="w-full accent-violet-500" />
        </label>
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>TLB Lookup Time</span>
            <span className="font-mono tabular-nums text-violet-500">{tlbNs} ns</span>
          </span>
          <input type="range" min={1} max={50} value={tlbNs} onChange={(e) => setTlbNs(Number(e.target.value))} className="w-full accent-violet-500" />
        </label>
        <label className="space-y-1.5 text-xs">
          <span className="flex justify-between font-medium">
            <span>RAM Access Time</span>
            <span className="font-mono tabular-nums text-violet-500">{ramNs} ns</span>
          </span>
          <input type="range" min={20} max={250} step={10} value={ramNs} onChange={(e) => setRamNs(Number(e.target.value))} className="w-full accent-violet-500" />
        </label>
        <div className="text-xs text-slate-600 dark:text-slate-400 flex items-center">
          EAT = {h.toFixed(2)}×({tlbNs}+{ramNs}) + {(1 - h).toFixed(2)}×({tlbNs}+{levels + 1}×{ramNs}) ={' '}
          <strong className="ml-1 font-mono text-sky-600 dark:text-sky-400">{eat.toFixed(1)} ns</strong>
        </div>
      </div>
    </div>
  );
}

type PrAlgo = 'FIFO' | 'OPTIMAL' | 'LRU' | 'LFU' | 'CLOCK';

interface PrStep {
  ref: number;
  frames: (number | null)[];
  hit: boolean;
  evicted: number | null;
}

function runPageReplacement(refs: number[], frameCount: number, algo: PrAlgo): { steps: PrStep[]; faults: number; hits: number } {
  const frames: (number | null)[] = Array(frameCount).fill(null);
  const queueOrder: number[] = [];
  const lastUsed = new Map<number, number>();
  const freq = new Map<number, number>();
  const refBits = new Map<number, number>();
  let clockHand = 0;

  const steps: PrStep[] = [];
  let faults = 0;
  let hits = 0;

  refs.forEach((page, i) => {
    const idx = frames.indexOf(page);
    if (idx !== -1) {
      hits++;
      lastUsed.set(page, i);
      freq.set(page, (freq.get(page) || 0) + 1);
      refBits.set(page, 1);
      steps.push({ ref: page, frames: [...frames], hit: true, evicted: null });
      return;
    }

    faults++;
    let evicted: number | null = null;
    const emptyIdx = frames.indexOf(null);
    if (emptyIdx !== -1) {
      frames[emptyIdx] = page;
      queueOrder.push(page);
      lastUsed.set(page, i);
      freq.set(page, (freq.get(page) || 0) + 1);
      refBits.set(page, 1);
    } else {
      let victimSlot = 0;
      if (algo === 'FIFO') {
        const oldest = queueOrder.shift()!;
        victimSlot = frames.indexOf(oldest);
        queueOrder.push(page);
      } else if (algo === 'LRU') {
        let minIdx = Infinity;
        frames.forEach((f, s) => {
          const used = f !== null ? (lastUsed.get(f) ?? -1) : -1;
          if (used < minIdx) {
            minIdx = used;
            victimSlot = s;
          }
        });
      } else if (algo === 'OPTIMAL') {
        let farthest = -1;
        frames.forEach((f, s) => {
          const nextPos = refs.indexOf(f!, i + 1);
          if (nextPos === -1) {
            farthest = Infinity;
            victimSlot = s;
          } else if (farthest !== Infinity && nextPos > farthest) {
            farthest = nextPos;
            victimSlot = s;
          }
        });
      } else if (algo === 'LFU') {
        let minFreq = Infinity;
        let oldest = Infinity;
        frames.forEach((f, s) => {
          const fr = freq.get(f!) || 0;
          const lu = lastUsed.get(f!) ?? 0;
          if (fr < minFreq || (fr === minFreq && lu < oldest)) {
            minFreq = fr;
            oldest = lu;
            victimSlot = s;
          }
        });
      } else {
        // CLOCK / Second Chance
        while (true) {
          const f = frames[clockHand]!;
          if ((refBits.get(f) || 0) === 1) {
            refBits.set(f, 0);
            clockHand = (clockHand + 1) % frameCount;
          } else {
            victimSlot = clockHand;
            clockHand = (clockHand + 1) % frameCount;
            break;
          }
        }
      }
      evicted = frames[victimSlot];
      frames[victimSlot] = page;
      lastUsed.set(page, i);
      freq.set(page, (freq.get(page) || 0) + 1);
      refBits.set(page, 1);
    }

    steps.push({ ref: page, frames: [...frames], hit: false, evicted });
  });

  return { steps, faults, hits };
}

export function PageReplacementLab() {
  const [refInput, setRefInput] = useState('1, 2, 3, 4, 1, 2, 5, 1, 2, 3, 4, 5');
  const [frames, setFrames] = useState(3);
  const [algo, setAlgo] = useState<PrAlgo>('FIFO');
  const [visible, setVisible] = useState(999);
  const [playing, setPlaying] = useState(false);

  const refs = useMemo(
    () =>
      refInput
        .split(/[\s,]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n) && n >= 0)
        .slice(0, 20),
    [refInput],
  );

  const current = useMemo(() => runPageReplacement(refs, frames, algo), [refs, frames, algo]);
  const comparison = useMemo(
    () =>
      (['FIFO', 'OPTIMAL', 'LRU', 'LFU', 'CLOCK'] as PrAlgo[]).map((a) => ({
        algo: a,
        ...runPageReplacement(refs, frames, a),
      })),
    [refs, frames],
  );
  const fifo3 = useMemo(() => runPageReplacement(refs, 3, 'FIFO').faults, [refs]);
  const fifo4 = useMemo(() => runPageReplacement(refs, 4, 'FIFO').faults, [refs]);

  const activeCount = Math.min(visible, current.steps.length);

  useEffect(() => {
    setVisible(current.steps.length);
    setPlaying(false);
  }, [current.steps.length, algo, frames]);

  useEffect(() => {
    if (!playing) return;
    if (visible >= current.steps.length) {
      setPlaying(false);
      return;
    }
    const id = window.setTimeout(() => setVisible((v) => v + 1), 550);
    return () => window.clearTimeout(id);
  }, [playing, visible, current.steps.length]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Page Replacement & Belady’s Anomaly Lab
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Default string reproduces Belady’s Anomaly under FIFO: 3 frames = 9 faults, 4 frames = 10 faults!
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['FIFO', 'OPTIMAL', 'LRU', 'LFU', 'CLOCK'] as PrAlgo[]).map((a) => (
            <button
              key={a}
              onClick={() => setAlgo(a)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                algo === a
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {a === 'CLOCK' ? 'Clock / 2nd' : a}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0D1328] border border-slate-200 dark:border-slate-800">
        <label className="text-xs flex items-center gap-2 flex-1 min-w-[220px]">
          <span className="shrink-0 font-medium">Reference String</span>
          <input
            value={refInput}
            onChange={(e) => setRefInput(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono text-xs"
          />
        </label>
        <label className="text-xs flex items-center gap-2">
          <span>Frames:</span>
          <select
            value={frames}
            onChange={(e) => setFrames(Number(e.target.value))}
            className="px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
          >
            {[2, 3, 4, 5, 6].map((f) => (
              <option key={f} value={f}>{f}</option>
            ))}
          </select>
        </label>
        <button
          onClick={() => {
            if (visible >= current.steps.length) setVisible(1);
            setPlaying((p) => !p);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={() => setVisible((v) => (v >= current.steps.length ? 1 : v + 1))}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700"
        >
          <StepForward className="w-3.5 h-3.5" /> Step
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setVisible(1);
          }}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset
        </button>
      </div>

      {/* Frame Matrix */}
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20] overflow-x-auto">
        <table className="w-full text-center font-mono tabular-nums text-xs border-collapse min-w-[560px]">
          <thead>
            <tr>
              <th className="py-2 pr-3 text-left font-sans text-slate-500 dark:text-slate-400">Ref</th>
              {current.steps.slice(0, activeCount).map((s, i) => (
                <th key={i} className="px-1.5 py-2 font-bold text-slate-900 dark:text-white border-b border-slate-200 dark:border-slate-800">
                  {s.ref}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: frames }).map((_, row) => (
              <tr key={row}>
                <td className="py-1.5 pr-3 text-left font-sans text-slate-500 dark:text-slate-400">
                  F{row + 1}
                </td>
                {current.steps.slice(0, activeCount).map((s, col) => (
                  <td
                    key={col}
                    className={`py-2 px-1.5 border border-slate-200/70 dark:border-slate-800 ${
                      s.hit ? 'bg-emerald-500/10' : 'bg-rose-500/10'
                    }`}
                  >
                    {s.frames[row] ?? '—'}
                  </td>
                ))}
              </tr>
            ))}
            <tr>
              <td className="pt-2 pr-3 text-left font-sans text-slate-500 dark:text-slate-400">Result</td>
              {current.steps.slice(0, activeCount).map((s, col) => (
                <td
                  key={col}
                  className={`pt-2 font-semibold ${s.hit ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400'}`}
                >
                  {s.hit ? 'H' : 'F'}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>

      {/* Side-by-side comparison */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {comparison.map((c) => (
          <div
            key={c.algo}
            className={`p-3.5 rounded-xl border ${
              c.algo === algo
                ? 'border-sky-500 bg-sky-500/10'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024]'
            }`}
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {c.algo === 'CLOCK' ? 'Clock' : c.algo}
            </p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {c.faults} faults
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
              {c.hits} hits
            </p>
          </div>
        ))}
        <div className="p-3.5 rounded-xl border border-violet-500/40 bg-violet-500/10">
          <p className="text-xs font-medium text-violet-700 dark:text-violet-300">Belady Check (FIFO)</p>
          <p className="text-sm font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
            3F: {fifo3} → 4F: {fifo4}
          </p>
          <p className="text-xs text-violet-700 dark:text-violet-300">
            {fifo4 > fifo3 ? 'Anomaly triggered!' : 'No anomaly here'}
          </p>
        </div>
      </div>
    </div>
  );
}

type DiskAlgo = 'FCFS' | 'SSTF' | 'SCAN' | 'CSCAN' | 'LOOK' | 'CLOOK';

function solveDisk(
  queue: number[],
  start: number,
  maxCyl: number,
  dir: 'right' | 'left',
  algo: DiskAlgo,
): { order: number[]; total: number } {
  const valid = queue.filter((c) => c >= 0 && c <= maxCyl);
  const left = valid.filter((c) => c < start).sort((a, b) => a - b);
  const right = valid.filter((c) => c >= start).sort((a, b) => a - b);
  let order: number[] = [start];

  if (algo === 'FCFS') {
    order = [start, ...valid];
  } else if (algo === 'SSTF') {
    const rem = [...valid];
    let cur = start;
    while (rem.length > 0) {
      let bestIdx = 0;
      let bestDist = Infinity;
      rem.forEach((v, i) => {
        const d = Math.abs(v - cur);
        if (d < bestDist) {
          bestDist = d;
          bestIdx = i;
        }
      });
      cur = rem.splice(bestIdx, 1)[0];
      order.push(cur);
    }
  } else if (algo === 'SCAN') {
    order =
      dir === 'right'
        ? [start, ...right, maxCyl, ...[...left].reverse()]
        : [start, ...[...left].reverse(), 0, ...right];
  } else if (algo === 'CSCAN') {
    order =
      dir === 'right'
        ? [start, ...right, maxCyl, 0, ...left]
        : [start, ...[...left].reverse(), 0, maxCyl, ...[...right].reverse()];
  } else if (algo === 'LOOK') {
    order =
      dir === 'right'
        ? [start, ...right, ...[...left].reverse()]
        : [start, ...[...left].reverse(), ...right];
  } else {
    order =
      dir === 'right'
        ? [start, ...right, ...left]
        : [start, ...[...left].reverse(), ...[...right].reverse()];
  }

  let total = 0;
  for (let i = 1; i < order.length; i++) {
    total += Math.abs(order[i] - order[i - 1]);
  }
  return { order, total };
}

export function DiskSchedulingLab() {
  const [queueText, setQueueText] = useState('82, 170, 43, 140, 24, 16, 190');
  const [head, setHead] = useState(50);
  const [maxCyl, setMaxCyl] = useState(199);
  const [dir, setDir] = useState<'right' | 'left'>('right');
  const [algo, setAlgo] = useState<DiskAlgo>('LOOK');

  const queue = useMemo(
    () =>
      queueText
        .split(/[\s,]+/)
        .map((s) => Number(s.trim()))
        .filter((n) => !Number.isNaN(n) && n >= 0)
        .slice(0, 16),
    [queueText],
  );

  const cur = useMemo(() => solveDisk(queue, head, maxCyl, dir, algo), [queue, head, maxCyl, dir, algo]);
  const allAlgos = useMemo(
    () =>
      (['FCFS', 'SSTF', 'SCAN', 'CSCAN', 'LOOK', 'CLOOK'] as DiskAlgo[]).map((a) => ({
        algo: a,
        ...solveDisk(queue, head, maxCyl, dir, a),
      })),
    [queue, head, maxCyl, dir],
  );

  const svgW = 680;
  const svgH = 260;
  const padX = 36;
  const padY = 24;
  const xFor = (c: number) => padX + (c / Math.max(1, maxCyl)) * (svgW - padX * 2);
  const yFor = (i: number) => padY + (i / Math.max(1, cur.order.length - 1)) * (svgH - padY * 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Disk Head Scheduling Visualizer
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Compare total seek movement across all 6 algorithms including boundary jumps for SCAN & C-SCAN.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(['FCFS', 'SSTF', 'SCAN', 'CSCAN', 'LOOK', 'CLOOK'] as DiskAlgo[]).map((a) => (
            <button
              key={a}
              onClick={() => setAlgo(a)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap ${
                algo === a
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400'
              }`}
            >
              {a === 'CSCAN' ? 'C-SCAN' : a === 'CLOOK' ? 'C-LOOK' : a}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0D1328] border border-slate-200 dark:border-slate-800">
        <label className="text-xs flex items-center gap-2 flex-1 min-w-[200px]">
          <span className="shrink-0 font-medium">Requests</span>
          <input
            value={queueText}
            onChange={(e) => setQueueText(e.target.value)}
            className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono"
          />
        </label>
        <label className="text-xs flex items-center gap-2">
          <span>Head</span>
          <input
            type="number"
            min={0}
            max={maxCyl}
            value={head}
            onChange={(e) => setHead(Math.min(maxCyl, Math.max(0, Number(e.target.value) || 0)))}
            className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
        </label>
        <label className="text-xs flex items-center gap-2">
          <span>Max</span>
          <input
            type="number"
            min={50}
            max={999}
            value={maxCyl}
            onChange={(e) => setMaxCyl(Math.max(50, Number(e.target.value) || 199))}
            className="w-16 px-2 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums"
          />
        </label>
        <select
          value={dir}
          onChange={(e) => setDir(e.target.value as 'right' | 'left')}
          className="px-2.5 py-1.5 rounded-lg text-xs border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900"
        >
          <option value="right">Toward Higher ({maxCyl})</option>
          <option value="left">Toward Lower (0)</option>
        </select>
      </div>

      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20] overflow-x-auto">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="font-mono text-slate-500 dark:text-slate-400">
            Sequence: {cur.order.join(' → ')}
          </span>
          <span className="font-mono font-bold text-sky-600 dark:text-sky-400 tabular-nums shrink-0 ml-4">
            Total Movement = {cur.total} cylinders
          </span>
        </div>
        <svg viewBox={`0 0 ${svgW} ${svgH}`} className="w-full min-w-[540px] h-auto">
          {[0, 0.25, 0.5, 0.75, 1].map((f) => {
            const x = padX + f * (svgW - padX * 2);
            const label = Math.round(f * maxCyl);
            return (
              <g key={f}>
                <line x1={x} y1={padY - 6} x2={x} y2={svgH - padY + 6} stroke="rgba(148,163,184,0.22)" strokeDasharray="3 3" />
                <text x={x} y={14} textAnchor="middle" fill="#94a3b8" className="text-[10px] font-mono">{label}</text>
              </g>
            );
          })}
          <polyline
            fill="none"
            stroke="#38bdf8"
            strokeWidth="2.5"
            points={cur.order.map((c, i) => `${xFor(c)},${yFor(i)}`).join(' ')}
          />
          {cur.order.map((c, i) => (
            <g key={`${c}-${i}`}>
              <circle cx={xFor(c)} cy={yFor(i)} r="4.5" fill={i === 0 ? '#a855f7' : '#38bdf8'} />
              <text x={xFor(c) + 8} y={yFor(i) + 3} fill="currentColor" className="text-[10px] font-mono">
                {c}
              </text>
            </g>
          ))}
        </svg>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-6 gap-3">
        {allAlgos.map((a) => (
          <button
            key={a.algo}
            onClick={() => setAlgo(a.algo)}
            className={`p-3 rounded-xl border text-left transition-colors ${
              a.algo === algo
                ? 'border-sky-500 bg-sky-500/10'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] hover:border-slate-400'
            }`}
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {a.algo === 'CSCAN' ? 'C-SCAN' : a.algo === 'CLOOK' ? 'C-LOOK' : a.algo}
            </p>
            <p className="text-lg font-bold font-mono tabular-nums text-slate-900 dark:text-white">
              {a.total}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
}
