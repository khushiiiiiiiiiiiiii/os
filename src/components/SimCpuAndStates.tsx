import { useEffect, useMemo, useState } from 'react';
import { Play, Pause, RotateCcw, StepForward, Plus, Trash2 } from 'lucide-react';

interface ProcessInput {
  id: string;
  arrival: number;
  burst: number;
  priority: number;
}

type SchedAlgo = 'FCFS' | 'SJF' | 'SRTF' | 'PRIORITY_NP' | 'PRIORITY_P' | 'RR';

interface GanttBlock {
  pid: string;
  start: number;
  end: number;
}

interface SchedMetrics {
  pid: string;
  arrival: number;
  burst: number;
  priority: number;
  ct: number;
  tat: number;
  wt: number;
  rt: number;
}

const PROC_COLORS: Record<string, string> = {
  P1: '#0284c7',
  P2: '#7c3aed',
  P3: '#059669',
  P4: '#d97706',
  P5: '#db2777',
  P6: '#4f46e5',
  IDLE: '#475569',
};

function solveScheduling(
  procs: ProcessInput[],
  algo: SchedAlgo,
  quantum: number,
): { blocks: GanttBlock[]; metrics: SchedMetrics[]; totalTime: number; busyTime: number } {
  if (procs.length === 0) {
    return { blocks: [], metrics: [], totalTime: 0, busyTime: 0 };
  }

  const list = procs.map((p) => ({
    ...p,
    rem: Math.max(1, Math.round(p.burst)),
    arrival: Math.max(0, Math.round(p.arrival)),
    burst: Math.max(1, Math.round(p.burst)),
    firstStart: -1,
    ct: 0,
  }));

  const blocks: GanttBlock[] = [];
  let t = 0;
  let completed = 0;
  let busyTime = 0;
  const maxSafety = 500;

  const pushBlock = (pid: string, start: number, end: number) => {
    if (end <= start) return;
    const last = blocks[blocks.length - 1];
    if (last && last.pid === pid && last.end === start) {
      last.end = end;
    } else {
      blocks.push({ pid, start, end });
    }
  };

  if (algo === 'RR') {
    const q = Math.max(1, Math.round(quantum));
    const sorted = [...list].sort((a, b) => a.arrival - b.arrival || a.id.localeCompare(b.id));
    const queue: typeof list = [];
    let nextIdx = 0;

    while (completed < list.length && t < maxSafety) {
      while (nextIdx < sorted.length && sorted[nextIdx].arrival <= t) {
        queue.push(sorted[nextIdx]);
        nextIdx++;
      }
      if (queue.length === 0) {
        const jumpTo = sorted[nextIdx].arrival;
        pushBlock('IDLE', t, jumpTo);
        t = jumpTo;
        continue;
      }
      const cur = queue.shift()!;
      if (cur.firstStart === -1) cur.firstStart = t;
      const run = Math.min(q, cur.rem);
      pushBlock(cur.id, t, t + run);
      t += run;
      busyTime += run;
      cur.rem -= run;

      while (nextIdx < sorted.length && sorted[nextIdx].arrival <= t) {
        queue.push(sorted[nextIdx]);
        nextIdx++;
      }
      if (cur.rem > 0) {
        queue.push(cur);
      } else {
        cur.ct = t;
        completed++;
      }
    }
  } else if (algo === 'FCFS' || algo === 'SJF' || algo === 'PRIORITY_NP') {
    while (completed < list.length && t < maxSafety) {
      const ready = list.filter((p) => p.rem > 0 && p.arrival <= t);
      if (ready.length === 0) {
        const nextArrival = Math.min(...list.filter((p) => p.rem > 0).map((p) => p.arrival));
        pushBlock('IDLE', t, nextArrival);
        t = nextArrival;
        continue;
      }
      ready.sort((a, b) => {
        if (algo === 'FCFS') return a.arrival - b.arrival || a.id.localeCompare(b.id);
        if (algo === 'SJF') return a.burst - b.burst || a.arrival - b.arrival || a.id.localeCompare(b.id);
        return a.priority - b.priority || a.arrival - b.arrival || a.id.localeCompare(b.id);
      });
      const cur = ready[0];
      if (cur.firstStart === -1) cur.firstStart = t;
      pushBlock(cur.id, t, t + cur.rem);
      t += cur.rem;
      busyTime += cur.rem;
      cur.rem = 0;
      cur.ct = t;
      completed++;
    }
  } else {
    // Preemptive tick-by-tick: SRTF or PRIORITY_P
    while (completed < list.length && t < maxSafety) {
      const ready = list.filter((p) => p.rem > 0 && p.arrival <= t);
      if (ready.length === 0) {
        pushBlock('IDLE', t, t + 1);
        t++;
        continue;
      }
      ready.sort((a, b) => {
        if (algo === 'SRTF') return a.rem - b.rem || a.arrival - b.arrival || a.id.localeCompare(b.id);
        return a.priority - b.priority || a.arrival - b.arrival || a.id.localeCompare(b.id);
      });
      const cur = ready[0];
      if (cur.firstStart === -1) cur.firstStart = t;
      pushBlock(cur.id, t, t + 1);
      cur.rem--;
      busyTime++;
      t++;
      if (cur.rem === 0) {
        cur.ct = t;
        completed++;
      }
    }
  }

  const metrics: SchedMetrics[] = list.map((p) => {
    const tat = p.ct - p.arrival;
    const wt = tat - p.burst;
    const rt = p.firstStart - p.arrival;
    return {
      pid: p.id,
      arrival: p.arrival,
      burst: p.burst,
      priority: p.priority,
      ct: p.ct,
      tat,
      wt,
      rt,
    };
  });

  return { blocks, metrics, totalTime: t, busyTime };
}

