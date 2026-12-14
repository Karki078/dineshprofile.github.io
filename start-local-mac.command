#!/bin/bash
cd "$(dirname "$0")"
(sleep 2; open http://localhost:8000/admin.html 2>/dev/null || xdg-open http://localhost:8000/admin.html 2>/dev/null) &
if command -v node >/dev/null; then node serve-local.js
elif command -v python3 >/dev/null; then python3 -m http.server 8000
else echo "Install Node.js from https://nodejs.org and run this again."; read -p "Press Enter"; fi
