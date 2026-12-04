# Runs Learn Python's snippets with real CPython (tests/learnpy/python.ts sends the jobs as JSON on
# stdin and reads the results from stdout). Each job runs in a fresh namespace named __main__.
#
#   {"mode": "compile", "code": ...}                      compiles only (partial snippets)
#   {"mode": "run", "code": ..., "inputs": [...]}          runs: printed output and the exception, if any
#   {"mode": "probe", "code": ..., "line": 4, "names": []} runs until `line` is about to run for the first
#       time and reports those names' values there (repr, a function as its __name__) and the output so far
#
# input() behaves like StepViz's tracer: it prints the prompt, then the typed line and a newline.
# Each job runs in a new empty temporary folder, so file lessons can really write files.
import builtins
import contextlib
import io
import json
import os
import sys
import tempfile
import types

FILE = "<lesson>"


class _Stop(BaseException):
    pass


def _show(value):
    if isinstance(value, (types.FunctionType, types.BuiltinFunctionType, types.MethodType)):
        return value.__name__
    return repr(value)


def _job(job):
    code = job["code"]
    try:
        compiled = compile(code, FILE, "exec")
    except SyntaxError as e:
        return {"ok": False, "output": "", "error": {"type": type(e).__name__, "message": str(e.msg), "line": e.lineno}}
    if job["mode"] == "compile":
        return {"ok": True, "output": "", "error": None}

    out = io.StringIO()
    queue = list(job.get("inputs", []))

    def fake_input(prompt=""):
        out.write(str(prompt))
        if not queue:
            raise EOFError("EOF when reading a line")
        value = queue.pop(0)
        out.write(value + "\n")
        return value

    probe = {"values": None}
    line = job.get("line")

    def tracer(frame, event, arg):
        if frame.f_code.co_filename != FILE:
            return None
        if event == "line" and frame.f_lineno == line and probe["values"] is None:
            env = dict(frame.f_globals)
            env.update(frame.f_locals)
            probe["values"] = {n: _show(env[n]) if n in env else None for n in job.get("names", [])}
            probe["output"] = out.getvalue()
            raise _Stop()
        return tracer

    g = {"__name__": "__main__", "__builtins__": builtins}
    error = None
    saved_input = builtins.input
    builtins.input = fake_input
    try:
        with contextlib.redirect_stdout(out):
            if job["mode"] == "probe":
                sys.settrace(tracer)
            try:
                exec(compiled, g)
            finally:
                sys.settrace(None)
    except _Stop:
        pass
    except BaseException as e:  # noqa: BLE001 - the snippet's own error is the result
        error = {"type": type(e).__name__, "message": str(e)}
    finally:
        builtins.input = saved_input
    result = {"ok": error is None, "output": out.getvalue(), "error": error}
    if job["mode"] == "probe":
        result["values"] = probe["values"]
        result["outputAtLine"] = probe.get("output")
    return result


def _in_temp(job):
    home = os.getcwd()
    with tempfile.TemporaryDirectory() as d:
        os.chdir(d)
        try:
            return _job(job)
        finally:
            os.chdir(home)
            # a snippet's logging set-up must not leak into the next one
            if "logging" in sys.modules:
                import logging

                logging.root.handlers.clear()
                logging.root.setLevel(logging.WARNING)
                logging.Logger.manager.loggerDict.clear()


def main():
    jobs = json.load(sys.stdin)
    real_stdout = sys.stdout
    results = [_in_temp(j) for j in jobs]
    sys.stdout = real_stdout
    print(json.dumps({"version": list(sys.version_info[:3]), "results": results}))


main()
