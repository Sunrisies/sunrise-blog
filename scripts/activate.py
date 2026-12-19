"""Activate a staged release from inside the site's .releases directory."""
import os
import re
import shutil
import sys
from pathlib import Path


def valid(name):
    return re.fullmatch(r"release-[0-9]+-[0-9]+", name)


def switch(link, target):
    temp = Path(f".{link}.{os.getpid()}")
    temp.symlink_to(target)
    temp.replace(link)


def verify(directory, revision):
    if (directory / "version.txt").read_text().strip() != revision:
        raise ValueError("Unexpected revision")
    for name in ("index.html", "rss.xml", "search/index.json", "sitemap-index.xml"):
        if not (directory / name).stat().st_size:
            raise ValueError(f"Empty file: {name}")


def activate(name, revision, site):
    old = os.readlink("current")
    previous = os.readlink("previous") if Path("previous").is_symlink() else None
    if not valid(old) or not valid(name) or name == old or Path(name).is_symlink():
        raise ValueError("Invalid release directory")
    if not Path("current/index.html").is_file() or not site.samefile("current"):
        raise ValueError("Site is not serving the current release directory")
    verify(Path(name), revision)
    switch("previous", old)
    switch("current", name)
    try:
        verify(site, revision)
    except BaseException:
        switch("current", old)
        raise
    if previous and valid(previous) and previous not in (old, name) and Path(previous).is_dir():
        shutil.rmtree(previous)


if __name__ == "__main__":
    activate(sys.argv[1], sys.argv[2], Path(sys.argv[3]))
