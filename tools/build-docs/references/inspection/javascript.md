# JavaScript / TypeScript API Inspection

Install the exact target version in an isolated temporary directory (never modify the project workspace).

```bash
# Check package metadata, version, types entry, and exports map
npm view zod@3.23.0 version types typings exports

# Install isolated in /tmp for inspection
mkdir -p /tmp/it0-inspect && npm --prefix /tmp/it0-inspect install --no-save zod@3.23.0

# Locate declaration files (.d.ts / .d.mts)
find /tmp/it0-inspect/node_modules/zod -name '*.d.*ts' | sort

# Extract exported declarations
grep -rnE '^export (declare )?(function|class|const|type|interface|enum) ' \
  /tmp/it0-inspect/node_modules/zod/lib/*.d.ts
```

Read the `.d.ts` files directly for exact overloads, generics, optional fields, and JSDoc `@deprecated` markers. Clean up `/tmp/it0-inspect` when done.
