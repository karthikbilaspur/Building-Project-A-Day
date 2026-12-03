import os
import re
import argparse

# Common typos YOU have - add more here if you find more
TYPO_FIXES = {
    "jounreny": "journey",
    "jounrey": "journey",
    "adnd": "and",
    "lanaguge": "language",
    "langague": "language",
    "transalator": "translator",
    "transalater": "translator",
    "accordian": "accordion",
    "kinectic": "kinetic",
    "ecommece": "ecommerce",
    "radom": "random",
    "boostrap": "bootstrap",
    "sprit": "sprite",
    "csseenhance": "css-enhance",
}

SKIP_DIRS = {".git", "node_modules", "__pycache__", ".vscode"}

def clean_name(name: str) -> str:
    # Keep extension separate
    if "." in name and not name.startswith("."):
        base, ext = os.path.splitext(name)
        ext = ext.lower()
    else:
        base, ext = name, ""

    original_base = base

    # 1. Fix typos first
    lower_base = base.lower()
    for typo, correct in TYPO_FIXES.items():
        lower_base = lower_base.replace(typo, correct)
    base = lower_base

    # 2. CamelCase -> kebab-case: doubleClick -> double-click, WebSocketsPart1 -> web-sockets-part1
    base = re.sub(r'([a-z0-9])([A-Z])', r'\1-\2', base)
    base = base.lower()

    # 3. Replace spaces, underscores, multiple dashes with single dash
    base = re.sub(r'[_\s]+', '-', base)
    base = re.sub(r'-+', '-', base)
    base = base.strip('-')

    # 4. Remove special chars except dash and dot
    base = re.sub(r'[^a-z0-9\-]', '', base)

    return base + ext if base else original_base + ext

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--apply", action="store_true", help="Actually rename. Without this, just dry-run.")
    args = parser.parse_args()

    root = os.getcwd()
    renames: list[tuple[str, str]] = []

    for dirpath, dirnames, filenames in os.walk(root, topdown=False):
        # Skip .git etc
        dirnames[:] = [d for d in dirnames if d not in SKIP_DIRS]
        if any(skip in dirpath.split(os.sep) for skip in SKIP_DIRS):
            continue

        # Files
        for name in filenames:
            if name in ["fix_names.py", ".gitignore"]:
                continue
            new_name = clean_name(name)
            if new_name != name:
                renames.append((os.path.join(dirpath, name), os.path.join(dirpath, new_name)))

        # Folders
        for name in dirnames:
            new_name = clean_name(name)
            if new_name != name:
                renames.append((os.path.join(dirpath, name), os.path.join(dirpath, new_name)))

    if not renames:
        print("Nothing to rename. All clean!")
        return

    print(f"Found {len(renames)} things to rename:\n")
    for old, new in renames:
        print(f"  {os.path.relpath(old, root)}")
        print(f"  -> {os.path.relpath(new, root)}\n")

    if not args.apply:
        print("DRY-RUN ONLY. Nothing changed.")
        print("If this looks good, run: python fix_names.py --apply")
        return

    confirm = input("Type YES to rename all: ")
    if confirm != "YES":
        print("Cancelled.")
        return

    for old, new in renames:
        try:
            if os.path.exists(new):
                print(f"SKIP (already exists): {new}")
                continue
            os.rename(old, new)
            print(f"Renamed: {old} -> {new}")
        except Exception as e:
            print(f"FAILED {old}: {e}")

    print("\nDone!")

if __name__ == "__main__":
    main()