import hashlib
import json
import re
from collections import Counter
from pathlib import Path

import pytest
from generate import generate
from PIL import Image


@pytest.fixture(scope="module")
def library(tmp_path_factory):
    root = tmp_path_factory.mktemp("patterns")
    generate(root)
    return root


def test_library_contract(library):
    index = json.loads((library / "index.json").read_text())
    assert len(index) == len({entry["id"] for entry in index}) == 30
    styles = Counter(entry["id"].rsplit("-", 1)[0] for entry in index)
    assert len(styles) >= 6 and min(styles.values()) >= 4

    for entry in index:
        assert set(entry) == {
            "id",
            "name",
            "texture",
            "thumbnail",
            "palette",
            "license",
        }
        assert re.fullmatch(r"[a-z0-9]+(?:-[a-z0-9]+)+", entry["id"])
        assert re.search(r"[\u3400-\u9fff]", entry["name"])
        assert entry["license"] == "CC0-1.0"
        assert 3 <= len(entry["palette"]) <= 5
        assert all(
            re.fullmatch(r"#[0-9A-Fa-f]{6}", color) for color in entry["palette"]
        )
        for kind, size in (("texture", 2048), ("thumbnail", 256)):
            assert entry[kind] == f"{entry['id']}/{kind}.png"
            path = library / entry[kind]
            with Image.open(path) as image:
                assert image.format == "PNG"
                assert image.size == (size, size)
                assert image.mode == "RGBA"
            if kind == "texture":
                assert path.stat().st_size <= 1_500_000


def test_committed_library_and_repeated_generation_match(library, tmp_path):
    def hashes(root):
        return {
            path.relative_to(root): hashlib.sha256(path.read_bytes()).digest()
            for path in root.rglob("*")
            if path.suffix in {".png", ".json"}
        }

    generate(tmp_path)
    committed = Path(__file__).resolve().parents[2] / "assets" / "patterns"
    assert hashes(library) == hashes(tmp_path) == hashes(committed)
