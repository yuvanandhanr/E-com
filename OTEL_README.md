# 🔭 OpenTelemetry (OTel) Full-Stack Observability Guide
## Nexus E-Commerce Platform

This repository features **zero-code, production-grade OpenTelemetry auto-instrumentation** and a **standalone OpenTelemetry Contrib Collector gateway**. It captures distributed traces, metrics, and logs across all incoming HTTP requests, PostgreSQL database transactions, Redis cache calls, and outgoing network requests without touching any core business logic.

---

## 🏗️ Observability Architecture

```
                                  ┌────────────────────────────────────────────────────────┐
                                  │           Target 1: Local OSS (Default)                │
                                  │   Prometheus (:9090) │ Grafana (:3001) │ Jaeger        │
                                  └────────────────────────────────────────────────────────┘
                                                               ▲
                                                               │ (OTLP gRPC / Scrape)
┌───────────────────────────┐      ┌───────────────────────────┴────────────────────────┐
│  Nexus Next.js 14 App     │      │        Standalone OTel Contrib Collector           │
│  (Node.js 20 Runtime)     │ OTLP │       (otel/opentelemetry-collector-contrib)       │
│                           ├─────►│                                                    │
│  Zero-Code Auto-Inst:     │ gRPC │  • Receivers: OTLP gRPC (4317) & HTTP (4318)       │
│  @opentelemetry/auto-node │ 4317 │  • Processors: memory_limiter (75%), batch (1s)    │
│  via NODE_OPTIONS         │      │  • Exporters: debug, prometheus, clickhouse, etc.  │
└───────────────────────────┘      └───────────────────────────┬────────────────────────┘
                                                               │
                              ┌────────────────────────────────┼────────────────────────────────┐
                              ▼                                ▼                                ▼
              ┌───────────────────────────────┐ ┌──────────────────────────────┐ ┌──────────────────────────────┐
              │    Target 2: ClickHouse       │ │    Target 3: IBM Instana     │ │ Target 4: Generic OTLP SaaS  │
              │  Native Columnar Traces/Logs  │ │   Enterprise APM via OTLP    │ │  Datadog/NewRelic/Honeycomb  │
              └───────────────────────────────┘ └──────────────────────────────┘ └──────────────────────────────┘
```

---

## 🚀 Quick Start: Running the Stack

### 1. Launch with Target Backend
Use the automated runner script to select your desired backend target:

```bash
# Option A: Local Stack (Debug logs + Prometheus metrics + Grafana) [Default]
./run-telemetry.sh --target=local

# Option B: ClickHouse Columnar Analytics (ClickStack / SigNoz)
./run-telemetry.sh --target=clickhouse

# Option C: IBM Instana Enterprise APM
./run-telemetry.sh --target=instana

# Option D: Generic OTLP SaaS (Datadog / New Relic / Honeycomb / Grafana Cloud)
./run-telemetry.sh --target=otlp

# Option E: Shyft Observability (Streamz Observer)
./run-telemetry.sh --target=shyft

# Option F: All 3 Simultaneous Platforms (Grafana/Prometheus + ClickHouse + Shyft)
./run-telemetry.sh --target=all
```

*(On Windows PowerShell, you can alternatively run: `.\run-telemetry.ps1 -Target local` or `.\run-telemetry.ps1 -Target all`)*

### 2. Trigger Sample Traffic
Generate high-density, realistic e-commerce traffic (catalog browsing, trade-in valuations, cart operations, review submissions, and simulated chaos errors):

```bash
# Option 1: Multi-step virtual shopper journeys
python scripts/simulate-traffic.py 30 5

# Option 2: High-RPS dynamic event generator + live App/DB/Redis/ClickHouse observer
python scripts/dynamic-event-generator.py --rps 25 --duration 20 --workers 12 --chaos-rate 0.03
```

