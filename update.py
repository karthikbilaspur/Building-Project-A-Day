"""Put your GitHub username and repository link into README.md.

Run from the repo root:  python update_readme.py
"""
import re
from pathlib import Path

USERNAME = "karthikbilaspur"
REPO_URL = f"https://github.com/{USERNAME}/Building-Project-A-Day.git"

readme = Path(__file__).resolve().parent / "README.md"
# read and write bytes so Windows line endings are kept
text = readme.read_bytes().decode("utf-8")
newline = "\r\n" if "\r\n" in text else "\n"

count = text.count("your-github-username")
text = text.replace("your-github-username", USERNAME)

if REPO_URL not in text:
    line = f"**Repository:** {REPO_URL}"
    # place it just under the first heading
    text, added = re.subn(r"^(# [^\r\n]*)",
                          lambda m: m.group(1) + newline * 2 + line,
                          text, count=1, flags=re.MULTILINE)
    if not added:
        text = line + newline * 2 + text

readme.write_bytes(text.encode("utf-8"))
print(f"Replaced {count} placeholders. README.md now includes {REPO_URL}")
