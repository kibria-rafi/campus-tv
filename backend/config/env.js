'use strict';

/**
 * Validates essential environment variables at application startup.
 * Fails fast with actionable error messages if critical variables are missing.
 */
function validateEnv() {
  const isProduction = process.env.NODE_ENV === 'production';
  const missing = [];
  const warnings = [];
  const errors = [];

  // Critical for database and authentication
  if (!process.env.MONGO_URI) {
    missing.push('MONGO_URI (MongoDB connection string)');
  }
  if (!process.env.JWT_SECRET) {
    missing.push('JWT_SECRET (Secret key for JWT admin authentication)');
  } else if (process.env.JWT_SECRET.length < 32) {
    warnings.push(
      'JWT_SECRET is shorter than 32 characters. Consider rotating to a 32+ character random secret in production.'
    );
  }

  // Recommended for seeding and YouTube
  if (!process.env.ADMIN_USER || !process.env.ADMIN_PASS) {
    warnings.push('ADMIN_USER or ADMIN_PASS is not set. Admin account cannot be auto-seeded.');
  }
  if (!process.env.YOUTUBE_API_KEY) {
    warnings.push('YOUTUBE_API_KEY is not set. YouTube archive endpoints will return 500.');
  }

  if (warnings.length > 0) {
    warnings.forEach((w) => console.warn(`[Config Warning] ⚠️  ${w}`));
  }

  if (missing.length > 0 || errors.length > 0) {
    console.error('\n[Config Error] ❌ Invalid environment configuration:');
    missing.forEach((m) => console.error(`  - ${m}`));
    errors.forEach((e) => console.error(`  - ${e}`));
    console.error('Please configure these in your .env file or host environment.\n');

    if (isProduction) {
      throw new Error(`Invalid environment configuration: ${[...missing, ...errors].join(', ')}`);
    }
  }

  return {
    valid: missing.length === 0 && errors.length === 0,
    missing,
    warnings,
    errors,
  };
}

module.exports = {
  validateEnv,
};
