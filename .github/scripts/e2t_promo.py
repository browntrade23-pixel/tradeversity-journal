"""Reads Earn2Trade's current public offer and keeps the site's discount up to date.

Earn2Trade applies its current offer to the partner code BROWN23 (checked 3 Dec 2026:
BROWN23 at checkout = the same % as their public code). The live offer is served by their offer address (API);
the homepage carries a copy ("initialOffer": dates, % per plan) that can stay on an ended offer (seen 28 Dec 2026),
so both are read and the one running today wins. This script:
  1. writes e2t-promo.js  (window.E2T_PROMO, read by the welcome ad, the pop-ups and the coupon box)
  2. sets the Earn2Trade % in propfirms-coupons.js (prop firm tracker) and logs the change in propfirms-updates.js
Nothing is written when nothing changed. Exit code 1 if the offer can't be read (GitHub then emails the owner);
the site keeps the last values, and hides the % by itself once the saved offer's end date has passed.
Run: python .github/scripts/e2t_promo.py   (from the repository root)
"""
import datetime as dt, json, re, sys, urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SRC = "https://www.earn2trade.com/"
API = "https://www.earn2trade.com/api/offer/en"
CODE, URL = "BROWN23", "https://www.earn2trade.com/?a_pid=BROWN23"
OUT = ROOT / "e2t-promo.js"
HIST = ROOT / "e2t-promo-history.json"  # every offer change, newest first (shown in the command center's Affiliate area)


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",
                                               "Accept-Language": "en-US,en;q=0.9"})
    with urllib.request.urlopen(req, timeout=40) as r:
        return r.read().decode("utf-8", "replace")


def page_text(html):
    """Next.js puts its data in self.__next_f.push([1,"..."]) strings: decode them and join with the html."""
    parts = []
    for m in re.finditer(r'self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)', html):
        try:
            parts.append(json.loads(m.group(1)))
        except Exception:
            pass
    return "\n".join(parts) + "\n" + html


def obj_after(text, key):
    """The JSON object that follows "key": (string-aware brace matching)."""
    i = text.find('"%s":' % key)
    if i < 0:
        return None
    i = text.find("{", i)
    depth, ins, esc = 0, False, False
    for j in range(i, len(text)):
        c = text[j]
        if ins:
            esc = (c == "\\" and not esc)
            if c == '"' and not esc:
                ins = False
            elif c != "\\":
                esc = False
            continue
        if c == '"':
            ins = True
        elif c == "{":
            depth += 1
        elif c == "}":
            depth -= 1
            if depth == 0:
                return json.loads(text[i:j + 1])
    return None


def plain(s):
    return re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", s or "")).strip()


def dates(o):
    return (o.get("startsAt") or o.get("date") or "")[:10], (o.get("endsAt") or o.get("expires") or "")[:10]


def is_live(o, today):
    starts, ends = dates(o)
    return (not starts or starts <= today) and (not ends or today <= ends)


def read_offer(today):
    """The offer running today, from the live address first, then the homepage copy (None if neither can be read)."""
    found = []
    for name, get in (("live offer", lambda: json.loads(fetch(API))),
                      ("homepage", lambda: obj_after(page_text(fetch(SRC)), "initialOffer"))):
        try:
            o = get()
            if not isinstance(o, dict) or not isinstance(o.get("offer"), dict):
                raise ValueError("no offer data found")
            found.append(o)
        except Exception as e:
            print(f"::warning::Earn2Trade {name} could not be read: {e}")
    # running today first, then the newest start date; on a tie the live address wins (max keeps the first)
    return max(found, key=lambda o: (is_live(o, today), dates(o)[0])) if found else None


