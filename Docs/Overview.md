# Overview

The launcher is one HTML file. On start it reads the signed `Latest.json` through the mirrors (Raw GitHub, Fastly, Jsdelivr, Gcore), checks the ECDSA signature, and downloads only files missing from its IndexedDB cache (keyed by SHA-256). It then boots the Unity WebGL build from the cache, so it runs offline through file:// after the first load. The shipped release is embedded as a baseline.

`Build.data` and `Build.wasm` are stored in 20 MiB parts (`Build.data00`, `Build.wasm00`, ...) and joined in the browser. The save location comes from `Game` in `Config.js` (company, product name) and must not change, because Unity derives its IndexedDB path from them.
