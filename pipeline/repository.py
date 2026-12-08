"""
repository.py — the GitHub repository this checkout publishes to, without hard-coding an owner.

Fork portability (owner brief of 2026-12-08): the repository's owner and name must never require a source edit,
and an ambiguous identity is an error, never a silent fallback to the original upstream repository. Resolution
order, first match wins:

1. an explicit value (a command-line option), then the ``CUC_REPOSITORY`` environment variable;
2. ``GITHUB_REPOSITORY``, which GitHub Actions sets to the repository running the workflow;
3. the checkout's ``origin`` remote, when it is a GitHub URL (``https://github.com/OWNER/NAME(.git)`` or
   ``git@github.com:OWNER/NAME(.git)``).

``GITHUB_SERVER_URL`` and ``GITHUB_API_URL`` (also set by Actions) replace the github.com addresses for a GitHub
Enterprise server. Standard library only, so the stand-alone scripts can use it.
"""

from __future__ import annotations

import os
import re
import subprocess
from pathlib import Path
from typing import Mapping, Optional

PROJECT_ROOT = Path(__file__).resolve().parent.parent
REPOSITORY_PATTERN = re.compile(r"^[A-Za-z0-9](?:[A-Za-z0-9-]{0,38})/[A-Za-z0-9._-]{1,100}$")
_REMOTE = re.compile(r"^(?:https://(?:[^@/]+@)?github\.com/|ssh://git@github\.com/|git@github\.com:)"
                     r"(?P<repository>[^/\s]+/[^/\s]+?)(?:\.git)?/?$")


class RepositoryError(ValueError):
    """No usable repository identity: name the options instead of guessing one."""


def parse_remote(url: str) -> Optional[str]:
    """OWNER/NAME of a github.com remote URL, or None for any other remote."""
    match = _REMOTE.match((url or "").strip())
    if not match or not REPOSITORY_PATTERN.match(match.group("repository")):
        return None
    return match.group("repository")


def origin_repository(root: Path = PROJECT_ROOT) -> Optional[str]:
    """OWNER/NAME from the checkout's ``origin`` remote, or None (no git, no origin, not GitHub)."""
    try:
        url = subprocess.run(["git", "remote", "get-url", "origin"], cwd=root, capture_output=True, text=True,
                             check=True, timeout=30).stdout
    except (OSError, subprocess.SubprocessError):
        return None
    return parse_remote(url)


def resolve_repository(explicit: Optional[str] = None, *, environ: Optional[Mapping[str, str]] = None,
                       root: Path = PROJECT_ROOT) -> str:
    """OWNER/NAME by the order in the module docstring; RepositoryError when none applies or a value is malformed."""
    environ = os.environ if environ is None else environ
    for source, value in (("--repository", explicit), ("CUC_REPOSITORY", environ.get("CUC_REPOSITORY")),
                          ("GITHUB_REPOSITORY", environ.get("GITHUB_REPOSITORY"))):
        if value:
            if not REPOSITORY_PATTERN.match(value):
                raise RepositoryError(f"{source} is not OWNER/NAME: {value!r}")
            return value
    found = origin_repository(root)
    if found:
        return found
    raise RepositoryError("cannot tell which GitHub repository to use: pass --repository OWNER/NAME or set "
                          "CUC_REPOSITORY (this checkout has no GitHub 'origin' remote)")


def repository_or_none(explicit: Optional[str] = None, *, environ: Optional[Mapping[str, str]] = None,
                       root: Path = PROJECT_ROOT) -> Optional[str]:
    """Like resolve_repository, but None instead of an error, for optional uses such as a contact address."""
    try:
        return resolve_repository(explicit, environ=environ, root=root)
    except RepositoryError:
        return None


def server_url(environ: Optional[Mapping[str, str]] = None) -> str:
    environ = os.environ if environ is None else environ
    return (environ.get("GITHUB_SERVER_URL") or "https://github.com").rstrip("/")


def api_url(environ: Optional[Mapping[str, str]] = None) -> str:
    environ = os.environ if environ is None else environ
    return (environ.get("GITHUB_API_URL") or "https://api.github.com").rstrip("/")
