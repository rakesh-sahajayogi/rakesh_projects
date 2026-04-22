"""
Grocery price scraper — Woolworths & Coles (Australia).
Aldi does not publish all grocery prices online; those prices are kept
from the last known values in products.json.

Run manually:  python scraper/scrape.py
Scheduled via: .github/workflows/scrape.yml  (Wed & Sat 6am AEST)
"""

import json
import time
import logging
import sys
from datetime import datetime, timezone
from difflib import SequenceMatcher
from pathlib import Path

import requests

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(message)s",
    datefmt="%H:%M:%S",
)
log = logging.getLogger(__name__)

# ── Paths ────────────────────────────────────────────────────────────
ROOT        = Path(__file__).parent.parent
PRODUCTS_JS = ROOT / "grocery-compare" / "data.js"
PRODUCTS_SRC= Path(__file__).parent / "products.json"

# ── Config ───────────────────────────────────────────────────────────
REQUEST_DELAY = 2.0   # seconds between store requests per product
RETRY_DELAY   = 8.0   # seconds to wait after a rate-limit (429)
MAX_RETRIES   = 3
MIN_MATCH     = 0.35  # minimum similarity score to accept a result

BROWSER_HEADERS = {
    "User-Agent": (
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) "
        "AppleWebKit/537.36 (KHTML, like Gecko) "
        "Chrome/124.0.0.0 Safari/537.36"
    ),
    "Accept-Language": "en-AU,en;q=0.9",
    "Accept-Encoding": "gzip, deflate, br",
}


# ── HTTP helpers ─────────────────────────────────────────────────────
def make_session() -> requests.Session:
    s = requests.Session()
    s.headers.update(BROWSER_HEADERS)
    return s


def get_json(session, url, *, params=None, extra_headers=None, label=""):
    headers = dict(extra_headers or {})
    for attempt in range(1, MAX_RETRIES + 1):
        try:
            resp = session.get(url, params=params, headers=headers, timeout=20)
            if resp.status_code == 429:
                wait = RETRY_DELAY * attempt
                log.warning(f"{label} rate-limited (429) — waiting {wait}s")
                time.sleep(wait)
                continue
            resp.raise_for_status()
            return resp.json()
        except requests.exceptions.JSONDecodeError:
            log.warning(f"{label} non-JSON response (attempt {attempt})")
        except requests.exceptions.RequestException as exc:
            log.warning(f"{label} request error (attempt {attempt}): {exc}")
            time.sleep(RETRY_DELAY)
    return None


# ── Similarity matching ───────────────────────────────────────────────
def similarity(a: str, b: str) -> float:
    return SequenceMatcher(None, a.lower(), b.lower()).ratio()


def best_price(candidates, target_name: str, target_unit: str,
               name_key, price_key) -> float | None:
    """
    Return the price of the candidate whose name best matches target_name.
    Boosts score when the unit string appears in the candidate name.
    """
    best_score = 0.0
    result = None
    unit_lc = target_unit.lower().replace(" ", "")

    for c in candidates:
        raw_name = c.get(name_key, "") if isinstance(c, dict) else ""
        price = None

        if isinstance(price_key, str):
            price = c.get(price_key) if isinstance(c, dict) else None
        elif callable(price_key):
            price = price_key(c)

        if not raw_name or price is None:
            continue

        try:
            price = float(price)
        except (TypeError, ValueError):
            continue

        score = similarity(target_name, raw_name)
        if unit_lc and unit_lc in raw_name.lower().replace(" ", ""):
            score += 0.25

        if score > best_score and score >= MIN_MATCH:
            best_score = score
            result = round(price, 2)

    return result


# ── Woolworths ────────────────────────────────────────────────────────
WW_SEARCH = "https://www.woolworths.com.au/apis/ui/Search/products"
WW_HEADERS = {
    "Accept": "application/json, text/plain, */*",
    "Referer": "https://www.woolworths.com.au/shop/search/products",
    "Origin": "https://www.woolworths.com.au",
}


def woolworths_price(session, product: dict) -> float | None:
    data = get_json(
        session, WW_SEARCH,
        params={
            "searchTerm": product["name"],
            "pageSize": 10,
            "pageNumber": 1,
            "sortType": "TraderRelevance",
            "isMobile": "false",
            "filters": "",
        },
        extra_headers=WW_HEADERS,
        label="Woolworths",
    )
    if not data:
        return None

    # Response shape: {"Products": [{"Name": ..., "Price": ..., "WasPrice": ...}]}
    candidates = data.get("Products", [])

    def ww_price_key(c):
        return c.get("Price") or c.get("WasPrice")

    price = best_price(candidates, product["name"], product["unit"],
                       name_key="Name", price_key=ww_price_key)
    return price


