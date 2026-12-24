"""Report compressed artifact sizes, and largest categories, without unpacking."""
import sys
from pathlib import Path
from collections import Counter
from zipfile import ZipFile

print("## Android artifact sizes")
print("| Artifact | Size (MB) | Largest compressed categories (MB) |")
print("| --- | ---: | --- |")
for path in sorted(map(Path, sys.argv[1:])):
    if not path.is_file():
        continue
    categories = Counter()
    with ZipFile(path) as archive:
        for entry in archive.infolist():
            parts = entry.filename.split("/")
            if "lib" in parts and len(parts) > parts.index("lib") + 1:
                category = "native/" + parts[parts.index("lib") + 1]
            elif entry.filename.endswith(".ttf"):
                category = "fonts"
            elif entry.filename.endswith(".dex"):
                category = "DEX"
            elif "assets" in parts:
                category = "assets"
            else:
                category = "resources/other"
            categories[category] += entry.compress_size
    details = ", ".join(f"{name}: {size / 1_000_000:.2f}" for name, size in categories.most_common(5))
    print(f"| {path.name} | {path.stat().st_size / 1_000_000:.2f} | {details} |")
