# Python API Inspection

Install or fetch the target version in an isolated temporary directory (never modify the project workspace).

```bash
# Verify installed version
python3 -c "import importlib.metadata as m; print(m.version('fastapi'))"

# Enumerate public API and exact signatures
python3 - <<'PY'
import inspect, importlib
mod = importlib.import_module('threading')
names = getattr(mod, '__all__', [n for n in dir(mod) if not n.startswith('_')])
for name in sorted(names):
    obj = getattr(mod, name, None)
    if inspect.isfunction(obj) or inspect.isclass(obj):
        try:
            print(f"{name}{inspect.signature(obj)}")
        except (ValueError, TypeError):
            print(f"{name} (signature unavailable)")
PY

# Inspect a single class's public methods
python3 - <<'PY'
import inspect, threading
for name, member in inspect.getmembers(threading.Thread):
    if name.startswith('_'):
        continue
    if inspect.isfunction(member) or inspect.ismethoddescriptor(member):
        try:
            print(f"Thread.{name}{inspect.signature(member)}")
        except (ValueError, TypeError):
            print(f"Thread.{name}")
PY

# Quick docstring check
python3 -m pydoc threading.Thread
```

Also inspect `.pyi` stub files (inside the package or typeshed) when C extensions omit runtime signatures (`numpy`, `torch`, `pydantic_core`).
