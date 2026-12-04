// Module 11: Testing and quality. Content only: edit the words freely. pytest, coverage, ruff and Playwright are
// separate tools (not installed for the checks), so these lessons' steps are written by hand and their code is
// compiled by real CPython; mistakes are run with the standard library wherever possible
// (tests/learnpy-content.spec.ts).
import type { PyModuleLessons } from '../types';

export const TESTING_QUALITY: PyModuleLessons = {
  slug: 'testing-quality',
  interview:
    'Expect questions on fixture scope, patching where a name is looked up, flaky tests, what coverage does not tell you, and how linters and pre-commit fit into CI. Test yourself with 8 questions aimed at senior engineers.',
  lessons: [
    {
      tab: 'pytest',
      title: 'Writing tests with pytest',
      plain: [
        'pytest finds files named `test_*.py` and runs every function whose name starts with `test_`. A test passes if it finishes; it fails if an `assert` is false or an exception escapes.',
        'Plain `assert` is all you need: when it fails, pytest shows both sides of the comparison. `pytest.raises(ValueError)` checks that code raises; `pytest.approx` compares floats.',
        '`@pytest.mark.parametrize` runs one test with many inputs, each reported on its own.',
        'Install it in the project (`python -m pip install pytest`) and run `pytest` from the project folder.',
      ],
      comparison: {
        title: 'a pre-flight checklist',
        text: 'Each test is one line on the checklist ("fuel full?"). Running pytest goes down the whole list and points at exactly which item failed, so nobody takes off on a guess.',
      },
      extra: [{ label: 'In a terminal', lang: 'shell', code: 'python -m pip install pytest\npytest -q' }],
      code: `import pytest

def price_with_tax(price: float, rate: float = 0.2) -> float:
    if price < 0:
        raise ValueError('price must not be negative')
    return price * (1 + rate)

def test_adds_tax():
    assert price_with_tax(10) == pytest.approx(12.0)

@pytest.mark.parametrize('price, expected', [(0, 0), (5, 6)])
def test_many(price, expected):
    assert price_with_tax(price) == pytest.approx(expected)

def test_negative_is_refused():
    with pytest.raises(ValueError, match='negative'):
        price_with_tax(-1)`,
      output: '',
      runs: false,
      steps: [
        { line: 8, text: 'pytest collects this function because its name starts with `test_`.', boxes: [] },
        { line: 9, text: '10 × 1.2 is a float, so it is compared with `pytest.approx`, not exact `==`.', boxes: [] },
        { line: 11, text: '`parametrize` turns one test into two: (0, 0) and (5, 6), reported separately.', boxes: [] },
        { line: 16, text: '`pytest.raises` passes only if the block raises ValueError with "negative" in its message.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'An assert on a tuple',
          why: 'Brackets make `assert (x == 1, "message")` a check that a two-item tuple is true, which it always is, so the test can never fail. Python even warns about it.',
          context: 'import warnings\nwarnings.simplefilter("ignore")',
          avoid: 'assert (1 == 2, "never fails")\nprint("passed")',
          avoidOutput: 'passed\n',
          better: 'try:\n    assert 1 == 2, "fails"\nexcept AssertionError as e:\n    print(e)',
          betterOutput: 'fails\n',
        },
        {
          title: 'Comparing floats exactly',
          why: 'Float results are slightly off, so `==` fails for maths that is right. Use `pytest.approx` (or `math.isclose` outside pytest).',
          context: 'import math',
          avoid: 'print(0.1 * 3 == 0.3)',
          avoidOutput: 'False\n',
          better: 'print(math.isclose(0.1 * 3, 0.3))',
          betterOutput: 'True\n',
        },
      ],
      recap: [
        'pytest runs `test_*` functions in `test_*.py` files.',
        'Use plain `assert`; `pytest.raises` for errors; `pytest.approx` for floats.',
        '`parametrize` runs one test with many inputs.',
        'Never put brackets around an assert\'s condition and message.',
      ],
    },
    {
      tab: 'Fixtures',
      title: 'Fixtures: setup, teardown and scope',
      plain: [
        'A fixture is a function marked `@pytest.fixture` that prepares something a test needs. A test asks for it by naming it as a parameter, and pytest passes in the result.',
        'Code before `yield` is the setup, the yielded value goes to the test, and code after `yield` is the teardown, which runs even if the test fails.',
        'By default a fixture runs again for every test (function scope), so tests cannot affect each other. `scope=\'session\'` shares one result across all tests: faster, but only safe for things tests do not change.',
        'Put shared fixtures in `conftest.py`; pytest finds them automatically. `tmp_path` and `monkeypatch` are built in.',
      ],
      comparison: {
        title: 'a hotel room',
        text: 'Each guest (test) gets a freshly made room (function-scoped fixture), and housekeeping cleans it after they leave (teardown). Sharing one room between all guests (session scope) is cheaper, but only fine if nobody moves the furniture.',
      },
      code: `import pytest

@pytest.fixture
def cart():
    items = ['tea']
    yield items
    items.clear()

@pytest.fixture(scope='session')
def prices():
    return {'tea': 2, 'jam': 3}

def test_add(cart, prices):
    cart.append('jam')
    assert sum(prices[i] for i in cart) == 5

def test_fresh_cart(cart):
    assert cart == ['tea']

def test_tmp_file(tmp_path):
    path = tmp_path / 'a.txt'
    path.write_text('hi', encoding='utf-8')
    assert path.read_text(encoding='utf-8') == 'hi'`,
      output: '',
      runs: false,
      steps: [
        { line: 5, text: 'Setup: each test that asks for cart gets a new list.', boxes: [] },
        { line: 6, text: '`yield` hands the list to the test; the test runs now.', boxes: [] },
        { line: 7, text: 'Teardown: after the test, even a failed one, the list is cleared.', boxes: [] },
        { line: 13, text: 'test_add names two fixtures as parameters, so pytest runs them and passes in their values.', boxes: [] },
        { line: 18, text: 'Because cart has function scope, this test gets a fresh `[\'tea\']`, untouched by test_add.', boxes: [] },
        { line: 20, text: '`tmp_path` is a built-in fixture: a new empty folder for this test.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'Sharing changeable data between tests',
          why: 'A module-level list (or a session-scoped fixture that tests change) carries changes from one test to the next, so tests pass or fail depending on their order.',
          context: 'shared = []\ndef test_one():\n    shared.append(1)\n    return len(shared) == 1\ndef test_two():\n    shared.append(2)\n    return len(shared) == 1',
          avoid: 'print(test_one(), test_two())',
          avoidOutput: 'True False\n',
          better: 'def fresh():\n    return []\ndef test_one(items):\n    items.append(1)\n    return len(items) == 1\ndef test_two(items):\n    items.append(2)\n    return len(items) == 1\nprint(test_one(fresh()), test_two(fresh()))',
          betterOutput: 'True True\n',
        },
        {
          title: 'Teardown that is skipped when the test fails',
          why: 'Cleanup written at the end of a test never runs if an assert above it fails. Put it after the `yield` in a fixture, where it always runs; the check drives the same generator pytest would.',
          context: 'log = []',
          avoid: 'def test():\n    log.append("setup")\n    assert False\n    log.append("cleanup")\n\ntry:\n    test()\nexcept AssertionError:\n    pass\nprint(log)',
          avoidOutput: "['setup']\n",
          better: 'def fixture():\n    log.append("setup")\n    try:\n        yield\n    finally:\n        log.append("cleanup")\n\ngen = fixture()\nnext(gen)\ngen.close()\nprint(log)',
          betterOutput: "['setup', 'cleanup']\n",
        },
      ],
      recap: [
        'Fixtures prepare what a test needs; tests name them as parameters.',
        'Setup before `yield`, teardown after it.',
        'Function scope by default; share only what nobody changes.',
        'Shared fixtures live in `conftest.py`.',
      ],
    },
    {
      tab: 'Mocking',
      title: 'Mocking with unittest.mock',
      plain: [
        'A mock stands in for something slow or outside your control (a payment service, the clock, the network), so a test can run fast and decide what it returns.',
        'The simplest way is to pass the dependency in, as below. When code looks a name up itself, `mock.patch(\'app.send_email\')` replaces it for the duration of a `with` block (or a test). Patch the name where it is looked up, which is the module that uses it, not where it was defined.',
        'A mock records how it was called: `m.assert_called_once_with(\'ana@x.com\')`. Use `autospec=True` (or `create_autospec`) so the mock has the real function\'s signature and rejects calls that would fail for real.',
        'Mock the edges of your system, not your own logic: too many mocks test the mocks, not the code.',
      ],
      comparison: {
        title: 'a stunt double',
        text: 'For the dangerous scene, a stunt double stands in for the actor: same costume, controlled fall. A mock is the double for the payment service: it looks the part and does exactly what the test scripts.',
      },
      code: `from unittest import mock

class Mailer:
    def send(self, to, text):
        raise RuntimeError('no network in tests')

def welcome(mailer, user):
    mailer.send(user, 'Welcome!')
    return 'sent'

fake = mock.create_autospec(Mailer, instance=True)
result = welcome(fake, 'ana@x.com')
fake.send.assert_called_once_with('ana@x.com', 'Welcome!')
print(result, fake.send.call_count)`,
      output: 'sent 1\n',
      runs: false,
      steps: [
        { line: 4, text: 'The real send would need a network; in a test it must not run.', boxes: [] },
        { line: 11, text: '`create_autospec` makes a fake Mailer with the same methods and signatures as the real one.', boxes: [] },
        { line: 12, text: 'welcome receives the fake, calls its send, which only records the call.', boxes: [{ name: 'result', value: "'sent'", kind: 'value' }] },
        { line: 13, text: 'The test checks that the email was sent once, to the right person, with the right text.', boxes: [] },
        { line: 14, text: 'The fake counted one call.', boxes: [{ name: 'output', value: 'sent 1', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'Patching where the function is defined',
          why: '`from weather import today` copies the name into app. Patching `weather.today` leaves app\'s copy untouched; patch `app.today`, where it is looked up.',
          context: 'import sys, types\nfrom unittest import mock\nweather = types.ModuleType("weather")\nexec("def today():\\n    return \'rain\'", weather.__dict__)\nsys.modules["weather"] = weather\napp = types.ModuleType("app")\nexec("from weather import today\\ndef report():\\n    return \'Today: \' + today()", app.__dict__)\nsys.modules["app"] = app',
          avoid: 'with mock.patch("weather.today", return_value="sun"):\n    print(app.report())',
          avoidOutput: 'Today: rain\n',
          better: 'with mock.patch("app.today", return_value="sun"):\n    print(app.report())',
          betterOutput: 'Today: sun\n',
        },
        {
          title: 'A mock that accepts anything',
          why: 'A plain Mock accepts any method name, so a typo in the code under test still "passes". A spec makes the mock reject what the real object does not have.',
          context: 'from unittest import mock\nclass Mailer:\n    def send(self, to): ...',
          avoid: 'm = mock.Mock()\nm.sned("ana")\nprint("test passed")',
          avoidOutput: 'test passed\n',
          better: 'm = mock.create_autospec(Mailer, instance=True)\ntry:\n    m.sned("ana")\nexcept AttributeError:\n    print("typo caught")',
          betterOutput: 'typo caught\n',
        },
      ],
      recap: [
        'Mocks stand in for slow or external parts.',
        'Patch where the name is looked up.',
        'Use `autospec` so mocks keep real signatures.',
        'Check calls with `assert_called_once_with`.',
      ],
    },
    {
      tab: 'Coverage',
      title: 'Coverage: what your tests run, and what it does not prove',
      plain: [
        'coverage.py records which lines (and, with `--branch`, which branches of each `if`) your tests run. `pytest --cov=src` (with the pytest-cov plugin) prints a report.',
        'Low coverage points at code nobody tests. High coverage does not prove the code is right: a test that runs a line without checking its result covers it all the same.',
        'Branch coverage catches the `else` you never tried. Set a minimum in CI (`--cov-fail-under=85`) so coverage does not quietly drop.',
        'Coverage is a separate tool, so this lesson\'s steps are written by hand.',
      ],
      comparison: {
        title: 'a cleaner\'s checklist',
        text: 'Coverage tells you which rooms the cleaner walked into. It does not tell you whether they cleaned them. Walking through every room (100%) with your eyes closed is still not a clean house.',
      },
      extra: [
        { label: 'In a terminal', lang: 'shell', code: 'python -m pip install pytest-cov\npytest --cov=src --cov-branch --cov-report=term-missing --cov-fail-under=85' },
      ],
      code: `def grade(score: int) -> str:
    if score >= 50:
        return 'pass'
    return 'fail'

def test_pass():
    assert grade(80) == 'pass'

def test_fail():
    assert grade(10) == 'fail'

test_pass()
test_fail()
print('both branches tested')`,
      output: 'both branches tested\n',
      runs: false,
      steps: [
        { line: 6, text: 'With only test_pass, coverage would report line 4 as never run: the "fail" branch is untested.', boxes: [] },
        { line: 9, text: 'test_fail runs the other branch, so both lines and both branches are covered.', boxes: [] },
        { line: 14, text: 'Both tests passed.', boxes: [{ name: 'output', value: 'both branches tested', kind: 'output' }] },
      ],
      mistakes: [
        {
          title: 'A test that runs code but checks nothing',
          why: 'This test covers every line of grade, yet passes even with a bug, because it never compares the result.',
          context: 'def grade(score):\n    return "pass" if score > 50 else "fail"  # bug: 50 should pass',
          avoid: 'def test():\n    grade(50)\n\ntest()\nprint("test passed")',
          avoidOutput: 'test passed\n',
          better: 'def test():\n    assert grade(50) == "pass"\n\ntry:\n    test()\nexcept AssertionError:\n    print("bug found")',
          betterOutput: 'bug found\n',
        },
        {
          title: 'Testing only the happy path',
          why: 'Line coverage can look fine while the edge (exactly at the limit, empty input) is never tried. Test the boundaries.',
          context: 'def discount(total):\n    return 10 if total > 100 else 0  # rule: 100 or more gets 10',
          avoid: 'print(discount(150) == 10, discount(20) == 0)',
          avoidOutput: 'True True\n',
          better: 'print(discount(100) == 10)',
          betterOutput: 'False\n',
        },
      ],
      recap: [
        'Coverage shows what tests run, not whether results are checked.',
        'Use branch coverage to find untried `else` paths.',
        'Set a minimum in CI with `--cov-fail-under`.',
        'Test boundaries, not just the happy path.',
      ],
    },
    {
      tab: 'ruff and pre-commit',
      title: 'Linting and formatting with ruff and pre-commit',
      plain: [
        'ruff is a fast linter and formatter: `ruff check` finds likely bugs and bad style (unused imports, mutable defaults, bare `except`), and `ruff format` lays the code out consistently.',
        'Configure it once in pyproject.toml under `[tool.ruff]`, choosing rule sets: E and F (pyflakes), B (bugbear: likely bugs), I (import order), UP (modern syntax).',
        'pre-commit runs these tools on the files you change before each commit, so problems never reach review. Run the same checks in CI, so nobody can skip them.',
        'These are separate tools, so the steps here are written by hand; the code below shows what ruff would flag.',
      ],
      comparison: {
        title: 'a spell checker and a style guide',
        text: 'ruff check is the spell checker that underlines likely mistakes; ruff format is the house style that sets margins and fonts. pre-commit is the editor who will not let the article go to print until both are happy.',
      },
      extra: [
        { label: 'pyproject.toml', lang: 'toml', code: '[tool.ruff]\nline-length = 100\ntarget-version = "py312"\n\n[tool.ruff.lint]\nselect = ["E", "F", "B", "I", "UP"]' },
        { label: '.pre-commit-config.yaml', lang: 'text', code: 'repos:\n  - repo: https://github.com/astral-sh/ruff-pre-commit\n    rev: v0.6.9\n    hooks:\n      - id: ruff\n        args: [--fix]\n      - id: ruff-format' },
        { label: 'In a terminal', lang: 'shell', code: 'python -m pip install ruff pre-commit\nruff check . && ruff format .\npre-commit install' },
      ],
      code: `import os  # F401: imported but unused

def add_tag(tag, tags=[]):  # B006: mutable default argument
    tags.append(tag)
    return tags

def parse(text):
    try:
        return int(text)
    except:  # E722: bare except
        return None`,
      output: '',
      runs: false,
      steps: [
        { line: 1, text: 'ruff F401: os is imported but never used.', boxes: [] },
        { line: 3, text: 'ruff B006: a mutable default argument, shared between calls (Module 2).', boxes: [] },
        { line: 9, text: 'ruff E722: a bare `except` also catches KeyboardInterrupt and your own bugs.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'Silencing a warning instead of fixing it',
          why: 'Adding `# noqa` to B006 keeps the bug: the default list is still shared. Fix the code.',
          avoid: 'def add_tag(tag, tags=[]):  # noqa: B006\n    tags.append(tag)\n    return tags\n\nadd_tag("a")\nprint(add_tag("b"))',
          avoidOutput: "['a', 'b']\n",
          better: 'def add_tag(tag, tags=None):\n    tags = [] if tags is None else tags\n    tags.append(tag)\n    return tags\n\nadd_tag("a")\nprint(add_tag("b"))',
          betterOutput: "['b']\n",
        },
        {
          title: 'A bare except that swallows Ctrl+C',
          why: 'A bare `except:` also catches KeyboardInterrupt and SystemExit, so the program cannot be stopped. Catch Exception, or better, a named error.',
          avoid: 'try:\n    raise KeyboardInterrupt\nexcept:\n    print("swallowed")',
          avoidOutput: 'swallowed\n',
          better: 'try:\n    try:\n        raise KeyboardInterrupt\n    except Exception:\n        print("swallowed")\nexcept KeyboardInterrupt:\n    print("stopped as asked")',
          betterOutput: 'stopped as asked\n',
        },
      ],
      recap: [
        '`ruff check` finds likely bugs; `ruff format` formats.',
        'Configure rules in pyproject.toml.',
        'pre-commit runs the tools on each commit; CI runs them too.',
        'Fix warnings rather than silencing them.',
      ],
    },
    {
      tab: 'Playwright',
      title: 'Browser tests with pytest and Playwright for Python',
      plain: [
        'Playwright drives a real browser from Python. With the pytest-playwright plugin, a test receives a `page` fixture, opens your site and acts like a user.',
        'Find elements the way a user would: `page.get_by_role(\'button\', name=\'Save\')`, `get_by_label`, `get_by_text`. That survives redesigns better than CSS classes.',
        '`expect(locator).to_have_text(...)` waits automatically until the page gets there (or a timeout passes), so there is no need for `time.sleep`.',
        'Playwright is a separate tool that needs a browser, so this lesson\'s steps are written by hand and its code is only compiled.',
      ],
      comparison: {
        title: 'a mystery shopper',
        text: 'A mystery shopper walks into the shop like any customer: reads the signs, presses the buttons, checks the receipt. A Playwright test is that shopper for your website, sent in before every release.',
      },
      extra: [{ label: 'In a terminal', lang: 'shell', code: 'python -m pip install pytest-playwright\nplaywright install chromium\npytest' }],
      code: `import re
from playwright.sync_api import Page, expect

def test_sign_up(page: Page):
    page.goto('https://example.com/signup')
    page.get_by_label('Email').fill('ana@example.com')
    page.get_by_role('button', name='Create account').click()
    expect(page.get_by_role('heading', level=1)).to_have_text('Welcome, Ana')
    expect(page).to_have_url(re.compile(r'/welcome$'))`,
      output: '',
      runs: false,
      steps: [
        { line: 4, text: 'pytest-playwright passes in `page`, a fresh browser tab for this test.', boxes: [] },
        { line: 6, text: 'Find the field by its label, as a user (and a screen reader) would, and type into it.', boxes: [] },
        { line: 7, text: 'Click the button by its role and visible name.', boxes: [] },
        { line: 8, text: '`expect` keeps checking until the heading shows the text, so slow pages need no sleep.', boxes: [] },
        { line: 9, text: 'The address must end in /welcome.', boxes: [] },
      ],
      mistakes: [
        {
          title: 'Waiting with a fixed sleep',
          why: 'A fixed sleep is too short on a slow machine (flaky) and too long on a fast one. Wait for the condition instead, as `expect` does; the check imitates a page that is ready after 0.05 seconds.',
          context: 'import threading, time\npage = {"ready": False}\nthreading.Timer(0.05, lambda: page.update(ready=True)).start()\ndef wait_for(check, timeout=2.0):\n    end = time.monotonic() + timeout\n    while not check():\n        if time.monotonic() > end:\n            return False\n        time.sleep(0.005)\n    return True',
          avoid: 'time.sleep(0.01)\nprint(page["ready"])',
          avoidOutput: 'False\n',
          better: 'print(wait_for(lambda: page["ready"]))',
          betterOutput: 'True\n',
        },
        {
          title: 'Selecting elements by CSS class',
          why: 'Classes change with every redesign and say nothing about what the user sees. Roles, labels and text match what the user does.',
          avoid: "page.click('.btn.btn-primary.signup-2')",
          better: "page.get_by_role('button', name='Create account').click()",
          context: 'page = None',
          compileOnly: true,
        },
      ],
      recap: [
        'Playwright drives a real browser from pytest.',
        'Find elements by role, label and text.',
        '`expect` waits for you: no `time.sleep`.',
      ],
    },
  ],
};
