import { logger } from "../utils/logger";
const DEV_DEFAULT_ORIGINS = ['http://localhost:4204'];
const DEV_DEFAULT_SSO_CALLBACK_URL = 'http://localhost:4204/auth/sso';

export function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required and cannot be empty.');
  }
  return secret;
}

export function getBaseUrlApi(): string {
  const baseUrlApi = process.env.BASE_URL_API?.trim().replace(/^\/+|\/+$/g, '');
  if (!baseUrlApi) {
    throw new Error('BASE_URL_API environment variable is required and cannot be empty.');
  }
  return baseUrlApi;
}

export function getAllowedOrigins(): string[] {
  const rawOrigins = process.env.CORS_ORIGINS;
  if (rawOrigins && rawOrigins.trim().length > 0) {
    return rawOrigins
      .split(',')
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0 && origin !== '*');
  }

  if (process.env.NODE_ENV !== 'production') {
    return [...DEV_DEFAULT_ORIGINS];
  }

  return [];
}

export function getSsoCallbackUrl(): string {
  const configuredUrl = process.env.APP_SSO_CALLBACK_URL?.trim();
  if (configuredUrl) {
    return configuredUrl;
  }

  if (process.env.NODE_ENV !== 'production') {
    return DEV_DEFAULT_SSO_CALLBACK_URL;
  }

  throw new Error('APP_SSO_CALLBACK_URL environment variable is required in production.');
}

export function isSwaggerEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' || process.env.ENABLE_SWAGGER === 'true';
}

export function isDbSyncEnabled(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.DB_SYNC === 'true';
}

export function validateSecurityConfig(): void {
  getJwtSecret();
  process.env.BASE_URL_API = getBaseUrlApi();

  if (process.env.NODE_ENV === 'production') {
    if (getAllowedOrigins().length === 0) {
      logger.warn(
        '[Security] CORS_ORIGINS is not configured in production; cross-origin browser requests will be rejected.'
      );
    }
    if (!process.env.APP_SSO_CALLBACK_URL?.trim()) {
      logger.warn(
        '[Security] APP_SSO_CALLBACK_URL is not configured in production; SSO redirect configuration will fail if requested.'
      );
    }
  }
}
