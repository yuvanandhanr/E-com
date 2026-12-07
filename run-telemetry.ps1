<#
.SYNOPSIS
  Nexus OpenTelemetry Multi-Backend Target Switcher & Runner (PowerShell)
.DESCRIPTION
  Swaps OpenTelemetry collector configuration and restarts stack with target backend.
.PARAMETER Target
  Target backend to activate: local, clickhouse, instana, otlp
.EXAMPLE
  .\run-telemetry.ps1 -Target local
  .\run-telemetry.ps1 -Target clickhouse
  .\run-telemetry.ps1 -Target instana
  .\run-telemetry.ps1 -Target otlp
#>

param (
  [ValidateSet("local", "clickhouse", "instana", "otlp", "shyft", "all")]
  [string]$Target = "local"
)

$ErrorActionPreference = "Stop"
$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $ScriptDir

Write-Host "=======================================================" -ForegroundColor Cyan
Write-Host "Nexus OpenTelemetry Multi-Target Orchestrator" -ForegroundColor Cyan
Write-Host "   Selected Target:  [$Target]" -ForegroundColor Green
Write-Host "======================================================="

# Step 1: Check .env file
if (-not (Test-Path ".env")) {
  if (Test-Path ".env.example") {
    Write-Host "Copying .env.example -> .env..." -ForegroundColor Yellow
    Copy-Item ".env.example" ".env"
  }
}

# Step 2: Swap Collector Configuration
$SourceConfig = "otel\collector-$Target.yaml"
if (-not (Test-Path $SourceConfig)) {
  Write-Error "Config file $SourceConfig not found!"
  exit 1
}

Write-Host "Activating configuration: $SourceConfig -> otel-collector-config.yaml" -ForegroundColor Yellow
Copy-Item $SourceConfig "otel-collector-config.yaml" -Force
if (Test-Path "monitoring") {
  Copy-Item $SourceConfig "monitoring\otel-collector-config.yaml" -Force
}

# Step 3: Restart Stack
Write-Host "Restarting Docker Compose stack..." -ForegroundColor Yellow
$Services = @("otel-collector", "app", "postgres", "redis", "postgres-exporter", "redis-exporter", "prometheus", "alertmanager", "grafana")
if ($Target -eq "clickhouse" -or $Target -eq "all") {
  $Services += @("clickhouse", "clickhouse-ui")
}
docker compose up -d --remove-orphans @Services
docker compose restart otel-collector

Write-Host ""
Write-Host "=======================================================" -ForegroundColor Green
Write-Host "OpenTelemetry Stack successfully configured for [$Target]!" -ForegroundColor Green
Write-Host "======================================================="
Write-Host "Ingestion Endpoints:"
Write-Host "   - OTLP gRPC:  localhost:4317"
Write-Host "   - OTLP HTTP:  localhost:4318"
Write-Host "   - Prometheus: http://localhost:8889/metrics"
Write-Host ""
Write-Host "View live telemetry logs:"
Write-Host "   docker compose logs -f otel-collector" -ForegroundColor White
Write-Host ""
Write-Host "Generate test traffic:"
Write-Host "   python scripts/simulate-traffic.py 30 5" -ForegroundColor White
Write-Host "======================================================="
