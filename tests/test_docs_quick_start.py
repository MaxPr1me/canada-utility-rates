"""The French quick start (docs/fr/demarrage-rapide.md) follows the README's Quick Start (brief section 11).

Both pages give the same commands in the same order, so a command changed in one is changed in the other.
"""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _commands(text: str) -> list[str]:
    return [line.strip() for block in re.findall(r"```bash\n(.*?)```", text, re.S) for line in block.splitlines()
            if line.strip()]


def test_french_quick_start_gives_the_readme_quick_start_commands():
    readme = (ROOT / "README.md").read_text(encoding="utf-8")
    quick_start = readme.split("## Quick Start", 1)[1].split("\n## ", 1)[0]
    french = (ROOT / "docs" / "fr" / "demarrage-rapide.md").read_text(encoding="utf-8")
    assert _commands(quick_start) and _commands(french) == _commands(quick_start)
    assert "docs/fr/demarrage-rapide.md" in quick_start, "the README links its French quick start"