# ── Coles ─────────────────────────────────────────────────────────────
COLES_SEARCH = "https://www.coles.com.au/api/2.0/page/search"
COLES_HEADERS = {
    "Accept": "application/json, text/plain, */*",
    "Referer": "https://www.coles.com.au/search",
    "Origin": "https://www.coles.com.au",
    "x-requested-with": "XMLHttpRequest",
}


def coles_price(session, product: dict) -> float | None:
    data = get_json(
        session, COLES_SEARCH,
        params={"q": product["name"], "page": 1},
        extra_headers=COLES_HEADERS,
        label="Coles",
    )
    if not data:
        return None

    # Coles response shape varies; try common paths
    candidates = (
        data.get("catalogGroupView")
        or data.get("results")
        or data.get("products")
        or []
    )
    # Nested under searchData
    if not candidates:
        candidates = (
            data.get("pageProps", {})
                .get("searchData", {})
                .get("catalogGroupView", [])
        )

    def coles_price_key(c):
        pricing = c.get("pricing", {})
        return pricing.get("now") or pricing.get("was") or c.get("price")

    price = best_price(candidates, product["name"], product["unit"],
                       name_key="name", price_key=coles_price_key)
    return price


# ── Output ────────────────────────────────────────────────────────────
def write_data_js(products: list[dict]) -> None:
    ts = datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M UTC")
    lines = [
        "// Auto-generated by scraper/scrape.py — do not edit manually",
        f"// Last updated: {ts}",
        "const PRODUCTS = [",
    ]
    for p in products:
        aldi    = str(p["aldi"])    if p["aldi"]    is not None else "null"
        coles   = str(p["coles"])   if p["coles"]   is not None else "null"
        woolies = str(p["woolies"]) if p["woolies"] is not None else "null"
        lines.append(
            f'  {{ id: {p["id"]}, name: {json.dumps(p["name"])}, '
            f'category: {json.dumps(p["category"])}, unit: {json.dumps(p["unit"])}, '
            f"aldi: {aldi}, coles: {coles}, woolies: {woolies} }},"
        )
    lines.append("];")
    PRODUCTS_JS.write_text("\n".join(lines) + "\n", encoding="utf-8")
    log.info(f"Wrote {len(products)} products → {PRODUCTS_JS}")


# ── Main ─────────────────────────────────────────────────────────────
def main():
    products = json.loads(PRODUCTS_SRC.read_text(encoding="utf-8"))
    session  = make_session()
    updated  = []
    errors   = {"woolies": 0, "coles": 0}

    log.info(f"Scraping {len(products)} products …")

    for i, p in enumerate(products, 1):
        entry = dict(p)
        log.info(f"[{i:>3}/{len(products)}] {p['name']}")

        # ── Woolworths ────────────────────────────────────────────────
        ww = woolworths_price(session, p)
        if ww is not None:
            entry["woolies"] = ww
            log.info(f"         Woolworths  → ${ww:.2f}")
        else:
            errors["woolies"] += 1
            log.info(f"         Woolworths  → no match, keeping ${entry.get('woolies')}")
        time.sleep(REQUEST_DELAY)

        # ── Coles ─────────────────────────────────────────────────────
        co = coles_price(session, p)
        if co is not None:
            entry["coles"] = co
            log.info(f"         Coles       → ${co:.2f}")
        else:
            errors["coles"] += 1
            log.info(f"         Coles       → no match, keeping ${entry.get('coles')}")
        time.sleep(REQUEST_DELAY)

        # ── Aldi ──────────────────────────────────────────────────────
        # Aldi AU does not list all grocery prices online.
        # Prices are updated manually in products.json each quarter.
        log.info(f"         Aldi        → ${entry.get('aldi')} (manual)")

        updated.append(entry)

    log.info(
        f"\nDone. Woolworths misses: {errors['woolies']}, "
        f"Coles misses: {errors['coles']}"
    )
    write_data_js(updated)

    # Exit non-zero if more than half the products failed both stores
    if errors["woolies"] + errors["coles"] > len(products):
        log.error("Too many failures — check if store APIs have changed.")
        sys.exit(1)


if __name__ == "__main__":
    main()
