import { SyllabusModule } from '../types';

export const SYLLABUS_PART_2: SyllabusModule[] = [
  {
    id: 'm6',
    number: 6,
    title: 'Memory Management',
    shortTitle: 'Memory Management',
    tagline: 'Split infinite address spaces into crisp frames and decode every bit with Six Eyes clarity.',
    tier: 'official',
    weightage: '5–7 marks',
    quoteIndex: 5,
    lessons: [
      {
        id: 'm6-contiguous-binding',
        moduleId: 'm6',
        order: 1,
        title: 'Address Binding, MMU, Partitioning & Placement Strategies',
        tier: 'official',
        readMinutes: 13,
        introduction:
          'Every program believes it owns a clean private memory space starting at address 0. The OS and Memory Management Unit (MMU) map those logical addresses to real physical RAM frames dynamically.',
        whyItMatters:
          'High clarity on internal vs external fragmentation and First/Best/Worst/Next Fit allocations makes memory numericals effortless.',
        prerequisites: ['Basic binary powers (1 KB = 2¹⁰ B, 1 MB = 2²⁰ B, 1 GB = 2³⁰ B).'],
        analogy:
          'Think of a library with fixed vs adjustable shelves. Fixed shelves leave awkward empty gaps inside a shelf (internal fragmentation). Adjustable shelves pack books tightly, leaving tiny scattered slivers between stacks that no big encyclopedia fits into (external fragmentation).',
        subtopicsCovered: [
          'Logical vs Physical Address & MMU translation',
          'Address binding: Compile-time, Load-time, Execution-time',
          'Dynamic Loading vs Dynamic Linking',
          'Contiguous Allocation: Fixed & Variable Partitioning',
          'Internal vs External Fragmentation & Compaction',
          'First Fit, Best Fit, Worst Fit, Next Fit',
          'Swapping',
        ],
        level1Beginner: [
          'Compile-time binding hardcodes physical addresses (fast, inflexible). Load-time waits until load. Execution-time lets the OS move processes freely in RAM using a relocation register inside the MMU.',
          'Internal fragmentation = wasted space INSIDE an allocated block. External fragmentation = enough TOTAL free memory exists, just chopped into non-contiguous holes too small for the request.',
        ],
        level2Technical: [
          'Dynamic Loading loads a routine only when called (saves RAM, handled by programmer). Dynamic Linking delays linking shared libraries (DLL / .so) until runtime (saves disk + RAM, supported by OS).',
          'Placement Strategies: First Fit picks the first hole large enough (fast). Best Fit picks the smallest hole ≥ request (leaves tiny unusable slivers). Worst Fit picks the largest hole (leaves larger reusable leftovers). Next Fit starts searching where the previous allocation stopped.',
          'Compaction shuffles allocated blocks together to combine scattered holes — possible ONLY with execution-time address binding!',
        ],
        level3Gate: [
          'GATE Fragmentation Rule: Pure Fixed Partitioning has Internal Fragmentation (and technically external when a hole exists smaller than a job). Pure Variable Partitioning eliminates Internal Fragmentation, suffering from External Fragmentation. Pure Paging has NO external fragmentation, only tiny internal fragmentation on the LAST page (avg = Page Size / 2)!',
        ],
        workedExample: {
          title: 'First Fit vs Best Fit vs Worst Fit',
          problem:
            'Free memory holes: [100 KB, 500 KB, 200 KB, 300 KB, 600 KB]. Allocate process of size 212 KB, then 417 KB, then 112 KB, then 426 KB using First Fit vs Best Fit.',
          steps: [
            'First Fit: 212→500 (left 288); 417→600 (left 183); 112→288 (left 176); 426→WAIT (no hole ≥ 426)!',
            'Best Fit: 212→300 (left 88); 417→500 (left 83); 112→200 (left 88); 426→600 (left 174)! All 4 succeed!',
          ],
          answer: 'Best Fit successfully allocates all 4 requests; First Fit blocks 426 KB.',
        },
        formulas: [
          {
            label: 'Average Internal Fragmentation (Paging)',
            expression: 'Avg Frag = Page Size / 2',
            meaning: 'Occurs only on the final page of each process.',
          },
        ],
        gateRelevance:
          'Classic MCQ/MSQ comparing fragmentation types and tracing allocation sequences.',
        commonMistakes: [
          'Thinking compaction works with load-time binding — it REQUIRES execution-time binding.',
          'Confusing dynamic loading with dynamic linking.',
        ],
        quickSummary: [
          'MMU translates logical → physical addresses at runtime.',
          'Fixed partitioning → internal frag. Variable partitioning → external frag.',
          'Paging removes external frag completely.',
        ],
        miniQuiz: [
          {
            question: 'Which address binding strategy is strictly required for memory compaction?',
            options: ['Compile-time', 'Load-time', 'Execution-time', 'Static linking'],
            correctIndex: 2,
            explanation: 'Compaction relocates running processes in RAM, requiring hardware address translation at execution time.',
          },
        ],
      },
      {
        id: 'm6-paging-tlb-seg',
        moduleId: 'm6',
        order: 2,
        title: 'Paging, Multi-Level Paging, Inverted Page Tables, TLB & Segmentation',
        tier: 'official',
        readMinutes: 20,
        introduction:
          'Paging splits logical memory into fixed-size Pages and physical RAM into identical-size Frames. With a tiny hardware cache called the TLB (Translation Lookaside Buffer), address translation becomes blazingly fast.',
        whyItMatters:
          'Probably the single MOST scored numerical topic in all of GATE CSE Operating Systems. Master bit-splitting, page table size, multi-level paging, and EAT!',
        prerequisites: ['Powers of 2: 2¹⁰ = 1K, 2²⁰ = 1M, 2³⁰ = 1G, 2⁴⁰ = 1T.'],
        analogy:
          'Imagine reading a giant book whose chapters are scattered randomly around a library. The Page Table is your master index telling you which shelf (frame) holds each chapter (page). The TLB is a sticky note on your wrist caching your most recently checked chapters!',
        subtopicsCovered: [
          'Paging: Pages, Frames, Page Number (p), Offset (d)',
          'Page Table & Page Table Size calculations',
          'Multi-level paging (keeping page table within one frame)',
          'Inverted page tables (size scales with physical RAM)',
          'TLB (Translation Lookaside Buffer) & Effective Access Time (EAT)',
          'Segmentation, Segment Table & Segmentation with Paging',
        ],
        level1Beginner: [
          'Every logical address is split into two bit fields: `[Page Number p | Offset d]`. Notice: Offset d is ALWAYS identical in both logical and physical addresses!',
          'If Page Size = 4 KB = 2¹² bytes (byte-addressable), then Offset d = 12 bits! If Logical Address = 32 bits, then Page Number p = 32 − 12 = 20 bits → 2²⁰ pages.',
          'Each page table entry (PTE) stores the physical Frame Number plus protection/valid/dirty bits.',
        ],
        level2Technical: [
          'Page Table Size = (# of pages) × (size of 1 PTE). For a 32-bit LA, 4 KB page, 4-byte PTE: 2²⁰ × 4 B = 4 MB PER PROCESS! Too large to store contiguously.',
          'Multi-Level Paging solves this by paging the page table itself! Number of entries fitting inside one frame = `Page Size / PTE Size`. Keep dividing until the outermost table fits inside a single frame.',
          'Inverted Page Table stores one entry PER PHYSICAL FRAME (indexed by hash of `<PID, page_num>`). Total table size is proportional to Physical RAM, not Virtual Address Space — huge win for 64-bit systems!',
          'TLB Hit vs Miss (Single-Level): On hit (prob h), time = `c + m` (lookup TLB + read data). On miss (prob 1−h), time = `c + 2m` (lookup TLB + read PT in RAM + read data in RAM).',
          'Segmentation divides memory into logical variable-sized units (Code, Stack, Heap, Library). Each entry holds `<Base, Limit>`. Hardware traps if `offset ≥ limit`.',
        ],
        level3Gate: [
          'GATE Multi-Level EAT Formula (k-level page table): `EAT = h·(c + m) + (1 − h)·(c + (k + 1)·m)` (assuming parallel/sequential check as stated!). ALWAYS read carefully whether TLB is checked in parallel or sequentially with main memory, and whether hit returns without extra TLB check.',
          'Byte-Addressable vs Word-Addressable Trap: Always convert memory capacity to total addressable units before taking log₂!',
          'Number of bits per level in Multi-Level Paging: `entries_per_page = page_size / PTE_size`, so bits per inner level = `log₂(entries_per_page)`.',
        ],
        workedExample: {
          title: 'Multi-Level Paging & TLB Effective Access Time',
          problem:
            'A system uses 2-level paging. TLB access time c = 10 ns, RAM access time m = 100 ns, TLB hit ratio h = 90%. Find EAT.',
          steps: [
            'Step 1: On TLB Hit (0.90): access TLB (10 ns) + access data in RAM (100 ns) = 110 ns.',
            'Step 2: On TLB Miss (0.10): access TLB (10 ns) + Level-1 PT (100 ns) + Level-2 PT (100 ns) + data in RAM (100 ns) = 310 ns.',
            'Step 3: EAT = 0.90 × 110 + 0.10 × 310 = 99 + 31 = 130 ns.',
          ],
          answer: 'EAT = 130 ns.',
        },
        formulas: [
          {
            label: 'Address Bit Split',
            expression: 'LA = p + d  |  PA = f + d',
            meaning: 'd = log₂(Page Size); p = log₂(LAS) − d; f = log₂(PAS) − d.',
          },
          {
            label: 'Page Table Size',
            expression: 'PT Size = 2^p × PTE_size',
            meaning: 'Per-process page table size in bytes.',
          },
          {
            label: 'Effective Access Time (k-Level Paging)',
            expression: 'EAT = h(c + m) + (1 − h)(c + (k + 1)m)',
            meaning: 'h = TLB hit ratio, c = TLB time, m = RAM time, k = page table levels.',
          },
        ],
        gateRelevance:
          'Absolute #1 highest-scoring chapter! Expect at least one 2-mark NAT on page table sizing, multi-level bits, or TLB EAT.',
        commonMistakes: [
          'Forgetting the extra RAM access for actual data (using k·m instead of (k+1)·m on TLB miss).',
          'Mixing bits and bytes when computing PTE size.',
          'Thinking Segmentation eliminates external fragmentation (it does NOT — segments are variable-sized!).',
        ],
        quickSummary: [
          'Offset d is unchanged between Logical and Physical address.',
          'Multi-level paging saves contiguous memory by paging the page table itself.',
          'Inverted PT size depends on Physical Frames, not Virtual Pages.',
          'EAT (k-level): h(c+m) + (1−h)(c + (k+1)m).',
        ],
        linkedLab: 'paging',
        miniQuiz: [
          {
            question: 'A 32-bit byte-addressable system has 4 KB pages and 4-byte page table entries. How many entries fit inside ONE page table page?',
            options: ['256', '512', '1024', '4096'],
            correctIndex: 2,
            explanation: 'Entries per page = 4096 B / 4 B = 1024 = 2¹⁰ entries (10 bits per level!).',
          },
          {
            question: 'With 1-level paging, TLB hit ratio = 0.8, TLB time = 20 ns, RAM time = 100 ns, what is EAT?',
            options: ['120 ns', '140 ns', '160 ns', '180 ns'],
            correctIndex: 1,
            explanation: 'EAT = 0.8(20 + 100) + 0.2(20 + 200) = 96 + 44 = 140 ns.',
          },
        ],
      },
    ],
  },
  {
    id: 'm7',
    number: 7,
    title: 'Virtual Memory',
    shortTitle: 'Virtual Memory',
    tagline: 'Run programs bigger than RAM itself — demand paging, page faults, and replacement mastery.',
    tier: 'official',
    weightage: '4–6 marks',
    quoteIndex: 6,
    lessons: [
      {
        id: 'm7-virtual-memory',
        moduleId: 'm7',
        order: 1,
        title: 'Demand Paging, Page Faults, Replacement Algorithms, Belady’s Anomaly & Thrashing',
        tier: 'official',
        readMinutes: 19,
        introduction:
          'Virtual memory lets programs use a vast logical space larger than physical RAM by keeping only actively needed pages in frames and fetching missing pages from disk on demand.',
        whyItMatters:
          'Page replacement traces (FIFO, LRU, Optimal, Clock/Second Chance), Belady’s Anomaly, and Page-Fault EAT numericals appear almost EVERY year in GATE CSE!',
        prerequisites: ['Paging, page tables, and valid-invalid bits.'],
        analogy:
          'Think of your desk (RAM) holding only the 3–4 open books you are reading right now while the entire 1000-book collection rests on your basement shelves (Disk). Needing a book not on your desk is a Page Fault — you swap an old book back downstairs and bring the new one up.',
        subtopicsCovered: [
          'Virtual memory concept & Demand paging',
          'Page faults, valid-invalid bit & page fault handling steps',
          'Effective Access Time with Page Fault Rate (p)',
          'Page Replacement: FIFO, Optimal (Belady), LRU, LFU, Second Chance, Clock',
          'Belady’s Anomaly & Stack Algorithms',
          'Frame allocation (equal, proportional), Local vs Global replacement',
          'Thrashing, Working Set Model, Page Fault Frequency (PFF) & Locality of Reference',
        ],
        level1Beginner: [
          'Each page table entry has a Valid/Invalid bit: 1 = currently sitting in RAM, 0 = on disk (or illegal). Accessing an invalid page triggers a Page Fault trap!',
          'The OS swaps the requested page from disk into a free frame, updates the page table bit to 1, and restarts the exact instruction.',
          'Thrashing happens when processes have too few frames, so the CPU spends almost ALL its time swapping pages in and out instead of doing actual work.',
        ],
        level2Technical: [
          'FIFO: Evicts the oldest loaded page. Simple queue, can suffer Belady’s Anomaly (giving MORE frames causes MORE page faults — classic string `1,2,3,4,1,2,5,1,2,3,4,5`: 3 frames = 9 faults, 4 frames = 10 faults!).',
          'Optimal (Belady’s Algorithm): Evicts the page that will NOT be used for the longest time in the future. Theoretical minimum page faults — used as benchmark.',
          'LRU (Least Recently Used): Evicts the page unused for the longest time in the past. Both LRU and Optimal are Stack Algorithms — guaranteed immune to Belady’s Anomaly!',
          'LFU (Least Frequently Used): Evicts lowest access count (breaks ties by FIFO/LRU).',
          'Second Chance / Clock Algorithm: Circular queue with a Reference bit (R). If R=1, clear R to 0 and give it a second chance; evict the first page found with R=0. Practical approximation of LRU!',
          'Working Set Model: Δ = working-set window. If total working-set demand D = Σ WSS_i > available frames m, thrashing occurs; OS suspends a process to restore balance.',
        ],
        level3Gate: [
          'Page-Fault EAT Formula: `EAT = (1 − p) · ma + p · S`, where S is total page-fault service time (includes swap-out if dirty bit = 1!). Notice: if dirty bit probability is d, `S = (1−d)·S_clean + d·S_dirty`.',
          'Notice how TINY p must be! Because disk access is ~100,000× slower than RAM, even p = 0.0001 can halve your computer speed!',
          'Belady’s Anomaly proof property: Any algorithm satisfying the inclusion property (Stack Algorithm: set of pages in n frames ⊆ set in n+1 frames) NEVER exhibits Belady’s Anomaly. Optimal and LRU satisfy this; FIFO does NOT.',
        ],
        workedExample: {
          title: 'Effective Access Time with Dirty Page Replacement',
          problem:
            'RAM access time = 100 ns. Clean page-fault service = 8 ms. Dirty page-fault service = 20 ms. 70% of replaced pages are modified (dirty). Maximum acceptable EAT = 200 ns. Find max page-fault rate p.',
          steps: [
            'Step 1: Avg fault service S = 0.30 × 8 ms + 0.70 × 20 ms = 2.4 + 14 = 16.4 ms = 16,400,000 ns.',
            'Step 2: EAT = (1 − p)·100 + p·16,400,000 ≤ 200.',
            'Step 3: 100 + p·(16,399,900) ≤ 200 ⇒ p ≤ 100 / 16,399,900 ≈ 6.1 × 10⁻⁶.',
          ],
          answer: 'Maximum allowable page-fault rate p ≈ 6.1 × 10⁻⁶ (0.00061%).',
        },
        formulas: [
          {
            label: 'Virtual Memory EAT',
            expression: 'EAT = (1 − p) · m + p · S',
            meaning: 'p = page fault rate, m = RAM access time, S = avg page fault service time.',
          },
          {
            label: 'Page Fault Service with Dirty Fraction',
            expression: 'S = d · S_dirty + (1 − d) · S_clean',
            meaning: 'd = fraction of victim frames that are dirty (modified).',
          },
        ],
        gateRelevance:
          'Huge GATE favorite: page replacement frame-table counting (both misses AND hits!), Belady’s anomaly identification, and page-fault EAT.',
        commonMistakes: [
          'Forgetting the initial cold/compulsory page faults when frames start empty.',
          'Forgetting to convert milliseconds (10⁻³ s) to nanoseconds (10⁻⁹ s) when computing EAT.',
          'Assuming LRU can suffer Belady’s anomaly — it CANNOT (it is a stack algorithm).',
        ],
        quickSummary: [
          'FIFO can suffer Belady’s Anomaly; LRU and Optimal are Stack Algorithms (never do).',
          'Clock/Second Chance uses a Reference bit in a ring to approximate LRU.',
          'Thrashing occurs when Σ WSS_i > total physical frames.',
        ],
        linkedLab: 'replacement',
        miniQuiz: [
          {
            question: 'Which page replacement algorithm can suffer from Belady’s Anomaly?',
            options: ['Optimal', 'LRU', 'FIFO', 'MRU (stack variant)'],
            correctIndex: 2,
            explanation: 'FIFO is not a stack algorithm, so increasing available frames can occasionally increase page faults.',
          },
        ],
      },
    ],
  },
  {
    id: 'm8',
    number: 8,
    title: 'File Systems',
    shortTitle: 'File Systems',
    tagline: 'From raw disk blocks to structured directories, UNIX inodes, and max-file-size math.',
    tier: 'official',
    weightage: '2–4 marks',
    quoteIndex: 7,
    lessons: [
      {
        id: 'm8-file-systems',
        moduleId: 'm8',
        order: 1,
        title: 'File Concepts, Directories, Allocation Methods, Free Space & UNIX Inodes',
        tier: 'official',
        readMinutes: 16,
        introduction:
          'A file system translates human-friendly names like `/notes/os.pdf` into exact lists of numbered disk blocks, manages free space, handles permissions, and keeps data recoverable after crashes.',
        whyItMatters:
          'UNIX inode maximum file-size numericals are a legendary recurring 2-mark GATE CSE question — once you learn the formula, it becomes free marks!',
        prerequisites: ['Basic disk blocks and pointer-size arithmetic.'],
        analogy:
          'A UNIX Inode is a treasure map card holding the exact block numbers of the first few rooms directly, then a pointer to a bigger directory sheet (single indirect), then a sheet of sheets (double indirect), and a binder of sheets of sheets (triple indirect)!',
        subtopicsCovered: [
          'File concept, attributes, operations, types & access methods (sequential, direct, indexed)',
          'Directory structures: single-level, two-level, tree, acyclic graph, general graph',
          'Allocation methods: Contiguous, Linked (+ FAT), Indexed',
          'Free-space management: Bitmaps, Linked list, Grouping, Counting',
          'File protection, permissions (rwx), mounting & journaling',
          'File-system implementation: Inodes & File Descriptors',
        ],
        level1Beginner: [
          'Contiguous allocation stores all blocks side-by-side (great sequential & random speed, suffers external fragmentation & hard file growth).',
          'Linked allocation chains blocks with pointers (zero external fragmentation, terrible random access — must walk from block 1!).',
          'Indexed allocation puts all block pointers together into an Index Block — fast random access AND zero external fragmentation!',
        ],
        level2Technical: [
          'Directory Structures: Acyclic graph allows file sharing via links (careful with dangling pointers on delete). General graph allows cycles (requires garbage collection / cycle detection).',
          'Bitmap Free Space: 1 bit per disk block (0 = free, 1 = used). Size = `Total_Blocks / 8` bytes. Super fast for finding contiguous runs!',
          'UNIX Inode Architecture: Stores metadata (owner, rwx permissions, timestamps, link count — NOT the filename! Filenames live in the directory entry mapping name → inode #) + direct pointers + single/double/triple indirect block pointers.',
          'Journaling (Write-Ahead Logging): Logs metadata (or data) changes before applying them so crashes leave the filesystem consistent and fast to recover (no full fsck needed).',
        ],
        level3Gate: [
          'Max File Size Formula (Inode): Let block size = B bytes, pointer size = P bytes, pointers per index block = `k = B / P`. With D direct, S single-indirect, Db double-indirect, T triple-indirect pointers: `Max Blocks = D + S·k + Db·k² + T·k³`, and `Max File Size = Max Blocks × B`.',
          'File Descriptor vs Open File Table: Each process has a per-process FD table pointing to the system-wide Open File Table (holds offset + access mode), which points to the in-memory Inode Table. After fork(), parent and child SHARE the open file table entry (and offset!).',
        ],
        workedExample: {
          title: 'UNIX Inode Maximum File Size Calculation',
          problem:
            'Block size B = 4 KB, block pointer P = 4 bytes. Each inode has 10 direct, 1 single-indirect, and 1 double-indirect pointer. Find the maximum file size.',
          steps: [
            'Step 1: Pointers per index block k = B / P = 4096 / 4 = 1024 = 2¹⁰.',
            'Step 2: Direct blocks = 10.',
            'Step 3: Single indirect blocks = 1024.',
            'Step 4: Double indirect blocks = 1024² = 1,048,576.',
            'Step 5: Total blocks ≈ 10 + 1024 + 1,048,576 = 1,049,610 blocks.',
            'Step 6: Max file size = 1,049,610 × 4 KB ≈ 4.004 GB (dominated by double-indirect 4 GB).',
          ],
          answer: '≈ 4.004 GB (exact: 1,049,610 × 4 KB).',
        },
        formulas: [
          {
            label: 'Pointers per Index Block',
            expression: 'k = B / P',
            meaning: 'B = disk block size, P = block address pointer size.',
          },
          {
            label: 'Max File Size (Inode)',
            expression: 'Max = (D + S·k + Db·k² + T·k³) × B',
            meaning: 'D=direct, S=single, Db=double, T=triple indirect pointers.',
          },
          {
            label: 'Free-Space Bitmap Size',
            expression: 'Bitmap Bytes = (Disk Size / Block Size) / 8',
            meaning: '1 bit represents each disk block.',
          },
        ],
        gateRelevance:
          'Inode max-size questions and bitmap size calculations are staples — fast, clean, and 100% deterministic.',
        commonMistakes: [
          'Thinking filenames are stored inside the Inode (they live in the Directory entry!).',
          'Forgetting to multiply Max Blocks by Block Size B at the very end.',
        ],
        quickSummary: [
          'Contiguous: fast random, external fragmentation.',
          'Linked: no external frag, slow random access.',
          'Indexed / Inode: fast random + grows smoothly.',
          'Max file size = (D + k + k² + k³) × B where k = B / P.',
        ],
        linkedLab: 'files',
        miniQuiz: [
          {
            question: 'Where is a file’s actual filename stored in a UNIX-like filesystem?',
            options: ['Inside the inode header', 'Inside the superblock', 'Inside the parent directory entry', 'Inside the first data block'],
            correctIndex: 2,
            explanation: 'Inodes store metadata and block pointers; directory entries map human-readable filenames to inode numbers.',
          },
        ],
      },
    ],
  },
  {
    id: 'm9',
    number: 9,
    title: 'Disk Scheduling & Storage Management',
    shortTitle: 'Disk & Storage',
    tagline: 'Minimize mechanical seek distance and master every sweep from FCFS to C-LOOK.',
    tier: 'official',
    weightage: '2–4 marks',
    quoteIndex: 7,
    lessons: [
      {
        id: 'm9-disk-raid',
        moduleId: 'm9',
        order: 1,
        title: 'Disk Access Time, Scheduling Algorithms & RAID Levels',
        tier: 'official',
        readMinutes: 16,
        introduction:
          'Hard disks have spinning magnetic platters and a mechanical arm. Moving that arm (seek time) is thousands of times slower than electronic RAM, so ordering requests smartly saves massive time.',
        whyItMatters:
          'Disk head movement calculations and disk access time (Seek + Rotational Latency + Transfer Time) are quick, guaranteed marks in GATE.',
        prerequisites: ['Basic arithmetic and unit conversion (ms, RPM, KB/s).'],
        analogy:
          'Think of an elevator serving floors. FCFS zig-zags wildly from floor 1 to 99 back to 2. SCAN sweeps smoothly up to the top floor (roof) then back down. LOOK turns around right after the highest requested floor without wasting a trip to the empty roof!',
        subtopicsCovered: [
          'Disk structure (platters, tracks, cylinders, sectors)',
          'Disk access time = Seek + Avg Rotational Latency + Transfer Time',
          'FCFS, SSTF, SCAN (Elevator), C-SCAN, LOOK, C-LOOK',
          'Total head movement calculation & starvation analysis',
          'RAID concepts & levels (RAID 0, 1, 4, 5, 6, 10)',
        ],
        level1Beginner: [
          'Total Disk Access Time = Seek Time (arm moves to track) + Rotational Latency (avg = half a rotation!) + Transfer Time (reading bytes).',
          'SSTF (Shortest Seek Time First) greedily jumps to the closest track — fast, but can starve far-away tracks.',
          'SCAN goes ALL the way to the disk boundary (0 or max−1) before reversing. LOOK stops at the last actual request in that direction.',
        ],
        level2Technical: [
          'C-SCAN (Circular SCAN): Services requests in ONE direction only; hits the end (max−1), jumps silently back to 0 (NOTE: GATE sometimes counts or excludes the return jump — read wording carefully!). Standard Silberschatz textbook counts the full jump `|(max−1) − 0|` as head movement!',
          'C-LOOK: Same circular one-way fairness, except it turns between the highest request and lowest request instead of disk boundaries.',
          'Average Rotational Latency: If RPM = R rotations per minute, 1 rotation = `60 / R` seconds. Average latency = half rotation = `30 / R` seconds!',
          'RAID Levels: RAID 0 (Striping — fast, 0 redundancy). RAID 1 (Mirroring — 50% usable capacity, high fault tolerance). RAID 5 (Distributed parity — loses 1 disk capacity, survives 1 failure). RAID 6 (Dual parity — survives 2 failures).',
        ],
        level3Gate: [
          'Quick Trick for SCAN (moving right, disk 0..M): If there are requests on both sides of head H, total distance = `(M − H) + (M − min_req)`! You do not even need to sum individual hops unless verifying.',
          'Quick Trick for LOOK (moving right): `(max_req − H) + (max_req − min_req)`.',
          'Check Cylinder Addressing: Track count × Heads × Sectors/track × Sector size = Total disk capacity.',
        ],
        workedExample: {
          title: 'Disk Access Time & Average Rotational Latency',
          problem:
            'A 7200 RPM hard disk has seek time = 6 ms and data transfer rate = 20 MB/s. Find average time to read one 4 KB sector.',
          steps: [
            'Step 1: Full rotation time = 60,000 ms / 7200 = 8.333 ms.',
            'Step 2: Avg rotational latency = 8.333 / 2 = 4.167 ms.',
            'Step 3: Transfer time for 4 KB at 20 MB/s (20,480 KB/s) = 4 / 20,480 s ≈ 0.195 ms.',
            'Step 4: Total access time = 6 + 4.167 + 0.195 ≈ 10.36 ms.',
          ],
          answer: '≈ 10.36 ms.',
        },
        formulas: [
          {
            label: 'Average Rotational Latency',
            expression: 'T_rot = (1/2) × (60,000 / RPM) ms',
            meaning: 'On average the sector is halfway around the platter.',
          },
          {
            label: 'SCAN Right Total Movement',
            expression: 'D_SCAN = (MaxTrack − H) + (MaxTrack − MinReq)',
            meaning: 'When requests exist below starting head position H.',
          },
          {
            label: 'RAID 5 Usable Capacity (N disks)',
            expression: 'Usable = (N − 1) × Disk_Size',
            meaning: 'Equivalently 1 disk’s capacity is distributed for parity.',
          },
        ],
        gateRelevance:
          'Very high ROI! Disk scheduling plots take 30 seconds to solve accurately once you memorize the boundary rules of SCAN vs LOOK vs C-SCAN vs C-LOOK.',
        commonMistakes: [
          'Using full rotation time instead of half rotation for average rotational latency.',
          'Confusing SCAN (goes to boundary 0 or max−1) with LOOK (stops at extreme request).',
          'Forgetting the problem-specified starting direction (toward higher tracks vs lower tracks).',
        ],
        quickSummary: [
          'Access Time = Seek + Avg Rotational Latency (half turn) + Transfer.',
          'SCAN/C-SCAN touch boundaries; LOOK/C-LOOK stop at extreme requests.',
          'RAID 0 = speed, RAID 1 = mirror, RAID 5 = distributed parity (1 disk tolerance).',
        ],
        linkedLab: 'disk',
        miniQuiz: [
          {
            question: 'Which disk scheduling algorithm stops at the last request in the current direction instead of traveling all the way to the disk end?',
            options: ['SCAN', 'C-SCAN', 'LOOK', 'FCFS'],
            correctIndex: 2,
            explanation: 'LOOK checks ahead and reverses immediately after servicing the furthest pending request.',
          },
        ],
      },
    ],
  },
  {
    id: 'm10',
    number: 10,
    title: 'I/O Systems',
    shortTitle: 'I/O Systems',
    tagline: 'Polling, interrupts, DMA, buffering, and spooling — how bytes cross cleanly into RAM.',
    tier: 'supporting',
    weightage: '1–2 marks',
    quoteIndex: 8,
    lessons: [
      {
        id: 'm10-io-systems',
        moduleId: 'm10',
        order: 1,
        title: 'Programmed I/O, Interrupt-Driven I/O, DMA, Buffering & Spooling',
        tier: 'supporting',
        readMinutes: 12,
        introduction:
          'Input/output devices run millions of times slower than modern CPUs. I/O subsystems hide that speed mismatch using smart controllers, DMA chips, buffers, caches, and spool queues.',
        whyItMatters:
          'Short crisp numericals on DMA cycle-stealing vs interrupt-driven CPU overhead pop up in GATE COA + OS crossover questions.',
        prerequisites: ['Interrupts and CPU/memory bus concepts.'],
        analogy:
          'Programmed I/O is staring at the kettle every second until it boils. Interrupt-driven I/O is a whistling kettle letting you read until it calls you. DMA is hiring an assistant to pour the whole batch into flasks while you keep studying — tapping you only once when everything is done!',
        subtopicsCovered: [
          'I/O hardware, device controllers & device drivers',
          'Polling (Programmed I/O) vs Interrupt-Driven I/O vs Direct Memory Access (DMA)',
          'DMA modes: Burst mode & Cycle Stealing',
          'Buffering, Caching & Spooling',
          'Blocking vs Non-blocking I/O & Synchronous vs Asynchronous I/O',
        ],
        level1Beginner: [
          'Polling keeps the CPU busy looping until the device is ready (wastes CPU cycles).',
          'Interrupt-driven I/O frees the CPU to work on other tasks, interrupting it once per word/byte transferred.',
          'DMA transfers an entire block directly between the device and RAM using a DMA controller, interrupting the CPU ONLY once after the whole block finishes!',
        ],
        level2Technical: [
          'DMA Cycle Stealing: When the DMA controller needs the system bus to move a word, it temporarily "steals" 1 bus cycle from the CPU (usually while the CPU is executing an internal ALU op or cache hit). Burst Mode halts the CPU for an entire block transfer.',
          'Buffering vs Caching vs Spooling: Buffering holds data temporarily to cope with speed mismatch or transfer-size mismatch. Caching keeps a faster copy of frequently accessed data. Spooling (Simultaneous Peripheral Operations On-Line) queues whole jobs for non-shareable slow devices like printers.',
          'Blocking vs Non-blocking / Sync vs Async: Blocking suspends the calling thread until I/O finishes. Non-blocking returns immediately with whatever bytes are ready. Asynchronous I/O lets the OS finish the entire operation in the background and notify the app on completion.',
        ],
        level3Gate: [
          'DMA Overhead Formula: For transferring B bytes at rate R with DMA cycle-stealing overhead: Fraction of CPU lost = `(bus_cycles_stolen × t_cycle) / T_total`. Compare against Interrupt-Driven where CPU executes ISR for EVERY word transferred!',
        ],
        workedExample: {
          title: 'DMA vs Interrupt-Driven CPU Overhead',
          problem:
            'A 100 KB/s device transfers 1-byte chunks using interrupt-driven I/O where each interrupt costs 2 µs. What percentage of a 1 GHz CPU’s time is spent handling interrupts?',
          steps: [
            'Step 1: Interrupt rate = 100 KB/s = 100,000 interrupts/second.',
            'Step 2: Time spent per second = 100,000 × 2 µs = 0.2 seconds.',
            'Step 3: Percentage CPU spent on interrupts = 20%!',
            'Step 4: With a 1 KB DMA block, interrupt rate drops to 100/s → 0.02% CPU overhead!',
          ],
          answer: '20% CPU overhead with byte-level interrupts vs 0.02% with 1 KB DMA blocks.',
        },
        formulas: [
          {
            label: 'Interrupt CPU Overhead',
            expression: 'Overhead = (Data Rate / Chunk Size) × T_interrupt',
            meaning: 'Why larger DMA blocks drastically slash CPU wasted time.',
          },
        ],
        gateRelevance:
          'Directly overlaps with Computer Organization & Architecture — high leverage for 1-to-2 mark numericals.',
        commonMistakes: [
          'Assuming DMA completely eliminates bus contention (CPU & DMA still share the memory bus during cycle stealing).',
          'Confusing spooling (queueing jobs for an exclusive device) with caching (keeping fast copies for speed).',
        ],
        quickSummary: [
          'Polling = busy wait; Interrupt = per-word notify; DMA = per-block notify.',
          'Cycle stealing borrows 1 bus cycle at a time; Burst transfers whole block.',
          'Spooling queues jobs for printers; Caching keeps hot copies in faster storage.',
        ],
        linkedLab: 'io',
        miniQuiz: [
          {
            question: 'Which I/O technique transfers an entire block directly between disk and RAM while interrupting the CPU only once?',
            options: ['Programmed I/O', 'Polling', 'DMA', 'Spooling'],
            correctIndex: 2,
            explanation: 'Direct Memory Access (DMA) offloads block transfers from the CPU and triggers one interrupt upon block completion.',
          },
        ],
      },
    ],
  },
  {
    id: 'm11',
    number: 11,
    title: 'Advanced & Enrichment Concepts',
    shortTitle: 'Advanced Concepts',
    tagline: 'Protection domains, virtualization, containers, RTOS & multicore synchronization.',
    tier: 'enrichment',
    weightage: 'Enrichment / 0–2 marks',
    quoteIndex: 9,
    lessons: [
      {
        id: 'm11-advanced',
        moduleId: 'm11',
        order: 1,
        title: 'Protection, Security, Virtualization, Containers & Multiprocessor Systems',
        tier: 'enrichment',
        readMinutes: 14,
        introduction:
          'Modern cloud and multicore systems extend core OS theory with hardware virtualization, lightweight containers, fine-grained access control matrices, real-time scheduling (RMS/EDF), and lockless multicore synchronization.',
        whyItMatters:
          'Clearly labeled as enrichment beyond the core GATE CSE OS syllabus, while still sharpening your conceptual mastery and interview readiness.',
        prerequisites: ['Dual-mode execution, processes, threads, and CPU scheduling.'],
        analogy:
          'A Virtual Machine is building a full separate house with its own plumbing (guest OS). A Container is an apartment inside one shared building sharing the same plumbing (host kernel), making it super fast to spin up!',
        subtopicsCovered: [
          'Protection vs Security, Principle of Least Privilege',
          'Access Control Matrix, ACLs vs Capability Lists',
          'Authentication vs Authorization',
          'Virtual Machines & Hypervisors (Type 1 Bare-Metal vs Type 2 Hosted)',
          'Containers (Linux namespaces + cgroups)',
          'Distributed OS basics',
          'Real-time scheduling: Rate Monotonic (RMS) & Earliest Deadline First (EDF)',
          'Multiprocessor & Multicore synchronization (cache coherence, NUMA)',
        ],
        level1Beginner: [
          'Protection controls internal access between processes/files (who may read/write what). Security defends against external threats and misuse.',
          'Authentication answers "Who are you?" (password/SSO). Authorization answers "What are you allowed to do?" (roles/permissions).',
          'Type 1 Hypervisors (ESXi, Xen) run directly on bare hardware; Type 2 Hypervisors (VirtualBox) run on top of a host OS.',
        ],
        level2Technical: [
          'Access Matrix Storage: Stored by COLUMN = Access Control List (ACL — attached to each object/file). Stored by ROW = Capability List (attached to each domain/process).',
          'Containers share the host OS kernel using Linux namespaces (isolation of PID, net, mount) and cgroups (CPU/RAM limits), yielding millisecond startup vs seconds for VMs.',
          'Real-Time Scheduling: RMS (static priority based on shorter period) has utilization bound `U ≤ n(2^(1/n) − 1)` (~69.3% for large n). EDF (dynamic priority: earliest deadline first) is optimal up to `U ≤ 1.0` (100% CPU)!',
          'Multicore Sync: False sharing occurs when two threads modify distinct variables living on the same cache line, bouncing cache coherence invalidations across cores.',
        ],
        level3Gate: [
          'Enrichment Note: Core GATE CSE OS syllabus focuses primarily on Modules 1–9 (+ DMA/I-O fundamentals). Treat RMS/EDF utilization bounds, hypervisors, and access matrices as high-value bonus enrichment.',
        ],
        workedExample: {
          title: 'EDF vs RMS Schedulability Check',
          problem:
            'Two periodic tasks: T1(execution=1, period=4) and T2(execution=2, period=5). Check total utilization U against EDF and RMS bounds.',
          steps: [
            'Step 1: U = 1/4 + 2/5 = 0.25 + 0.40 = 0.65 (65%).',
            'Step 2: RMS bound for n=2: 2 × (√2 − 1) ≈ 0.828 (82.8%). Since 0.65 ≤ 0.828, RMS schedules it!',
            'Step 3: EDF bound = 1.0 (100%). Since 0.65 ≤ 1.0, EDF also schedules it!',
          ],
          answer: 'U = 0.65 — schedulable under both RMS and EDF.',
        },
        formulas: [
          {
            label: 'RMS Utilization Bound',
            expression: 'U ≤ n · (2^(1/n) − 1)',
            meaning: 'Sufficient condition for Rate Monotonic Scheduling (approaches ln 2 ≈ 0.693).',
          },
          {
            label: 'EDF Utilization Bound',
            expression: 'U = Σ (Cᵢ / Tᵢ) ≤ 1',
            meaning: 'Necessary and sufficient for Earliest Deadline First on 1 CPU.',
          },
        ],
        gateRelevance:
          'Marked as Enrichment — useful for deeper systems understanding, PSU/IISc/IIT interviews, and occasional advanced MSQs.',
        commonMistakes: [
          'Confusing ACL (column of access matrix, per object) with Capability List (row, per domain).',
          'Assuming Containers run a separate guest kernel like VMs — they share the host kernel!',
        ],
        quickSummary: [
          'ACL = column (object-centric); Capability = row (domain-centric).',
          'Containers share host kernel via namespaces + cgroups; VMs virtualize full hardware.',
          'RMS static (~69.3% limit); EDF dynamic (100% optimal on 1 core).',
        ],
        miniQuiz: [
          {
            question: 'In an Access Control Matrix, slicing the matrix by rows produces:',
            options: ['Access Control Lists (ACLs)', 'Capability Lists', 'Interrupt Vector Tables', 'Inverted Page Tables'],
            correctIndex: 1,
            explanation: 'A row corresponds to a protection domain and lists what objects/rights it holds — a Capability List.',
          },
        ],
      },
    ],
  },
];