### 3. Verify Telemetry Flow in Collector Logs
Stream the live collector logs to inspect incoming spans and resource attributes:

```bash
docker compose logs -f otel-collector
```

You will see trace spans and metric points being processed and exported in real time:
```
info	Traces	{"kind": "exporter", "data_type": "traces", "name": "debug", "resource spans": 1, "spans": 47}
```

---

## 🔄 Switching Between Backend Targets

The `run-telemetry.sh` script dynamically activates the corresponding collector configuration and restarts the services cleanly:

| Target Flag | Active Exporters | Target Destination |
| :--- | :--- | :--- |
| `--target=local` | `debug`, `prometheus`, `otlp/jaeger` | Console debug output + Prometheus metrics (`:8889`) + Jaeger (`:4317`) |
| `--target=clickhouse` | `debug`, `prometheus`, `clickhouse` | Native ClickHouse TCP connection (`clickhouse:9000`) |
| `--target=instana` | `debug`, `otlp/instana` | IBM Instana SaaS Ingestion via OTLP |
| `--target=otlp` | `debug`, `otlphttp/saas` | Any OTLP SaaS vendor (Datadog, New Relic, Honeycomb) |
| `--target=shyft` | `debug`, `prometheus`, `otlp/shyft` | Shyft Streamz Observer via OTLP gRPC (`shyft-dev:4317`) |
| `--target=all` | `debug`, `prometheus`, `clickhouse`, `otlp/shyft` | Grafana/Prometheus + ClickHouse + Shyft simultaneously |

---

## ⚙️ Environment Variables Reference (`.env`)

| Variable | Default Value | Description |
| :--- | :--- | :--- |
| `NODE_OPTIONS` | `--require @opentelemetry/auto-instrumentations-node/register` | Zero-code Node.js auto-instrumentation hook |
| `OTEL_SERVICE_NAME` | `nexus-ecommerce` | Identifies the service across distributed traces |
| `OTEL_EXPORTER_OTLP_ENDPOINT` | `http://otel-collector:4317` | Direct gRPC connection to the standalone collector |
| `OTEL_EXPORTER_OTLP_PROTOCOL` | `grpc` | Wire protocol for trace, metric, and log dispatch |
| `OTEL_TRACES_EXPORTER` | `otlp` | Emits spans via standard OTLP |
| `OTEL_METRICS_EXPORTER` | `otlp` | Emits metric data points via standard OTLP |
| `OTEL_LOGS_EXPORTER` | `otlp` | Emits structured log records via standard OTLP |
| `CLICKHOUSE_ENDPOINT` | `clickhouse:9000` | ClickHouse native TCP port |
| `CLICKHOUSE_DATABASE` | `otel` | Target database for telemetry tables |
| `INSTANA_ENDPOINT` | `https://ingress-red-saas.instana.io` | Instana tenant ingestion URL |
| `INSTANA_AGENT_KEY` | `YOUR_INSTANA_AGENT_KEY` | Instana agent authentication key |
| `OTEL_SAAS_ENDPOINT` | `https://otlp.datadoghq.com` | SaaS endpoint (Datadog, New Relic, Honeycomb) |
| `OTEL_SAAS_API_KEY` | `YOUR_SAAS_API_KEY` | Header authentication key for SaaS ingest |

---

## 🌐 Endpoints & UIs

- **E-Commerce Storefront:** [http://localhost:3000](http://localhost:3000)
- **OTel Collector gRPC Receiver:** `localhost:4317`
- **OTel Collector HTTP Receiver:** `localhost:4318`
- **Collector Prometheus Metrics:** [http://localhost:8889/metrics](http://localhost:8889/metrics)
- **Prometheus UI:** [http://localhost:9090](http://localhost:9090)
- **Grafana Dashboards:** [http://localhost:3001](http://localhost:3001) *(login: `admin` / `admin`)*
- **Alertmanager UI:** [http://localhost:9093](http://localhost:9093)
