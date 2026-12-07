#!/usr/bin/env python3
"""
Nexus E-Commerce Dynamic High-RPS Event Generator & Full-Stack Observer
-----------------------------------------------------------------------
Generates configurable high-throughput traffic (requests/sec) across UI pages,
Server APIs, PostgreSQL transactions, Redis cache/wishlist operations, and OTel
chaos probes while observing live responses from:
  - Next.js App Server (/api/health, /api/metrics, per-layer latencies)
  - PostgreSQL Database (postgres-exporter :9187)
  - Redis Cache (redis-exporter :9121)
  - ClickHouse OTel Warehouse (:8123)
  - Grafana (:3001), CH-UI (:5521), Shyft (:8443), Prometheus (:9090)

Usage:
  python scripts/dynamic-event-generator.py --rps 25 --duration 20 --workers 12
  python scripts/dynamic-event-generator.py --rps 40 --duration 0   # continuous until Ctrl+C
"""

import argparse
import collections
import concurrent.futures
import json
import os
import random
import re
import ssl
import statistics
import sys
import threading
import time
import urllib.error
import urllib.parse
import urllib.request

# Ensure UTF-8 output on Windows consoles
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8", errors="replace")

# Bypass any shell HTTP_PROXY/HTTPS_PROXY when hitting local Docker services
NO_PROXY_OPENER = urllib.request.build_opener(urllib.request.ProxyHandler({}))
SSL_UNVERIFIED = ssl._create_unverified_context()
NO_PROXY_HTTPS_OPENER = urllib.request.build_opener(
    urllib.request.ProxyHandler({}),
    urllib.request.HTTPSHandler(context=SSL_UNVERIFIED),
)

PRODUCTS = [
    "iphone-15-pro-max",
    "samsung-galaxy-s24-ultra",
    "anker-737-power-bank-140w",
    "satechi-triple-4k-display-docking-station",
    "keychron-k2-pro-wireless-mechanical-keyboard",
]
CATEGORIES = ["smartphones", "laptops", "accessories", "audio", "chargers"]
SEARCH_QUERIES = ["apple", "iphone", "samsung", "anker", "dock", "keyboard", "wireless", "usb-c"]
VALID_COUPONS = ["WELCOME10", "NEXUS500", "ACCESSORY20", "PROMAX1500", "FREESHIP"]
INVALID_COUPONS = ["EXPIRED99", "FAKESTORE", "NONE2026"]
TRADE_IN_PAYLOADS = [
    {"brand": "Apple", "model": "iPhone 13 Pro", "storage": "256GB", "screenCondition": "flawless", "bodyCondition": "good", "functionalIssues": []},
    {"brand": "Samsung", "model": "Galaxy S23", "storage": "128GB", "screenCondition": "good", "bodyCondition": "fair", "functionalIssues": ["battery"]},
    {"brand": "Apple", "model": "MacBook Air M2", "storage": "512GB", "screenCondition": "flawless", "bodyCondition": "flawless", "functionalIssues": []},
    {"brand": "OnePlus", "model": "11 5G", "storage": "256GB", "screenCondition": "cracked", "bodyCondition": "scuffed", "functionalIssues": ["camera"]},
]
USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/126.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_5) Version/17.5 Safari/605.1.15",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) Mobile/15E148",
    "NexusLoadRunner/2.0",
]


