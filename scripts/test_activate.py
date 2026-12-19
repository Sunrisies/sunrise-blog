import os
import tempfile
import unittest
from pathlib import Path

from activate import activate


class Deployment(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.addCleanup(os.chdir, Path.cwd())
        os.chdir(temp.name)
        for name in ("release-1-1", "release-2-1"):
            folder = Path(name)
            (folder / "search").mkdir(parents=True)
            for file in ("index.html", "rss.xml", "search/index.json", "sitemap-index.xml", "version.txt"):
                (folder / file).write_text(name)
        Path("current").symlink_to("release-1-1")
        Path("site").symlink_to("current")

    def test_publish(self):
        activate("release-2-1", "release-2-1", Path("site"))
        self.assertEqual(os.readlink("current"), "release-2-1")
        self.assertEqual(os.readlink("previous"), "release-1-1")

    def test_incomplete(self):
        Path("release-2-1/rss.xml").unlink()
        with self.assertRaises(FileNotFoundError):
            activate("release-2-1", "release-2-1", Path("site"))
        self.assertEqual(os.readlink("current"), "release-1-1")

    def test_rollback_when_site_still_points_to_old_version(self):
        with self.assertRaises(ValueError):
            activate("release-2-1", "release-2-1", Path("release-1-1"))
        self.assertEqual(os.readlink("current"), "release-1-1")


if __name__ == "__main__":
    unittest.main()
