"""Safety check after every change to jointradeversity.com (run by .github/workflows/site-check.yml).

Part 1 checks the pushed files, part 2 checks the published site. Every problem found is written
to problems.md (empty file = all good) and the full report is printed. Nothing is changed anywhere.
Usage: python site_check.py <repo folder>   (env: SITE, LIVE=0 to skip the live part, DEPLOY=<pages result>)
"""
import json, os, pathlib, re, shutil, subprocess, sys, tempfile, time, urllib.error, urllib.request

ROOT = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
SITE = os.environ.get("SITE", "https://jointradeversity.com").rstrip("/")
LIVE = os.environ.get("LIVE", "1") == "1"
probs, report = [], []


def bad(area, msg):
    probs.append(f"- **{area}**: {msg}")
    report.append(f"PROBLEM {area}: {msg}")


def ok(msg):
    report.append("OK      " + msg)


files = subprocess.run(["git", "ls-files"], cwd=ROOT, capture_output=True, text=True).stdout.split("\n")
files = [f for f in files if f and not f.startswith(".claude/")]
fileset = set(files)

# ---------- 1. the pushed files ----------
if os.environ.get("DEPLOY") == "failure":
    bad("Publishing", "GitHub Pages could not publish this change: the live site still shows the previous version")

idx = (ROOT / "index.html").read_text(encoding="utf-8", errors="ignore")
m = re.search(r'APP_VER="([^"]+)"', idx)
appver = m.group(1) if m else None
try:
    vj = json.loads((ROOT / "version.json").read_text(encoding="utf-8")).get("v")
except Exception as e:
    vj = None
    bad("version.json", f"can't be read ({e})")
if appver and vj and appver != vj:
    bad("Update banner", f'index.html APP_VER "{appver}" and version.json "{vj}" differ: members would see the update bar forever')
else:
    ok(f"update banner version matches ({vj})")

n = 0
for f in files:
    if f.endswith((".json", ".webmanifest")):
        n += 1
        try:
            json.loads((ROOT / f).read_text(encoding="utf-8"))
        except Exception as e:
            bad("Broken data file", f"{f}: {str(e)[:100]}")
ok(f"{n} data files read")

node = shutil.which("node")
n = 0
if node:
    tmp = tempfile.mkdtemp()
    for f in files:
        if not f.endswith(".js") or f.startswith("vendor/"):
            continue
        n += 1
        r = subprocess.run([node, "--check", str(ROOT / f)], capture_output=True, text=True)
        if r.returncode and re.search(r"import statement|export|Cannot use import|await is only valid", r.stderr):
            copy = pathlib.Path(tmp) / (pathlib.Path(f).stem + ".mjs")  # ES module: check it as a module
            shutil.copy(ROOT / f, copy)
            r = subprocess.run([node, "--check", str(copy)], capture_output=True, text=True)
        if r.returncode:
            lines = [l.strip() for l in r.stderr.splitlines() if l.strip()]
            msg = next((l for l in lines if "Error" in l), lines[0] if lines else "syntax error")
            where = next((l for l in lines if re.search(r":\d+$", l)), "")
            bad("JavaScript error", f"{f}: {msg[:140]}" + (f" (line {where.rsplit(':', 1)[-1]})" if where else ""))
    if not any("JavaScript error" in p for p in probs): ok(f"{n} script files parse")
else:
    report.append("SKIPPED script check (node not found)")

skip = re.compile(r"^(https?:|mailto:|tel:|data:|javascript:|blob:|#|//|\{|\$)")
n = 0
for f in files:
    if not f.endswith(".html"):
        continue
    html = (ROOT / f).read_text(encoding="utf-8", errors="ignore")
    html = re.sub(r"<script\b(?![^>]*\bsrc=)[^>]*>.*?</script>", "", html, flags=re.S | re.I)  # links built by scripts are not files
    for ref in re.findall(r'\b(?:src|href)\s*=\s*"([^"]+)"', html):
        if skip.match(ref) or "${" in ref or "{{" in ref:
            continue
        p = ref.split("#")[0].split("?")[0]
        if not p:
            continue
        n += 1
        base = "" if p.startswith("/") else str(pathlib.PurePosixPath(f).parent)
        t = os.path.normpath(os.path.join(base, p.lstrip("/"))).replace("\\", "/")
        t = "" if t == "." else t
        cands = [t, (t + "/index.html").lstrip("/"), t + ".html"]
        if not any(c in fileset for c in cands):
            bad("Broken link", f"{f} points to {ref} (no such file)")
if not any("Broken link" in p for p in probs): ok(f"{n} local links and files checked")

secret = re.compile(r"(sk_live_[0-9A-Za-z]{10,}|-----BEGIN [A-Z ]*PRIVATE KEY-----|c2VydmljZV9yb2xl|ghp_[0-9A-Za-z]{30,}|github_pat_[0-9A-Za-z_]{30,}|re_[0-9A-Za-z]{8}_[0-9A-Za-z]{16,})")
for f in files:
    if f.startswith(("download/", "vendor/")) or not f.endswith((".html", ".js", ".json", ".md", ".txt", ".css", ".yml", ".py", ".webmanifest", ".xml")):
        continue
    s = (ROOT / f).read_text(encoding="utf-8", errors="ignore")
    if f == ".github/scripts/site_check.py":
        continue
    hit = secret.search(s)
    if hit:
        bad("Possible secret in the code", f"{f}: something that looks like a private key or token ({hit.group(0)[:6]}...). Remove it and change that key")
if not any("Possible secret" in p for p in probs): ok("no secret keys found in the files")


# ---------- 2. the published site ----------
def get(url):
    for i in range(3):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "TradeversitySiteCheck/1.0"}), timeout=25)
            return r.status, r.read()
        except urllib.error.HTTPError as e:
            if e.code < 500 or i == 2:
                return e.code, b""
        except Exception:
            if i == 2:
                return 0, b""
        time.sleep(10)


if LIVE:
    live = None
    for i in range(24):  # GitHub Pages can take a few minutes to show the new version
        st, b = get(SITE + "/version.json?t=" + str(int(time.time())))
        try:
            live = json.loads(b).get("v")
        except Exception:
            live = None
        if not vj or live == vj:
            break
        time.sleep(15)
    if vj and live != vj:
        bad("Publishing", f'after 6 minutes the live site still shows version "{live}", the pushed files say "{vj}"')
    else:
        ok(f"live site shows version {live}")
    pages = ["/", "/welcome.html", "/support.html", "/privacy.html", "/terms.html", "/links", "/risk-calculator.html",
             "/consistency-rule.html", "/prop-firm-coupons.html", "/reset-password.html", "/cerebra/", "/cerebra/login.html",
             "/cerebra/signup.html", "/cerebra/account.html", "/cerebra/app.html", "/cerebra/security.html", "/cerebra/pricing.html",
             "/cerebra/contact.html", "/cerebra/privacy.html", "/cerebra/terms.html", "/cerebra/acceptable-use.html",
             "/download/player.json", "/download/android.json", "/version.json", "/sitemap.xml"]
    down = 0
    for p in pages:
        st, _ = get(SITE + p)
        if st != 200:
            down += 1
            bad("Page down", f"{SITE}{p} answers HTTP {st}")
    ok(f"{len(pages) - down}/{len(pages)} live pages answer")

(ROOT / "problems.md").write_text("\n".join(probs) + ("\n" if probs else ""), encoding="utf-8")
print("\n".join(report))
print(f"\n{len(probs)} problem(s)")
