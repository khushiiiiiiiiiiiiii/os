import { SyllabusModule } from '../types';

export const SYLLABUS_PART_1: SyllabusModule[] = [
  {
    id: 'm1',
    number: 1,
    title: 'Introduction to Operating Systems',
    shortTitle: 'OS Fundamentals',
    tagline: 'How one quiet layer of software turns raw silicon into an effortless universe.',
    tier: 'official',
    weightage: '2–4 marks',
    quoteIndex: 0,
    lessons: [
      {
        id: 'm1-intro-os',
        moduleId: 'm1',
        order: 1,
        title: 'OS Concepts, Goals, Organization & Dual Mode',
        tier: 'official',
        readMinutes: 14,
        introduction:
          'An Operating System (OS) is the master software that sits between computer hardware (CPU, RAM, disks, devices) and user applications. Without it, every single program would have to manually speak to disk controllers, track memory addresses, and prevent itself from overwriting other programs.',
        whyItMatters:
          'GATE tests dual-mode execution, privileged instructions, system calls, and interrupt handling heavily because they define hardware-software protection boundaries.',
        prerequisites: ['Basic familiarity with what a CPU, RAM, and hard drive do.'],
        analogy:
          'Think of an OS like the conductor and stage manager of a grand concert hall. Musicians (programs) focus purely on playing music; the OS assigns stages (RAM), schedules spotlight turns (CPU), handles audience doors (I/O), and stops anyone from knocking over someone else’s instrument.',
        subtopicsCovered: [
          'What is an Operating System & why we need it',
          'Goals and functions (convenience, efficiency, fairness, protection)',
          'OS as a Resource Manager & Extended Machine (virtualization)',
          'Computer system organization: CPU, memory, I/O devices & buses',
          'Interrupts, interrupt handling, hardware vs software interrupts (traps)',
          'System calls & POSIX/Windows interfaces',
          'User mode vs Kernel mode (Dual-Mode Operation & Mode Bit)',
          'Privileged vs non-privileged instructions',
          'OS services (execution, I/O, files, communication, error detection, protection)',
        ],
        level1Beginner: [
          'A computer has three key parts: the CPU (the brain doing math), RAM (a fast temporary desk), and Storage/I/O (shelves and doors to the outside world).',
          'The OS wears two hats: (1) Extended Machine — hides messy hardware details behind friendly buttons like "Save File". (2) Resource Manager — shares limited CPU time and RAM safely among many apps.',
          'To keep apps from crashing the whole computer, the CPU has two safety modes: User Mode (mode bit = 1, restricted like a guest) and Kernel Mode (mode bit = 0, full power like the administrator).',
          'Whenever an app needs hardware access (like reading a file), it makes a System Call — a polite request that flips the mode bit to 0 via a software interrupt (trap), runs trusted OS code, and flips back to 1.',
        ],
        level2Technical: [
          'Computer Organization: CPUs and device controllers connect through a common bus providing access to shared memory. Each device controller manages a specific device type, maintains a local buffer, and raises a hardware interrupt signal when an operation finishes.',
          'Interrupt Handling Cycle: When an interrupt arrives, the CPU finishes the current instruction, saves the Program Counter (PC) and processor status registers, switches to kernel mode (mode bit = 0), looks up the Interrupt Service Routine (ISR) address in the Interrupt Vector Table (IVT), executes the ISR, restores saved state, and resumes execution.',
          'Hardware vs Software Interrupts: Hardware interrupts are asynchronous (triggered by I/O devices, timers). Software interrupts (traps/exceptions) are synchronous (triggered by division by zero, page fault, invalid memory access, or explicit system call instruction like syscall / int 0x80).',
          'Privileged Instructions can ONLY execute in kernel mode (mode bit = 0). Examples: disabling/enabling interrupts, modifying the base/limit or page-table base registers, switching user/kernel mode, direct I/O instructions, setting the hardware timer, and HALT. Attempting one in user mode triggers a trap to the OS.',
          'System Call Flow: User app calls library wrapper (e.g., printf → write()) → puts syscall number in register → executes TRAP instruction → hardware switches mode bit to 0 and jumps to syscall handler → OS validates arguments → performs I/O → returns result and flips mode bit back to 1.',
        ],
        level3Gate: [
          'GATE Classic Trap — Timer Interrupt: A timer prevents an infinite user loop from monopolizing the CPU. Modifying the timer value is privileged, whereas READING the clock is non-privileged.',
          'Mode Switch vs Context Switch: Every system call or interrupt causes a mode switch (user → kernel → user) which is lightweight. A full context switch changes which process owns the CPU, saving/loading PCB, registers, and often flushing/switching page table context — much heavier.',
          'Remember: Changing the mode bit from 1 → 0 requires hardware intervention (interrupt/trap/exception). Changing 0 → 1 is done by a privileged return-from-trap instruction (e.g., IRET/SYSRET). A user program can NEVER set mode bit = 0 directly.',
          'Wait instruction / CLI (clear interrupts) / STI (set interrupts) / modifying PSW / modifying TLB or CR3 register are ALL privileged.',
        ],
        workedExample: {
          title: 'Identifying Privileged vs Non-Privileged Instructions',
          problem:
            'Which of the following can safely be executed in User Mode (mode bit = 1)? (A) Clear interrupts (CLI), (B) Read system clock time, (C) Change hardware timer value, (D) Access another process memory frame.',
          steps: [
            'Step 1: Check (A) — Clearing interrupts lets a user program silence the timer and freeze the entire computer. Therefore, it MUST be privileged.',
            'Step 2: Check (B) — Reading the current clock value does not alter hardware protection or block other processes. It is safe in User Mode (non-privileged).',
            'Step 3: Check (C) — Changing the timer value lets a process delay preemption forever. Therefore, it MUST be privileged.',
            'Step 4: Check (D) — Accessing another process memory violates isolation. Hardware checks base/limit or page table bounds and traps in User Mode.',
          ],
          answer: 'Only (B) Read system clock time is non-privileged and allowed in User Mode.',
        },
        formulas: [
          {
            label: 'Mode Bit Convention',
            expression: 'Mode Bit = 0 (Kernel) | Mode Bit = 1 (User)',
            meaning: 'Hardware flag stored in CPU status register enforcing dual-mode protection.',
          },
          {
            label: 'Interrupt Overhead Ratio',
            expression: 'Overhead = T_isr / (T_between_interrupts)',
            meaning: 'Fraction of CPU time spent servicing interrupts rather than executing useful work.',
          },
        ],
        pseudocode: `// Hardware behavior on System Call (TRAP)
if (mode_bit == 1) {               // Currently in User Mode
  save(PC, PSW);                   // Preserve caller state
  mode_bit = 0;                    // Enter Kernel Mode
  PC = IVT[syscall_vector];        // Jump to trusted OS handler
  execute_handler(syscall_num);    // Validate args & perform work
  restore(PC, PSW);                // Return to user instruction
  mode_bit = 1;                    // Back to User Mode
}`,
        gateRelevance:
          'Very high for 1-mark conceptual MCQs & MSQs: expect questions listing 4 instructions and asking which are privileged, or distinguishing trap vs hardware interrupt vs mode switch.',
        commonMistakes: [
          'Assuming "trap" and "interrupt" are completely identical — traps are synchronous (from the executing instruction), while external device interrupts are asynchronous.',
          'Thinking switching mode bit 1 → 0 can be done by an ordinary user instruction — it only happens via hardware interrupt/trap.',
          'Assuming library functions like strlen() or malloc() always make a system call — strlen() never does; malloc() only calls sbrk()/mmap() when the heap needs more pages.',
        ],
        quickSummary: [
          'OS = Resource Manager + Extended Machine.',
          'Mode bit 0 = Kernel (privileged), Mode bit 1 = User (restricted).',
          'System call uses a software trap to cross safely into kernel mode.',
          'Reading time = non-privileged; modifying timer/interrupts/CR3/I-O = privileged.',
        ],
        linkedLab: 'io',
        miniQuiz: [
          {
            question: 'Which instruction MUST be executed exclusively in kernel mode?',
            options: [
              'Reading the system clock',
              'Executing a floating-point addition',
              'Disabling hardware interrupts',
              'Pushing a local variable onto the user stack',
            ],
            correctIndex: 2,
            explanation: 'Disabling hardware interrupts could allow a malicious process to stop timer preemption and freeze the system, so it is privileged.',
          },
          {
            question: 'A synchronous event triggered when a user program divides by zero is called a:',
            options: ['Hardware interrupt', 'DMA request', 'Trap (exception)', 'Context switch'],
            correctIndex: 2,
            explanation: 'Errors caused directly by executing instructions (divide by zero, invalid opcode, page fault) are synchronous software interrupts called traps or exceptions.',
          },
        ],
      },
      {
        id: 'm1-structures-types',
        moduleId: 'm1',
        order: 2,
        title: 'OS Architectures, Booting Process & Types of OS',
        tier: 'supporting',
        readMinutes: 12,
        introduction:
          'Not all operating systems are built the same way. Some pack every service into one fast kernel; others split services into tiny isolated user-space servers. Similarly, OS evolution moved from slow batch decks to multiprogramming, multitasking, distributed, and real-time systems.',
        whyItMatters:
          'Frequently tested in theoretical MSQs comparing monolithic vs microkernel performance/reliability, multiprogramming vs multitasking, and hard vs soft real-time guarantees.',
        prerequisites: ['Dual-mode operation and system calls.'],
        analogy:
          'A monolithic kernel is an open-plan kitchen where every chef grabs ingredients directly — blazing fast, though one dropped pan can disrupt everyone. A microkernel is a series of separate private food stations connected by waiters (message passing) — super safe and modular, with slight delivery overhead.',
        subtopicsCovered: [
          'Monolithic kernel vs Microkernel vs Layered vs Modular architecture',
          'Virtual machines (basics & isolation)',
          'Booting process: Power-on → POST → BIOS/UEFI → Bootloader → Kernel → init/systemd',
          'Batch systems & Spooling',
          'Multiprogramming systems (maximizing CPU utilization)',
          'Multitasking / Time-sharing systems (minimizing response time)',
          'Distributed systems & Real-time OS (Hard vs Soft RTOS)',
        ],
        level1Beginner: [
          'When you press the power button, the CPU has an empty RAM! A tiny built-in ROM program (BIOS/UEFI) checks hardware, finds the bootloader on disk, and loads the OS kernel into RAM.',
          'Multiprogramming keeps multiple jobs in RAM at once: the instant Job A waits for disk I/O, the CPU switches to Job B so the CPU never sits bored.',
          'Time-sharing (Multitasking) goes one step further: it forces rapid CPU turns (time slices) so every user feels like the machine responds instantaneously.',
        ],
        level2Technical: [
          'Monolithic Kernel (Linux, early UNIX): File systems, scheduling, device drivers, and memory management all live in one kernel address space. Fast direct function calls, but a buggy driver can crash the entire OS.',
          'Microkernel (Mach, QNX, Minix): Only essential IPC, basic scheduling, and low-level memory stay in kernel mode. File systems and drivers run as user-space servers communicating via message passing (IPC). High reliability/security; extra IPC context-switch overhead.',
          'Layered Architecture (THE OS): Strict hierarchical layers; layer N only uses services from layer N−1. Easy to debug, tricky to define clean non-circular layers (e.g., backing store vs virtual memory).',
          'Modular Kernel (Modern Linux/Solaris): Core kernel + dynamically Loadable Kernel Modules (LKMs). Combines monolithic speed with microkernel flexibility.',
          'RTOS: Hard RTOS (airbag controllers, pacemakers) guarantees zero missed deadlines. Soft RTOS (video streaming, VoIP) prioritizes deadlines but tolerates rare misses.',
        ],
        level3Gate: [
          'Key GATE Distinction: Multiprogramming focuses on maximizing CPU utilization (non-preemptive switching on I/O wait is enough). Multitasking/Time-sharing focuses on minimizing response time (requires preemptive timer interrupts).',
          'Fork-based CPU utilization formula in multiprogramming: If there are n processes and each spends fraction p of time waiting for I/O, CPU utilization = 1 − p^n (assuming independent I/O waits).',
        ],
        workedExample: {
          title: 'Degree of Multiprogramming & CPU Utilization',
          problem:
            'A system has 4 processes in RAM, and each spends 60% of its time waiting for I/O. Assuming independent I/O waits, what is the CPU utilization?',
          steps: [
            'Step 1: Probability a single process is waiting for I/O = p = 0.6.',
            'Step 2: Probability ALL 4 processes are simultaneously waiting (CPU idle) = p^n = 0.6^4.',
            'Step 3: Compute 0.6^4 = 0.36 × 0.36 = 0.1296 (12.96% idle).',
            'Step 4: CPU utilization = 1 − 0.1296 = 0.8704 = 87.04%.',
          ],
          answer: '87.04% CPU utilization.',
        },
        formulas: [
          {
            label: 'Multiprogramming CPU Utilization',
            expression: 'U = 1 − p^n',
            meaning: 'p = I/O wait fraction per process (0..1); n = number of processes in memory.',
          },
        ],
        gateRelevance:
          'The 1 − p^n formula is a classic GATE NAT/MCQ favorite, especially when reversed to ask "minimum number of processes needed to reach 90% CPU utilization."',
        commonMistakes: [
          'Confusing p (I/O wait fraction) with (1−p) (CPU execution fraction).',
          'Claiming microkernels are faster than monolithic kernels — IPC message passing adds overhead.',
        ],
        quickSummary: [
          'Boot order: Power → BIOS/UEFI + POST → Bootloader (GRUB) → Kernel → init/systemd.',
          'Monolithic = fast, less isolated. Microkernel = safer, IPC overhead. Modular = balanced.',
          'CPU utilization with n processes spending p fraction in I/O: U = 1 − p^n.',
        ],
        miniQuiz: [
          {
            question: 'If each process waits for I/O 50% of the time, how many processes are needed to achieve at least 93.75% CPU utilization?',
            options: ['2', '3', '4', '5'],
            correctIndex: 2,
            explanation: '1 − (0.5)^n ≥ 0.9375 ⇒ (0.5)^n ≤ 0.0625 = 1/16 ⇒ n ≥ 4.',
          },
        ],
      },
    ],
  },
  {
    id: 'm2',
    number: 2,
    title: 'Process Management & CPU Scheduling',
    shortTitle: 'Processes & Scheduling',
    tagline: 'Every program becomes alive as a process — learn how the CPU decides who runs next.',
    tier: 'official',
    weightage: '4–6 marks',
    quoteIndex: 1,
    lessons: [
      {
        id: 'm2-process-concepts',
        moduleId: 'm2',
        order: 1,
        title: 'Process Concept, States, PCB, Context Switching & Schedulers',
        tier: 'official',
        readMinutes: 15,
        introduction:
          'A program is a passive executable file sitting quietly on disk. The instant the OS loads it into RAM and gives it execution resources, it becomes a Process — an active entity with its own memory layout, registers, Program Counter, and lifecycle states.',
        whyItMatters:
          'Understanding state transitions, fork() process creation trees, and the three schedulers forms the foundation of nearly every GATE OS question.',
        prerequisites: ['Dual-mode execution and interrupts.'],
        analogy:
          'A recipe book on your shelf is a program. You actually cooking that recipe on the kitchen counter with chopped veggies, boiling pots, and a bookmark showing which step you are on — that entire active setup is a process, and the bookmark + checklist is the PCB.',
        subtopicsCovered: [
          'Program vs Process & Process Memory Layout (Text, Data, BSS, Heap, Stack)',
          'Process states: New, Ready, Running, Waiting/Blocked, Terminated (+ Suspended states)',
          'Process state transition diagram & valid transitions',
          'Process Control Block (PCB) contents',
          'Process creation (fork, exec), termination, zombie & orphan processes',
          'Context switching & dispatcher latency',
          'Long-term (Job), Short-term (CPU), and Medium-term (Swapper) schedulers',
          'Scheduling criteria: Utilization, Throughput, TAT, WT, RT',
        ],
        level1Beginner: [
          'A process transitions between 5 main states: New (being created), Ready (waiting in line for CPU), Running (currently executing on CPU), Waiting/Blocked (waiting for I/O or event), and Terminated (finished).',
          'Notice a crucial rule: A process CANNOT jump directly from Waiting to Running! When I/O completes, it always goes to Ready first and waits its turn for the CPU.',
          'The PCB (Process Control Block) is the process ID card stored in kernel RAM. It holds PID, state, Program Counter, CPU registers, scheduling priority, memory pointers, and open file descriptors.',
        ],
        level2Technical: [
          'Address Space Layout: Text (read-only machine code), Data (initialized globals/statics), BSS (uninitialized globals/statics), Heap (grows upward via dynamic allocation), Stack (grows downward for function frames).',
          'Schedulers: Long-Term Scheduler (LTS) moves New → Ready and controls the degree of multiprogramming (balances CPU-bound and I/O-bound mix). Short-Term Scheduler (STS) moves Ready → Running (runs every few milliseconds, must be super fast). Medium-Term Scheduler (MTS) swaps processes out to disk (Suspended Ready / Suspended Blocked) to relieve memory pressure.',
          'Dispatcher: Actually hands control of the CPU to the process chosen by STS — switches context, flips to user mode, and jumps to the saved PC. Time taken is Dispatch Latency.',
          'fork() System Call: Duplicates the calling process. Returns 0 in the child, child PID (>0) in the parent, −1 on failure. n consecutive unconditional fork() calls create 2^n total processes (2^n − 1 children).',
        ],
        level3Gate: [
          'GATE Favorite — fork() with conditionals (&&, ||): Remember short-circuit evaluation! For `fork() && fork()`, the child from the first fork returns 0, so it does NOT execute the second fork. Only the parent executes the second fork → 3 total processes (1 parent + 2 children).',
          'Zombie vs Orphan: A Zombie has terminated, its entry stays in the process table until its parent calls wait() to read its exit status. An Orphan is still running while its parent died early; it gets adopted by PID 1 (init/systemd).',
          'Valid transitions trap: Running → Ready (preemption / quantum expire), Running → Waiting (I/O request), Waiting → Ready (I/O done), Running → Terminated (exit). Running → New or Waiting → Running are INVALID.',
        ],
        workedExample: {
          title: 'Counting Processes Created by fork() Expression',
          problem:
            'How many child processes are created when a single process executes: `if (fork() && fork()) fork();`?',
          steps: [
            'Step 1: Let initial process be P0. First fork() creates child P1.',
            'Step 2: In P1, first fork() returns 0 → short-circuits `&&` → P1 skips second fork() and skips body.',
            'Step 3: In P0, first fork() returns >0 → evaluates second fork() → creates child P2.',
            'Step 4: In P2, second fork() returns 0 → condition is false → P2 skips body.',
            'Step 5: In P0, both forks returned >0 → enters `if` body → executes third fork() → creates child P3.',
            'Step 6: Total processes = P0, P1, P2, P3 (4 total). Child processes = 3.',
          ],
          answer: '3 child processes (4 total processes including the original parent).',
        },
        formulas: [
          {
            label: 'Unconditional fork() Calls',
            expression: 'Total = 2^n  |  Children = 2^n − 1',
            meaning: 'When n unconditional fork() calls run in sequence.',
          },
          {
            label: 'Turnaround / Waiting / Response Time',
            expression: 'TAT = CT − AT  |  WT = TAT − BT  |  RT = FirstRun − AT',
            meaning: 'CT = Completion, AT = Arrival, BT = Burst, FirstRun = first time CPU starts the process.',
          },
        ],
        gateRelevance:
          'fork() process counting, output printing with fork(), and state transitions appear in GATE almost every alternate year.',
        commonMistakes: [
          'Forgetting to subtract 1 when asked for NUMBER OF CHILDREN rather than total processes.',
          'Thinking Waiting → Running is a valid direct transition — it must pass through Ready.',
          'Forgetting that buffered printf() before fork() can duplicate buffered output in child processes if not flushed!',
        ],
        quickSummary: [
          'Program = passive file; Process = active instance with PCB + memory.',
          'LTS controls multiprogramming degree; STS picks next CPU job; MTS handles swapping.',
          'Zombie = dead child waiting for wait(); Orphan = live child whose parent died.',
        ],
        linkedLab: 'states',
        miniQuiz: [
          {
            question: 'Which scheduler directly controls the degree of multiprogramming?',
            options: ['Short-term scheduler', 'Long-term scheduler', 'Dispatcher', 'Interrupt handler'],
            correctIndex: 1,
            explanation: 'The long-term (job) scheduler admits jobs from the job pool into ready memory, directly controlling the degree of multiprogramming.',
          },
          {
            question: 'How many total processes exist after executing `fork() || fork()` starting from 1 process?',
            options: ['2', '3', '4', '5'],
            correctIndex: 1,
            explanation: 'Parent receives >0 from first fork(), so `||` short-circuits and parent skips second fork(). Child receives 0 and calls the second fork(), creating 1 grandchild. Total = 3 processes.',
          },
        ],
      },
      {
        id: 'm2-cpu-scheduling',
        moduleId: 'm2',
        order: 2,
        title: 'CPU Scheduling Algorithms (FCFS, SJF, SRTF, Priority, RR, MLQ, MLFQ)',
        tier: 'official',
        readMinutes: 20,
        introduction:
          'CPU scheduling decides which Ready process receives the CPU next. Choosing well keeps utilization high, minimizes waiting and turnaround time, avoids starvation, and keeps interactive apps snappy.',
        whyItMatters:
          'Highest-frequency numerical area in Process Management! Almost every GATE CSE exam includes a Gantt-chart calculation for SRTF, Round Robin, Priority, or SJF.',
        prerequisites: ['Process states, AT, BT, CT, TAT, WT, RT definitions.'],
        analogy:
          'Think of a clinic doctor (CPU) with patients (processes) in the lobby. FCFS sees whoever arrived first. SJF sees whoever has the quickest checkup to clear the lobby fastest. Round Robin gives everyone a 5-minute turn so no one waits endlessly. Priority sees emergencies first.',
        subtopicsCovered: [
          'FCFS (First Come First Serve) & Convoy Effect',
          'SJF (Shortest Job First — Non-preemptive) & Starvation',
          'SRTF (Shortest Remaining Time First — Preemptive SJF)',
          'Non-preemptive & Preemptive Priority Scheduling + Aging',
          'Round Robin (RR) Scheduling & Time Quantum trade-offs',
          'Multilevel Queue (MLQ) Scheduling',
          'Multilevel Feedback Queue (MLFQ) Scheduling',
          'Comparison of waiting time, turnaround time, response time, overhead & starvation',
        ],
        level1Beginner: [
          'Non-preemptive algorithms (FCFS, SJF, non-preemptive Priority) let a running process keep the CPU until it finishes or blocks for I/O.',
          'Preemptive algorithms (SRTF, preemptive Priority, Round Robin) can interrupt a running process mid-way and place it back in the Ready queue.',
          'Round Robin shines for interactive time-sharing: every process gets at most q ms (Time Quantum) per turn. If q is huge, RR behaves like FCFS. If q is tiny, context-switch overhead skyrockets.',
        ],
        level2Technical: [
          'FCFS: Simple FIFO queue. Suffers from Convoy Effect (one long CPU burst traps many short jobs behind it, bloating average waiting time). Zero starvation.',
          'SJF / SRTF: Provably optimal for minimizing average waiting time (SRTF is globally optimal among all algorithms). Needs burst time prediction via Exponential Averaging: τ_{n+1} = α·t_n + (1−α)·τ_n. Long jobs can starve if short jobs arrive continuously.',
          'Priority Scheduling: Lower number often means higher priority (check question convention carefully!). Starvation fixed by Aging (gradually boosting priority of waiting processes).',
          'Round Robin: Ready queue is a circular FIFO. Newly arriving processes at exact timestamp t when a running process expires at t: standard textbook convention places newly arrived process BEFORE the re-queued preempted process (verify question wording if specified).',
          'MLQ splits Ready queue into fixed classes (system, interactive, batch) with static queues. MLFQ allows processes to move BETWEEN queues based on observed CPU burst behavior — approximating SJF without knowing burst times in advance!',
        ],
        level3Gate: [
          'Context Switch Overhead Trap in RR: If context switch takes s ms and quantum is q ms, CPU efficiency = q / (q + s).',
          'SRTF vs SJF Tie-Breaking: Always break remaining-time ties by earlier Arrival Time, then lower PID (unless stated otherwise).',
          'Average Turnaround Time property: For any non-idling schedule of identical jobs arriving at t=0, minimizing Avg WT ALSO minimizes Avg TAT (since Avg TAT = Avg WT + Avg BT).',
          'For Round Robin with n processes, quantum q, and zero switch overhead, maximum wait before a process gets its FIRST slice is (n − 1) × q.',
        ],
        workedExample: {
          title: 'SRTF Gantt Chart Calculation',
          problem:
            'Processes: P1(AT=0, BT=8), P2(AT=1, BT=4), P3(AT=2, BT=2), P4(AT=3, BT=1). Find Average Waiting Time and Average Turnaround Time under SRTF.',
          steps: [
            't=0→1: Only P1 available (rem=8). P1 runs 1 unit (rem=7).',
            't=1→2: P2 arrives (rem=4 < 7). Preempt P1; P2 runs 1 unit (rem=3).',
            't=2→3: P3 arrives (rem=2 < 3). Preempt P2; P3 runs 1 unit (rem=1).',
            't=3→4: P4 arrives (rem=1 ties P3 rem=1; P3 arrived earlier). P3 finishes at t=4!',
            't=4→5: Shortest remaining is P4 (rem=1). P4 finishes at t=5!',
            't=5→8: Next shortest is P2 (rem=3). P2 finishes at t=8!',
            't=8→15: Finally P1 (rem=7) finishes at t=15!',
            'CT: P1=15, P2=8, P3=4, P4=5.',
            'TAT (= CT−AT): P1=15, P2=7, P3=2, P4=2 → Sum=26, Avg TAT = 6.5.',
            'WT (= TAT−BT): P1=7, P2=3, P3=0, P4=1 → Sum=11, Avg WT = 2.75.',
          ],
          answer: 'Avg TAT = 6.5 units | Avg WT = 2.75 units.',
        },
        formulas: [
          {
            label: 'Exponential Averaging (SJF Burst Prediction)',
            expression: 'τ_{n+1} = α·t_n + (1 − α)·τ_n',
            meaning: 'α ∈ [0,1] weights recent actual burst t_n against prior guess τ_n.',
          },
          {
            label: 'Round Robin Effective Efficiency',
            expression: 'Efficiency = q / (q + s)',
            meaning: 'q = time quantum, s = context switch overhead.',
          },
          {
            label: 'Maximum Response Time (Round Robin)',
            expression: 'RT_max = (n − 1) · q',
            meaning: 'For n ready processes with zero context switch time.',
          },
        ],
        gateRelevance:
          'Top-3 most tested numerical topics in GATE OS. Practice drawing crisp Gantt charts — one missed preemption at an arrival timestamp ruins the entire sum.',
        commonMistakes: [
          'Using Completion Time directly as TAT when Arrival Time > 0 (always subtract AT!).',
          'Forgetting Response Time ≠ Waiting Time in preemptive scheduling (RT uses FIRST start time only).',
          'Confusing highest priority with largest vs smallest integer without reading the problem statement.',
        ],
        quickSummary: [
          'FCFS: simple, convoy effect, no starvation.',
          'SJF/SRTF: minimum Avg WT, risk of starvation.',
          'Priority: flexible, solved against starvation by Aging.',
          'Round Robin: best interactive fairness; huge q → FCFS, tiny q → high switch overhead.',
          'MLFQ: learns process behavior dynamically without knowing BT.',
        ],
        linkedLab: 'cpu',
        miniQuiz: [
          {
            question: 'Which CPU scheduling algorithm is mathematically optimal for minimizing average waiting time?',
            options: ['FCFS', 'Round Robin', 'SRTF', 'Multilevel Queue'],
            correctIndex: 2,
            explanation: 'Shortest Remaining Time First (preemptive SJF) always executes the job with the smallest remaining burst, proving minimum average waiting time.',
          },
          {
            question: 'As the time quantum q in Round Robin approaches infinity (q → ∞), Round Robin behaves like:',
            options: ['SRTF', 'FCFS', 'Priority Scheduling', 'LIFO'],
            correctIndex: 1,
            explanation: 'If no process ever exceeds the quantum, each runs to completion in arrival order — identical to FCFS.',
          },
        ],
      },
    ],
  },
  {
    id: 'm3',
    number: 3,
    title: 'Threads and Concurrency',
    shortTitle: 'Threads & Concurrency',
    tagline: 'Lighter than processes, sharper than chaos — how multiple execution paths share one soul.',
    tier: 'official',
    weightage: '2–3 marks',
    quoteIndex: 2,
    lessons: [
      {
        id: 'm3-threads-models',
        moduleId: 'm3',
        order: 1,
        title: 'Threads, Multithreading Models, Concurrency & Critical Section',
        tier: 'official',
        readMinutes: 14,
        introduction:
          'A thread is the smallest unit of CPU execution inside a process. Multiple threads of the same process share code, data, heap, and open files — while each keeps its own private stack, registers, and Program Counter.',
        whyItMatters:
          'GATE loves asking WHAT threads share vs what they keep private, plus comparing User-Level Threads (ULT) vs Kernel-Level Threads (KLT) when one thread blocks on I/O.',
        prerequisites: ['Process memory layout and context switching.'],
        analogy:
          'A process is a restaurant kitchen. One thread is one chef. Multiple threads share the pantry, stove, and recipes (Code, Data, Heap, Files), but each chef carries their own personal notepad and hands (Stack, Registers, PC).',
        subtopicsCovered: [
          'Thread concept & Process vs Thread comparison',
          'Shared resources vs per-thread resources',
          'Benefits: Responsiveness, Resource sharing, Economy, Scalability',
          'User-Level Threads (ULT) vs Kernel-Level Threads (KLT)',
          'Multithreading models: Many-to-One, One-to-One, Many-to-Many',
          'Concurrency vs Parallelism',
          'Race conditions & Critical Section Problem',
          'Three required CS conditions: Mutual Exclusion, Progress, Bounded Waiting',
        ],
        level1Beginner: [
          'Creating a new thread is far faster and lighter than creating a new process because the OS does not copy the entire memory space.',
          'Each thread MUST have its own Stack (for local variables and function calls), Registers, and Program Counter. Everything else (Code, Global Data, BSS, Heap, Open Files) is shared!',
          'Concurrency means multiple tasks making progress by interleaving turns (even on 1 CPU core). Parallelism means tasks literally running at the exact same instant (requires multiple CPU cores).',
        ],
        level2Technical: [
          'User-Level Threads (ULT): Managed by a user-space library (kernel is unaware). Super fast create/switch (no mode switch!). Major downside: If one ULT makes a blocking system call, the ENTIRE process blocks, and ULTs cannot run truly in parallel on multicore CPUs.',
          'Kernel-Level Threads (KLT): Managed directly by the OS kernel. Blocking one KLT lets others run, and KLTs scale across multiple CPU cores. Slight downside: creation and context switching require kernel mode transitions.',
          'Models: Many-to-One (multiple ULTs on 1 KLT — no true parallelism, blocking stops all). One-to-One (1 ULT = 1 KLT, Linux/Windows — great parallelism, slight overhead). Many-to-Many (m ULTs multiplexed over k KLTs — balances flexibility and overhead).',
          'Critical Section (CS) Requirements: (1) Mutual Exclusion — at most one thread inside CS at a time. (2) Progress — if no thread is in CS and some want to enter, only threads NOT in remainder section decide who enters next, and selection cannot be postponed indefinitely. (3) Bounded Waiting — a finite upper bound exists on how many times others can enter CS after a thread requests entry.',
        ],
        level3Gate: [
          'GATE Classic Trap: Checking Progress vs Mutual Exclusion. If Thread 0 strictly alternates turns (`turn == 0`), Mutual Exclusion holds and Bounded Waiting holds, BUT Progress fails when Thread 0 sits idle in the remainder section while Thread 1 wants to enter twice in a row!',
          'Memory Sharing Check: Remember threads share the SAME global variable address space, so a race condition happens whenever ≥2 threads access a shared variable and at least one writes without synchronization.',
        ],
        workedExample: {
          title: 'What Is Shared Between Two Threads of the Same Process?',
          problem:
            'A process spawns threads T1 and T2. Classify each item as SHARED or PRIVATE: (a) Heap allocations, (b) Local function variables, (c) Global variables, (d) Program Counter, (e) Open file descriptors.',
          steps: [
            '(a) Heap → SHARED (malloc memory is visible to all threads).',
            '(b) Local variables → PRIVATE (live on each thread’s own Stack).',
            '(c) Global variables → SHARED (live in Data/BSS segment).',
            '(d) Program Counter → PRIVATE (each thread tracks its own next instruction).',
            '(e) Open file descriptors → SHARED (part of the process table).',
          ],
          answer: 'Shared: Heap, Globals, Open FDs. Private: Local variables (Stack), Program Counter, Registers.',
        },
        formulas: [
          {
            label: 'Amdahl’s Law (Parallel Speedup)',
            expression: 'Speedup = 1 / ((1 − P) + P / N)',
            meaning: 'P = parallelizable fraction of work; N = number of CPU cores.',
          },
        ],
        gateRelevance:
          'Shared vs private thread state, ULT blocking behavior, and testing whether a given software protocol satisfies Mutual Exclusion / Progress / Bounded Waiting are staple GATE MCQs/MSQs.',
        commonMistakes: [
          'Saying threads share their Stack — NEVER! Each thread has its own stack.',
          'Confusing Concurrency (structure/interleaving) with Parallelism (simultaneous hardware execution).',
          'Forgetting the exact definition of Progress: a process in its remainder section must NOT block another waiting process.',
        ],
        quickSummary: [
          'Private per thread: Stack, Registers, PC, Thread ID.',
          'Shared across threads: Code, Data, BSS, Heap, Open files, Signals.',
          'Critical Section must satisfy Mutual Exclusion, Progress, and Bounded Waiting.',
        ],
        linkedLab: 'sync',
        miniQuiz: [
          {
            question: 'Which multithreading model suffers from blocking the ENTIRE process when a single thread issues a blocking system call?',
            options: ['One-to-One', 'Many-to-One', 'Many-to-Many', 'Hybrid Two-Level'],
            correctIndex: 1,
            explanation: 'In Many-to-One, the kernel only sees a single kernel thread, so blocking it stalls every user thread mapped onto it.',
          },
          {
            question: 'Which of the following is NOT shared by threads belonging to the same process?',
            options: ['Global variables', 'Heap segment', 'Stack segment', 'Open file table'],
            correctIndex: 2,
            explanation: 'Every thread requires its own private call stack so concurrent function calls do not corrupt each other.',
          },
        ],
      },
    ],
  },
  {
    id: 'm4',
    number: 4,
    title: 'Process Synchronization',
    shortTitle: 'Synchronization',
    tagline: 'Precision timing between racing threads — semaphores, mutexes, and classical puzzles.',
    tier: 'official',
    weightage: '4–6 marks',
    quoteIndex: 3,
    lessons: [
      {
        id: 'm4-sync-primitives',
        moduleId: 'm4',
        order: 1,
        title: 'Race Conditions, Atomic Ops, Mutex, Spinlocks, Semaphores & Monitors',
        tier: 'official',
        readMinutes: 16,
        introduction:
          'When two threads update a shared bank balance or counter at the same time, the final result can depend on the exact millisecond they interleaved. Synchronization primitives make critical sections orderly, safe, and predictable.',
        whyItMatters:
          'Counting semaphore arithmetic and concurrent increment/decrement puzzles are among the highest-yield GATE CSE questions every single year.',
        prerequisites: ['Threads, race conditions, and the three Critical Section requirements.'],
        analogy:
          'A Mutex is a single bathroom key — you lock it when entering and only YOU can unlock it when leaving. A Counting Semaphore with value k is a parking lot counter displaying k free spots — cars take a spot with wait() and return it with signal().',
        subtopicsCovered: [
          'Why synchronization is needed & Race condition interleaving',
          'Atomic hardware instructions (Test-and-Set, Compare-and-Swap)',
          'Mutex locks & Spinlocks (busy waiting vs blocking)',
          'Binary vs Counting Semaphores',
          'wait() / P() and signal() / V() operations',
          'Monitors & Condition Variables',
        ],
        level1Beginner: [
          'Even a single line like `count++` is actually 3 machine instructions: LOAD count, ADD 1, STORE count. If two threads interleave those 3 steps, one increment gets silently erased!',
          'A Semaphore S is a protected integer variable accessed only through two indivisible (atomic) operations: `wait(S)` (decrements S, blocks if unavailable) and `signal(S)` (increments S, wakes a waiting process).',
          'A Spinlock loops continuously checking a lock (busy waiting) — wasteful on 1 core, awesome on multi-core when the lock is held for just nanoseconds.',
        ],
        level2Technical: [
          'Counting Semaphore Sign Interpretation (Blocking Definition): `S.value--; if (S.value < 0) block();`. So if `S = 3`, 3 resources are available. If `S = −4`, 4 processes are currently blocked waiting on S!',
          'Mutex vs Binary Semaphore: A Mutex enforces ownership — only the thread that locked it may unlock it. A Binary Semaphore can be signaled by a DIFFERENT thread (great for ordering events like "T1 must finish before T2 starts").',
          'Monitors: High-level programming construct guaranteeing only ONE process is active inside the monitor at a time. Uses condition variables (`x.wait()`, `x.signal()`) where `x.signal()` does nothing if nobody is waiting (unlike semaphore `signal()`, which always increments S!).',
          'Peterson’s Solution: Classic 2-process software solution using `flag[2]` and `turn`. Satisfies Mutual Exclusion, Progress, and Bounded Waiting under sequential consistency.',
        ],
        level3Gate: [
          'GATE Counting Semaphore Trick: Initial value = X, total wait (P) operations = W, total signal (V) operations = V. Final semaphore value = `X − W + V`. If negative, `|final|` is the number of blocked processes.',
          'Maximum & Minimum Concurrent Value Puzzle (e.g., two processes incrementing shared x n times each): Minimum final value of x is often 2 (classic interleaving trick!), maximum is 2n.',
          'Precedence Graph with Semaphores: To force A → B, initialize `S = 0`. Put `signal(S)` right after A, and `wait(S)` right before B.',
        ],
        workedExample: {
          title: 'Counting Semaphore Arithmetic',
          problem:
            'A counting semaphore is initialized to 7. Then 20 P (wait) operations and 15 V (signal) operations are executed. What is the final value of the semaphore?',
          steps: [
            'Step 1: Initial value S = 7.',
            'Step 2: Each P() subtracts 1 → 20 × (−1) = −20.',
            'Step 3: Each V() adds 1 → 15 × (+1) = +15.',
            'Step 4: Final value = 7 − 20 + 15 = +2.',
          ],
          answer: '+2 (2 units available, 0 processes blocked).',
        },
        formulas: [
          {
            label: 'Counting Semaphore Final Value',
            expression: 'S_final = S_init − (#P) + (#V)',
            meaning: 'If S_final < 0, then |S_final| processes are waiting in S’s queue.',
          },
          {
            label: 'Semaphore Queue Size',
            expression: 'Waiting = max(0, −S_value)',
            meaning: 'Under standard blocking semaphore implementation.',
          },
        ],
        pseudocode: `wait(Semaphore S) {          // Atomic P()
  S.value--;
  if (S.value < 0) {
    enqueue(current_process, S.queue);
    sleep();
  }
}

signal(Semaphore S) {        // Atomic V()
  S.value++;
  if (S.value <= 0) {
    P = dequeue(S.queue);
    wakeup(P);
  }
}`,
        gateRelevance:
          'Very high! Expect both semaphore arithmetic questions AND analyzing tricky pseudocode snippets asking "can both P1 and P2 enter CS?" or "what is the max number of processes allowed in CS?"',
        commonMistakes: [
          'Forgetting the difference between Monitor condition variables (signal is lost if no waiter) and Semaphores (signal persists as +1).',
          'Reversing `wait(mutex)` and `wait(empty)` in Producer-Consumer → causes instant deadlock!',
          'Thinking Peterson’s algorithm works automatically on modern out-of-order CPUs without memory barriers.',
        ],
        quickSummary: [
          'Mutex has ownership; binary semaphore can signal across threads.',
          'S = 7, 20 P, 15 V → S = 2.',
          'Negative S means |S| blocked processes.',
          'Precedence A → B: S = 0, A calls signal(S), B calls wait(S).',
        ],
        linkedLab: 'sync',
        miniQuiz: [
          {
            question: 'A counting semaphore starts at 10. After 16 wait() and 4 signal() operations, how many processes are blocked?',
            options: ['0', '2', '4', '6'],
            correctIndex: 1,
            explanation: 'Final value = 10 − 16 + 4 = −2, meaning 2 processes are blocked in the semaphore queue.',
          },
        ],
      },
      {
        id: 'm4-classical-problems',
        moduleId: 'm4',
        order: 2,
        title: 'Classical Problems: Producer-Consumer, Readers-Writers, Dining Philosophers & Sleeping Barber',
        tier: 'official',
        readMinutes: 16,
        introduction:
          'Four legendary synchronization problems capture almost every real-world concurrency trap — bounded buffers, shared-read vs exclusive-write data, circular resource acquisition, and queue wakeups.',
        whyItMatters:
          'GATE directly tests the semaphore ordering, initial values, deadlock conditions, and starvation behavior of all four classical problems.',
        prerequisites: ['Semaphores, mutex locks, wait() and signal().'],
        analogy:
          'Producer-Consumer is a bakery conveyor belt with N trays. Dining Philosophers is 5 thinkers around a round table needing 2 chopsticks each — if everyone grabs their left chopstick simultaneously, everyone starves politely forever!',
        subtopicsCovered: [
          'Producer-Consumer / Bounded Buffer Problem (mutex, empty=N, full=0)',
          'Readers-Writers Problem (First & Second variants, starvation risk)',
          'Dining Philosophers Problem (deadlock + 3 prevention fixes)',
          'Sleeping Barber Problem (waiting chairs, barber wakeup)',
        ],
        level1Beginner: [
          'Producer-Consumer uses 3 semaphores: `mutex = 1` (protects buffer access), `empty = N` (free slots), and `full = 0` (filled items).',
          'Readers-Writers lets ANY number of readers read together simultaneously, while a writer requires completely exclusive access.',
          'Dining Philosophers has 5 philosophers and 5 chopsticks. Deadlock happens if every philosopher holds their left chopstick and waits forever for their right.',
        ],
        level2Technical: [
          'Producer-Consumer Deadlock Trap: Producer must call `wait(empty)` BEFORE `wait(mutex)`. If reversed (`wait(mutex)` then `wait(empty)`), when the buffer is full the producer holds `mutex` and sleeps on `empty`, blocking the consumer from ever freeing a slot → DEADLOCK!',
          'Readers-Writers (Reader-Preference): First reader locks `wrt` (so writers wait while readers flow in); last reader unlocks `wrt`. Uses `mutex` to protect `read_count`. Multiple readers enter concurrently, so writers can starve!',
          'Dining Philosophers Deadlock Fixes: (1) Allow at most 4 philosophers at the table (`room = 4`). (2) Pick both chopsticks atomically inside a mutex. (3) Asymmetric ordering: odd philosophers pick left-then-right, even pick right-then-left (breaks circular wait).',
          'Sleeping Barber: Uses `customers = 0`, `barber = 0`, `mutex = 1`, and `freeSeats = N`. Barber sleeps when `customers == 0`; arriving customer checks `freeSeats`, leaves if 0, otherwise increments/decrements seats and signals `customers`.',
        ],
        level3Gate: [
          'Verify Dining Philosophers with N chopsticks: Maximum number of philosophers who can eat simultaneously = `⌊N / 2⌋`.',
          'Check Reader-Writer Lock edge case: If `wait(mutex)` is forgotten around `read_count++`, two readers can race so the last reader forgets to release `wrt` (permanent writer starvation) or two readers both lock `wrt` (deadlock).',
        ],
        workedExample: {
          title: 'Tracing Deadlock in Producer-Consumer',
          problem:
            'Buffer size N = 2 is currently FULL. Producer executes `wait(mutex); wait(empty);` instead of `wait(empty); wait(mutex);`. Trace what happens next.',
          steps: [
            'Step 1: Initially `full = 2, empty = 0, mutex = 1`.',
            'Step 2: Producer calls `wait(mutex)` → succeeds! `mutex` becomes 0.',
            'Step 3: Producer calls `wait(empty)` → `empty` becomes −1 → Producer blocks HOLDING `mutex`!',
            'Step 4: Consumer tries to run `wait(full); wait(mutex);` → `full` becomes 1, then Consumer blocks on `mutex`!',
            'Step 5: Producer waits for Consumer to signal `empty`; Consumer waits for Producer to signal `mutex`. DEADLOCK!',
          ],
          answer: 'Circular deadlock occurs because the lock (mutex) was acquired before the resource-count semaphore (empty).',
        },
        formulas: [
          {
            label: 'Dining Philosophers Max Simultaneous Eaters',
            expression: 'Max Eaters = ⌊N / 2⌋',
            meaning: 'For N philosophers and N single-instance chopsticks in a ring.',
          },
        ],
        pseudocode: `// Correct Producer (Deadlock-Free)
wait(empty);
wait(mutex);
  add_item_to_buffer();
signal(mutex);
signal(full);

// Correct Consumer (Deadlock-Free)
wait(full);
wait(mutex);
  remove_item_from_buffer();
signal(mutex);
signal(empty);`,
        gateRelevance:
          'Swapping `wait(empty)` and `wait(mutex)` is one of the most repeated GATE interview & MCQ traps of all time.',
        commonMistakes: [
          'Initializing `full = N` instead of `empty = N` in Producer-Consumer.',
          'Thinking standard Readers-Writers prevents writer starvation (first variant favors readers and can starve writers).',
        ],
        quickSummary: [
          'Producer-Consumer: always wait(empty/full) BEFORE wait(mutex).',
          'Readers-Writers: concurrent readers OK; exclusive writer; reader-preference can starve writers.',
          'Dining Philosophers fixes: N−1 seats, atomic pick, or asymmetric chopstick order.',
        ],
        linkedLab: 'sync',
        miniQuiz: [
          {
            question: 'In a ring of 7 philosophers with 7 chopsticks, what is the maximum number of philosophers who can eat simultaneously?',
            options: ['2', '3', '4', '7'],
            correctIndex: 1,
            explanation: 'Each eating philosopher needs 2 adjacent chopsticks, so ⌊7 / 2⌋ = 3 philosophers can eat concurrently.',
          },
        ],
      },
    ],
  },
  {
    id: 'm5',
    number: 5,
    title: 'Deadlocks',
    shortTitle: 'Deadlocks',
    tagline: 'Four stubborn conditions lock the world — learn how to spot, avoid, and shatter them.',
    tier: 'official',
    weightage: '3–5 marks',
    quoteIndex: 4,
    lessons: [
      {
        id: 'm5-deadlocks-banker',
        moduleId: 'm5',
        order: 1,
        title: 'Coffman Conditions, RAG, Prevention, Avoidance & Banker’s Algorithm',
        tier: 'official',
        readMinutes: 18,
        introduction:
          'A deadlock is a permanent stalemate where a set of processes are each holding a resource and waiting forever for another resource held by someone else in the same set.',
        whyItMatters:
          'Guaranteed numericals! GATE loves the minimum-resources formula for deadlock-free systems, RAG cycle interpretation, and Banker’s safe-sequence calculations.',
        prerequisites: ['Processes and basic resource allocation concepts.'],
        analogy:
          'Four cars enter a narrow 4-way intersection from all directions and each refuses to reverse. Nobody can move forward until someone backs up. That is deadlock.',
        subtopicsCovered: [
          'Four necessary (Coffman) conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait',
          'Resource Allocation Graph (RAG): Single vs Multi-instance resources',
          'Deadlock Prevention (breaking any 1 of the 4 conditions)',
          'Deadlock Avoidance: Safe state, Unsafe state, Safe sequence',
          'Banker’s Algorithm & Resource Request Algorithm',
          'Deadlock Detection (Wait-For Graph) & Recovery (termination / rollback)',
          'Deadlock vs Starvation vs Livelock',
        ],
        level1Beginner: [
          'Deadlock can happen ONLY when ALL 4 Coffman conditions hold at once: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait. Break even ONE condition and deadlock is impossible!',
          'A Safe State guarantees there is at least one ordering (safe sequence) in which every process can get its max needed resources and finish without deadlocking.',
          'Important: Unsafe ≠ Deadlocked! Every deadlocked state is unsafe, but an unsafe state only means deadlock MIGHT happen if everyone demands max resources.',
        ],
        level2Technical: [
          'RAG Rules: If every resource type has ONLY 1 instance, a cycle is BOTH necessary and sufficient for deadlock. If resource types have multiple instances, a cycle is NECESSARY, NOT sufficient (another instance might finish and break the cycle).',
          'Banker’s Algorithm Matrices: Need[i][j] = Max[i][j] − Allocation[i][j]. Find an unfinished process i where Need[i] ≤ Work (Available). Pretend it runs to completion: Work += Allocation[i], mark Finish[i] = true. Repeat until all finish (SAFE) or none qualify (UNSAFE).',
          'Deadlock Prevention Tactics: Enforce global resource numbering (breaks Circular Wait); request all resources upfront (breaks Hold & Wait, low utilization); allow preemption (works for CPU/memory, hard for printers).',
          'Deadlock vs Starvation vs Livelock: Deadlock = stuck forever waiting. Starvation = kept waiting indefinitely while others proceed (solvable via aging). Livelock = processes actively change states responding to each other but make zero useful progress.',
        ],
        level3Gate: [
          'GATE Golden Formula — Minimum Resources to Guarantee No Deadlock: Suppose n processes each need at most k identical instances of resource R. Worst case: every process holds (k−1) instances → `n(k−1)` held! Adding just 1 more lets one finish and cascade the rest: `R_min = n(k − 1) + 1`.',
          'Generalized Form (different max needs k₁, k₂, …, kₙ): `R_min = Σ(kᵢ − 1) + 1`.',
          'Wait-For Graph (WFG): Collapse resource nodes from a single-instance RAG. Cycle detection runs in O(V + E) using DFS.',
        ],
        workedExample: {
          title: 'Deadlock-Free Minimum Resource Calculation',
          problem:
            'A system has 3 processes P1, P2, P3 with maximum demands of 3, 4, and 5 units of resource R respectively. What is the minimum number of units of R needed to guarantee deadlock can NEVER occur?',
          steps: [
            'Step 1: Worst-case near-deadlock holds 1 fewer than each process’s maximum.',
            'Step 2: P1 holds (3 − 1) = 2, P2 holds (4 − 1) = 3, P3 holds (5 − 1) = 4.',
            'Step 3: Total held in near-deadlock = 2 + 3 + 4 = 9 units.',
            'Step 4: Add 1 extra unit so at least one process can finish and release all its resources: 9 + 1 = 10 units.',
          ],
          answer: '10 units minimum.',
        },
        formulas: [
          {
            label: 'Need Matrix (Banker’s Algorithm)',
            expression: 'Need[i] = Max[i] − Allocation[i]',
            meaning: 'Remaining resources process i may still request.',
          },
          {
            label: 'Min Resources (No Deadlock, Identical Max)',
            expression: 'R_min = n · (k − 1) + 1',
            meaning: 'n processes each needing at most k units of the same resource type.',
          },
          {
            label: 'Min Resources (Distinct Max Needs)',
            expression: 'R_min = Σ (kᵢ − 1) + 1',
            meaning: 'Guarantees at least one process can always reach its max need.',
          },
        ],
        gateRelevance:
          'One of the easiest guaranteed scoring zones in GATE CSE — master the R_min formula, single vs multi-instance RAG cycle rules, and Banker’s Need matrix check.',
        commonMistakes: [
          'Claiming a cycle in ANY RAG always means deadlock (FALSE for multi-instance resources!).',
          'Thinking every Unsafe state is already deadlocked (FALSE — Unsafe means deadlock is possible, not certain).',
          'Using Max instead of Need when checking `≤ Available` in Banker’s Algorithm.',
        ],
        quickSummary: [
          '4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, Circular Wait.',
          'Single-instance RAG cycle ⇔ Deadlock. Multi-instance cycle ⇒ possible deadlock.',
          'R_min = Σ(kᵢ − 1) + 1 guarantees zero deadlock.',
          'Safe ⊂ ¬Deadlock; Unsafe ⊇ Deadlock.',
        ],
        linkedLab: 'banker',
        miniQuiz: [
          {
            question: 'Four processes each require at most 3 units of resource R. What is the minimum number of units of R needed to guarantee no deadlock?',
            options: ['8', '9', '10', '12'],
            correctIndex: 1,
            explanation: 'R_min = n(k − 1) + 1 = 4(3 − 1) + 1 = 4(2) + 1 = 9.',
          },
          {
            question: 'In a Resource Allocation Graph with multiple instances per resource type, a cycle indicates:',
            options: [
              'Certain deadlock',
              'Possible deadlock (necessary, not sufficient)',
              'No deadlock ever',
              'Safe state',
            ],
            correctIndex: 1,
            explanation: 'With multiple instances, another process outside the cycle might release an instance and break the wait.',
          },
        ],
      },
    ],
  },
];
