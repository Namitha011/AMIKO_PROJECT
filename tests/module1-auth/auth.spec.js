// @ts-check
/**
 * Module 1 — Authentication
 * Application: Wekan (boards.wekan.team)
 * Browser:     Chromium only (configured in playwright.config.js)
 * Execution:   Sequential (workers: 1) to avoid Cloudflare rate-limiting
 *
 * TC001  Sign-in page loads with all required elements
 * TC002  Successful login with valid credentials
 * TC003  Login fails with wrong password
 * TC004  Login fails with non-existent username
 * TC005  Login fails with empty username
 * TC006  Login fails with empty password
 * TC007  Password visibility toggle (show/hide)
 * TC008  "Forgot Password?" link navigates to reset page
 * TC009  "Register" link navigates to sign-up page
 * TC010  Sign-up page loads with all required fields
 * TC011  Registration fails when passwords do not match
 * TC012  Registration fails with too-short password
 * TC013  Forgot-password page loads and form is visible
 * TC014  Forgot-password with unknown email shows feedback
 * TC015  Logout ends the session and redirects to sign-in
 */

import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage.js';
import { RegisterPage } from '../pages/RegisterPage.js';
import { ForgotPasswordPage } from '../pages/ForgotPasswordPage.js';
import {
  BASE_URL,
  VALID_USER,
  NEW_USER,
  INVALID_CREDENTIALS,
} from '../utils/testData.js';

// ---------------------------------------------------------------------------
// Helper: log in and wait for the All Boards page
// ---------------------------------------------------------------------------
async function loginAndWait(page) {
  const loginPage = new LoginPage(page);
  await loginPage.goto(BASE_URL);
  await loginPage.login(VALID_USER.username, VALID_USER.password);
  await loginPage.expectLoginSuccess();
}

