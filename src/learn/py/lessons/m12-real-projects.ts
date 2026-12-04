// Module 12: Real projects. Content only: edit the words freely. FastAPI, pandas and the build and CI tools are
// separate packages (not installed for the checks), so these lessons' steps are written by hand; real CPython
// compiles their code and runs every standard-library example and mistake (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const REAL_PROJECTS: PyModuleLessons = {
  slug: 'real-projects',
  interview:
    'Expect questions on async web handlers, validating input at the edge, pandas performance, packaging and versioning, configuration from the environment, and injection attacks. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'FastAPI',
      title: 'Web APIs with FastAPI (and Flask)',
      plain: [
        'FastAPI turns type-hinted functions into web endpoints. `@app.get(\'/items/{item_id}\')` routes a URL to a function; the hints say how to read and validate the path, the query and the JSON body.',
        'Request bodies are pydantic models: FastAPI checks the incoming JSON against the model and answers 422 with the reasons when it does not fit, before your code runs.',
        'Handlers can be `async def` (for async database or HTTP clients) or plain `def` (FastAPI runs those in a thread pool). Never block inside an `async def` handler (Module 9).',
        'Flask is the older, simpler choice: synchronous, with fewer built-in checks. The same rules apply: validate input at the edge and keep handlers thin.',
      ],
      comparison: {
        title: 'a receptionist with a form',
        text: 'Every visitor must fill in the form at the desk. The receptionist (FastAPI with pydantic) checks it is complete and sends back anything wrong, so the specialists upstairs only see proper requests.',
      },
      extra: [{ label: 'In a terminal', lang: 'shell', code: 'python -m pip install "fastapi[standard]"\nfastapi dev main.py' }],
      code: `from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

app = FastAPI()
ITEMS: dict[int, str] = {1: 'tea'}

class NewItem(BaseModel):
    name: str = Field(min_length=1, max_length=50)

@app.get('/items/{item_id}')
async def read_item(item_id: int) -> dict[str, str]:
    if item_id not in ITEMS:
        raise HTTPException(status_code=404, detail='not found')
    return {'name': ITEMS[item_id]}

@app.post('/items', status_code=201)
def create_item(item: NewItem) -> dict[str, int]:
    new_id = max(ITEMS) + 1
    ITEMS[new_id] = item.name
    return {'id': new_id}`,
      output: '',
      runs: false,
      steps: [
        { line: 7, text: 'A pydantic model: the body must be JSON with a name of 1 to 50 characters.', boxes: [] },
        { line: 10, text: 'GET /items/1 routes here; `item_id: int` makes FastAPI turn "1" into 1, and answer 422 for "abc".', boxes: [] },
        { line: 13, text: 'Unknown items get a 404 with a message, not a crash.', boxes: [] },
        { line: 17, text: 'POST /items: FastAPI validates the body against NewItem before this line runs.', boxes: [] },
        { line: 20, text: 'The returned dict becomes the JSON response, with status 201.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'A blocking call in an async handler',
          why: 'One `time.sleep` (or `requests.get`) inside `async def` freezes the server for every user. The check shows a second request having to wait.',
          context: 'import asyncio, time\nlog = []\nasync def other_user():\n    log.append("other user served")',
          avoid: 'async def handler():\n    time.sleep(0.02)\n    log.append("slow handler done")\n\nasync def main():\n    await asyncio.gather(handler(), other_user())\n\nasyncio.run(main())\nprint(log[0])',
          avoidOutput: 'slow handler done\n',
          better: 'async def handler():\n    await asyncio.sleep(0.02)\n    log.append("slow handler done")\n\nasync def main():\n    await asyncio.gather(handler(), other_user())\n\nasyncio.run(main())\nprint(log[0])',
          betterOutput: 'other user served\n',
        },
        {
          title: 'Reading the raw request body by hand',
          why: 'Taking the JSON as a plain dict skips validation, so a missing or wrong field crashes deep inside your code. Declare a pydantic model and let FastAPI reject bad input with a 422.',
          avoid: "@app.post('/items')\nasync def create(request: Request):\n    data = await request.json()\n    return {'name': data['name'].strip()}",
          better: "@app.post('/items')\nasync def create(item: NewItem):\n    return {'name': item.name.strip()}",
          compileOnly: true,
        },
      ],
      recap: [
        'FastAPI maps type-hinted functions to routes.',
        'pydantic models validate bodies; bad input gets a 422.',
        'Never block in an `async def` handler.',
        'Raise `HTTPException` for expected errors.',
      ],
    },
    {
      tab: 'pandas',
      title: 'Data with pandas',
      plain: [
        'pandas holds tables as DataFrames: named columns, each with one type. `pd.read_csv` loads a file; `df[\'price\']` is a column (a Series).',
        'Work on whole columns at once (vectorised): `df[\'total\'] = df[\'price\'] * df[\'qty\']` runs in C over every row. Looping over rows with `iterrows` is many times slower.',
        '`df.loc[rows, columns]` selects and assigns in one step. Chained indexing (`df[df.qty > 1][\'price\'] = 0`) may change a copy instead of the table.',
        '`groupby(\'region\')[\'total\'].sum()` summarises by group. pandas is a separate package, so these steps are written by hand.',
      ],
      comparison: {
        title: 'a spreadsheet you program',
        text: 'A DataFrame is a spreadsheet, and a vectorised line is filling a whole column with one formula instead of typing each cell. Looping over rows is typing cell by cell.',
      },
      extra: [{ label: 'In a terminal', lang: 'shell', code: 'python -m pip install pandas' }],
      code: `import pandas as pd

df = pd.DataFrame({
    'region': ['north', 'south', 'north'],
    'price': [2.0, 3.5, 4.0],
    'qty': [3, 1, 2],
})
df['total'] = df['price'] * df['qty']
df.loc[df['qty'] > 2, 'bulk'] = True
by_region = df.groupby('region')['total'].sum()
print(by_region.to_dict())`,
      output: '',
      runs: false,
      steps: [
        { line: 3, text: 'A DataFrame with three columns; each column has one type.', boxes: [] },
        { line: 8, text: 'Vectorised: one line multiplies the two columns for every row at once.', boxes: [] },
        { line: 9, text: '`.loc` selects the rows with qty above 2 and sets bulk in one step, on the table itself.', boxes: [] },
        { line: 10, text: 'groupby adds up total per region: north 6.0 + 8.0, south 3.5.', boxes: [] },
        { line: 11, text: 'pandas would print {\'north\': 14.0, \'south\': 3.5}.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'Looping over rows',
          why: '`iterrows` builds a Series per row in Python: slow, and it loses the column types. Use a column expression.',
          avoid: "for i, row in df.iterrows():\n    df.loc[i, 'total'] = row['price'] * row['qty']",
          better: "df['total'] = df['price'] * df['qty']",
          context: 'df = None',
          compileOnly: true,
        },
        {
          title: 'Money as floats from a CSV',
          why: 'Reading prices as floats brings binary rounding into totals. For money, keep cents as integers or read with Decimal; the standard library shows the difference.',
          context: 'import csv, io\nfrom decimal import Decimal\ndata = "price\\n0.10\\n0.20\\n"',
          avoid: 'rows = csv.DictReader(io.StringIO(data))\nprint(sum(float(r["price"]) for r in rows))',
          avoidOutput: '0.30000000000000004\n',
          better: 'rows = csv.DictReader(io.StringIO(data))\nprint(sum(Decimal(r["price"]) for r in rows))',
          betterOutput: '0.30\n',
        },
      ],
      recap: [
        'DataFrames are typed columns; Series are single columns.',
        'Vectorise: column expressions, not row loops.',
        'Use `.loc[rows, col] = value`, not chained indexing.',
        '`groupby` summarises by group.',
      ],
    },
    {
      tab: 'Packaging',
      title: 'Packaging and distributing your code',
      plain: [
        'A distributable project uses the src layout: your package lives in `src/shop/`, tests in `tests/`, and pyproject.toml at the top. The src folder stops tests from accidentally importing the unbuilt code.',
        '`python -m build` makes a wheel (`.whl`, ready to install) and a source archive; `twine upload` publishes them to PyPI.',
        '`[project.scripts]` creates a command when the package is installed: `shop = "shop.cli:main"` gives users a `shop` command.',
        'Follow semantic versioning (MAJOR.MINOR.PATCH) and keep the version in one place, read at run time with `importlib.metadata.version`.',
      ],
      comparison: {
        title: 'flat-pack furniture',
        text: 'A wheel is flat-pack furniture: everything cut, labelled and boxed, so anyone can put it together in minutes. pyproject.toml is the label on the box: what is inside, and what else you need.',
      },
      extra: [
        { label: 'Project layout', lang: 'text', code: 'shop/\n  pyproject.toml\n  src/shop/__init__.py\n  src/shop/cli.py\n  tests/test_cli.py' },
        { label: 'pyproject.toml', lang: 'toml', code: '[project]\nname = "shop"\nversion = "1.2.0"\nrequires-python = ">=3.12"\n\n[project.scripts]\nshop = "shop.cli:main"\n\n[build-system]\nrequires = ["hatchling"]\nbuild-backend = "hatchling.build"' },
        { label: 'In a terminal', lang: 'shell', code: 'python -m pip install build twine\npython -m build\ntwine upload dist/*' },
      ],
      code: `import argparse

def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog='shop')
    parser.add_argument('item')
    parser.add_argument('--qty', type=int, default=1)
    args = parser.parse_args(argv)
    print(f'{args.qty} x {args.item}')
    return 0

if __name__ == '__main__':
    main(['tea', '--qty', '2'])`,
      output: '2 x tea\n',
      runs: false,
      steps: [
        { line: 3, text: 'main is the entry point that `[project.scripts]` points at; taking argv makes it easy to test.', boxes: [] },
        { line: 6, text: '`type=int` converts and checks the option, with a clear error for "two".', boxes: [] },
        { line: 8, text: 'The command prints what it was asked for.', boxes: [{ name: 'output', value: '2 x tea', kind: 'output' }] },
        { line: 12, text: 'Run directly, the file passes its own example arguments. Installed as a command, main\'s return value becomes the exit code: 0 means success.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'The version written in two places',
          why: 'A version in pyproject.toml and another in `__init__.py` drift apart. Read it from the installed metadata (here, a package that is always installed).',
          context: 'from importlib.metadata import version',
          avoid: '__version__ = "1.0.0"  # pyproject.toml already says 1.2.0\nprint(__version__ == "1.2.0")',
          avoidOutput: 'False\n',
          better: 'print(version("pip").count(".") >= 1)',
          betterOutput: 'True\n',
        },
        {
          title: 'Sorting versions as text',
          why: 'Text sorts "1.10.0" before "1.9.0". Compare versions as numbers (or with packaging.version).',
          context: 'versions = ["1.9.0", "1.10.0"]',
          avoid: 'print(max(versions))',
          avoidOutput: '1.9.0\n',
          better: 'print(max(versions, key=lambda v: tuple(map(int, v.split(".")))))',
          betterOutput: '1.10.0\n',
        },
      ],
      recap: [
        'Use the src layout with pyproject.toml.',
        '`python -m build` makes a wheel; `twine upload` publishes.',
        '`[project.scripts]` creates commands.',
        'Semantic versions, kept in one place.',
      ],
    },
    {
      tab: 'CI',
      title: 'Continuous integration with GitHub Actions',
      plain: [
        'Continuous integration (CI) runs your checks on every push and pull request, on a clean machine: install, lint, type-check, test. A red result blocks the merge.',
        'A GitHub Actions workflow is a YAML file in `.github/workflows/`. A matrix runs the same job on several Python versions (3.12 and 3.13, say).',
        'The job fails when any command exits with a non-zero code, which is how pytest, ruff and mypy report problems. A script of your own must do the same.',
        'Cache downloads, pin tool versions and keep the workflow the same as what developers run locally (pre-commit).',
      ],
      comparison: {
        title: 'a factory\'s quality gate',
        text: 'Every product passes the same inspection station before it leaves the factory, whoever built it and however sure they are. CI is that station for every change.',
      },
      extra: [
        {
          label: '.github/workflows/ci.yml',
          lang: 'text',
          code: 'name: CI\non: [push, pull_request]\njobs:\n  test:\n    runs-on: ubuntu-latest\n    strategy:\n      matrix:\n        python: ["3.12", "3.13"]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ matrix.python }}\n      - run: python -m pip install -e ".[dev]"\n      - run: ruff check . && ruff format --check .\n      - run: mypy src\n      - run: pytest --cov=src --cov-fail-under=85',
        },
      ],
      code: `import sys

def check_versions(found: dict[str, str], wanted: dict[str, str]) -> list[str]:
    return [f'{name}: {found.get(name)} != {v}' for name, v in wanted.items() if found.get(name) != v]

problems = check_versions({'ruff': '0.6.9'}, {'ruff': '0.6.9', 'mypy': '1.11.2'})
print(*problems, sep='\\n')
exit_code = 1 if problems else 0
print('exit code', exit_code, '(the step fails)' if exit_code else '')`,
      output: 'mypy: None != 1.11.2\nexit code 1 (the step fails)\n',
      runs: false,
      steps: [
        { line: 3, text: 'A small check a CI step might run: are the pinned tool versions installed?', boxes: [] },
        { line: 6, text: 'mypy is missing, so one problem is found.', boxes: [] },
        { line: 8, text: 'A non-zero exit code is what makes the CI step fail; a real script ends with `sys.exit(exit_code)`.', boxes: [{ name: 'exit_code', value: '1', kind: 'value' }] },
        { line: 9, text: 'The step would fail and block the merge.', boxes: [{ name: 'output', value: 'exit code 1 (the step fails)', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'A check that prints errors but exits 0',
          why: 'CI only sees the exit code. A script that prints "3 errors" and ends normally passes the build.',
          context: 'errors = ["missing docstring"]',
          avoid: 'print(len(errors), "errors")\ncode = 0',
          after: 'print("build passes" if code == 0 else "build fails")',
          avoidOutput: '1 errors\nbuild passes\n',
          better: 'print(len(errors), "errors")\ncode = 1 if errors else 0',
          betterOutput: '1 errors\nbuild fails\n',
        },
        {
          title: 'Chaining commands with ; instead of &&',
          why: 'In a shell, `a ; b` runs b even when a failed, and the step reports only b\'s result. `a && b` stops at the first failure. The check imitates both.',
          context: 'def run(*results):\n    return results[-1]\ndef run_and(*results):\n    for r in results:\n        if r != 0:\n            return r\n    return 0',
          avoid: 'print(run(1, 0))  # ruff failed, pytest passed: a ; b',
          avoidOutput: '0\n',
          better: 'print(run_and(1, 0))  # a && b',
          betterOutput: '1\n',
        },
      ],
      recap: [
        'CI runs lint, types and tests on every push and pull request.',
        'Workflows are YAML in `.github/workflows/`; a matrix covers versions.',
        'A failing check must exit non-zero.',
        'Use `&&`, pin versions, match local pre-commit.',
      ],
    },
    {
      tab: 'Config and logging',
      title: 'Configuration from the environment, and logging in production',
      plain: [
        'Settings that change between machines (database URL, API keys, debug flags) come from environment variables, not from the code: the same build then runs in development, testing and production.',
        'Read them in one place at start-up into a typed settings object, convert types (an environment variable is always text), and fail fast with a clear message when a required one is missing.',
        'Secrets never go into the repository. Use a `.env` file kept out of git for local work, and the platform\'s secret store in production.',
        'In production, log to standard output in a structured form (key=value or JSON), with the level set by configuration. The steps here are written by hand, since StepViz has no environment variables.',
      ],
      comparison: {
        title: 'a hotel key card system',
        text: 'The building (the code) is the same for every guest; the key card (configuration) decides which doors open. You do not rebuild the hotel to change a guest\'s room, and you never paint the master code on the wall.',
      },
      code: `import os
from dataclasses import dataclass

@dataclass(frozen=True)
class Settings:
    database_url: str
    debug: bool
    workers: int

def load_settings(env=os.environ) -> Settings:
    if 'DATABASE_URL' not in env:
        raise RuntimeError('DATABASE_URL is not set')
    return Settings(
        database_url=env['DATABASE_URL'],
        debug=env.get('DEBUG', 'false').lower() == 'true',
        workers=int(env.get('WORKERS', '2')),
    )

print(load_settings({'DATABASE_URL': 'sqlite://', 'DEBUG': 'False'}))`,
      output: "Settings(database_url='sqlite://', debug=False, workers=2)\n",
      runs: false,
      steps: [
        { line: 5, text: 'One typed, read-only settings object for the whole program.', boxes: [] },
        { line: 11, text: 'A required setting that is missing stops the program at start-up, with a clear message.', boxes: [] },
        { line: 15, text: 'Environment values are text: "False" must be compared, not used as a bool.', boxes: [] },
        { line: 16, text: 'WORKERS defaults to "2" and is converted to an int.', boxes: [] },
        { line: 19, text: 'For the example we pass a dict instead of the real environment.', boxes: [{ name: 'output', value: "Settings(database_url='sqlite://', debug=False, workers=2)", kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Using an environment string as a bool',
          why: 'Every non-empty string is true, so DEBUG=false turns debugging on. Compare the text.',
          context: 'env = {"DEBUG": "false"}',
          avoid: 'debug = bool(env.get("DEBUG"))\nprint(debug)',
          avoidOutput: 'True\n',
          better: 'debug = env.get("DEBUG", "false").lower() == "true"\nprint(debug)',
          betterOutput: 'False\n',
        },
        {
          title: 'A secret written in the code',
          why: 'Anything in the repository is readable by everyone with access, for ever (git history keeps it). Read secrets from the environment.',
          context: 'env = {"API_KEY": "from-the-secret-store"}',
          avoid: 'API_KEY = "sk-live-123"  # committed to git\nprint(API_KEY.startswith("sk-live"))',
          avoidOutput: 'True\n',
          better: 'API_KEY = env["API_KEY"]\nprint(API_KEY)',
          betterOutput: 'from-the-secret-store\n',
        },
      ],
      recap: [
        'Configuration comes from the environment, read once at start-up.',
        'Convert types and fail fast on missing settings.',
        'Keep secrets out of the repository.',
        'Log structured lines to standard output.',
      ],
    },
    {
      tab: 'Secure coding',
      title: 'Secure coding: injection, secrets and untrusted data',
      plain: [
        'Never build SQL, shell commands or HTML by pasting user text into a string. Pass values separately: `cursor.execute(\'... WHERE name = ?\', (name,))`, `subprocess.run([...])` with a list, and template auto-escaping.',
        'Never `eval`, `exec` or `pickle.loads` data from users: each can run any code. Use `json` or `ast.literal_eval` for data.',
        'Use `secrets` (not `random`) for tokens and passwords, and compare secrets with `hmac.compare_digest`, which takes the same time whatever matches.',
        'Store passwords only as slow salted hashes (`hashlib.scrypt`, or a library such as argon2), never as plain text. These steps are written by hand; the tests run the code with real Python.',
      ],
      comparison: {
        title: 'a letter through the post room',
        text: 'The post room reads the address on the envelope, never instructions written inside the letter. Parameterised queries keep the user\'s text inside the envelope: it is data, and it can never become a command.',
      },
      code: `import hmac, secrets, sqlite3

db = sqlite3.connect(':memory:')
db.execute('CREATE TABLE users (name TEXT, role TEXT)')
db.execute("INSERT INTO users VALUES ('ana', 'admin'), ('bo', 'user')")

name = "bo' OR '1'='1"
rows = db.execute('SELECT name FROM users WHERE name = ?', (name,)).fetchall()
token = secrets.token_urlsafe(16)
ok = hmac.compare_digest(token, token)
print(rows, len(token) > 16, ok)`,
      output: '[] True True\n',
      runs: false,
      steps: [
        { line: 7, text: 'A hostile "name" that tries to change the meaning of the query.', boxes: [] },
        { line: 8, text: 'The `?` placeholder sends the name as data: no user is called that, so no rows come back, and nothing was injected.', boxes: [{ name: 'rows', value: '[]', kind: 'value' }] },
        { line: 9, text: '`secrets` makes an unguessable token; `random` is predictable and must not be used for this.', boxes: [] },
        { line: 10, text: '`compare_digest` compares in constant time, so timing does not reveal how much matched.', boxes: [] },
        { line: 11, text: 'No rows leaked.', boxes: [{ name: 'output', value: '[] True True', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Building SQL with an f-string',
          why: 'The user\'s text becomes part of the query, so `\' OR \'1\'=\'1` returns every row. Use placeholders.',
          context: "import sqlite3\ndb = sqlite3.connect(':memory:')\ndb.execute('CREATE TABLE users (name TEXT)')\ndb.execute(\"INSERT INTO users VALUES ('ana'), ('bo')\")\nname = \"x' OR '1'='1\"",
          avoid: "print(len(db.execute(f\"SELECT * FROM users WHERE name = '{name}'\").fetchall()))",
          avoidOutput: '2\n',
          better: "print(len(db.execute('SELECT * FROM users WHERE name = ?', (name,)).fetchall()))",
          betterOutput: '0\n',
        },
        {
          title: 'eval on user input',
          why: '`eval` runs any expression, including ones that read files or delete data. `ast.literal_eval` accepts only plain values.',
          context: 'import ast\ntext = "__import__(\'sys\').platform"',
          avoid: 'print(type(eval(text)).__name__)',
          avoidOutput: 'str\n',
          better: 'try:\n    ast.literal_eval(text)\nexcept ValueError:\n    print("refused")',
          betterOutput: 'refused\n',
        },
      ],
      recap: [
        'Pass user values separately: SQL placeholders, argument lists.',
        'Never eval, exec or unpickle untrusted data.',
        '`secrets` for tokens; `hmac.compare_digest` to compare.',
        'Store passwords as slow salted hashes.',
      ],
    },
  ],
};
