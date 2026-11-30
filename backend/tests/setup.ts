/**
 * Test environment. Runs before any test module is evaluated.
 * Sets a complete, mail-provider-free (log-mode) configuration.
 * Rate limits are raised so the suite can fire multiple requests without tripping budgets.
 */
process.env.NODE_ENV = 'test';
process.env.LOG_LEVEL = 'silent';
process.env.PORT = '4001';
process.env.CORS_ORIGINS = 'http://localhost:3000';
process.env.MAIL_TO = 'studio@example.com';
process.env.CONTACT_RATE_LIMIT_MAX = '100';
process.env.RATE_LIMIT_MAX = '1000';
