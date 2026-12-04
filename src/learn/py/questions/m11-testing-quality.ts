// Senior Interview Challenge, Module 11: Testing and quality. Content only. pytest and ruff are not installed for
// the checks, so each answer is proven with the standard library (unittest.mock, plain functions); every snippet
// and check runs with real CPython 3.12+ in tests/learnpy-questions.spec.ts.
import type { PyQuestion } from '../types';

const L = (lesson: number) => ({ slug: 'testing-quality', lesson });

const TWO_MODULES = `import sys, types
from unittest import mock

weather = types.ModuleType('weather')
exec("def today():\\n    return 'rain'", weather.__dict__)
sys.modules['weather'] = weather
app = types.ModuleType('app')
exec("from weather import today\\ndef report():\\n    return 'Today: ' + today()", app.__dict__)
sys.modules['app'] = app`;

export const TESTING_QUALITY_QUESTIONS: PyQuestion[] = [
  {
    id: 'm11-q01',
    module: 11,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['mock.patch', 'where to patch'],
    prompt: '`app.py` does `from weather import today`. A test patches `weather.today`, yet the real function still runs. (The snippet builds both modules in memory.) Why?',
    code: `${TWO_MODULES}

with mock.patch('weather.today', return_value='sun'):
    print(app.report())`,
    codeOutput: 'Today: rain\n',
    options: [
      '`from weather import today` copied the function into app\'s namespace; patching weather replaces only weather\'s name. Patch where it is looked up: `mock.patch(\'app.today\')`.',
      'mock.patch only works on classes, not functions.',
      'The patch is applied after the with block ends.',
      'return_value must be a function, not a string.',
    ],
    answer: 0,
    explain: [
      'Right. A patch replaces one name in one namespace. The rule: patch the module that uses the name, not the one that defines it.',
      'patch replaces any attribute: functions, classes, constants.',
      'The patch is active inside the with block, where report() runs.',
      'return_value is what the mock returns when called; a string is fine.',
    ],
    lesson: L(3),
    checks: [{ code: `${TWO_MODULES}\n\nwith mock.patch('app.today', return_value='sun'):\n    print(app.report())`, output: 'Today: sun\n', shows: 'patching app.today works' }],
  },
  {
    id: 'm11-q02',
    module: 11,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['autospec', 'Mock', 'test doubles'],
    prompt: 'The real code calls `mailer.sned(...)` (a typo), and the test with a plain Mock passes. How do you make the test catch it?',
    code: `from unittest import mock

class Mailer:
    def send(self, to): ...

fake = mock.create_autospec(Mailer, instance=True)
try:
    fake.sned('ana@x.com')
except AttributeError:
    print('typo caught')`,
    codeOutput: 'typo caught\n',
    options: [
      'Assert that `fake.send.called` is False afterwards.',
      'Use MagicMock, which is stricter than Mock.',
      'Use `create_autospec` (or `patch(..., autospec=True)`): the mock only has the real class\'s attributes, with the real signatures, so `sned` raises AttributeError.',
      'Rename the method so typos are less likely.',
    ],
    answer: 2,
    explain: [
      'That would pass even when the code never sends at all.',
      'MagicMock adds magic methods; it is just as permissive about names.',
      'Right. Autospecced mocks reject unknown attributes and wrong argument counts, so they fail where the real object would.',
      'Naming does not stop typos; a spec does.',
    ],
    lesson: L(3),
    checks: [{ code: 'from unittest import mock\nfake = mock.Mock()\nfake.sned("ana@x.com")\nprint("plain Mock accepted it")', output: 'plain Mock accepted it\n', shows: 'a plain Mock accepts the typo' }],
  },
  {
    id: 'm11-q03',
    module: 11,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['Mock', 'assertion typos'],
    prompt: 'A test line raises AttributeError instead of checking the call. What happened?',
    code: `from unittest import mock

m = mock.Mock()
m('x')
m.assert_called_once_wiht('x')`,
    codeRaises: 'AttributeError',
    options: [
      'The mock was never called, so its assertion methods do not exist yet.',
      '`assert_called_once_wiht` is a misspelling. Mock refuses unknown names that start like an assertion (assert, assret, asert...), because otherwise a typo would quietly create a child mock and the "assertion" would always pass.',
      'Assertions must be called with keyword arguments.',
      'Mocks lose their methods after the first call.',
    ],
    answer: 1,
    explain: [
      'The mock was called (`m(\'x\')`), and assertion methods exist from the start.',
      'Right. Before this safeguard, a misspelt assertion was a silent no-op: the test checked nothing. The correct name is `assert_called_once_with`.',
      'Positional arguments are fine.',
      'Nothing is removed after a call.',
    ],
    lesson: L(3),
    checks: [{ code: "from unittest import mock\nm = mock.Mock()\nm('x')\nm.assert_called_once_with('x')\nprint('checked')", output: 'checked\n', shows: 'the correctly spelt assertion passes' }],
  },
  {
    id: 'm11-q04',
    module: 11,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['floats', 'assertions', 'approx'],
    prompt: 'A pricing test `assert total == 0.3` fails although the maths is right. What is the right assertion?',
    code: `import math

total = 0.1 + 0.2
print(total == 0.3, math.isclose(total, 0.3))`,
    codeOutput: 'False True\n',
    options: [
      'Round both sides to 1 decimal place.',
      'Compare `str(total) == \'0.3\'`.',
      'Mark the test as expected to fail.',
      'Compare with a tolerance: `assert total == pytest.approx(0.3)` (or `math.isclose`). For money, use Decimal in the code and compare exactly.',
    ],
    answer: 3,
    explain: [
      'Rounding to a fixed place hides real errors bigger than the tolerance you meant.',
      '`str(0.1 + 0.2)` is \'0.30000000000000004\'.',
      'The code is right; the assertion is wrong.',
      'Right. approx uses a relative tolerance suited to the size of the numbers, and reports both values when it fails.',
    ],
    lesson: L(1),
    checks: [{ code: 'print(str(0.1 + 0.2))', output: '0.30000000000000004\n', shows: 'the text form is not 0.3 either' }],
  },
  {
    id: 'm11-q05',
    module: 11,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['test isolation', 'shared state', 'order dependence'],
    prompt: 'A suite passes when run in full but `test_two` fails when run alone, or the other way round. The two tests below share module-level state. What is the root cause and fix?',
    code: `registry = []

def test_one():
    registry.append('a')
    return len(registry) == 1

def test_two():
    registry.append('b')
    return len(registry) == 1

print(test_one(), test_two())`,
    codeOutput: 'True False\n',
    options: [
      'Tests share mutable module-level state, so each result depends on what ran before. Give each test fresh state through a function-scoped fixture (or reset it in teardown).',
      'pytest runs tests in random order by default.',
      'The list is garbage-collected between tests.',
      'Module-level variables are read-only inside tests.',
    ],
    answer: 0,
    explain: [
      'Right. Order-dependent tests are flaky by construction. A fixture that builds new state per test (with teardown after `yield`) makes each one independent; pytest-randomly helps expose such leaks.',
      'pytest runs in file order unless a plugin shuffles it.',
      'The module keeps the list alive for the whole run.',
      'Appending to a module-level list works fine; that is the problem.',
    ],
    lesson: L(2),
    checks: [{ code: 'def fresh():\n    return []\ndef test_one(registry):\n    registry.append("a")\n    return len(registry) == 1\ndef test_two(registry):\n    registry.append("b")\n    return len(registry) == 1\nprint(test_one(fresh()), test_two(fresh()))', output: 'True True\n', shows: 'fresh state per test makes both pass' }],
  },
  {
    id: 'm11-q06',
    module: 11,
    difficulty: 'staff',
    kind: 'best-practice',
    tags: ['time', 'dependency injection', 'testability'],
    prompt: 'A greeting depends on the time of day, and its tests fail every afternoon. What is the most robust design?',
    code: `from datetime import datetime, timezone

def greeting(now=lambda: datetime.now(timezone.utc)):
    return 'morning' if now().hour < 12 else 'afternoon'

morning = lambda: datetime(2024, 1, 1, 9, tzinfo=timezone.utc)
print(greeting(morning))`,
    codeOutput: 'morning\n',
    options: [
      'Run the tests only in the morning.',
      'Patch `datetime.datetime.now` globally in every test.',
      'Pass the clock in (a parameter or a small Clock object) with the real clock as the default; tests hand in a fixed time.',
      'Retry failing tests until they pass.',
    ],
    answer: 2,
    explain: [
      'CI runs at any time, and so do colleagues.',
      'datetime is a C type: `datetime.now` cannot be patched directly, and global patches leak between tests.',
      'Right. Injecting the clock makes time an input, so behaviour is testable at any hour (the same idea as freezegun, without patching).',
      'Retries hide the time dependency instead of removing it.',
    ],
    lesson: L(3),
    checks: [{ code: "import datetime\nfrom unittest import mock\ntry:\n    with mock.patch('datetime.datetime.now'):\n        pass\nexcept TypeError:\n    print('cannot patch a C type')", output: 'cannot patch a C type\n', shows: 'datetime.now cannot be patched directly' }],
  },
  {
    id: 'm11-q07',
    module: 11,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['coverage', 'quality gates'],
    prompt: 'Leadership wants a 100% line-coverage requirement on every pull request. What is your position?',
    options: [
      'Agree: 100% coverage proves the code is correct.',
      'Use coverage as a floor (say 85%, with branch coverage) and to find untested code, not as proof: a test can run every line without checking any result. Pair it with review of what the tests assert.',
      'Reject coverage entirely; it measures nothing useful.',
      'Require 100% but exclude every file that is hard to test.',
    ],
    answer: 1,
    explain: [
      'Coverage shows lines that ran, not that results were checked.',
      'Right. A sensible minimum stops coverage from silently dropping; a hard 100% invites assertion-free tests written to hit the number.',
      'It is useful for finding untested code; it is just not a correctness measure.',
      'Exclusions chosen to hit a number hide the riskiest code.',
    ],
    lesson: L(4),
    checks: [],
  },
  {
    id: 'm11-q08',
    module: 11,
    difficulty: 'senior',
    kind: 'debugging',
    tags: ['flaky tests', 'waiting', 'Playwright'],
    prompt: 'A browser test does `time.sleep(1)` and then checks a toast; it fails about 1 run in 20 on CI. The snippet imitates a page that becomes ready after 0.05 seconds. What is the fix?',
    code: `import threading, time

page = {'ready': False}
threading.Timer(0.05, lambda: page.update(ready=True)).start()
time.sleep(0.01)
print(page['ready'])`,
    codeOutput: 'False\n',
    options: [
      'Increase the sleep to 5 seconds.',
      'Retry the test three times on failure.',
      'Run CI on a faster machine.',
      'Wait for the condition, not for time: `expect(locator).to_be_visible()` in Playwright polls until it is true or a timeout passes.',
    ],
    answer: 3,
    explain: [
      'Longer sleeps slow every run and still fail on a slow enough machine.',
      'Retries hide flakiness and slow the suite.',
      'Speed varies everywhere; the test must not depend on it.',
      'Right. Auto-waiting assertions return as soon as the page is ready and only fail when it never gets there.',
    ],
    lesson: L(6),
    checks: [{ code: "import threading, time\npage = {'ready': False}\nthreading.Timer(0.05, lambda: page.update(ready=True)).start()\nend = time.monotonic() + 2\nwhile not page['ready'] and time.monotonic() < end:\n    time.sleep(0.005)\nprint(page['ready'])", output: 'True\n', shows: 'polling for the condition succeeds' }],
  },
  {
    id: 'm11-q09',
    module: 11,
    difficulty: 'senior',
    kind: 'best-practice',
    tags: ['parametrize', 'test design'],
    prompt: 'One test loops over 20 input cases with an assert inside. When it fails, you only ever see the first broken case. What is better?',
    code: `def check_all(cases):
    for value, expected in cases:
        assert value * 2 == expected, f'case {value}'

try:
    check_all([(1, 2), (2, 5), (3, 7)])
except AssertionError as e:
    print('only saw:', e)`,
    codeOutput: 'only saw: case 2\n',
    options: [
      '`@pytest.mark.parametrize` over the cases: each runs and is reported as its own test, so every failure (case 2 and case 3 here) shows at once, by name.',
      'Catch AssertionError inside the loop and print it.',
      'Split the cases across 20 copies of the test function.',
      'Sort the cases so failing ones come last.',
    ],
    answer: 0,
    explain: [
      'Right. Parametrized tests are independent, can be selected (`-k`), and give each case an id.',
      'Printing hides failures: the test would pass.',
      'Copies repeat the same code twenty times.',
      'The first failure still stops the loop.',
    ],
    lesson: L(1),
    checks: [{ code: 'failures = []\nfor value, expected in [(1, 2), (2, 5), (3, 7)]:\n    if value * 2 != expected:\n        failures.append(value)\nprint(failures)', output: '[2, 3]\n', shows: 'two cases fail, not one' }],
  },
  {
    id: 'm11-q10',
    module: 11,
    difficulty: 'senior',
    kind: 'trade-off',
    tags: ['pre-commit', 'CI', 'linting'],
    prompt: 'The team already runs ruff and mypy as pre-commit hooks. Someone suggests dropping the same checks from CI to save time. Your answer?',
    options: [
      'Agree: the hooks already ran on every commit.',
      'Keep CI only and remove the hooks, since CI is authoritative.',
      'Keep both: hooks give fast feedback locally but can be skipped (`git commit --no-verify`) or not installed; CI is the gate nobody can skip. Use the same tool versions in both.',
      'Run the checks only on the main branch after merging.',
    ],
    answer: 2,
    explain: [
      'Hooks are optional per developer, so their results cannot be trusted as a gate.',
      'Without hooks, people find problems minutes later, after pushing.',
      'Right. pre-commit for speed, CI for enforcement. `pre-commit run --all-files` in CI keeps both identical.',
      'Checking after merge lets broken code into main.',
    ],
    lesson: L(5),
    checks: [],
  },
];
