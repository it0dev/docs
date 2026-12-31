# C# / .NET API Inspection

Inspect XML documentation files, IL decompilation, or reflection output for the target NuGet package version.

```bash
# List SDK / runtime and NuGet package version
dotnet --info

# Inspect XML documentation shipped next to the DLL (contains full <member> signatures)
find /tmp/it0-inspect -name '*.xml' -o -name '*.dll' | sort

# Extract public API signatures using ilspycmd (if installed)
ilspycmd -t System.Threading.Tasks.Task /path/to/System.Runtime.dll

# Reflection dump for public types and members
dotnet fsi -e '
open System.Reflection
let asm = Assembly.LoadFrom("/path/to/Library.dll")
for t in asm.GetExportedTypes() do
  printfn "TYPE %s" t.FullName
  for m in t.GetMethods(BindingFlags.Public ||| BindingFlags.Instance ||| BindingFlags.Static ||| BindingFlags.DeclaredOnly) do
    printfn "  %O" m
'
```

Capture exact generic constraints, nullable reference annotations (`string?`), default parameter values, `async Task<T>` vs `ValueTask<T>`, and `IDisposable`/`IAsyncDisposable`.
