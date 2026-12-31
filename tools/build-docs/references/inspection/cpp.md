# C / C++ API Inspection

Inspect public headers and Clang AST output for the exact target version.

```bash
# Locate headers and compiler flags
pkg-config --cflags --modversion openssl

# Scan public headers (.h / .hpp)
grep -rnE '^\s*(template|class|struct|enum|extern|static\s+inline|[A-Za-z_][\w:*&<>,\s]+\s+\w+\s*\()' include/

# Exact Clang AST dump in JSON (ground-truth signatures, defaults, noexcept, templates)
clang++ -std=c++20 -Iinclude -Xclang -ast-dump=json -fsyntax-only include/lib.hpp > /tmp/ast.json
```

Record header `#include <...>`, namespace, exact `const`/`noexcept`/`[[nodiscard]]` qualifiers, pointer ownership/lifetime rules, error return conventions (`errno`, `nullptr`, `-1`, exceptions), and required link flags when non-obvious.