// ---------------------------------------------------------------------------
// Test suite
// ---------------------------------------------------------------------------
test.describe('Module 1 - Authentication', () => {

  // ── TC001 ──────────────────────────────────────────────────────────────────
  test('TC001 - Sign-in page loads with all required elements', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Core form elements must be visible
    await loginPage.expectSignInFormVisible();

    // Logo is present somewhere in the auth layout
    await expect(loginPage.logo).toBeVisible({ timeout: 10000 });

    // At least one of the nav links must be visible
    // (Wekan can hide them depending on server settings)
    const forgotVisible = await loginPage.forgotPasswordLink.isVisible().catch(() => false);
    const signupVisible = await loginPage.signUpLink.isVisible().catch(() => false);
    // We assert whichever is present; both being hidden is a product-level config
    expect(forgotVisible || signupVisible).toBeTruthy();

    // Language selector is present
    await expect(loginPage.languageSelect).toBeVisible({ timeout: 10000 });
  });

  // ── TC002 ──────────────────────────────────────────────────────────────────
  test('TC002 - Successful login with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);
    await loginPage.login(VALID_USER.username, VALID_USER.password);
    // Confirms navigation to the All Boards page
    await loginPage.expectLoginSuccess();
  });

  // ── TC003 ──────────────────────────────────────────────────────────────────
  test('TC003 - Login fails with wrong password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);
    await loginPage.login(VALID_USER.username, INVALID_CREDENTIALS.wrongPassword);

    // Must stay on sign-in
    await expect(page).toHaveURL(/sign-in/, { timeout: 8000 });
    // An error must appear (either server or inline)
    await loginPage.expectAnyErrorVisible();
  });

  // ── TC004 ──────────────────────────────────────────────────────────────────
  test('TC004 - Login fails with non-existent username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);
    await loginPage.login(INVALID_CREDENTIALS.nonExistentUsername, VALID_USER.password);

    await expect(page).toHaveURL(/sign-in/, { timeout: 8000 });
    await loginPage.expectAnyErrorVisible();
  });

  // ── TC005 ──────────────────────────────────────────────────────────────────
  test('TC005 - Login fails with empty username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Leave username blank, fill only password, then try submitting
    await loginPage.fillPassword(VALID_USER.password);
    await loginPage.clickSignIn();

    // Browser or Wekan validation keeps us on sign-in
    await expect(page).toHaveURL(/sign-in/, { timeout: 5000 });
  });

  // ── TC006 ──────────────────────────────────────────────────────────────────
  test('TC006 - Login fails with empty password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Fill username, leave password blank
    await loginPage.fillUsername(VALID_USER.username);
    await loginPage.clickSignIn();

    // Should stay on sign-in
    await expect(page).toHaveURL(/sign-in/, { timeout: 5000 });
  });

  // ── TC007 ──────────────────────────────────────────────────────────────────
  test('TC007 - Password visibility toggle shows and hides password text', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    await loginPage.fillPassword('SomePassword123');

    // Default state: masked
    await loginPage.expectPasswordInputType('password');

    // First toggle → visible
    await loginPage.togglePasswordVisibility();
    await loginPage.expectPasswordInputType('text');

    // Second toggle → masked again
    await loginPage.togglePasswordVisibility();
    await loginPage.expectPasswordInputType('password');
  });

  // ── TC008 ──────────────────────────────────────────────────────────────────
  test('TC008 - "Forgot Password?" link navigates to the reset page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Navigate via the forgot-password link
    await loginPage.clickForgotPassword();
    await expect(page).toHaveURL(/forgot-password/, { timeout: 8000 });

    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.expectFormVisible();
  });

  // ── TC009 ──────────────────────────────────────────────────────────────────
  test('TC009 - "Register" link navigates to the sign-up page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    await loginPage.clickSignUpLink();
    await expect(page).toHaveURL(/sign-up/, { timeout: 8000 });

    const registerPage = new RegisterPage(page);
    await registerPage.expectRegisterFormVisible();
  });

  // ── TC010 ──────────────────────────────────────────────────────────────────
  test('TC010 - Sign-up page loads with all required fields', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto(BASE_URL);
    await registerPage.expectRegisterFormVisible();

    // Back to sign-in link should exist on the register page
    await expect(registerPage.signInLink).toBeVisible({ timeout: 8000 });
  });

  // ── TC011 ──────────────────────────────────────────────────────────────────
  test('TC011 - Registration fails when passwords do not match', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto(BASE_URL);

    await registerPage.registerWithMismatchedPasswords(
      NEW_USER.username,
      NEW_USER.email,
      'Password@123',
      'DifferentPass@456',
    );

    // Must stay on sign-up with an error visible
    await expect(page).toHaveURL(/sign-up/, { timeout: 8000 });

    // Error can appear in the server region or inline field error
    await expect(async () => {
      const errorLocator = page.locator('#login-error-message, .at-error');
      const count = await errorLocator.count();
      let hasText = false;
      for (let i = 0; i < count; i++) {
        const text = (await errorLocator.nth(i).textContent()) ?? '';
        if (text.trim().length > 0) { hasText = true; break; }
      }
      expect(hasText).toBe(true);
    }).toPass({ timeout: 10000 });
  });

  // ── TC012 ──────────────────────────────────────────────────────────────────
  test('TC012 - Registration fails with too-short password', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto(BASE_URL);

    // Wekan minimum password length is 6 characters
    await registerPage.registerWithMismatchedPasswords(
      NEW_USER.username,
      NEW_USER.email,
      INVALID_CREDENTIALS.shortPassword,   // '123' — too short
      INVALID_CREDENTIALS.shortPassword,
    );

    // Must remain on sign-up
    await expect(page).toHaveURL(/sign-up/, { timeout: 8000 });
  });

  // ── TC013 ──────────────────────────────────────────────────────────────────
  test('TC013 - Forgot-password page loads and form is visible', async ({ page }) => {
    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.goto(BASE_URL);

    // Form must render (email field + submit button)
    await forgotPage.expectFormVisible();

    // Back to sign-in link should be present
    await forgotPage.expectSignInLinkVisible();
  });

  // ── TC014 ──────────────────────────────────────────────────────────────────
  test('TC014 - Forgot-password with unknown email shows feedback', async ({ page }) => {
    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.goto(BASE_URL);

    // Submit a non-existent email
    await forgotPage.requestPasswordReset('nobody@unknown-domain-xyz.com');

    // Wekan returns a message regardless (avoids email enumeration)
    // Wait for any visible feedback element to contain text
    await expect(async () => {
      const locator = page.locator('#login-error-message, .at-form-messages, .at-info, .at-error, .at-pwd-form p');
      const count = await locator.count();
      let hasText = false;
      for (let i = 0; i < count; i++) {
        const text = (await locator.nth(i).textContent()) ?? '';
        if (text.trim().length > 0) { hasText = true; break; }
      }
      expect(hasText).toBe(true);
    }).toPass({ timeout: 12000 });
  });

  // ── TC015 ──────────────────────────────────────────────────────────────────
  test('TC015 - Logout ends the session and redirects to sign-in', async ({ page }) => {
    // Log in first
    await loginAndWait(page);

    // Open the user avatar menu
    await page.locator('.js-open-header-member-menu').click();

    // Click Logout
    await page.locator('.js-logout').click();

    // After logout, Wekan redirects to sign-in (directly or via home)
    await expect(page).toHaveURL(/sign-in/, { timeout: 15000 });

    // Confirm accessing the root also bounces back to sign-in
    await page.goto(BASE_URL);
    await expect(page).toHaveURL(/sign-in/, { timeout: 10000 });
  });

});
