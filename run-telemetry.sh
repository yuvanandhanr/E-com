#!/usr/bin/env bash
# =====================================================================
# Nexus OpenTelemetry Multi-Backend Target Switcher & Runner
# =====================================================================
# Usage:
#   ./run-telemetry.sh --target=local
#   ./run-telemetry.sh --target=clickhouse
#   ./run-telemetry.sh --target=instana
#   ./run-telemetry.sh --target=otlp
# =====================================================================

set -e

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
cd "$SCRIPT_DIR"

# Defaults
TARGET="local"

# Parse CLI Flags
for arg in "$@"; do
  case $arg in
    --target=*)
      TARGET="${arg#*=}"
      shift
      ;;
    -t)
      TARGET="$2"
      shift 2
      ;;
    --target)
      TARGET="$2"
      shift 2
      ;;
    -h|--help)
      echo "Nexus OpenTelemetry Runner"
      echo "Usage: ./run-telemetry.sh [--target=local|clickhouse|instana|otlp|shyft|all]"
      echo ""
      echo "Available Targets:"
      echo "  local       - Logs to Debug Exporter + Prometheus (:8889)"
      echo "  clickhouse  - Routes traces, metrics, logs directly to ClickHouse"
      echo "  instana     - Routes telemetry to IBM Instana via OTLP"
      echo "  otlp        - Routes telemetry to Generic OTLP SaaS (Datadog/New Relic/Honeycomb)"
      echo "  shyft       - Routes telemetry to Shyft Observability (Streamz Observer)"
      echo "  all         - Streams simultaneously to Grafana/Prometheus + ClickHouse + Shyft"
      exit 0
      ;;
  esac
done

TARGET="$(echo "$TARGET" | tr '[:upper:]' '[:lower:]')"

# Validate Target
case "$TARGET" in
  local|clickhouse|instana|otlp|shyft|all)
    ;;
  *)
    echo "❌ Error: Invalid target '$TARGET'."
    echo "   Allowed targets: local, clickhouse, instana, otlp, shyft, all"
    exit 1
    ;;
esac

echo "======================================================="
echo "🔭 Nexus OpenTelemetry Multi-Target Orchestrator"
echo "   Selected Target:  [$TARGET]"
echo "======================================================="

# Step 1: Load Environment Variables
if [ ! -f ".env" ]; then
  if [ -f ".env.example" ]; then
    echo "📋 .env not found. Initializing from .env.example..."
    cp .env.example .env
  else
    echo "⚠️ Warning: Neither .env nor .env.example found."
  fi
fi

if [ -f ".env" ]; then
  echo "🔑 Loading environment variables from .env..."
  # Export variables while ignoring comments and empty lines
  set -a
  # shellcheck disable=SC1091
  source .env 2>/dev/null || while IFS= read -r line || [ -n "$line" ]; do
    case "$line" in
      \#*|"") continue ;;
      *) export "$line" ;;
    esac
  done < .env
  set +a
fi

# Step 2: Swap OpenTelemetry Collector Configuration
SOURCE_CONFIG="otel/collector-${TARGET}.yaml"

if [ ! -f "$SOURCE_CONFIG" ]; then
  echo "❌ Error: Configuration file '$SOURCE_CONFIG' not found!"
  exit 1
fi

echo "🔄 Activating collector configuration from '$SOURCE_CONFIG'..."
cp "$SOURCE_CONFIG" otel-collector-config.yaml
cp "$SOURCE_CONFIG" monitoring/otel-collector-config.yaml 2>/dev/null || true

# Step 3: Restart or Launch Docker Compose Stack
echo "🚀 Applying configuration and starting stack containers..."
SERVICES="otel-collector app postgres redis postgres-exporter redis-exporter prometheus alertmanager grafana"
if [ "$TARGET" = "clickhouse" ] || [ "$TARGET" = "all" ]; then
  SERVICES="$SERVICES clickhouse clickhouse-ui"
fi
docker compose up -d --remove-orphans $SERVICES
docker compose restart otel-collector

echo ""
echo "======================================================="
echo "✅ OpenTelemetry Stack successfully configured for [$TARGET]!"
echo "======================================================="
echo "📡 OTLP Ingestion Endpoints (Auto-Instrumented):"
echo "   - OTLP gRPC:  localhost:4317 (Container: otel-collector:4317)"
echo "   - OTLP HTTP:  localhost:4318 (Container: otel-collector:4318)"
echo "   - Prometheus: http://localhost:8889/metrics"
echo ""
echo "🎯 Active Telemetry Exporters:"
case "$TARGET" in
  local)
    echo "   - debug (detailed console output in collector logs)"
    echo "   - prometheus (namespace: nexus)"
    echo "   - otlp/jaeger (${JAEGER_ENDPOINT:-jaeger:4317})"
    ;;
  clickhouse)
    echo "   - clickhouse (Endpoint: ${CLICKHOUSE_ENDPOINT:-clickhouse:9000}, DB: ${CLICKHOUSE_DATABASE:-otel})"
    echo "   - prometheus (namespace: nexus)"
    echo "   - debug"
    ;;
  instana)
    echo "   - otlp/instana (Endpoint: ${INSTANA_ENDPOINT:-https://ingress-red-saas.instana.io})"
    echo "   - debug"
    ;;
  otlp)
    echo "   - otlphttp/saas (Endpoint: ${OTEL_SAAS_ENDPOINT:-https://otlp.datadoghq.com})"
    echo "   - debug"
    ;;
  shyft)
    echo "   - otlp/shyft (Endpoint: ${SHYFT_OTLP_ENDPOINT:-shyft-dev:4317})"
    echo "   - debug"
    ;;
  all)
    echo "   - prometheus (Grafana scrape :8889, namespace: nexus)"
    echo "   - clickhouse (Endpoint: ${CLICKHOUSE_ENDPOINT:-clickhouse:9000}, DB: ${CLICKHOUSE_DATABASE:-otel})"
    echo "   - otlp/shyft (Endpoint: ${SHYFT_OTLP_ENDPOINT:-shyft-dev:4317})"
    echo "   - debug"
    ;;
esac
echo ""
echo "🔍 View Live Collector Telemetry Flow:"
echo "   docker compose logs -f otel-collector"
echo ""
echo "🚦 Generate Sample Test Traffic:"
echo "   python scripts/simulate-traffic.py 30 5"
echo "======================================================="