def http_call(method, url, payload=None, headers=None, timeout=15, https_unverified=False):
    hdrs = {"User-Agent": random.choice(USER_AGENTS), "Accept": "application/json, text/html, */*"}
    if headers:
        hdrs.update(headers)
    body = None
    if payload is not None:
        body = json.dumps(payload).encode("utf-8")
        hdrs["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=body, headers=hdrs, method=method)
    opener = NO_PROXY_HTTPS_OPENER if https_unverified else NO_PROXY_OPENER
    t0 = time.perf_counter()
    try:
        with opener.open(req, timeout=timeout) as resp:
            raw = resp.read()
            ms = (time.perf_counter() - t0) * 1000.0
            return resp.status, ms, len(raw), raw, dict(resp.headers)
    except urllib.error.HTTPError as e:
        raw = e.read() if hasattr(e, "read") else b""
        ms = (time.perf_counter() - t0) * 1000.0
        return e.code, ms, len(raw), raw, dict(e.headers or {})
    except Exception as exc:
        ms = (time.perf_counter() - t0) * 1000.0
        return 0, ms, 0, str(exc).encode("utf-8"), {}


def authenticate_demo_user(base_url):
    """Logs in as the seeded customer account and returns a Cookie header value."""
    status, _, _, _, headers = http_call(
        "POST",
        f"{base_url}/api/auth/login",
        {"email": "john@example.com", "password": "customer123"},
        timeout=20,
    )
    if status == 200:
        for k, v in headers.items():
            if k.lower() == "set-cookie" and "nexus_auth_token=" in v:
                return v.split(";", 1)[0]
    return None


def parse_prom_metric(text, name, label_filter=None, sum_matches=False):
    pattern = re.compile(rf"^{re.escape(name)}(\{{[^}}]*\}})?\s+([0-9eE.+\-]+)")
    total = 0.0
    found = False
    for line in text.splitlines():
        if not line or line.startswith("#"):
            continue
        m = pattern.match(line)
        if not m:
            continue
        labels = m.group(1) or ""
        if label_filter and label_filter not in labels:
            continue
        val = float(m.group(2))
        if not sum_matches:
            return val
        total += val
        found = True
    return total if found else None


def percentile(values, p):
    if not values:
        return 0.0
    if len(values) == 1:
        return values[0]
    s = sorted(values)
    k = (len(s) - 1) * (p / 100.0)
    f = int(k)
    c = min(f + 1, len(s) - 1)
    return s[f] + (s[c] - s[f]) * (k - f)


class StatsTracker:
    def __init__(self):
        self.lock = threading.Lock()
        self.events = []
        self.window_events = []

    def record(self, layer, route_key, status, ms, byte_count):
        item = (layer, route_key, status, ms, byte_count)
        with self.lock:
            self.events.append(item)
            self.window_events.append(item)

    def drain_window(self):
        with self.lock:
            items = self.window_events
            self.window_events = []
            return items

    def snapshot_all(self):
        with self.lock:
            return list(self.events)


class StackObserver:
    """Polls App, Postgres, Redis, ClickHouse, and UI endpoints for live telemetry."""

    def __init__(self, app_url, pg_url, redis_url, ch_url, prom_url, grafana_url, chui_url, shyft_url):
        self.app_url = app_url
        self.pg_url = pg_url
        self.redis_url = redis_url
        self.ch_url = ch_url
        self.prom_url = prom_url
        self.grafana_url = grafana_url
        self.chui_url = chui_url
        self.shyft_url = shyft_url
        self.prev = None

    def check_endpoints(self):
        checks = [
            ("Next.js App", f"{self.app_url}/api/health", False),
            ("Postgres Exporter", f"{self.pg_url}/metrics", False),
            ("Redis Exporter", f"{self.redis_url}/metrics", False),
            ("ClickHouse DB", f"{self.ch_url}/ping", False),
            ("CH-UI Workspace", f"{self.chui_url}/", False),
            ("Prometheus", f"{self.prom_url}/-/healthy", False),
            ("Grafana", f"{self.grafana_url}/api/health", False),
            ("Shyft Observer", f"{self.shyft_url}/", True),
        ]
        results = {}
        for name, url, unverified in checks:
            code, ms, _, _, _ = http_call("GET", url, timeout=5, https_unverified=unverified)
            results[name] = (code, ms)
        return results

    def sample(self):
        now = time.perf_counter()
        snap = {"ts": now}

        def fetch_health():
            return http_call("GET", f"{self.app_url}/api/health", timeout=4)

        def fetch_app_metrics():
            return http_call("GET", f"{self.app_url}/api/metrics", timeout=4)

        def fetch_pg():
            return http_call("GET", f"{self.pg_url}/metrics", timeout=3)

        def fetch_redis():
            return http_call("GET", f"{self.redis_url}/metrics", timeout=3)

        def fetch_ch():
            q = urllib.parse.quote("SELECT count() FROM otel.otel_traces")
            return http_call("GET", f"{self.ch_url}/?query={q}", timeout=3)

        with concurrent.futures.ThreadPoolExecutor(max_workers=5) as ex:
            f_health = ex.submit(fetch_health)
            f_appm = ex.submit(fetch_app_metrics)
            f_pg = ex.submit(fetch_pg)
            f_rd = ex.submit(fetch_redis)
            f_ch = ex.submit(fetch_ch)

            st, hms, _, raw_health, _ = f_health.result()
            if st == 200:
                try:
                    hj = json.loads(raw_health.decode("utf-8"))
                    snap["app_state"] = "UP"
                    snap["app_db"] = hj.get("database", "?")
                    snap["app_heap_mb"] = hj.get("heapUsedMB", 0)
                    snap["app_health_ms"] = round(hms, 1)
                except Exception:
                    snap["app_state"] = "ERR"
            elif st == 0:
                snap["app_state"] = "BUSY"
            else:
                snap["app_state"] = f"HTTP_{st}"

            st, _, _, raw_app_m, _ = f_appm.result()
            if st == 200:
                txt = raw_app_m.decode("utf-8", errors="ignore")
                snap["app_reqs_total"] = parse_prom_metric(txt, "nexus_http_requests_total", sum_matches=True) or 0.0
                lag = parse_prom_metric(txt, "nexus_nodejs_eventloop_lag_p99_seconds")
                snap["app_evloop_p99_ms"] = round((lag or 0.0) * 1000.0, 2)
            else:
                snap["app_reqs_total"] = None
                snap["app_evloop_p99_ms"] = None

            st, _, _, raw_pg, _ = f_pg.result()
            if st == 200:
                txt = raw_pg.decode("utf-8", errors="ignore")
                snap["pg_up"] = int(parse_prom_metric(txt, "pg_up") or 0)
                snap["pg_xact"] = parse_prom_metric(txt, "pg_stat_database_xact_commit", 'datname="ecommerce_db"') or 0.0
                snap["pg_tup_fetched"] = parse_prom_metric(txt, "pg_stat_database_tup_fetched", 'datname="ecommerce_db"') or 0.0
                snap["pg_tup_inserted"] = parse_prom_metric(txt, "pg_stat_database_tup_inserted", 'datname="ecommerce_db"') or 0.0
                hits = parse_prom_metric(txt, "pg_stat_database_blks_hit", 'datname="ecommerce_db"') or 0.0
                reads = parse_prom_metric(txt, "pg_stat_database_blks_read", 'datname="ecommerce_db"') or 0.0
                snap["pg_cache_pct"] = (hits / max(1.0, hits + reads)) * 100.0
                snap["pg_active_conns"] = int(
                    parse_prom_metric(txt, "pg_stat_activity_count", 'datname="ecommerce_db",state="active"') or 0
                )
            else:
                snap["pg_up"] = 0

            st, _, _, raw_rd, _ = f_rd.result()
            if st == 200:
                txt = raw_rd.decode("utf-8", errors="ignore")
                snap["redis_up"] = int(parse_prom_metric(txt, "redis_up") or 0)
                snap["redis_cmds"] = parse_prom_metric(txt, "redis_commands_processed_total") or 0.0
                rhits = parse_prom_metric(txt, "redis_keyspace_hits_total") or 0.0
                rmiss = parse_prom_metric(txt, "redis_keyspace_misses_total") or 0.0
                snap["redis_hits"] = rhits
                snap["redis_hit_pct"] = (rhits / max(1.0, rhits + rmiss)) * 100.0
                snap["redis_mem_mb"] = (parse_prom_metric(txt, "redis_memory_used_bytes") or 0.0) / (1024.0 * 1024.0)
                snap["redis_clients"] = int(parse_prom_metric(txt, "redis_connected_clients") or 0)
            else:
                snap["redis_up"] = 0

            st, _, _, raw_ch, _ = f_ch.result()
            if st == 200:
                try:
                    snap["ch_traces"] = int(raw_ch.decode("utf-8").strip())
                except Exception:
                    snap["ch_traces"] = None
            else:
                snap["ch_traces"] = None

        deltas = {}
        if self.prev:
            dt = max(0.1, now - self.prev["ts"])
            if snap.get("pg_up") and self.prev.get("pg_up"):
                deltas["pg_xact_ps"] = (snap["pg_xact"] - self.prev["pg_xact"]) / dt
                deltas["pg_rows_ps"] = (snap["pg_tup_fetched"] - self.prev["pg_tup_fetched"]) / dt
            if snap.get("redis_up") and self.prev.get("redis_up"):
                deltas["redis_cmds_ps"] = (snap["redis_cmds"] - self.prev["redis_cmds"]) / dt
                deltas["redis_hits_ps"] = (snap["redis_hits"] - self.prev["redis_hits"]) / dt
            if snap.get("ch_traces") is not None and self.prev.get("ch_traces") is not None:
                deltas["ch_spans_ps"] = (snap["ch_traces"] - self.prev["ch_traces"]) / dt
            if snap.get("app_reqs_total") is not None and self.prev.get("app_reqs_total") is not None:
                deltas["app_prom_rps"] = (snap["app_reqs_total"] - self.prev["app_reqs_total"]) / dt

        self.prev = snap
        return snap, deltas


def pick_dynamic_event(chaos_rate, include_writes, auth_cookie):
    """Selects a dynamic action across UI, Server API, DB, Redis, Auth, and Chaos."""
    r = random.random()
    auth_hdr = {"Cookie": auth_cookie} if auth_cookie else {}

    if r < chaos_rate:
        choice = random.random()
        if choice < 0.4:
            return "CHAOS", "GET", "/api/chaos?type=latency&ms=200", None, {}, "/api/chaos?type=latency"
        if choice < 0.7:
            return "CHAOS", "GET", "/api/chaos?type=crash", None, {}, "/api/chaos?type=crash"
        return "CHAOS", "GET", "/api/nonexistent-route", None, {}, "/api/nonexistent-route"

    bucket = random.random()
    # 1. UI Pages (20%)
    if bucket < 0.20:
        ui_paths = [
            "/",
            "/catalog",
            f"/catalog?category={random.choice(CATEGORIES)}",
            f"/catalog/{random.choice(PRODUCTS)}",
            "/sell",
            "/cart",
            "/login",
        ]
        p = random.choice(ui_paths)
        key = "/catalog/[slug]" if p.startswith("/catalog/") else p.split("?")[0]
        return "UI", "GET", p, None, {}, f"UI {key}"

    # 2. Server + PostgreSQL Read APIs (38%)
    if bucket < 0.58:
        pick = random.random()
        if pick < 0.30:
            cat = random.choice(CATEGORIES)
            return "API/DB", "GET", f"/api/products?category={cat}", None, {}, "/api/products?category"
        if pick < 0.55:
            slug = random.choice(PRODUCTS)
            return "API/DB", "GET", f"/api/products/{slug}", None, {}, "/api/products/[slug]"
        if pick < 0.75:
            q = urllib.parse.quote(random.choice(SEARCH_QUERIES))
            return "API/DB", "GET", f"/api/search?q={q}", None, {}, "/api/search"
        if pick < 0.90:
            return "API/DB", "GET", "/api/brands", None, {}, "/api/brands"
        return "API/DB", "GET", "/api/categories", None, {}, "/api/categories"

    # 3. Redis Cache & Wishlist Layer (22%)
    if bucket < 0.80:
        if auth_cookie and random.random() < 0.35:
            pid = f"prod-{random.randint(1, 5)}"
            return "CACHE", "POST", "/api/wishlist/toggle", {"productId": pid}, auth_hdr, "/api/wishlist/toggle"
        if auth_cookie and random.random() < 0.20:
            return "CACHE", "GET", "/api/wishlist", None, auth_hdr, "/api/wishlist"
        pid = random.randint(1, 5)
        return "CACHE", "GET", f"/api/reviews?productId={pid}", None, {}, "/api/reviews"

    # 4. Business Logic, Auth & Optional DB Writes (20%)
    if include_writes and random.random() < 0.15:
        payload = {
            "deviceType": "SMARTPHONE",
            "brand": "Apple",
            "modelName": f"iPhone 14 Pro ({random.randint(100, 999)})",
            "initialQuotedPrice": random.choice([42000, 48500, 53000]),
            "pickupAddress": {"city": "Bengaluru", "postalCode": "560100"},
            "payoutMethod": "UPI",
        }
        return "AUTH/BIZ", "POST", "/api/trade-in", payload, auth_hdr, "/api/trade-in (WRITE)"

    sub = random.random()
    if sub < 0.35:
        code = random.choice(VALID_COUPONS) if random.random() < 0.75 else random.choice(INVALID_COUPONS)
        return "AUTH/BIZ", "POST", "/api/coupons/validate", {"code": code, "subtotal": 25000}, {}, "/api/coupons/validate"
    if sub < 0.65:
        return "AUTH/BIZ", "POST", "/api/trade-in/evaluate", random.choice(TRADE_IN_PAYLOADS), {}, "/api/trade-in/evaluate"
    if auth_cookie and sub < 0.85:
        return "AUTH/BIZ", "GET", "/api/orders", None, auth_hdr, "/api/orders"
    if auth_cookie:
        return "AUTH/BIZ", "GET", "/api/auth/me", None, auth_hdr, "/api/auth/me"
    return "API/DB", "GET", "/api/health", None, {}, "/api/health"


def format_live_line(elapsed_s, interval_s, window, snap, deltas):
    tot = len(window)
    rps = tot / max(0.1, interval_s)
    c2 = sum(1 for _, _, s, _, _ in window if 200 <= s < 400)
    c4 = sum(1 for _, _, s, _, _ in window if 400 <= s < 500)
    c5 = sum(1 for _, _, s, _, _ in window if s >= 500 or s == 0)

    by_layer = collections.defaultdict(list)
    for layer, _, _, ms, _ in window:
        by_layer[layer].append(ms)

    layer_parts = []
    for lyr in ("UI", "API/DB", "CACHE", "AUTH/BIZ", "CHAOS"):
        vals = by_layer.get(lyr)
        if vals:
            layer_parts.append(f"{lyr}:{len(vals)}({percentile(vals, 95):.0f}ms p95)")

    pg_str = (
        f"UP act={snap.get('pg_active_conns', 0)} "
        f"tx/s={deltas.get('pg_xact_ps', 0.0):.1f} "
        f"rows/s={deltas.get('pg_rows_ps', 0.0):.0f} "
        f"cache={snap.get('pg_cache_pct', 0.0):.1f}%"
        if snap.get("pg_up") else "DOWN"
    )
    rd_str = (
        f"UP cmd/s={deltas.get('redis_cmds_ps', 0.0):.1f} "
        f"hit={snap.get('redis_hit_pct', 0.0):.1f}% "
        f"mem={snap.get('redis_mem_mb', 0.0):.1f}MB"
        if snap.get("redis_up") else "DOWN"
    )
    app_state = snap.get("app_state", "DOWN")
    app_str = (
        f"{app_state} heap={snap.get('app_heap_mb', 0)}MB "
        f"evloop_p99={snap.get('app_evloop_p99_ms', 0)}ms"
        if app_state == "UP" else app_state
    )
    ch_total = snap.get("ch_traces")
    ch_str = (
        f"{ch_total} (+{deltas.get('ch_spans_ps', 0.0):.1f}/s)"
        if ch_total is not None else "UNAVAILABLE"
    )

    return (
        f"[t={elapsed_s:03d}s] RPS={rps:5.1f} (2xx:{c2} 4xx:{c4} 5xx/err:{c5}) | "
        + " ".join(layer_parts)
        + f"\n   ├─ Server : {app_str}"
        + f"\n   ├─ DB(PG) : {pg_str}"
        + f"\n   ├─ Cache  : {rd_str}"
        + f"\n   └─ OTel CH: traces={ch_str}"
    )


def print_final_report(stats, total_elapsed, initial_snap, final_snap):
    events = stats.snapshot_all()
    if not events:
        print("No events recorded.")
        return

    by_route = collections.defaultdict(list)
    by_layer = collections.defaultdict(list)
    status_counts = collections.Counter()

    for layer, route, status, ms, _ in events:
        by_route[(layer, route)].append((status, ms))
        by_layer[layer].append((status, ms))
        status_counts[status] += 1

    print("\n" + "=" * 78)
    print("📊 FINAL MULTI-LAYER OBSERVABILITY REPORT")
    print("=" * 78)
    print(f"Duration: {total_elapsed:.2f}s | Total Requests: {len(events)} | Achieved RPS: {len(events)/max(0.1,total_elapsed):.2f}")
    print("Status Codes:", ", ".join(f"HTTP {k}={v}" for k, v in sorted(status_counts.items())))

    print("\n--- Layer Latency Summary (ms) ---")
    print(f"{'Layer':<10} {'Count':>7} {'2xx/3xx':>8} {'4xx':>6} {'5xx/0':>6} {'Avg':>8} {'p50':>8} {'p95':>8} {'p99':>8}")
    for lyr in ("UI", "API/DB", "CACHE", "AUTH/BIZ", "CHAOS"):
        rows = by_layer.get(lyr, [])
        if not rows:
            continue
        lats = [m for _, m in rows]
        ok = sum(1 for s, _ in rows if 200 <= s < 400)
        c4 = sum(1 for s, _ in rows if 400 <= s < 500)
        c5 = sum(1 for s, _ in rows if s >= 500 or s == 0)
        print(
            f"{lyr:<10} {len(rows):>7} {ok:>8} {c4:>6} {c5:>6} "
            f"{statistics.mean(lats):>8.1f} {percentile(lats,50):>8.1f} {percentile(lats,95):>8.1f} {percentile(lats,99):>8.1f}"
        )

    print("\n--- Endpoint Breakdown ---")
    print(f"{'Layer':<9} {'Endpoint':<34} {'Count':>6} {'Err%':>6} {'Avg(ms)':>8} {'p95(ms)':>8}")
    for (lyr, route), rows in sorted(by_route.items(), key=lambda x: len(x[1]), reverse=True):
        lats = [m for _, m in rows]
        errs = sum(1 for s, _ in rows if s >= 500 or s == 0)
        err_pct = (errs / len(rows)) * 100.0
        print(f"{lyr:<9} {route:<34} {len(rows):>6} {err_pct:>5.1f}% {statistics.mean(lats):>8.1f} {percentile(lats,95):>8.1f}")

    print("\n--- Backend & Observability Delta (Start -> End) ---")
    if initial_snap.get("pg_up") and final_snap.get("pg_up"):
        dx = final_snap["pg_xact"] - initial_snap["pg_xact"]
        dr = final_snap["pg_tup_fetched"] - initial_snap["pg_tup_fetched"]
        di = final_snap["pg_tup_inserted"] - initial_snap["pg_tup_inserted"]
        print(f"  PostgreSQL : +{int(dx)} commits | +{int(dr)} rows fetched | +{int(di)} rows inserted | cache hit {final_snap['pg_cache_pct']:.2f}%")
    if initial_snap.get("redis_up") and final_snap.get("redis_up"):
        dc = final_snap["redis_cmds"] - initial_snap["redis_cmds"]
        dh = final_snap["redis_hits"] - initial_snap["redis_hits"]
        print(f"  Redis      : +{int(dc)} commands | +{int(dh)} cache hits | hit ratio {final_snap['redis_hit_pct']:.2f}% | mem {final_snap['redis_mem_mb']:.2f} MB")
    if initial_snap.get("ch_traces") is not None and final_snap.get("ch_traces") is not None:
        dt = final_snap["ch_traces"] - initial_snap["ch_traces"]
        print(f"  ClickHouse : {initial_snap['ch_traces']} -> {final_snap['ch_traces']} spans (+{dt} ingested into otel.otel_traces)")
    print("=" * 78 + "\n")


def main():
    parser = argparse.ArgumentParser(description="Nexus High-RPS Dynamic Event Generator & Full-Stack Observer")
    parser.add_argument("--rps", type=float, default=20.0, help="Target requests per second (default: 20)")
    parser.add_argument("--duration", type=int, default=20, help="Run duration in seconds, 0 = infinite until Ctrl+C (default: 20)")
    parser.add_argument("--workers", type=int, default=16, help="Concurrent worker threads (default: 16)")
    parser.add_argument("--chaos-rate", type=float, default=0.02, help="Fraction of chaos/error events 0.0-1.0 (default: 0.02)")
    parser.add_argument("--writes", action="store_true", help="Include real PostgreSQL trade-in row inserts")
    parser.add_argument("--interval", type=float, default=1.0, help="Live observer print interval in seconds (default: 1.0)")
    parser.add_argument("--skip-warmup", action="store_true", help="Skip initial Next.js route compilation warmup")
    parser.add_argument("--verbose", action="store_true", help="Print individual HTTP response lines as they complete")
    parser.add_argument("--base-url", default="http://127.0.0.1:3000", help="App base URL")
    args = parser.parse_args()

    observer = StackObserver(
        app_url=args.base_url,
        pg_url="http://127.0.0.1:9187",
        redis_url="http://127.0.0.1:9121",
        ch_url="http://127.0.0.1:8123",
        prom_url="http://127.0.0.1:9090",
        grafana_url="http://127.0.0.1:3001",
        chui_url="http://127.0.0.1:5521",
        shyft_url="https://127.0.0.1:8443",
    )

    print("\n==============================================================================")
    print("🚀 Nexus Dynamic High-RPS Event Generator & Multi-Layer Observer")
    print(f"   Target RPS: {args.rps:.1f}/s | Workers: {args.workers} | Duration: {'continuous' if args.duration == 0 else f'{args.duration}s'} | Chaos: {args.chaos_rate*100:.1f}% | DB Writes: {args.writes}")
    print("==============================================================================")
    print("Preflight health check across App, DB, Cache, and all 3 Observability UIs:")
    for name, (code, ms) in observer.check_endpoints().items():
        badge = "🟢" if 200 <= code < 400 else "🔴"
        print(f"  {badge} {name:<18} HTTP {code:<3d} ({ms:5.1f} ms)")

    auth_cookie = authenticate_demo_user(args.base_url)
    print(f"\nAuth session: {'authenticated (john@example.com)' if auth_cookie else 'anonymous (login failed)'}")

    if not args.skip_warmup:
        print("Warming up Next.js routes before timed burst...", end=" ", flush=True)
        auth_hdr = {"Cookie": auth_cookie} if auth_cookie else {}
        warmup_calls = [
            ("GET", "/", None, {}),
            ("GET", "/catalog", None, {}),
            ("GET", f"/catalog/{PRODUCTS[0]}", None, {}),
            ("GET", "/sell", None, {}),
            ("GET", "/cart", None, {}),
            ("GET", "/login", None, {}),
            ("GET", "/api/brands", None, {}),
            ("GET", "/api/categories", None, {}),
            ("GET", "/api/products?category=smartphones", None, {}),
            ("GET", f"/api/products/{PRODUCTS[0]}", None, {}),
            ("GET", "/api/search?q=apple", None, {}),
            ("GET", "/api/reviews?productId=1", None, {}),
            ("GET", "/api/wishlist", None, auth_hdr),
            ("GET", "/api/orders", None, auth_hdr),
            ("GET", "/api/auth/me", None, auth_hdr),
            ("POST", "/api/coupons/validate", {"code": "WELCOME10", "subtotal": 25000}, {}),
            ("POST", "/api/trade-in/evaluate", TRADE_IN_PAYLOADS[0], {}),
        ]
        for m, p, pl, hd in warmup_calls:
            http_call(m, f"{args.base_url}{p}", payload=pl, headers=hd, timeout=30)
        print("ready!")

    initial_snap, _ = observer.sample()
    stats = StatsTracker()
    stop_event = threading.Event()
    next_slot_lock = threading.Lock()
    slot_interval = 1.0 / max(0.5, args.rps)
    start_ts = time.perf_counter()
    next_slot = [start_ts]

    def worker_loop():
        while not stop_event.is_set():
            with next_slot_lock:
                target_t = next_slot[0]
                next_slot[0] += slot_interval
            now = time.perf_counter()
            if target_t > now:
                if stop_event.wait(target_t - now):
                    break
            if args.duration > 0 and (time.perf_counter() - start_ts) >= args.duration:
                break

            layer, method, path, payload, hdrs, key = pick_dynamic_event(
                args.chaos_rate, args.writes, auth_cookie
            )
            code, ms, bcount, _, _ = http_call(
                method, f"{args.base_url}{path}", payload=payload, headers=hdrs, timeout=15
            )
            stats.record(layer, key, code, ms, bcount)
            if args.verbose:
                icon = "🟢" if 200 <= code < 400 else "🟡" if code < 500 else "🔴"
                print(f"  {icon} [{layer:<8}] HTTP {code:3d} | {ms:6.1f}ms | {method} {path}")

    print("\nStreaming live events & observing responses every {:.1f}s (Ctrl+C to stop):\n".format(args.interval))

    last_tick_ts = time.perf_counter()
    with concurrent.futures.ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = [pool.submit(worker_loop) for _ in range(args.workers)]
        try:
            while True:
                time.sleep(args.interval)
                now_ts = time.perf_counter()
                actual_dt = max(0.1, now_ts - last_tick_ts)
                last_tick_ts = now_ts
                elapsed = int(now_ts - start_ts)
                window = stats.drain_window()
                snap, deltas = observer.sample()
                print(format_live_line(elapsed, actual_dt, window, snap, deltas))
                if args.duration > 0 and (time.perf_counter() - start_ts) >= args.duration:
                    stop_event.set()
                    break
        except KeyboardInterrupt:
            print("\nStopping generator gracefully...")
            stop_event.set()

        for f in futures:
            f.result()

    # Wait briefly for collector batch flush (1s batch timeout) before final ClickHouse check
    time.sleep(1.5)
    final_snap, _ = observer.sample()
    total_elapsed = time.perf_counter() - start_ts
    print_final_report(stats, total_elapsed, initial_snap, final_snap)


if __name__ == "__main__":
    main()
