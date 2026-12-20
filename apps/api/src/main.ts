import 'reflect-metadata';
import './preload-env';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { setupSwagger } from './swagger.config';

function logProductionSecurityWarnings(): void {
  if (process.env.NODE_ENV !== 'production') return;
  if (!process.env.JWT_ACCESS_SECRET || process.env.JWT_ACCESS_SECRET === 'labodc_access_secret_d5') {
    console.warn('[LabOdc Security Warning] Using default JWT_ACCESS_SECRET in production. Please set a strong secret!');
  }
  if (!process.env.JWT_REFRESH_SECRET || process.env.JWT_REFRESH_SECRET === 'labodc_refresh_secret_d5') {
    console.warn('[LabOdc Security Warning] Using default JWT_REFRESH_SECRET in production. Please set a strong secret!');
  }
  if (
    !process.env.PAYOS_CHECKSUM_KEY ||
    process.env.PAYOS_CHECKSUM_KEY === 'labodc_payos_sandbox_checksum_2026' ||
    process.env.PAYOS_CHECKSUM_KEY === 'labodc_payos_sandbox_checksum_secret_2026'
  ) {
    console.warn('[LabOdc Security Warning] Using sandbox/default PAYOS_CHECKSUM_KEY.');
  }
  if (process.env.DB_SYNCHRONIZE !== 'false') {
    console.warn('[LabOdc Database Notice] DB_SYNCHRONIZE is enabled in production (auto-mapping entities).');
  }
}

function resolveCorsOrigin(): string[] {
  const raw = process.env.CORS_ORIGINS || process.env.CORS_ORIGIN || '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '*') {
    const derivedOrigins = new Set<string>(['http://localhost:5173', 'http://localhost']);
    const returnUrl = process.env.PAYOS_RETURN_URL?.trim();
    if (returnUrl) {
      try {
        derivedOrigins.add(new URL(returnUrl).origin);
      } catch {
        // Bỏ qua URL không hợp lệ
      }
    }
    if (process.env.NODE_ENV === 'production') {
      console.warn(
        `[LabOdc Security Warning] CORS_ORIGINS chưa được cấu hình rõ ràng. Đang giới hạn theo danh sách tường minh: ${Array.from(derivedOrigins).join(', ')}`,
      );
    }
    return Array.from(derivedOrigins);
  }
  return trimmed
    .split(',')
    .map((origin) => origin.trim())
    .filter((origin) => Boolean(origin) && origin !== '*');
}

async function bootstrap() {
  logProductionSecurityWarnings();
  const app = await NestFactory.create(AppModule);
  app.enableShutdownHooks();

  const httpAdapter = app.getHttpAdapter();
  const instance = httpAdapter?.getInstance?.();
  if (instance && typeof instance.set === 'function') {
    instance.set('trust proxy', 1);
  }
  if (instance && typeof instance.disable === 'function') {
    instance.disable('x-powered-by');
  }
  if (instance && typeof instance.use === 'function') {
    instance.use(
      (
        _req: unknown,
        res: { setHeader: (name: string, val: string) => void },
        next: () => void,
      ) => {
        res.setHeader('X-Content-Type-Options', 'nosniff');
        res.setHeader('X-Frame-Options', 'DENY');
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
        res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
        next();
      },
    );
  }

  app.enableCors({
    origin: resolveCorsOrigin(),
    credentials: true,
    methods: ['GET', 'HEAD', 'PUT', 'PATCH', 'POST', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Accept'],
  });

  const swaggerEnabled =
    process.env.NODE_ENV === 'production'
      ? process.env.SWAGGER_ENABLED === 'true'
      : process.env.SWAGGER_ENABLED !== 'false';
  if (swaggerEnabled) {
    setupSwagger(app);
  }

  const port = Number(process.env.PORT || 3000);
  await app.listen(port, '0.0.0.0');
  console.log(`[LabOdc API] Running on http://localhost:${port}`);
  if (swaggerEnabled) {
    console.log(`[LabOdc Swagger] Docs at http://localhost:${port}/api/docs`);
  }
}
bootstrap();