def main():
    today = dt.datetime.now(dt.timezone.utc).date().isoformat()
    o = read_offer(today)
    if not o:
        print("::error::Earn2Trade's offer could not be read anywhere: the site changed, check e2t_promo.py")
        return 1
    off = o["offer"]
    plans, base, pp = off.get("plans") or [], off.get("percent") or 0, off.get("planPercents") or {}

    def fam(prefix):  # lowest % of a plan family (never promise more than every plan gets)
        v = [int(pp.get(p, base)) for p in plans if p.lower().startswith(prefix)]
        return min(v) if v else 0

    ends, live = dates(o)[1], is_live(o, today)
    tcp, gau, acc = (fam("tcp"), fam("gau"), fam("acc")) if live else (0, 0, 0)
    ann = o.get("announcement") or {}
    mo = re.search(r"first (\d+) months?", plain(ann.get("tcpLine", "")), re.I)
    new = {"code": CODE, "url": URL, "tcp": tcp, "gau": gau, "acc": acc, "max": max(tcp, gau, acc),
           "months": int(mo.group(1)) if mo else None, "ends": ends if live else None,
           "title": plain((o.get("copy") or {}).get("title", "")) or None}

    old = {}
    if OUT.exists():
        m = re.search(r"window\.E2T_PROMO=(\{.*\});", OUT.read_text(encoding="utf-8"))
        old = json.loads(m.group(1)) if m else {}
    if {k: v for k, v in old.items() if k != "since"} == new:
        print(f"No change: Earn2Trade offer still TCP {tcp}% / Gauntlet {gau}% / Access {acc}%, ends {ends}")
        return 0
    new["since"] = today
    OUT.write_text("/* Earn2Trade's current offer for the partner code BROWN23.\n"
                   "   Updated automatically from earn2trade.com by .github/workflows/e2t-promo.yml (twice a day). Do not edit by hand.\n"
                   "   tcp / gau / acc = % off Trader Career Path / Gauntlet / Access (0 = no offer right now); months = how many months the TCP/GAU % lasts; ends = last day. */\n"
                   "window.E2T_PROMO=" + json.dumps(new, separators=(",", ":"), sort_keys=True) + ";\n", encoding="utf-8")
    print(f"Updated: TCP {tcp}% / Gauntlet {gau}% / Access {acc}%, ends {ends} (was {old.get('tcp')}/{old.get('gau')}/{old.get('acc')})")
    try:
        hist = json.loads(HIST.read_text(encoding="utf-8")) if HIST.exists() else []
    except Exception:
        hist = []
    hist.insert(0, {"date": today, "tcp": tcp, "gau": gau, "acc": acc, "months": new["months"], "ends": new["ends"], "title": new["title"],
                    "prev": {k: old.get(k) for k in ("tcp", "gau", "acc", "ends")} if old else None})
    HIST.write_text(json.dumps(hist[:30], ensure_ascii=False, indent=1) + chr(10), encoding="utf-8")

    # prop firm tracker: its Earn2Trade programs are Trader Career Path + Gauntlet Mini -> the lower of the two
    pct = min(tcp, gau)
    cp = ROOT / "propfirms-coupons.js"
    s = cp.read_text(encoding="utf-8")
    m = re.search(r"(earn2trade:\{pct:)(\d+)", s)
    if pct > 0 and m and int(m.group(2)) != pct:
        cp.write_text(s[:m.start(2)] + str(pct) + s[m.end(2):], encoding="utf-8")
        up = ROOT / "propfirms-updates.js"
        u = up.read_text(encoding="utf-8")
        when = f", until {dt.date.fromisoformat(ends).strftime('%d %b %Y')}" if ends else ""
        extra = f" (first {new['months']} months)" if new["months"] else ""
        line = ('  {date:"%s",kind:"discount",firm:"Earn2Trade",text:"BROWN23: -%s%% → -%d%%%s on Trader Career Path and Gauntlet%s. '
                'Earn2Trade\'s current offer, read automatically from earn2trade.com."},\n') % (today, m.group(2), pct, extra, when)
        u = u.replace("window.PF_UPDATES=[\n", "window.PF_UPDATES=[\n" + line, 1)
        up.write_text(u, encoding="utf-8")
        print(f"Prop firm tracker: Earn2Trade -{m.group(2)}% -> -{pct}%")
    return 0


if __name__ == "__main__":
    sys.exit(main())
