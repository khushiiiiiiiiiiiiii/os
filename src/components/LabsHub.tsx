import { LabId } from '../types';
import { ASSETS } from '../data/assets';
import { MediaImage } from './MediaImage';
import { CpuSchedulingLab, ProcessStatesLab } from './SimCpuAndStates';
import { DiskSchedulingLab, PageReplacementLab, PagingTlbLab } from './SimMemoryAndDisk';
import { BankerLab, FileAllocationLab, IoFlowLab, SyncLab } from './SimSyncBankerFilesIo';

const LAB_TABS: { id: LabId; label: string }[] = [
  { id: 'cpu', label: 'CPU Scheduling' },
  { id: 'states', label: 'Process States' },
  { id: 'sync', label: 'Synchronization' },
  { id: 'banker', label: 'Banker’s & RAG' },
  { id: 'paging', label: 'Paging & TLB' },
  { id: 'replacement', label: 'Page Replacement' },
  { id: 'disk', label: 'Disk Scheduling' },
  { id: 'files', label: 'File Allocation' },
  { id: 'io', label: 'Interrupt & DMA' },
];

interface LabsHubProps {
  activeLab: LabId;
  onSelectLab: (lab: LabId) => void;
}

export function LabsHub({ activeLab, onSelectLab }: LabsHubProps) {
  return (
    <div className="space-y-8">
      <div className="relative rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 min-h-[168px] flex items-end">
        <MediaImage
          src={ASSETS.domainBlue}
          alt="Infinite Void Visual Learning Lab"
          className="absolute inset-0 w-full h-full object-cover"
          fallbackTitle="Visual Learning Lab"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050814]/92 via-[#050814]/75 to-[#050814]/35" />
        <div className="relative z-10 p-6 sm:p-8 max-w-2xl space-y-1.5">
          <p className="text-xs font-medium text-sky-300">Visual Learning Lab · 9 Interactive Simulators</p>
          <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            See every OS algorithm unfold in real time
          </h2>
          <p className="text-sm text-slate-300">
            Adjust arrival times, matrices, TLB latencies, reference strings, and disk queues — zero static guesses.
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-slate-100 dark:bg-[#0B1024] border border-slate-200 dark:border-slate-800">
        {LAB_TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => onSelectLab(t.id)}
            className={`px-3.5 py-2 rounded-xl text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
              activeLab === t.id
                ? 'bg-white dark:bg-sky-500 text-slate-900 dark:text-slate-950 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div>
        {activeLab === 'cpu' && <CpuSchedulingLab />}
        {activeLab === 'states' && <ProcessStatesLab />}
        {activeLab === 'sync' && <SyncLab />}
        {activeLab === 'banker' && <BankerLab />}
        {activeLab === 'paging' && <PagingTlbLab />}
        {activeLab === 'replacement' && <PageReplacementLab />}
        {activeLab === 'disk' && <DiskSchedulingLab />}
        {activeLab === 'files' && <FileAllocationLab />}
        {activeLab === 'io' && <IoFlowLab />}
      </div>
    </div>
  );
}
