export async function register() {
  // If zero-code auto-instrumentation is active via NODE_OPTIONS, skip redundant registration
  if (process.env.NODE_OPTIONS?.includes('@opentelemetry/auto-instrumentations-node')) {
    return;
  }
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    try {
      const { registerOTel } = await import('@vercel/otel');
      registerOTel({
        serviceName: process.env.OTEL_SERVICE_NAME || 'nexus-ecommerce',
      });
    } catch {
      // Ignored if already initialized
    }
  }
}
