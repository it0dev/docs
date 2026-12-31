# Canonical Section Examples

Reference templates matching the IT-0.dev formatting contract (150–250 tokens target per `##` section).

## Class Example

````markdown
## threading.Thread

```python
class threading.Thread(
    group=None,
    target=None,
    name=None,
    args=(),
    kwargs={},
    *,
    daemon=None,
)
```

Runs `target(*args, **kwargs)` in a separate OS thread.

- `group`: reserved, always `None`.
- `target`: callable invoked by `run()`; if `None`, subclass and override `run()`.
- `args` / `kwargs`: arguments for `target`; single-item `args` needs a trailing comma: `(x,)`.
- `daemon`: if `True`, process exits without waiting; `None` inherits from caller (must be set before `start()`).
- `Thread.start()` -> `None`: starts thread once (`RuntimeError` on repeat).
- `Thread.join(timeout: float | None = None)` -> `None`: blocks until exit or timeout; always returns `None` (check `Thread.is_alive()`). Exceptions inside `target` go to `threading.excepthook`, not `Thread.join()`.
- `Thread.is_alive()` -> `bool`: `True` while the thread is executing.

```python filename="thread_example.py"
import threading

def worker(user_id: int) -> None:
    print(f"user={user_id}")

# wait for completion
t = threading.Thread(target=worker, args=(42,), daemon=True)
t.start()
t.join(timeout=2.0)

if t.is_alive():
    raise TimeoutError("worker timed out")

# fire-and-forget (start() returns None)
threading.Thread(target=worker, args=(43,), daemon=True).start()
```
````

## Function Example

````markdown
## asyncio.gather

```python
awaitable asyncio.gather(*aws, return_exceptions: bool = False) -> list[Any]
```

Runs awaitables concurrently and returns their results in input order.

- `*aws`: coroutines or `asyncio.Future`/`asyncio.Task` objects; coroutines are automatically scheduled as tasks.
- `return_exceptions=False`: first exception propagates to caller while sibling tasks keep running.
- `return_exceptions=True`: exceptions are returned inside the result list instead of raising.
- Returns: `list` matching the order of `aws` (not completion order).

> Note: in Python 3.11+, prefer `asyncio.TaskGroup` if sibling tasks should cancel automatically on failure.

```python filename="gather_example.py"
import asyncio

async def fetch(item_id: int) -> str:
    await asyncio.sleep(0.1)
    return f"item-{item_id}"

async def main() -> None:
    results = await asyncio.gather(fetch(1), fetch(2), return_exceptions=True)
    for res in results:
        if isinstance(res, Exception):
            print("failed:", res)
        else:
            print("ok:", res)

asyncio.run(main())
```
````
