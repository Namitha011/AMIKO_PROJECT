// @ts-check
/**
 * testData.js — Shared test data for all Wekan test modules.
 *
 * Credentials are read from environment variables first so CI / local .env
 * files work without changing source. Values here are safe defaults for dev.
 *
 * ⚠️  Never commit real credentials. Use a .env file (already in .gitignore).
 */

export const BASE_URL = process.env.WEKAN_BASE_URL || 'https://boards.wekan.team';

export const VALID_USER = {
  username: process.env.WEKAN_USERNAME || 'namitha',
  email: process.env.WEKAN_EMAIL || 'namitha@spearsoftech.com',
  password: process.env.WEKAN_PASSWORD || 'your-password-here',
};

// A second account used for invite / member tests in later modules
export const SECONDARY_USER = {
  username: process.env.WEKAN_USERNAME2 || 'testuser2',
  email: process.env.WEKAN_EMAIL2 || 'testuser2@spearsoftech.com',
  password: process.env.WEKAN_PASSWORD2 || 'your-password-here',
};

// Registration data — uses a timestamp so each run gets a unique username/email
const ts = Date.now();
export const NEW_USER = {
  username: `testuser_${ts}`,
  email: `testuser_${ts}@mailinator.com`,
  password: 'TestPass@123',
};

// Invalid credential fixtures
export const INVALID_CREDENTIALS = {
  wrongPassword: 'WrongPass@999',
  nonExistentUsername: 'ghost_user_xyz',
  invalidEmail: 'not-an-email',
  shortPassword: '123',        // below minimum length (6)
  sqlInjection: "' OR '1'='1",
  xssPayload: '<script>alert("xss")</script>',
};
