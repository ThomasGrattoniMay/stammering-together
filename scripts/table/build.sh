#!/bin/sh
# Renders every layer of the table. Needs: pip install bpy numpy pillow. Takes about half an hour on four cores.
cd "$(dirname "$0")" && mkdir -p /tmp/scene/out && node map.mjs && set -e
python3 scene.py floor 1440 20
python3 scene.py light 1440 20
python3 scene.py chairs 3318 18
python3 scene.py chairmask 3318 12
python3 scene.py table 5565 18
python3 scene.py detail 12540 16
python3 scene.py objects 5565 18
python3 scene.py objectmask 5565 12
python3 layers.py
