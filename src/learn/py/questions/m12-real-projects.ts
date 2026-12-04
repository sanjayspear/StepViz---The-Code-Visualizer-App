// Senior Interview Challenge, Module 12: Real projects. Content only. FastAPI and pandas are not installed for
// the checks, so answers are proven with the standard library (asyncio, sqlite3, secrets, hashlib, pickle);
// every snippet and check runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'real-projects', lesson });

export const REAL_PROJECTS_QUESTIONS: PyQuestion[] = [
  {
    id: 'm12-q01',
    module: 12,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['FastAPI', 'async def', 'blocking'],
    prompt: 'A FastAPI service declares every endpoint `async def` and calls a blocking SDK inside one of them. Under load all endpoints stall. What is the simplest correct fix for that endpoint?',
    code: `import asyncio, time

served = []

async def blocking_endpoint():
    time.sleep(0.05)          # a blocking SDK call
    served.append('slow')

async def health():
    served.append('health')

async def main():
    await asyncio.gather(blocking_endpoint(), health())

asyncio.run(main())
print(served)`,
    codeOutput: "['slow', 'health']\n",
    options: [
      'Add more `await` keywords around the SDK call.',
      'Declare that endpoint with plain `def`: FastAPI runs sync endpoints in a thread pool, so the blocking call no longer holds the event loop. (Or call it through `asyncio.to_thread`, or use an async client.)',
      'Increase uvicorn\'s timeout.',
      'Move the endpoint to the end of the file.',
    ],
    answer: 1,
    explain: [
      'You cannot await a blocking function; it is not a coroutine.',
      'Right. `async def` promises the code never blocks. If it does, plain `def` (thread pool) is the safe choice; health checks stay responsive.',
      'Timeouts do not unblock the event loop.',
      'Order in the file does not affect scheduling.',
    ],
    lesson: L(1),
    checks: [{ code: "import asyncio, time\nserved = []\nasync def blocking_endpoint():\n    await asyncio.to_thread(time.sleep, 0.05)\n    served.append('slow')\nasync def health():\n    served.append('health')\nasync def main():\n    await asyncio.gather(blocking_endpoint(), health())\nasyncio.run(main())\nprint(served)", output: "['health', 'slow']\n", shows: 'off the loop, health is served first' }],
  },
  {
    id: 'm12-q02',
    module: 12,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['SQL injection', 'sqlite3', 'parameters'],
    prompt: 'A login lookup returns every user for a crafted name. What is the bug and the fix?',
    code: `import sqlite3

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE users (name TEXT)')
db.execute("INSERT INTO users VALUES ('ana'), ('bo')")
name = "x' OR '1'='1"
rows = db.execute(f"SELECT name FROM users WHERE name = '{name}'").fetchall()
print(len(rows))`,
    codeOutput: '2\n',
    options: [
      'The user text is pasted into the SQL, so it changes the query (SQL injection). Pass values as parameters: `execute(\'... WHERE name = ?\', (name,))`.',
      'sqlite3 returns all rows when a name is not found.',
      'Escape single quotes with `name.replace("\'", "")`.',
      'Use an f-string with `!r` to quote the value.',
    ],
    answer: 0,
    explain: [
      'Right. With placeholders the driver sends the value separately from the SQL text, so it can never be read as SQL. ORMs do the same under the hood.',
      'A missing name returns no rows; the injected OR made the condition always true.',
      'Hand-escaping is easy to get wrong (other quotes, encodings, comments).',
      'repr quoting is not SQL quoting and can still be broken out of.',
    ],
    lesson: L(6),
    checks: [{ code: "import sqlite3\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE users (name TEXT)')\ndb.execute(\"INSERT INTO users VALUES ('ana'), ('bo')\")\nname = \"x' OR '1'='1\"\nprint(len(db.execute('SELECT name FROM users WHERE name = ?', (name,)).fetchall()))", output: '0\n', shows: 'with a placeholder, nothing matches' }],
  },
  {
    id: 'm12-q03',
    module: 12,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['secrets', 'random', 'tokens'],
    prompt: 'Password-reset tokens are made with `random.choices(...)`. Why is that a security bug, and what should be used?',
    code: `import random, secrets

random.seed(1)
first = random.getrandbits(64)
random.seed(1)
print(first == random.getrandbits(64), len(secrets.token_urlsafe(32)) > 40)`,
    codeOutput: 'True True\n',
    options: [
      'random is fine as long as the token is long enough.',
      'Seed random with the current time to make it unpredictable.',
      'Hash the random value with MD5 before using it.',
      '`random` is a predictable generator (its future output can be reconstructed from what it has produced); use `secrets.token_urlsafe(32)`, which draws from the operating system\'s secure source.',
    ],
    answer: 3,
    explain: [
      'Length does not help if the sequence can be predicted.',
      'Time seeds are guessable, which makes it worse.',
      'Hashing a predictable value gives a predictable hash.',
      'Right. `random` (Mersenne Twister) is for simulations; `secrets` is for anything an attacker must not guess: tokens, passwords, keys.',
    ],
    lesson: L(6),
    checks: [{ code: 'import secrets\nprint(secrets.token_urlsafe(16) != secrets.token_urlsafe(16))', output: 'True\n', shows: 'secrets gives fresh, unrelated tokens' }],
  },
  {
    id: 'm12-q04',
    module: 12,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['passwords', 'hashing', 'scrypt'],
    prompt: 'A legacy system stores `sha256(password)`. What should passwords be stored as instead?',
    code: `import hashlib, hmac, os

def hash_password(password, salt=None):
    salt = salt or os.urandom(16)
    digest = hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)
    return salt, digest

salt, stored = hash_password('hunter2')
_, other = hash_password('hunter2')
attempt = hash_password('hunter2', salt)[1]
print(stored != other, hmac.compare_digest(stored, attempt))`,
    codeOutput: 'True True\n',
    options: [
      'sha256 twice, to make it twice as hard.',
      'The password encrypted with a key kept in the config file.',
      'A slow, salted password hash (scrypt, or argon2 / bcrypt from a library): a unique random salt per user and a deliberate cost, compared with `hmac.compare_digest`.',
      'Plain text, protected by database permissions.',
    ],
    answer: 2,
    explain: [
      'Fast hashes, even repeated, can be tried billions of times a second on a GPU, and unsalted ones match precomputed tables.',
      'Encryption can be reversed by anyone who gets the key.',
      'Right. Salts make equal passwords hash differently; a slow function makes guessing expensive; constant-time comparison avoids timing leaks.',
      'One leak exposes every password, and users reuse them elsewhere.',
    ],
    lesson: L(6),
    checks: [{ code: "import hashlib\nprint(hashlib.sha256(b'hunter2').hexdigest() == hashlib.sha256(b'hunter2').hexdigest())", output: 'True\n', shows: 'unsalted hashes of equal passwords are identical' }],
  },
  {
    id: 'm12-q05',
    module: 12,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['pandas', 'vectorisation', 'performance'],
    prompt: 'A pandas job loops over 5 million rows with `iterrows()` to compute `price * qty`, and takes 20 minutes. What do you change?',
    options: [
      'Use `itertuples()`, which is the vectorised version.',
      'Compute the column in one vectorised expression, `df[\'total\'] = df[\'price\'] * df[\'qty\']`, which runs in compiled code over whole columns; keep Python loops for logic that truly cannot be expressed per column.',
      'Convert the DataFrame to a list of dicts first.',
      'Run the loop in 8 threads.',
    ],
    answer: 1,
    explain: [
      'itertuples is faster than iterrows but still a Python loop, row by row.',
      'Right. Column operations are usually orders of magnitude faster than row loops, and `np.where` / `.loc` cover most conditional logic.',
      'That adds a conversion and keeps the slow loop.',
      'Threads do not speed up a Python loop (the GIL), and pandas operations are not the bottleneck here; the loop is.',
    ],
    lesson: L(2),
    checks: [],
  },
  {
    id: 'm12-q06',
    module: 12,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['configuration', 'environment variables', 'bool'],
    prompt: 'With `DEBUG=false` in the environment, debug mode is still on in production. What is wrong?',
    code: `env = {'DEBUG': 'false'}
DEBUG = bool(env.get('DEBUG'))
print(DEBUG)`,
    codeOutput: 'True\n',
    options: [
      'Environment values are text, and any non-empty text is true. Parse it explicitly: `env.get(\'DEBUG\', \'false\').lower() in {\'1\', \'true\', \'yes\'}` (or let a settings library do it).',
      'The variable must be written in lower case.',
      'bool() reads only the first letter.',
      'Environment variables are cached until reboot.',
    ],
    answer: 0,
    explain: [
      'Right. `bool(\'false\')` is True. Convert every setting to its real type once, at start-up, in one typed settings object.',
      'The name\'s case is not the issue; the value\'s type is.',
      'bool() checks only whether the text is empty.',
      'The value was read correctly; it was converted wrongly.',
    ],
    lesson: L(5),
    checks: [{ code: "env = {'DEBUG': 'false'}\nprint(env.get('DEBUG', 'false').lower() in {'1', 'true', 'yes'})", output: 'False\n', shows: 'explicit parsing gives False' }],
  },
  {
    id: 'm12-q07',
    module: 12,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['pickle', 'untrusted data', 'remote code execution'],
    prompt: 'A service accepts pickled objects from clients "for speed". A security review flags it as critical. The snippet shows why: what happens when it loads the payload?',
    code: `import pickle

class Payload:
    def __reduce__(self):
        return (print, ('code ran while loading!',))

data = pickle.dumps(Payload())
pickle.loads(data)`,
    codeOutput: 'code ran while loading!\n',
    options: [
      'Nothing: pickle.loads only rebuilds data.',
      'It raises PicklingError because Payload is a custom class.',
      'Loading calls whatever the payload names (here print; an attacker would name os.system), so unpickling untrusted data runs attacker code. Use a data-only format such as JSON (with validation) for anything from outside.',
      'It is safe as long as the connection uses TLS.',
    ],
    answer: 2,
    explain: [
      'Unpickling can call any importable function with any arguments.',
      'It loads fine; that is the problem.',
      'Right. The pickle docs warn: never unpickle data you do not trust. JSON or MessagePack carry data only.',
      'TLS protects data in transit, not from a malicious client.',
    ],
    lesson: L(6),
    checks: [{ code: "import json\nprint(json.loads('{\"a\": 1}'))", output: "{'a': 1}\n", shows: 'JSON can only produce plain data' }],
  },
  {
    id: 'm12-q08',
    module: 12,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['CLI', 'exit codes', 'packaging'],
    prompt: 'A packaged command-line tool prints errors but CI still marks its step green. What should its entry point do?',
    code: `def main() -> int:
    errors = ['config missing']
    for e in errors:
        print('error:', e)
    return 1 if errors else 0

try:
    raise SystemExit(main())
except SystemExit as exit_:
    print('exit code', exit_.code)`,
    codeOutput: 'error: config missing\nexit code 1\n',
    options: [
      'Print the errors to stderr; CI reads stderr to decide.',
      'Raise an exception with the error count as its message.',
      'Write the errors to a file CI checks.',
      'Return a non-zero code from `main()` and exit with it (`sys.exit(main())`; console scripts from `[project.scripts]` do this with main\'s return value). CI and shells only look at the exit code.',
    ],
    answer: 3,
    explain: [
      'Output streams do not decide success; the exit code does.',
      'An uncaught exception does exit non-zero, but with a traceback instead of a clean message.',
      'That needs extra CI logic to read the file and still leaves the exit code wrong.',
      'Right. 0 means success, anything else failure. A main that returns an int is also easy to test.',
    ],
    lesson: L(3),
    checks: [{ code: 'try:\n    raise SystemExit(0)\nexcept SystemExit as e:\n    print(e.code)', output: '0\n', shows: 'zero means success' }],
  },
  {
    id: 'm12-q09',
    module: 12,
    difficulty: 'staff',
    kind: 'debugging',
    tags: ['logging', 'log injection', 'structured logs'],
    prompt: 'An attacker signs up with a user name containing a newline, and the audit log now shows a fake "admin login" line. What is the fix?',
    code: `import json

name = 'bo\\nINFO admin logged in'
print(f'INFO login failed for {name}')
print(json.dumps({'event': 'login_failed', 'user': name}))`,
    codeOutput: 'INFO login failed for bo\nINFO admin logged in\n{"event": "login_failed", "user": "bo\\nINFO admin logged in"}\n',
    options: [
      'Log structured records (JSON lines, or key=value with escaping): the user text stays inside one field, escaped, so it can never start a new line.',
      'Remove the user name from all logs.',
      'Log at DEBUG level so production does not show it.',
      'Upper-case the user name before logging.',
    ],
    answer: 0,
    explain: [
      'Right. User input in plain text logs can forge entries (CWE-117). Structured logging escapes it and also makes logs searchable.',
      'Names are often needed for investigations; escape them instead.',
      'The level does not change what an injected line looks like.',
      'Upper-casing keeps the newline.',
    ],
    lesson: L(5),
    checks: [{ code: "name = 'bo\\nINFO admin'\nprint(repr(name))", output: "'bo\\nINFO admin'\n", shows: 'repr also escapes the newline' }],
  },
  {
    id: 'm12-q10',
    module: 12,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['subprocess', 'shell injection', 'shlex'],
    prompt: 'A deploy tool runs `subprocess.run(f\'git checkout {branch}\', shell=True)` with a branch name from a web form. What is the safe way to run it?',
    code: `import shlex

branch = 'main; rm -rf ~'
print(shlex.split(f'git checkout {branch}'))
print(['git', 'checkout', branch])`,
    codeOutput: "['git', 'checkout', 'main;', 'rm', '-rf', '~']\n['git', 'checkout', 'main; rm -rf ~']\n",
    options: [
      'Keep `shell=True` but put the branch in double quotes.',
      'Pass a list of arguments without a shell: `subprocess.run([\'git\', \'checkout\', branch], check=True)`. The whole branch text is one argument and the shell never interprets it; validate the name too.',
      'Strip semicolons from the branch name.',
      'Run the command as root so it cannot fail.',
    ],
    answer: 1,
    explain: [
      'Quotes can be closed from inside the input; with a shell, `;`, `$()` and backticks still work.',
      'Right. A list goes straight to the program, so the text above stays one harmless (if odd) branch name. `check=True` also turns failures into exceptions.',
      'There are many other shell metacharacters.',
      'Root turns an injection into a disaster.',
    ],
    lesson: L(6),
    checks: [{ code: "import shlex\nprint(shlex.quote('main; rm -rf ~'))", output: "'main; rm -rf ~'\n", shows: 'if a shell is unavoidable, shlex.quote makes one argument' }],
  },
];
