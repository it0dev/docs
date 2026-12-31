# Go API Inspection

Inspect exported symbols and doc comments for the exact module version.

```bash
# Confirm module version
go list -m -json all | head -n 40

# Dump complete exported API of a package (signatures + doc comments)
go doc -all -u=false net/http
go doc -all github.com/gin-gonic/gin.Context

# Check exported symbols only
go list -f '{{join .GoFiles "\n"}}' github.com/gin-gonic/gin
```

Preserve exact receiver types (`*Context` vs `Context`), `context.Context` first-arg convention, variadic params, and error returns.
