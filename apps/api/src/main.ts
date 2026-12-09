import 'reflect-metadata';
import * as fs from 'fs';
import * as path from 'path';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { PostgresExceptionFilter } from './common/filters/postgres-exception.filter';
import { setupSwagger } from './swagger.config';

function loadEnvIfPresent(): void {
  const candidates = [
    path.resolve(process.cwd(), '.env'),
    path.resolve(process.cwd(), '../../.env'),
  ];
  for (const envPath of candidates) {
    if (!fs.existsSync(envPath)) continue;
    const content = fs.readFileSync(envPath, 'utf8');
    for (const rawLine of content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIndex = line.indexOf('=');
      if (eqIndex <= 0) continue;
      const key = line.slice(0, eqIndex).trim();
      const val = line
        .slice(eqIndex + 1)
        .trim()
        .replace(/^['"]|['"]$/g, '');
      if (process.env[key] === undefined) {
        process.env[key] = val;
      }
    }
    break;
  }
}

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

function resolveCorsOrigin(): boolean | string[] {
  const raw = process.env.CORS_ORIGINS || process.env.CORS_ORIGIN || '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed === '*') {
    return true;
  }
  return trimmed
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
}

loadEnvIfPresent();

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
  app.useGlobalFilters(new PostgresExceptionFilter());

  const swaggerEnabled = process.env.SWAGGER_ENABLED !== 'false';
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
