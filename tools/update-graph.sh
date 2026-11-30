#!/usr/bin/env bash
# Оновлює граф проєкту (graphify) і перефарбовує його в сіру тему з темними крапками.
set -e
cd "$(dirname "$0")/.."
GRAPHIFY="${GRAPHIFY:-graphify}"
$GRAPHIFY update . 
python3 tools/graphify-grey.py
