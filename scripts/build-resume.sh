#!/bin/sh
# Prints resume/resume.html to public/FEROZ_KHAN_Resume.pdf with headless Chrome.
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/c/Program Files/Google/Chrome/Application/chrome.exe}"
"$CHROME" --headless=new --disable-gpu --no-pdf-header-footer --virtual-time-budget=5000 \
  --print-to-pdf="$(pwd -W 2>/dev/null || pwd)/public/FEROZ_KHAN_Resume.pdf" "file:///$(pwd -W 2>/dev/null || pwd)/resume/resume.html"