export function CpuSchedulingLab() {
  const [algo, setAlgo] = useState<SchedAlgo>('SRTF');
  const [quantum, setQuantum] = useState(2);
  const [processes, setProcesses] = useState<ProcessInput[]>([
    { id: 'P1', arrival: 0, burst: 8, priority: 3 },
    { id: 'P2', arrival: 1, burst: 4, priority: 1 },
    { id: 'P3', arrival: 2, burst: 2, priority: 4 },
    { id: 'P4', arrival: 3, burst: 1, priority: 2 },
  ]);
  const [visibleSteps, setVisibleSteps] = useState<number>(999);
  const [playing, setPlaying] = useState(false);
  const [speedMs, setSpeedMs] = useState(650);

  const result = useMemo(() => solveScheduling(processes, algo, quantum), [processes, algo, quantum]);
  const activeCount = Math.min(visibleSteps, result.blocks.length);

  useEffect(() => {
    setVisibleSteps(result.blocks.length);
    setPlaying(false);
  }, [algo, quantum, processes.length, result.blocks.length]);

  useEffect(() => {
    if (!playing) return;
    if (visibleSteps >= result.blocks.length) {
      setPlaying(false);
      return;
    }
    const timer = window.setTimeout(() => setVisibleSteps((s) => s + 1), speedMs);
    return () => window.clearTimeout(timer);
  }, [playing, visibleSteps, result.blocks.length, speedMs]);

  const avgTat = result.metrics.reduce((s, m) => s + m.tat, 0) / Math.max(1, result.metrics.length);
  const avgWt = result.metrics.reduce((s, m) => s + m.wt, 0) / Math.max(1, result.metrics.length);
  const avgRt = result.metrics.reduce((s, m) => s + m.rt, 0) / Math.max(1, result.metrics.length);
  const utilization = result.totalTime > 0 ? (result.busyTime / result.totalTime) * 100 : 0;
  const throughput = result.totalTime > 0 ? result.metrics.length / result.totalTime : 0;

  const addProcess = () => {
    if (processes.length >= 6) return;
    const nextId = `P${processes.length + 1}`;
    setProcesses([...processes, { id: nextId, arrival: processes.length, burst: 3, priority: 2 }]);
  };

  const removeProcess = (idx: number) => {
    if (processes.length <= 2) return;
    setProcesses(processes.filter((_, i) => i !== idx));
  };

  const updateProc = (idx: number, field: keyof Omit<ProcessInput, 'id'>, val: number) => {
    setProcesses(processes.map((p, i) => (i === idx ? { ...p, [field]: Math.max(0, val) } : p)));
  };

  const shownBlocks = result.blocks.slice(0, activeCount);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            CPU Scheduling & Animated Gantt Chart
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Lower priority number means higher priority. Edit values to watch recalculations live.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800">
          {(
            [
              ['FCFS', 'FCFS'],
              ['SJF', 'SJF'],
              ['SRTF', 'SRTF'],
              ['PRIORITY_NP', 'Prio NP'],
              ['PRIORITY_P', 'Prio P'],
              ['RR', 'Round Robin'],
            ] as [SchedAlgo, string][]
          ).map(([key, label]) => (
            <button
              key={key}
              onClick={() => setAlgo(key)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
                algo === key
                  ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center gap-3 p-4 rounded-xl bg-slate-50 dark:bg-[#0D1328] border border-slate-200 dark:border-slate-800">
        <button
          onClick={() => {
            if (visibleSteps >= result.blocks.length) {
              setVisibleSteps(1);
            }
            setPlaying((p) => !p);
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950 whitespace-nowrap shrink-0"
        >
          {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
          {playing ? 'Pause' : 'Play'}
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setVisibleSteps((s) => (s >= result.blocks.length ? 1 : s + 1));
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <StepForward className="w-3.5 h-3.5" />
          Step
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setVisibleSteps(1);
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset
        </button>

        {algo === 'RR' && (
          <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 ml-2">
            <span>Quantum:</span>
            <input
              type="number"
              min={1}
              max={20}
              value={quantum}
              onChange={(e) => setQuantum(Math.max(1, Number(e.target.value) || 1))}
              className="w-16 px-2 py-1 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 font-mono tabular-nums"
            />
          </label>
        )}

        <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300 ml-auto">
          <span>Speed: {Math.round(1000 / speedMs * 10) / 10}x</span>
          <input
            type="range"
            min={200}
            max={1200}
            step={100}
            value={1400 - speedMs}
            onChange={(e) => setSpeedMs(1400 - Number(e.target.value))}
            className="w-24 accent-sky-500"
          />
        </label>
      </div>

      {/* Animated Gantt Chart */}
      <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20] space-y-3">
        <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
          <span className="font-medium text-slate-900 dark:text-slate-200">
            Execution Timeline (Gantt Chart)
          </span>
          <span className="font-mono tabular-nums">
            Slice {activeCount} / {result.blocks.length} · Total {result.totalTime} units
          </span>
        </div>

        <div className="w-full overflow-x-auto pb-2">
          <div className="flex min-w-[520px] h-14 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-800">
            {shownBlocks.map((b, i) => {
              const span = b.end - b.start;
              const widthPct = (span / Math.max(1, result.totalTime)) * 100;
              return (
                <div
                  key={`${b.pid}-${b.start}-${i}`}
                  style={{
                    width: `${widthPct}%`,
                    backgroundColor: PROC_COLORS[b.pid] || '#0284c7',
                  }}
                  className="flex flex-col items-center justify-center text-white border-r border-white/20 text-xs font-semibold transition-all"
                  title={`${b.pid}: t=${b.start} to t=${b.end} (${span} units)`}
                >
                  <span>{b.pid}</span>
                  <span className="font-mono text-[10px] opacity-85 tabular-nums">
                    {b.start}–{b.end}
                  </span>
                </div>
              );
            })}
          </div>
          <div className="flex items-center gap-4 flex-wrap mt-3 text-xs text-slate-600 dark:text-slate-400">
            {processes.map((p) => (
              <span key={p.id} className="inline-flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-sm inline-block"
                  style={{ backgroundColor: PROC_COLORS[p.id] }}
                />
                {p.id} (AT {p.arrival}, BT {p.burst})
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          ['Avg Turnaround', avgTat.toFixed(2)],
          ['Avg Waiting', avgWt.toFixed(2)],
          ['Avg Response', avgRt.toFixed(2)],
          ['CPU Utilization', `${utilization.toFixed(1)}%`],
          ['Throughput', `${throughput.toFixed(2)} /u`],
        ].map(([label, val]) => (
          <div
            key={label}
            className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024]"
          >
            <p className="text-xs text-slate-500 dark:text-slate-400">{label}</p>
            <p className="text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-white mt-0.5">
              {val}
            </p>
          </div>
        ))}
      </div>

      {/* Input Table + Metrics Table */}
      <div className="grid lg:grid-cols-2 gap-5 items-start">
        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">Process Inputs</h4>
            <button
              onClick={addProcess}
              disabled={processes.length >= 6}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40 whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                  <th className="py-2 text-left">PID</th>
                  <th className="py-2 text-left">Arrival</th>
                  <th className="py-2 text-left">Burst</th>
                  <th className="py-2 text-left">Priority</th>
                  <th className="py-2 text-right"></th>
                </tr>
              </thead>
              <tbody>
                {processes.map((p, idx) => (
                  <tr key={p.id} className="border-b border-slate-100 dark:border-slate-800/70">
                    <td className="py-2 font-mono font-semibold text-slate-900 dark:text-white">
                      {p.id}
                    </td>
                    <td className="py-1.5">
                      <input
                        type="number"
                        min={0}
                        max={40}
                        value={p.arrival}
                        onChange={(e) => updateProc(idx, 'arrival', Number(e.target.value) || 0)}
                        className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono tabular-nums"
                      />
                    </td>
                    <td className="py-1.5">
                      <input
                        type="number"
                        min={1}
                        max={30}
                        value={p.burst}
                        onChange={(e) => updateProc(idx, 'burst', Math.max(1, Number(e.target.value) || 1))}
                        className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono tabular-nums"
                      />
                    </td>
                    <td className="py-1.5">
                      <input
                        type="number"
                        min={1}
                        max={10}
                        value={p.priority}
                        onChange={(e) => updateProc(idx, 'priority', Math.max(1, Number(e.target.value) || 1))}
                        className="w-16 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 font-mono tabular-nums"
                      />
                    </td>
                    <td className="py-1.5 text-right">
                      <button
                        onClick={() => removeProcess(idx)}
                        disabled={processes.length <= 2}
                        className="p-1 text-slate-400 hover:text-rose-500 disabled:opacity-30"
                        aria-label={`Remove ${p.id}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] space-y-3">
          <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
            Calculated Schedule Table
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-xs font-mono tabular-nums">
              <thead>
                <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-sans">
                  <th className="py-2 text-left">PID</th>
                  <th className="py-2 text-right">CT</th>
                  <th className="py-2 text-right">TAT</th>
                  <th className="py-2 text-right">WT</th>
                  <th className="py-2 text-right">RT</th>
                </tr>
              </thead>
              <tbody>
                {result.metrics.map((m) => (
                  <tr key={m.pid} className="border-b border-slate-100 dark:border-slate-800/70">
                    <td className="py-2 font-semibold text-slate-900 dark:text-white">{m.pid}</td>
                    <td className="py-2 text-right">{m.ct}</td>
                    <td className="py-2 text-right">{m.tat}</td>
                    <td className="py-2 text-right">{m.wt}</td>
                    <td className="py-2 text-right">{m.rt}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}

type ProcState = 'New' | 'Ready' | 'Running' | 'Waiting' | 'Suspended' | 'Terminated';

const STATE_TRANSITIONS: { from: ProcState; to: ProcState; label: string; desc: string }[] = [
  { from: 'New', to: 'Ready', label: 'Admit (LTS)', desc: 'Long-term scheduler loads PCB into RAM ready queue.' },
  { from: 'Ready', to: 'Running', label: 'Dispatch (STS)', desc: 'Short-term scheduler & dispatcher grant CPU core.' },
  { from: 'Running', to: 'Ready', label: 'Timer / Preempt', desc: 'Time quantum expired or higher-priority job arrived.' },
  { from: 'Running', to: 'Waiting', label: 'I/O Request', desc: 'Process blocks waiting for disk, keyboard, or semaphore.' },
  { from: 'Waiting', to: 'Ready', label: 'I/O Complete', desc: 'Hardware interrupt wakes process; enters Ready (NEVER Running!).' },
  { from: 'Ready', to: 'Suspended', label: 'Swap Out (MTS)', desc: 'Medium-term scheduler moves process to disk to free RAM.' },
  { from: 'Suspended', to: 'Ready', label: 'Swap In (MTS)', desc: 'RAM pressure eases; process returns to Ready queue.' },
  { from: 'Running', to: 'Terminated', label: 'Exit', desc: 'Process finishes; OS reclaims resources and holds exit code for wait().' },
];

export function ProcessStatesLab() {
  const [state, setState] = useState<ProcState>('New');
  const [log, setLog] = useState<string[]>(['Process P1 created (PCB initialized, PC = entry_point).']);
  const [pc, setPc] = useState(1000);
  const [playing, setPlaying] = useState(false);

  const available = STATE_TRANSITIONS.filter((t) => t.from === state);

  const trigger = (t: (typeof STATE_TRANSITIONS)[number]) => {
    setState(t.to);
    setPc((v) => v + (t.to === 'Running' ? 16 : 4));
    setLog((prev) => [`${t.from} → ${t.to} (${t.label}): ${t.desc}`, ...prev].slice(0, 6));
  };

  useEffect(() => {
    if (!playing) return;
    const cycle: (typeof STATE_TRANSITIONS)[number][] = [
      STATE_TRANSITIONS[0],
      STATE_TRANSITIONS[1],
      STATE_TRANSITIONS[3],
      STATE_TRANSITIONS[4],
      STATE_TRANSITIONS[1],
      STATE_TRANSITIONS[2],
      STATE_TRANSITIONS[1],
      STATE_TRANSITIONS[7],
    ];
    let step = 0;
    setState('New');
    const id = window.setInterval(() => {
      if (step >= cycle.length) {
        setPlaying(false);
        window.clearInterval(id);
        return;
      }
      trigger(cycle[step]);
      step++;
    }, 1100);
    return () => window.clearInterval(id);
  }, [playing]);

  const nodes: { id: ProcState; x: number; y: number }[] = [
    { id: 'New', x: 75, y: 120 },
    { id: 'Ready', x: 250, y: 120 },
    { id: 'Running', x: 430, y: 120 },
    { id: 'Terminated', x: 605, y: 120 },
    { id: 'Waiting', x: 340, y: 235 },
    { id: 'Suspended', x: 165, y: 235 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h3 className="text-xl font-semibold text-slate-900 dark:text-white">
            Process State Transitions & PCB Visualizer
          </h3>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Notice that Waiting can never jump directly to Running — it always returns to Ready first.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold bg-slate-900 text-white dark:bg-sky-500 dark:text-slate-950"
          >
            {playing ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            {playing ? 'Stop Tour' : 'Play Lifecycle'}
          </button>
          <button
            onClick={() => {
              setPlaying(false);
              setState('New');
              setPc(1000);
              setLog(['Reset to New state.']);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border border-slate-300 dark:border-slate-700"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.6fr_1fr] gap-5 items-stretch">
        <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#090E20] overflow-x-auto">
          <svg viewBox="0 0 680 290" className="w-full min-w-[560px] h-auto">
            <defs>
              <marker id="arrow-head" markerWidth="8" markerHeight="6" refX="7" refY="3" orient="auto">
                <polygon points="0 0, 8 3, 0 6" fill="#64748b" />
              </marker>
            </defs>
            {/* Transition paths */}
            <line x1="120" y1="120" x2="202" y2="120" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#arrow-head)" />
            <line x1="298" y1="112" x2="382" y2="112" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#arrow-head)" />
            <line x1="382" y1="130" x2="298" y2="130" stroke="#64748b" strokeWidth="1.8" strokeDasharray="4 3" markerEnd="url(#arrow-head)" />
            <line x1="478" y1="120" x2="557" y2="120" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#arrow-head)" />
            <line x1="418" y1="148" x2="358" y2="207" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#arrow-head)" />
            <line x1="322" y1="207" x2="262" y2="148" stroke="#64748b" strokeWidth="1.8" markerEnd="url(#arrow-head)" />
            <line x1="230" y1="148" x2="180" y2="207" stroke="#64748b" strokeWidth="1.5" strokeDasharray="4 3" markerEnd="url(#arrow-head)" />
            <line x1="196" y1="207" x2="245" y2="148" stroke="#64748b" strokeWidth="1.5" markerEnd="url(#arrow-head)" />

            {nodes.map((n) => {
              const isActive = state === n.id;
              return (
                <g key={n.id}>
                  <rect
                    x={n.x - 46}
                    y={n.y - 26}
                    width="92"
                    height="52"
                    rx="12"
                    fill={isActive ? '#0ea5e9' : 'rgba(100,116,139,0.14)'}
                    stroke={isActive ? '#7dd3fc' : '#64748b'}
                    strokeWidth={isActive ? 2.5 : 1.2}
                  />
                  <text
                    x={n.x}
                    y={n.y + 4}
                    textAnchor="middle"
                    fill={isActive ? '#050713' : 'currentColor'}
                    className="text-xs font-semibold font-sans"
                  >
                    {n.id}
                  </text>
                </g>
              );
            })}
          </svg>

          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-slate-200 dark:border-slate-800">
            {available.length > 0 ? (
              available.map((t) => (
                <button
                  key={`${t.from}-${t.to}`}
                  onClick={() => trigger(t)}
                  className="px-3.5 py-2 rounded-lg text-xs font-medium bg-sky-500/15 text-sky-700 dark:text-sky-300 border border-sky-500/30 hover:bg-sky-500/25 transition-colors whitespace-nowrap"
                >
                  {t.label} → {t.to}
                </button>
              ))
            ) : (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                Process terminated. Click Reset to spawn a new process.
              </span>
            )}
          </div>
        </div>

        <div className="p-5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B1024] flex flex-col justify-between gap-4">
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900 dark:text-white">
              Live PCB Snapshot (PID 104)
            </h4>
            <dl className="grid grid-cols-2 gap-y-2 text-xs font-mono tabular-nums">
              <dt className="text-slate-500 dark:text-slate-400 font-sans">State</dt>
              <dd className="text-sky-600 dark:text-sky-400 font-semibold">{state}</dd>
              <dt className="text-slate-500 dark:text-slate-400 font-sans">Program Counter</dt>
              <dd>0x{pc.toString(16)}</dd>
              <dt className="text-slate-500 dark:text-slate-400 font-sans">CPU Registers</dt>
              <dd>{state === 'Running' ? 'Loaded in Core' : 'Saved in PCB'}</dd>
              <dt className="text-slate-500 dark:text-slate-400 font-sans">Memory Location</dt>
              <dd>{state === 'Suspended' ? 'Swap Space (Disk)' : 'Main RAM'}</dd>
            </dl>
          </div>
          <div className="border-t border-slate-200 dark:border-slate-800 pt-3 space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Transition History</p>
            {log.map((entry, idx) => (
              <p key={idx} className="text-xs text-slate-700 dark:text-slate-300 leading-snug">
                {entry}
              </p>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
