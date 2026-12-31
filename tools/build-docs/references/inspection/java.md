# Java API Inspection

Inspect public classes, constructors, fields, and method signatures directly from the target JAR.

```bash
# List public classes in a JAR
jar tf /tmp/library.jar | grep '\.class$' | grep -v '\$' | sort

# Print exact public constructors, fields, and method signatures (with overloads & throws)
javap -public -cp /tmp/library.jar java.util.concurrent.ThreadPoolExecutor

# Print generic signatures and bytecode annotations
javap -public -v -cp /tmp/library.jar com.example.Client | grep -E 'Signature:|public '
```

Document all distinct overloads cleanly (stack them in the single signature block rather than duplicating `##` sections). Verify `throws` checked exceptions, `@Nullable`/`@NotNull`, and `@Deprecated`.
