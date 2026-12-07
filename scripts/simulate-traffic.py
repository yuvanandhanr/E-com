#!/usr/bin/env python3
"""
Nexus E-Commerce Realistic High-Density Traffic Simulator
Generates rich OpenTelemetry spans and events for Shyft Observability.
Simulates real-world shopper personas, catalog exploration, trade-in valuations,
cart interactions, checkouts, and realistic error distributions.
"""

import urllib.request
import urllib.parse
import json
import random
import time
import sys
import concurrent.futures

BASE_URL = "http://localhost:3000"

USER_AGENTS = [
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/122.0.0.0 Safari/537.36",
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 14_3_1) AppleWebKit/605.1.15 Version/17.2 Safari/605.1.15",
    "Mozilla/5.0 (iPhone; CPU iPhone OS 17_3 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148",
    "NexusMobileApp/3.1.0 (Android 14; Pixel 8 Pro)",
    "NexusInternalBot/1.0 (HealthCheck-Monitor)",
]

PRODUCTS = [
    "iphone-15-pro-max",
    "samsung-galaxy-s24-ultra",
    "anker-737-power-bank-140w",
    "satechi-triple-4k-display-docking-station",
    "keychron-k2-pro-wireless-mechanical-keyboard",
]

CATEGORIES = ["smartphones", "laptops", "accessories", "audio", "chargers"]
SEARCH_QUERIES = ["apple", "macbook", "magsafe", "leather sleeve", "anker", "charger", "pro max", "airpods"]
COUPONS = [("WELCOME10", True), ("NEXUS500", True), ("ACCESSORY20", True), ("EXPIRED99", False), ("FAKESTORE", False)]

TRADE_IN_PAYLOADS = [
    {"brand": "Apple", "model": "iPhone 13 Pro", "storage": "256GB", "screenCondition": "flawless", "bodyCondition": "good", "functionalIssues": []},
    {"brand": "Samsung", "model": "Galaxy S23", "storage": "128GB", "screenCondition": "good", "bodyCondition": "fair", "functionalIssues": ["battery"]},
    {"brand": "Apple", "model": "MacBook Air M2", "storage": "512GB", "screenCondition": "flawless", "bodyCondition": "flawless", "functionalIssues": []},
    {"brand": "OnePlus", "model": "11 5G", "storage": "256GB", "screenCondition": "cracked", "bodyCondition": "scuffed", "functionalIssues": ["camera"]},
]

def send_http(method, path, data=None, extra_headers=None):
    url = f"{BASE_URL}{path}"
    headers = {
        "User-Agent": random.choice(USER_AGENTS),
        "Accept": "application/json, text/html, */*",
    }
    if extra_headers:
        headers.update(extra_headers)

    body_bytes = None
    if data is not None:
        body_bytes = json.dumps(data).encode("utf-8")
        headers["Content-Type"] = "application/json"

    req = urllib.request.Request(url, data=body_bytes, headers=headers, method=method)
    t0 = time.time()
    try:
        with urllib.request.urlopen(req, timeout=30) as resp:
            dur = int((time.time() - t0) * 1000)
            return resp.status, dur, path
    except urllib.error.HTTPError as e:
        dur = int((time.time() - t0) * 1000)
        return e.code, dur, path
    except Exception as e:
        dur = int((time.time() - t0) * 1000)
        return 503, dur, path

def simulate_shopper_session(session_id):
    """Simulates a realistic multi-step user journey with multiple requests."""
    results = []
    
    # 1. Landing on home or catalog
    results.append(send_http("GET", "/"))
    time.sleep(random.uniform(0.02, 0.08))

    # 2. Browse catalog with filters
    cat = random.choice(CATEGORIES)
    results.append(send_http("GET", f"/api/products?category={cat}"))
    time.sleep(random.uniform(0.01, 0.05))

    # 3. Search query
    q = urllib.parse.quote(random.choice(SEARCH_QUERIES))
    results.append(send_http("GET", f"/api/search?q={q}"))
    time.sleep(random.uniform(0.01, 0.05))

    # 4. Product page visit
    prod = random.choice(PRODUCTS)
    results.append(send_http("GET", f"/api/products/{prod}"))
    results.append(send_http("GET", f"/api/reviews?productId=1"))
    time.sleep(random.uniform(0.02, 0.08))

    # 5. Coupon check or Trade-In valuation (60% chance)
    if random.random() < 0.60:
        code, _ = random.choice(COUPONS)
        results.append(send_http("POST", "/api/coupons/validate", {"code": code}))

    # 6. Trade-in estimation (40% chance)
    if random.random() < 0.40:
        payload = random.choice(TRADE_IN_PAYLOADS)
        results.append(send_http("POST", "/api/trade-in/evaluate", payload))

    # 7. Edge-case / chaos probe (10% chance)
    if random.random() < 0.10:
        results.append(send_http("GET", "/api/nonexistent-route"))

    return results

def run_traffic_batch(total_sessions=25, concurrency=5):
    print(f"\n=======================================================")
    print(f"🚀 Launching Nexus High-Density OTel Telemetry Traffic")
    print(f"   Target:       {BASE_URL}")
    print(f"   Sessions:     {total_sessions} shopper journeys")
    print(f"   Concurrency:  {concurrency} virtual shoppers")
    print(f"   Destination:  OTel Collector -> Shyft Streamz Observer")
    print(f"=======================================================\n")

    t_start = time.time()
    all_results = []
    status_summary = {}

    with concurrent.futures.ThreadPoolExecutor(max_workers=concurrency) as executor:
        futures = [executor.submit(simulate_shopper_session, i) for i in range(1, total_sessions + 1)]
        for fut in concurrent.futures.as_completed(futures):
            res_list = fut.result()
            all_results.extend(res_list)
            for status, dur, path in res_list:
                status_summary[status] = status_summary.get(status, 0) + 1
                icon = "🟢" if status < 400 else "🟡" if status < 500 else "🔴"
                print(f"  {icon} HTTP {status:3d} | {dur:4d}ms | {path}")

    total_requests = len(all_results)
    elapsed = max(0.001, time.time() - t_start)
    rps = total_requests / elapsed

    print(f"\n-------------------------------------------------------")
    print(f"✨ Telemetry Batch Generated Successfully:")
    print(f"   Total HTTP Events: {total_requests}")
    print(f"   Duration:          {elapsed:.2f}s (~{rps:.1f} req/sec)")
    print(f"   Status Breakdown:")
    for code, cnt in sorted(status_summary.items()):
        pct = (cnt / total_requests) * 100
        print(f"     HTTP {code}: {cnt:4d} ({pct:5.1f}%)")
    print(f"=======================================================\n")
    return total_requests

if __name__ == "__main__":
    sessions = int(sys.argv[1]) if len(sys.argv) > 1 else 30
    workers = int(sys.argv[2]) if len(sys.argv) > 2 else 5
    run_traffic_batch(total_sessions=sessions, concurrency=workers)
