"""Reproducible local development ZIPs; integrity and shared-runtime parity gates."""
import argparse
import hashlib
import json
import os
import re
import subprocess
from html.parser import HTMLParser
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
DIST = ROOT / "dist"
NAME = "StarSurf-BrowserBoy-Advance"
EXTENSION_ONLY = {"manifest.json", "toolbar.js"}

def require(condition, message):
    if not condition:
        raise RuntimeError(message)

def digest(data):
    return hashlib.sha256(data).hexdigest()

def inventory(folder):
    require(folder.is_dir(), "Build output missing: " + str(folder))
    result = {}
    for path in sorted(folder.rglob("*")):
        require(not path.is_symlink(), "Symlink not allowed: " + str(path))
        if path.is_file():
            result[path.relative_to(folder).as_posix()] = path.read_bytes()
    return result

class EntryParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.paths = []
    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == "script":
            require("src" in a, "Inline entry scripts not permitted")
            self.paths.append(a["src"])
        if tag == "link" and a.get("rel") == "stylesheet":
            self.paths.append(a["href"])

def validate_local(folder, items):
    parser = EntryParser()
    parser.feed(items["index.html"].decode())
    imports = re.compile(r"""(?:\bfrom\s*|\bimport\s*(?:\(\s*)?)(["'])([^"'\r\n]+)\1""")
    def check(name, spec):
        require(spec.startswith(("./", "../")), "Non-local module or entry path: " + name + " -> " + spec)
        target = (folder / name).parent / spec
        require(target.resolve().is_relative_to(folder.resolve()) and target.is_file(), "Unresolved local path: " + name + " -> " + spec)
    for spec in parser.paths:
        check("index.html", spec)
    for name, data in items.items():
        if name.endswith(".js") and not name.startswith("vendor/"):
            for _, spec in imports.findall(data.decode()):
                check(name, spec)

def build_zip(name, items):
    path = DIST / name
    with ZipFile(path, "w", compression=ZIP_DEFLATED, compresslevel=9) as z:
        for key, data in sorted(items.items()):
            info = ZipInfo(key, (2020, 1, 1, 0, 0, 0))
            info.compress_type = ZIP_DEFLATED
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            z.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(path) as z:
        require(z.testzip() is None and sorted(z.namelist()) == sorted(items), "ZIP membership or CRC mismatch")
        for key, data in items.items():
            require(digest(z.read(key)) == digest(data), "ZIP readback mismatch: " + key)
    return {"file": name, "bytes": path.stat().st_size, "files": len(items), "sha256": digest(path.read_bytes())}

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--require-runtime", action="store_true")
    args = parser.parse_args()
    version = json.loads((ROOT / "package.json").read_text())["version"]
    lock = json.loads((ROOT / "package-lock.json").read_text())
    require(lock["version"] == version and lock["packages"][""]["version"] == version, "Version/lock mismatch")
    web, ext = inventory(DIST / "web"), inventory(DIST / "extension")
    require(set(ext) - set(web) == EXTENSION_ONLY and set(web) <= set(ext), "Web/extension membership drift")
    require(all(ext[name] == data for name, data in web.items()), "Web/extension shared runtime bytes differ")
    manifest = json.loads(ext["manifest.json"])
    require(manifest["version"] == version and manifest["manifest_version"] == 3, "Manifest version mismatch")
    require(manifest["chrome_url_overrides"]["newtab"] == "index.html", "New-tab entry mismatch")
    require(manifest["background"]["service_worker"] in ext, "Service worker missing")
    for key in ("permissions", "host_permissions", "optional_permissions", "optional_host_permissions", "content_scripts", "externally_connectable"):
        require(not manifest.get(key), "Unexpected extension authority: " + key)
    require(manifest["content_security_policy"]["extension_pages"] == "script-src 'self'; object-src 'self'", "Unexpected extension CSP")
    for name in ("index.html", "main.js", "styles.css", "vendor/three.module.min.js", "vendor/three.core.min.js", "vendor/THREE-LICENSE.txt", "THIRD-PARTY-NOTICES.md"):
        require(name in web, "Required runtime or notice missing: " + name)
    require(any(name.startswith("asset-manifests/") for name in web), "Asset provenance missing")
    validate_local(DIST / "web", web)
    validate_local(DIST / "extension", ext)
    commit = os.environ.get("GITHUB_SHA") or subprocess.check_output(["git", "rev-parse", "HEAD"], cwd=ROOT, text=True).strip()
    runtime_path = DIST / "qualification" / "runtime.json"
    runtime = json.loads(runtime_path.read_text()) if runtime_path.exists() else None
    if args.require_runtime:
        require(runtime and runtime.get("passed") is True and runtime.get("commit") == commit, "Missing or stale integrated runtime receipt")
    packages = [build_zip(f"{NAME}-{version}-{target}.zip", items) for target, items in (("extension", ext), ("web", web))]
    receipt = {"version": version, "milestone": "Combat Overdrive 17E RC", "sourceCommit": commit, "sharedRuntimeFiles": len(web), "identicalSharedRuntime": True, "manifestPermissions": [], "localImportAndEntryCheck": True, "archiveReadback": True, "runtimeQualification": runtime if runtime and runtime.get("commit") == commit else None, "packages": packages, "scope": "Development preview; static local-path checks, byte parity and ZIP readback, not a Chrome Web Store release or physical device certification"}
    (DIST / "SHA256SUMS.txt").write_text("".join(f"{p['sha256']}  {p['file']}\n" for p in packages))
    (DIST / "release-receipt.json").write_text(json.dumps(receipt, indent=2) + "\n")
    print(json.dumps({k: receipt[k] for k in ("version", "sourceCommit", "sharedRuntimeFiles", "packages")}, indent=2))

if __name__ == "__main__":
    main()
