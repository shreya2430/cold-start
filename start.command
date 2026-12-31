#!/bin/zsh -l
# Double-click to open Cold start on this Mac
cd "$(dirname "$0")"
(sleep 1; open http://localhost:8080) &
node tools/serve.js
