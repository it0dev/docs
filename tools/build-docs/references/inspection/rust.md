# Rust API Inspection

Inspect crate metadata and public items from an isolated scratch crate or source checkout.

```bash
# Inspect crate metadata and public items (requires cargo/rustc)
cargo metadata --format-version=1 --no-deps
cargo doc --no-deps --open=false

# Nightly rustdoc JSON (exact machine-readable API graph)
RUSTDOCFLAGS="-Z unstable-options --output-format json" cargo +nightly doc --no-deps

# Fallback: scan public declarations in source tree
grep -rnE '^\s*pub(\(crate\))?\s+(async\s+)?(unsafe\s+)?(fn|struct|enum|trait|type|const)\s+' src/
```

Verify exact trait bounds, lifetimes, `async`, `#[must_use]`, `#[deprecated]`, and feature-gated exports (`#[cfg(feature = "...")]`).
