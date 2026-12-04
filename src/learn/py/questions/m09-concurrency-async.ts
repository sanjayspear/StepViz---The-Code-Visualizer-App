// Senior Interview Challenge, Module 9: Concurrency and async. Content only. Every snippet and every check runs
// with real CPython 3.12+ in tests/learnpy-questions.spec.ts; outputs are fixed by structure (joins, awaits,
// clear time gaps), never by luck.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'concurrency-async', lesson });

export const CONCURRENCY_ASYNC_QUESTIONS: PyQuestion[] = [
  {
    id: 'm09-q01',
    module: 9,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['GIL', 'threads', 'processes', 'CPU-bound'],
    prompt: 'An image-resizing service written in pure Python uses 8 threads on an 8-core machine, yet only one core is busy. What is the right change?',
    options: [
      'Use 64 threads so the scheduler spreads them out.',
      'Switch to asyncio, which runs coroutines on all cores.',
      'Use a process pool (ProcessPoolExecutor), or a library that does the work in C and releases the GIL: with the GIL, threads run Python code one at a time.',
      'Add `time.sleep(0)` in the loop to let other threads run.',
    ],
    answer: 2,
    explain: [
      'More threads still share one GIL; you add switching overhead, not parallelism.',
      'asyncio runs on one thread; it overlaps waiting, not computing.',
      'Right. CPU-bound Python needs processes (each with its own GIL) or native code such as Pillow or NumPy that releases the GIL. Free-threaded builds (3.13+) are optional and not the default.',
      'Yielding the GIL more often does not make two threads compute at once.',
    ],
    lesson: L(2),
    checks: [],
  },
  {
    id: 'm09-q02',
    module: 9,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['race condition', 'locks', 'threads'],
    prompt: 'Four threads each deposit 1 into a shared balance, yet the final balance is 1. The read and write are separated by a short wait (like a database round trip). What is the bug?',
    code: `import threading, time

balance = {'v': 0}

def deposit():
    v = balance['v']
    time.sleep(0.02)
    balance['v'] = v + 1

threads = [threading.Thread(target=deposit) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(balance['v'])`,
    codeOutput: '1\n',
    options: [
      'A race: every thread reads 0 before any writes, so each writes 1 and three updates are lost. Make read-modify-write one critical section with a `threading.Lock`, or do the update atomically in the database.',
      'join() runs the threads one after another, so only the last one counts.',
      'Dicts are not thread-safe at all, so the value is random.',
      'time.sleep cancels the other threads.',
    ],
    answer: 0,
    explain: [
      'Right. The GIL protects the dict\'s internals, not your logic. Holding a lock across the read and the write (or `UPDATE ... SET v = v + 1`) makes the update indivisible.',
      'join only waits; all four threads ran at the same time.',
      'Single dict operations are safe under the GIL; the bug is the gap between two of them.',
      'sleep pauses only the calling thread.',
    ],
    lesson: L(2),
    checks: [{ code: "import threading, time\nbalance = {'v': 0}\nlock = threading.Lock()\ndef deposit():\n    with lock:\n        v = balance['v']\n        time.sleep(0.02)\n        balance['v'] = v + 1\nts = [threading.Thread(target=deposit) for _ in range(4)]\nfor t in ts:\n    t.start()\nfor t in ts:\n    t.join()\nprint(balance['v'])", output: '4\n', shows: 'with the lock, every deposit counts' }],
  },
  {
    id: 'm09-q03',
    module: 9,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['asyncio', 'gather', 'ordering'],
    prompt: 'What does this print?',
    code: `import asyncio

async def fetch(name, delay):
    await asyncio.sleep(delay)
    print(name, 'done')
    return name

async def main():
    return await asyncio.gather(fetch('slow', 0.2), fetch('fast', 0))

print(asyncio.run(main()))`,
    codeOutput: "fast done\nslow done\n['slow', 'fast']\n",
    options: [
      "`slow done`, `fast done`, `['slow', 'fast']`: gather runs them one after another.",
      "`fast done`, `slow done`, `['fast', 'slow']`: results come back in finishing order.",
      "`slow done`, `fast done`, `['fast', 'slow']`.",
      "`fast done`, `slow done`, `['slow', 'fast']`: they run together, so fast finishes first, but gather returns results in the order they were passed.",
    ],
    answer: 3,
    explain: [
      'gather runs them concurrently; the fast one does not wait for the slow one.',
      'Finishing order is what `asyncio.as_completed` gives; gather keeps argument order.',
      'Neither the print order nor the result order fits.',
      'Right. Concurrency decides the prints; gather\'s contract decides the result order, so results line up with the inputs.',
    ],
    lesson: L(5),
    checks: [{ code: "import asyncio\nasync def f(n, d):\n    await asyncio.sleep(d)\n    return n\nasync def main():\n    return [await c for c in asyncio.as_completed([f('slow', 0.2), f('fast', 0)])]\nprint(asyncio.run(main()))", output: "['fast', 'slow']\n", shows: 'as_completed gives finishing order' }],
  },
  {
    id: 'm09-q04',
    module: 9,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['asyncio', 'await', 'coroutines'],
    prompt: 'An async handler "saves" the order, but nothing is ever written and no error appears in the response. Why?',
    code: `import asyncio, warnings
warnings.simplefilter('ignore')

saved = []

async def save(order):
    saved.append(order)

async def handler():
    save('order-1')
    return 'ok'

print(asyncio.run(handler()), saved)`,
    codeOutput: 'ok []\n',
    options: [
      'save runs later, after the response is sent.',
      'Calling a coroutine function only creates a coroutine object; without `await` its body never runs (Python only warns "was never awaited"). Write `await save(\'order-1\')`.',
      'asyncio.run cancels coroutines that append to lists.',
      'saved is a global, so the coroutine cannot change it.',
    ],
    answer: 1,
    explain: [
      'Nothing schedules it; the object is simply dropped.',
      'Right. The warning goes to stderr and is easy to miss. Type checkers catch it before it runs: mypy reports `unused-coroutine`, pyright `reportUnusedCoroutine`.',
      'Nothing is cancelled; the body never started.',
      'Appending changes the list in place; no `global` is needed.',
    ],
    lesson: L(4),
    checks: [{ code: "import asyncio\nsaved = []\nasync def save(o):\n    saved.append(o)\nasync def handler():\n    await save('order-1')\nasyncio.run(handler())\nprint(saved)", output: "['order-1']\n", shows: 'with await, it runs' }],
  },
  {
    id: 'm09-q05',
    module: 9,
    difficulty: 'senior',
    kind: 'performance',
    tags: ['asyncio', 'blocking calls', 'to_thread'],
    prompt: 'One slow endpoint makes every other request to an async server wait. The minimal version is below. What is the fix?',
    code: `import asyncio, time

log = []

async def slow_endpoint():
    time.sleep(0.05)
    log.append('slow')

async def other_request():
    log.append('other')

async def main():
    await asyncio.gather(slow_endpoint(), other_request())

asyncio.run(main())
print(log)`,
    codeOutput: "['slow', 'other']\n",
    options: [
      'Add more event loops, one per request.',
      'Raise the server\'s worker count only.',
      '`time.sleep` blocks the one thread the event loop runs on. Use non-blocking calls (`await asyncio.sleep`, an async client), or move blocking work off the loop with `await asyncio.to_thread(...)`.',
      'Mark slow_endpoint with `@asyncio.coroutine`.',
    ],
    answer: 2,
    explain: [
      'One thread can only run one loop; the blocking call would still freeze it.',
      'More workers hide the problem until enough slow calls arrive at once.',
      'Right. In async code every blocking call stalls everyone. to_thread runs it in a worker thread while the loop keeps serving.',
      'That decorator was removed in Python 3.11 and never made blocking calls safe.',
    ],
    lesson: L(6),
    checks: [{ code: "import asyncio, time\nlog = []\nasync def slow_endpoint():\n    await asyncio.to_thread(time.sleep, 0.05)\n    log.append('slow')\nasync def other_request():\n    log.append('other')\nasync def main():\n    await asyncio.gather(slow_endpoint(), other_request())\nasyncio.run(main())\nprint(log)", output: "['other', 'slow']\n", shows: 'to_thread lets the other request run first' }],
  },
  {
    id: 'm09-q06',
    module: 9,
    difficulty: 'staff',
    kind: 'output-prediction',
    tags: ['asyncio', 'create_task', 'fire and forget'],
    prompt: 'A handler starts background work with `create_task` and returns. What does this print?',
    code: `import asyncio

async def job():
    await asyncio.sleep(0.05)
    print('job done')

async def main():
    asyncio.create_task(job())
    print('main done')

asyncio.run(main())`,
    codeOutput: 'main done\n',
    options: [
      '`main done` only: when main returns, asyncio.run cancels the tasks still pending, so job never finishes.',
      '`main done`, then `job done`: asyncio.run waits for every task.',
      '`job done`, then `main done`: tasks run before the code after them.',
      'RuntimeError: a task must be awaited.',
    ],
    answer: 0,
    explain: [
      'Right. Fire-and-forget tasks die with the loop (and can even be garbage-collected early if nobody keeps a reference). Await them, or start them in an `asyncio.TaskGroup`.',
      'asyncio.run waits for main only; leftovers are cancelled.',
      'A new task only starts when the current coroutine awaits something.',
      'Unawaited tasks are allowed; they are just cancelled at the end.',
    ],
    lesson: L(5),
    checks: [{ code: "import asyncio\nasync def job():\n    await asyncio.sleep(0.05)\n    print('job done')\nasync def main():\n    async with asyncio.TaskGroup() as tg:\n        tg.create_task(job())\n    print('main done')\nasyncio.run(main())", output: 'job done\nmain done\n', shows: 'a TaskGroup waits for its tasks' }],
  },
  {
    id: 'm09-q07',
    module: 9,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['ThreadPoolExecutor', 'map', 'error handling'],
    prompt: 'A batch job uses `pool.map` and one bad item stops the whole report. What is the better pattern?',
    code: `from concurrent.futures import ThreadPoolExecutor

def work(n):
    if n == 2:
        raise ValueError('bad 2')
    return n

with ThreadPoolExecutor() as pool:
    try:
        for r in pool.map(work, [1, 2, 3]):
            print(r)
    except ValueError as e:
        print('stopped:', e)`,
    codeOutput: '1\nstopped: bad 2\n',
    options: [
      'Wrap the whole `with` block in a retry loop.',
      'Use processes instead; they do not raise.',
      'Catch Exception inside work and return None for failures.',
      'Submit each item (`pool.submit`) and read each future\'s `result()` in its own try / except (with `as_completed`), so one failure is recorded and the others still count.',
    ],
    answer: 3,
    explain: [
      'Retrying everything repeats the good work and fails again on the same item.',
      'Process pools re-raise worker exceptions the same way.',
      'Silent Nones hide what failed and why.',
      'Right. `map` re-raises the first error while you iterate, and you lose the results after it. Per-future handling keeps every result and every error.',
    ],
    lesson: L(1),
    checks: [{ code: "from concurrent.futures import ThreadPoolExecutor\ndef work(n):\n    if n == 2:\n        raise ValueError('bad 2')\n    return n\nwith ThreadPoolExecutor() as pool:\n    futures = {n: pool.submit(work, n) for n in [1, 2, 3]}\nfor n, f in futures.items():\n    try:\n        print(n, f.result())\n    except ValueError as e:\n        print(n, 'failed:', e)", output: '1 1\n2 failed: bad 2\n3 3\n', shows: 'per-future handling keeps item 3' }],
  },
  {
    id: 'm09-q08',
    module: 9,
    difficulty: 'senior',
    kind: 'output-prediction',
    tags: ['asyncio.timeout', 'cancellation'],
    prompt: 'A call to a slow service is wrapped in a timeout. What does this print?',
    code: `import asyncio

async def slow_service():
    await asyncio.sleep(1)
    return 'data'

async def main():
    try:
        async with asyncio.timeout(0.05):
            return await slow_service()
    except TimeoutError:
        return 'gave up'

print(asyncio.run(main()))`,
    codeOutput: 'gave up\n',
    options: [
      '`data`: timeouts only apply to network sockets.',
      '`gave up`: after 0.05 seconds the awaited work is cancelled and the block raises TimeoutError, which is caught.',
      'CancelledError escapes and crashes the program.',
      '`None`: the timeout returns None.',
    ],
    answer: 1,
    explain: [
      'asyncio.timeout applies to whatever is awaited inside the block.',
      'Right. `asyncio.timeout` (3.11+) cancels the inner await and turns the cancellation into TimeoutError at the block\'s edge. Always bound calls to other services.',
      'The cancellation is converted to TimeoutError at the timeout block.',
      'The timeout raises; it does not return a value.',
    ],
    lesson: L(5),
    checks: [{ code: 'import asyncio\nasync def main():\n    try:\n        await asyncio.wait_for(asyncio.sleep(1), timeout=0.05)\n    except TimeoutError:\n        print("wait_for also raises TimeoutError")\nasyncio.run(main())', output: 'wait_for also raises TimeoutError\n', shows: 'wait_for behaves the same way' }],
  },
  {
    id: 'm09-q09',
    module: 9,
    difficulty: 'staff',
    kind: 'trade-off',
    tags: ['asyncio', 'threads', 'I/O-bound', 'scaling'],
    prompt: 'A crawler must keep 10,000 HTTP requests in flight at once, each mostly waiting on the network. Which model fits best?',
    options: [
      '10,000 OS threads, one per request.',
      'A process pool with 10,000 processes.',
      'asyncio with an async HTTP client and a semaphore to cap concurrency: thousands of waiting coroutines cost little memory and one thread.',
      'A plain loop with `requests.get`, one request at a time.',
    ],
    answer: 2,
    explain: [
      'Each thread reserves its own stack and the OS scheduler struggles at that scale.',
      'Processes are far heavier still and only help CPU-bound work.',
      'Right. Waiting is what asyncio is built for; `asyncio.Semaphore(200)` (or a client\'s connection limit) keeps you polite to servers.',
      'Sequential requests leave the network idle almost all the time.',
    ],
    lesson: L(4),
    checks: [],
  },
  {
    id: 'm09-q10',
    module: 9,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['Lock', 'RLock', 'deadlock'],
    prompt: 'A thread-safe cache method calls another method that takes the same lock, and the program hangs. The check uses a timeout so it cannot hang. Why, and what fixes it?',
    code: `import threading

lock = threading.Lock()
lock.acquire()
again = lock.acquire(timeout=0.05)
print('got it again' if again else 'would deadlock')`,
    codeOutput: 'would deadlock\n',
    options: [
      'A `Lock` cannot be taken twice, even by the thread that holds it, so the inner call waits for ever. Use `threading.RLock` (re-entrant), or restructure so only the outer method takes the lock.',
      'Locks expire after 50 milliseconds.',
      'The GIL blocks the second acquire.',
      'acquire must be called through `with`, never directly.',
    ],
    answer: 0,
    explain: [
      'Right. An RLock counts acquisitions by the owning thread. Often cleaner: a private `_unlocked` helper that assumes the lock is held.',
      'Locks never expire; the timeout here is only so the check finishes.',
      'The GIL is released while waiting on a lock; the lock itself is the problem.',
      'Calling acquire directly is allowed; `with` just guarantees release.',
    ],
    lesson: L(2),
    checks: [{ code: 'import threading\nlock = threading.RLock()\nlock.acquire()\nprint(lock.acquire(timeout=0.05))', output: 'True\n', shows: 'an RLock can be taken again by its owner' }],
  },
];
