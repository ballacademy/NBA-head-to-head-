#!/usr/bin/env python3
"""Attach current-season ESPN Regular PPG to ESPN ids for the player picker."""

from pathlib import Path
import runpy

if __name__ == "__main__":
    runpy.run_path(
        str(Path(__file__).with_name("build_espn_regular_season_averages.py")),
        run_name="__main__",
    )
