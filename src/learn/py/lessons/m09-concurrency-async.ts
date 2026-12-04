// Module 9: Concurrency and async. Content only: edit the words freely. Threads, processes and asyncio timing
// cannot run in StepViz's browser tracer (Pyodide has no threads), so these lessons' steps are written by hand;
// real CPython runs every lesson and mistake, with outputs chosen to be the same on every run
// (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const CONCURRENCY_ASYNC: PyModuleLessons = {
  slug: 'concurrency-async',
  interview:
    'Expect questions on the GIL, threads versus processes versus asyncio, race conditions and locks, blocking calls inside async code, and `gather` versus tasks. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'Threads',
      title: 'Threads and thread pools',
      plain: [
        'A thread is a second line of work inside the same program, sharing its memory. Threads help when the program spends its time waiting: on the network, a disk or a database.',
        '`concurrent.futures.ThreadPoolExecutor` runs functions on a pool of threads. `pool.map(fn, items)` gives the results back in the order of the items, whatever order they finished in.',
        'Use `with ThreadPoolExecutor(...) as pool:` so the program waits for every thread to finish at the end of the block.',
        'StepViz cannot run threads in the browser, so these steps are written by hand; the tests run the code with real Python.',
      ],
      comparison: {
        title: 'a restaurant with several waiters',
        text: 'One waiter would take an order, wait at the kitchen, deliver, then take the next. With four waiters, while one waits at the kitchen others take orders. The kitchen (the CPU) is not faster; less time is spent standing around.',
      },
      code: `from concurrent.futures import ThreadPoolExecutor
import time

def fetch(n):
    time.sleep(0.05)  # waiting, like a network call
    return n * 10

start = time.perf_counter()
with ThreadPoolExecutor(max_workers=4) as pool:
    results = list(pool.map(fetch, [1, 2, 3, 4]))
fast = time.perf_counter() - start < 0.15
print(results, fast)`,
      output: '[10, 20, 30, 40] True\n',
      runs: false,
      steps: [
        { line: 4, text: 'fetch stands in for a network call: it mostly waits.', boxes: [] },
        { line: 9, text: 'A pool of 4 threads is ready. The `with` block will wait for all of them at its end.', boxes: [] },
        { line: 10, text: 'Each of the 4 calls runs on its own thread, so the four 0.05-second waits overlap instead of adding up to 0.2 seconds. `map` gives the results in the order of the inputs.', boxes: [{ name: 'results', value: '[10, 20, 30, 40]', kind: 'value' }] },
        { line: 11, text: 'All four together took about one wait, well under 0.15 seconds.', boxes: [{ name: 'fast', value: 'True', kind: 'value' }] },
        { line: 12, text: 'The results print in input order.', boxes: [{ name: 'output', value: '[10, 20, 30, 40] True', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Starting threads and not waiting for them',
          why: 'Without `join` (or a `with` pool), the main code carries on before the threads finish and reads half-done results.',
          context: 'import threading, time\nresults = []\ndef work():\n    time.sleep(0.05)\n    results.append(1)',
          avoid: 't = threading.Thread(target=work)\nt.start()\nprint(results)',
          avoidOutput: '[]\n',
          better: 't = threading.Thread(target=work)\nt.start()\nt.join()\nprint(results)',
          betterOutput: '[1]\n',
        },
        {
          title: 'Losing exceptions raised in a pool',
          why: 'An exception in a submitted task is stored in its future. Nothing reports it unless you call `result()`.',
          context: 'from concurrent.futures import ThreadPoolExecutor\ndef boom():\n    raise ValueError("bad")',
          avoid: 'with ThreadPoolExecutor() as pool:\n    pool.submit(boom)\nprint("looked fine")',
          avoidOutput: 'looked fine\n',
          better: 'with ThreadPoolExecutor() as pool:\n    future = pool.submit(boom)\ntry:\n    future.result()\nexcept ValueError as e:\n    print("caught", e)',
          betterOutput: 'caught bad\n',
        },
      ],
      recap: [
        'Threads share memory and suit waiting (I/O-bound) work.',
        '`ThreadPoolExecutor.map` keeps the input order.',
        'Always wait for threads: `join` or a `with` pool.',
        'Call `future.result()` to see a task\'s exception.',
      ],
    },
    {
      tab: 'The GIL',
      title: 'The GIL, race conditions and locks',
      plain: [
        'In CPython, the global interpreter lock (GIL) lets only one thread run Python code at a time. Threads still overlap their waiting, but pure-Python number crunching on four threads is no faster than on one.',
        'Python 3.13 added an optional "free-threaded" build without the GIL; the usual build still has it. Plan for the GIL unless you know otherwise.',
        'The GIL does not make your code safe: `counter += 1` is several steps (read, add, write), and a thread can be switched out in between, so updates can be lost. That is a race condition.',
        'Protect shared data with a `threading.Lock` (`with lock:`), or avoid sharing: give each thread its own data and combine the results at the end.',
      ],
      comparison: {
        title: 'one microphone on a panel',
        text: 'Four speakers share one microphone (the GIL): only one talks at a time, though others can think meanwhile. And if two people update the same whiteboard total, one may wipe out the other\'s change unless they take turns with the pen (a lock).',
      },
      code: `import threading

count = 0
lock = threading.Lock()

def add_many():
    global count
    for _ in range(10_000):
        with lock:
            count += 1

threads = [threading.Thread(target=add_many) for _ in range(4)]
for t in threads:
    t.start()
for t in threads:
    t.join()
print(count)`,
      output: '40000\n',
      runs: false,
      steps: [
        { line: 4, text: 'One lock guards the shared count.', boxes: [] },
        { line: 10, text: '`count += 1` reads, adds and writes. Holding the lock means no other thread can step in between those parts.', boxes: [] },
        { line: 14, text: 'Four threads start; the GIL lets one run Python code at a time, switching between them.', boxes: [] },
        { line: 16, text: '`join` waits until each thread has finished its 10,000 additions.', boxes: [] },
        { line: 17, text: 'With the lock, no update was lost: 4 × 10,000.', boxes: [{ name: 'output', value: '40000', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Read, then write back, with a gap in between',
          why: 'A thread that reads a shared value, pauses, and writes it back overwrites other threads\' changes. Here every thread reads 0 and writes 1, so three updates are lost.',
          context: 'import threading, time\nbalance = {"v": 0}\nlock = threading.Lock()',
          avoid: 'def deposit():\n    v = balance["v"]\n    time.sleep(0.01)\n    balance["v"] = v + 1\n\nts = [threading.Thread(target=deposit) for _ in range(4)]\nfor t in ts: t.start()\nfor t in ts: t.join()\nprint(balance["v"])',
          avoidOutput: '1\n',
          better: 'def deposit():\n    with lock:\n        v = balance["v"]\n        time.sleep(0.01)\n        balance["v"] = v + 1\n\nts = [threading.Thread(target=deposit) for _ in range(4)]\nfor t in ts: t.start()\nfor t in ts: t.join()\nprint(balance["v"])',
          betterOutput: '4\n',
        },
        {
          title: 'Taking two locks in different orders',
          why: 'If one thread takes A then B and another takes B then A, each can wait for the other for ever (a deadlock). Always take locks in one fixed order. The check uses a timeout so it cannot hang.',
          context: 'import threading\na, b = threading.Lock(), threading.Lock()\na.acquire()  # another thread holds a and wants b',
          avoid: 'got = b.acquire() and a.acquire(timeout=0.05)\nprint("deadlock" if not got else "ok")',
          avoidOutput: 'deadlock\n',
          better: 'a.release()\nwith a:\n    with b:\n        print("ok")',
          betterOutput: 'ok\n',
        },
      ],
      recap: [
        'The GIL runs one thread\'s Python code at a time (in the usual build).',
        'Threads help waiting, not CPU-bound Python work.',
        'Shared updates need a lock, or no sharing.',
        'Take several locks in one fixed order.',
      ],
    },
    {
      tab: 'Processes',
      title: 'Processes for CPU-bound work',
      plain: [
        'A process is a separate running Python, with its own memory and its own GIL. Several processes really use several CPU cores, so they speed up heavy calculation.',
        '`ProcessPoolExecutor` works like the thread pool, but each task\'s arguments and result are pickled (copied) between processes, so keep them small and the work per task big.',
        'The code that starts processes must sit under `if __name__ == \'__main__\':`; on Windows and macOS each worker re-imports your file.',
        'This lesson\'s code needs a real file and several processes, so it is only compiled in the tests; the steps are written by hand.',
      ],
      comparison: {
        title: 'separate kitchens',
        text: 'Threads are cooks sharing one stove. Processes are separate kitchens, each with its own stove: really parallel, but ingredients have to be carried between kitchens (pickling), which costs time.',
      },
      code: `from concurrent.futures import ProcessPoolExecutor

def count_primes(limit):
    return sum(all(n % d for d in range(2, int(n ** 0.5) + 1)) for n in range(2, limit))

if __name__ == '__main__':
    with ProcessPoolExecutor() as pool:
        totals = list(pool.map(count_primes, [20_000, 30_000]))
    print(totals)`,
      output: '',
      runs: false,
      steps: [
        { line: 3, text: 'A CPU-bound task: pure calculation, no waiting. Threads would not speed this up because of the GIL.', boxes: [] },
        { line: 6, text: 'Only the main program starts processes; each worker re-imports the file and must not start more.', boxes: [] },
        { line: 8, text: 'Each limit is pickled and sent to a worker process; both run at the same time on different cores, and the results are pickled back.', boxes: [] },
        { line: 9, text: 'The two counts print, in the order of the inputs.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'Using threads for CPU-bound work',
          why: 'Because of the GIL, two threads doing pure calculation take about as long as one doing both. Use processes (or a library that releases the GIL). The check compares the answers, which match; only the time differs.',
          context: 'from concurrent.futures import ThreadPoolExecutor\ndef work(n):\n    return sum(i * i for i in range(n))',
          avoid: 'with ThreadPoolExecutor() as pool:\n    print(list(pool.map(work, [10, 20])))',
          avoidOutput: '[285, 2470]\n',
          better: 'print([work(n) for n in [10, 20]])  # or ProcessPoolExecutor for real parallelism',
          betterOutput: '[285, 2470]\n',
        },
        {
          title: 'Sending something that cannot be pickled',
          why: 'Arguments travel between processes by pickling. Lambdas and open connections cannot be pickled; pass plain data and module-level functions.',
          context: 'import pickle',
          avoid: 'pickle.dumps(lambda x: x)',
          avoidRaises: 'PicklingError',
          better: 'print(len(pickle.dumps({"limit": 20_000})) > 0)',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'Processes have their own GIL: real parallel CPU work.',
        'Arguments and results are pickled; keep them small.',
        'Start pools under `if __name__ == \'__main__\':`.',
        'Threads for waiting, processes for calculating.',
      ],
    },
    {
      tab: 'asyncio',
      title: 'async, await and the event loop',
      plain: [
        '`async def` makes a coroutine function. Calling it runs nothing yet; it gives back a coroutine object, which runs when it is awaited or handed to the event loop.',
        '`await something` pauses this coroutine until `something` is ready, and lets the event loop run other coroutines meanwhile. All of this happens on one thread.',
        '`asyncio.run(main())` starts the event loop, runs `main` to the end, and closes the loop. It is the usual entry point.',
        'asyncio suits programs with many network waits (web servers, crawlers, chat). The steps here are written by hand; the tests run the code with real Python.',
      ],
      comparison: {
        title: 'a chef with several pans',
        text: 'One chef (one thread) puts pasta on to boil, and while it boils (`await`) chops vegetables, then stirs the sauce. Nothing happens faster; the chef just never stands still waiting for a single pan.',
      },
      code: `import asyncio

async def brew(name, minutes):
    print('start', name)
    await asyncio.sleep(minutes / 100)
    print('done', name)
    return name

async def main():
    first = await brew('tea', 1)
    return first

print(asyncio.run(main()))`,
      output: 'start tea\ndone tea\ntea\n',
      runs: false,
      steps: [
        { line: 13, text: '`asyncio.run` starts the event loop and runs main().', boxes: [] },
        { line: 10, text: '`await brew(...)` runs the brew coroutine and pauses main until it finishes.', boxes: [] },
        { line: 4, text: 'brew starts.', boxes: [{ name: 'output', value: 'start tea', kind: 'output' }] },
        { line: 5, text: '`await asyncio.sleep(...)` pauses brew. The event loop could run other coroutines now; here there are none.', boxes: [] },
        { line: 6, text: 'The sleep is over, so brew carries on.', boxes: [{ name: 'output', value: 'done tea', kind: 'output' }] },
        { line: 11, text: 'brew returned `\'tea\'`, and main returns it too.', boxes: [{ name: 'first', value: "'tea'", kind: 'value' }] },
        { line: 13, text: '`asyncio.run` gives back main\'s result and closes the loop.', boxes: [{ name: 'output', value: 'tea', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Calling a coroutine without await',
          why: 'Calling an `async def` function only makes a coroutine object; without `await` its body never runs (Python warns "was never awaited").',
          context: 'import asyncio, warnings\nwarnings.simplefilter("ignore")\nasync def save():\n    print("saved")',
          avoid: 'async def main():\n    save()\n\nasyncio.run(main())',
          avoidOutput: '',
          better: 'async def main():\n    await save()\n\nasyncio.run(main())',
          betterOutput: 'saved\n',
        },
        {
          title: 'Using await outside async def',
          why: '`await` is only allowed inside a coroutine; at the top of a script, start the loop with `asyncio.run`.',
          avoid: 'import asyncio\nawait asyncio.sleep(0)',
          avoidRaises: 'SyntaxError',
          better: 'import asyncio\n\nasync def main():\n    await asyncio.sleep(0)\n    print("ok")\n\nasyncio.run(main())',
          betterOutput: 'ok\n',
        },
      ],
      recap: [
        '`async def` makes coroutines; calling one runs nothing yet.',
        '`await` pauses and lets the event loop run others, on one thread.',
        '`asyncio.run(main())` is the entry point.',
        'asyncio suits many network waits.',
      ],
    },
    {
      tab: 'gather and tasks',
      title: 'Running coroutines together: gather and tasks',
      plain: [
        'Awaiting coroutines one after another runs them one after another. To overlap their waits, start them together: `await asyncio.gather(a(), b())` runs both and gives back their results in the order you listed them.',
        '`asyncio.create_task(coro)` starts a coroutine in the background straight away; await the task later to get its result. Keep a reference to the task, or it may be garbage-collected.',
        'Python 3.11+ has `asyncio.TaskGroup`: tasks started in an `async with` block are all awaited at its end, and if one fails the others are cancelled.',
        '`asyncio.timeout(seconds)` (3.11+) cancels work that takes too long.',
      ],
      comparison: {
        title: 'ordering at several food stalls',
        text: 'Queuing at the pizza stall, then at the drinks stall, takes both waits. Ordering at both and collecting each when ready takes only the longer wait, and `gather` hands you both in the order you ordered.',
      },
      code: `import asyncio, time

async def fetch(name, delay):
    await asyncio.sleep(delay)
    return name

async def main():
    start = time.perf_counter()
    results = await asyncio.gather(fetch('slow', 0.1), fetch('fast', 0.01))
    overlapped = time.perf_counter() - start < 0.2
    async with asyncio.TaskGroup() as tg:
        task = tg.create_task(fetch('grouped', 0))
    return results, overlapped, task.result()

print(asyncio.run(main()))`,
      output: "(['slow', 'fast'], True, 'grouped')\n",
      runs: false,
      steps: [
        { line: 9, text: 'Both fetches start together. fast finishes first, but gather gives the results in the order they were listed.', boxes: [{ name: 'results', value: "['slow', 'fast']", kind: 'value' }] },
        { line: 10, text: 'The two waits overlapped: about 0.1 seconds in all, not 0.11.', boxes: [{ name: 'overlapped', value: 'True', kind: 'value' }] },
        { line: 12, text: 'A task started in a TaskGroup runs in the background...', boxes: [] },
        { line: 13, text: '...and the `async with` block waits for it, so its result is ready here.', boxes: [] },
        { line: 15, text: 'main\'s three values print as a tuple.', boxes: [{ name: 'output', value: "(['slow', 'fast'], True, 'grouped')", kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Awaiting one by one when they could overlap',
          why: 'Each `await` waits for the previous one to finish, so the waits add up. `gather` overlaps them.',
          context: 'import asyncio, time\nasync def wait():\n    await asyncio.sleep(0.05)',
          avoid: 'async def main():\n    t = time.perf_counter()\n    await wait()\n    await wait()\n    await wait()\n    return time.perf_counter() - t > 0.14\n\nprint(asyncio.run(main()))',
          avoidOutput: 'True\n',
          better: 'async def main():\n    t = time.perf_counter()\n    await asyncio.gather(wait(), wait(), wait())\n    return time.perf_counter() - t < 0.12\n\nprint(asyncio.run(main()))',
          betterOutput: 'True\n',
        },
        {
          title: 'One failure losing every result',
          why: 'By default `gather` raises the first exception and you lose the other results. `return_exceptions=True` gives every result, with errors in their places.',
          context: 'import asyncio\nasync def ok():\n    return 1\nasync def bad():\n    raise ValueError("x")',
          avoid: 'async def main():\n    try:\n        return await asyncio.gather(ok(), bad())\n    except ValueError:\n        return "lost everything"\n\nprint(asyncio.run(main()))',
          avoidOutput: 'lost everything\n',
          better: 'async def main():\n    res = await asyncio.gather(ok(), bad(), return_exceptions=True)\n    return [type(r).__name__ for r in res]\n\nprint(asyncio.run(main()))',
          betterOutput: "['int', 'ValueError']\n",
        },
      ],
      recap: [
        'Sequential awaits add up; `gather` overlaps.',
        '`gather` keeps the listed order of results.',
        '`create_task` starts work now; keep a reference.',
        '`TaskGroup` and `asyncio.timeout` (3.11+) for structured work.',
      ],
    },
    {
      tab: 'async pitfalls',
      title: 'Pitfalls: blocking calls and CPU work in async code',
      plain: [
        'The event loop runs on one thread. A blocking call inside a coroutine (`time.sleep`, `requests.get`, a slow file read, a heavy loop) freezes every other coroutine until it returns.',
        'Use async versions (`asyncio.sleep`, an async HTTP client such as httpx), or move blocking work to a thread: `await asyncio.to_thread(func, args)`.',
        'CPU-heavy work belongs in a process pool, run through `loop.run_in_executor`, so the loop keeps serving others.',
        'In a web server one blocking call in a handler stalls every user\'s request, which is why this matters so much in FastAPI (Module 12).',
      ],
      comparison: {
        title: 'a cashier who takes a phone call',
        text: 'One cashier serves a queue quickly by handing off anything slow. If they take a long phone call at the till (a blocking call), the whole queue stops, even the customers with one item.',
      },
      code: `import asyncio, time

order = []

async def blocking():
    time.sleep(0.05)
    order.append('blocking done')

async def polite():
    order.append('polite ran')

async def main():
    await asyncio.gather(blocking(), polite())
    await asyncio.gather(asyncio.to_thread(time.sleep, 0.05), polite())

asyncio.run(main())
print(order)`,
      output: "['blocking done', 'polite ran', 'polite ran']\n",
      runs: false,
      steps: [
        { line: 13, text: 'Both coroutines start, blocking first. Its `time.sleep` holds the only thread, so polite cannot run until it is over.', boxes: [] },
        { line: 6, text: 'A blocking sleep: the event loop is frozen for 0.05 seconds.', boxes: [] },
        { line: 10, text: 'Only now does polite get its turn.', boxes: [] },
        { line: 14, text: '`asyncio.to_thread` moves the sleep to another thread, so polite runs at once while it waits.', boxes: [] },
        { line: 17, text: 'The first round ran in blocking order; the second did not block.', boxes: [{ name: 'output', value: "['blocking done', 'polite ran', 'polite ran']", kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'time.sleep inside async def',
          why: '`time.sleep` blocks the whole event loop, so the other coroutine waits. `asyncio.sleep` pauses only this one.',
          context: 'import asyncio, time\nlog = []\nasync def other():\n    log.append("other")',
          avoid: 'async def slow():\n    time.sleep(0.02)\n    log.append("slow")\n\nasync def main():\n    await asyncio.gather(slow(), other())\n\nasyncio.run(main())\nprint(log)',
          avoidOutput: "['slow', 'other']\n",
          better: 'async def slow():\n    await asyncio.sleep(0.02)\n    log.append("slow")\n\nasync def main():\n    await asyncio.gather(slow(), other())\n\nasyncio.run(main())\nprint(log)',
          betterOutput: "['other', 'slow']\n",
        },
        {
          title: 'Calling asyncio.run inside a running loop',
          why: '`asyncio.run` starts a new loop and refuses to run inside one (for example inside a coroutine or a notebook cell). Await the coroutine instead.',
          context: 'import asyncio, warnings\nwarnings.simplefilter("ignore")\nasync def job():\n    return 1',
          avoid: 'async def main():\n    return asyncio.run(job())\n\ntry:\n    asyncio.run(main())\nexcept RuntimeError:\n    print("RuntimeError")',
          avoidOutput: 'RuntimeError\n',
          better: 'async def main():\n    return await job()\n\nprint(asyncio.run(main()))',
          betterOutput: '1\n',
        },
      ],
      recap: [
        'A blocking call in a coroutine freezes the whole loop.',
        'Use async libraries, or `asyncio.to_thread` for blocking calls.',
        'Send CPU-heavy work to a process pool.',
        'Never call `asyncio.run` inside a running loop.',
      ],
    },
  ],
};
