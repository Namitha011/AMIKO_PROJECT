// @ts-check
/**
 * Module 1 — Authentication
 * Application: Wekan (boards.wekan.team)
 * Framework:   Meteor AccountsTemplates (useraccounts)
 *
 * Covers:
 *   TC001  Sign-in page loads with all required elements
 *   TC002  Successful login with valid credentials
 *   TC003  Login fails with wrong password
 *   TC004  Login fails with non-existent username
 *   TC005  Login fails with empty username
 *   TC006  Login fails with empty password
 *   TC007  Password visibility toggle (show/hide)
 *   TC008  "Forgot Password?" link navigates to reset page
 *   TC009  "Register" link navigates to sign-up page
 *   TC010  Sign-up page loads with all required fields
 *   TC011  Registration fails when passwords do not match
 *   TC012  Registration fails with too-short password
 *   TC013  Forgot-password page loads and form is visible
 *   TC014  Forgot-password with unknown email shows feedback
 *   TC015  Logout ends the session and redirects to sign-in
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
// Helpers
// ---------------------------------------------------------------------------

/** Log in and wait for the All Boards page — used by tests that need a session. */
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

  // ──────────────────────────────────────────────────────────────────────────
  // Sign-in page UI
  // ──────────────────────────────────────────────────────────────────────────

  test('TC001 - Sign-in page loads with all required elements', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Form elements are visible
    await loginPage.expectSignInFormVisible();

    // Logo is present
    await expect(loginPage.logo).toBeVisible();

    // Navigation links are present
    await expect(loginPage.forgotPasswordLink).toBeVisible();
    await expect(loginPage.signUpLink).toBeVisible();

    // Language selector is present
    await expect(loginPage.languageSelect).toBeVisible();

    // Page title contains "Wekan"
    await expect(page).toHaveTitle(/Wekan/i);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Successful login
  // ──────────────────────────────────────────────────────────────────────────

  test('TC002 - Successful login with valid credentials', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Perform login with known-good credentials
    await loginPage.login(VALID_USER.username, VALID_USER.password);

    // Should land on All Boards page with the header visible
    await loginPage.expectLoginSuccess();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Invalid credentials
  // ──────────────────────────────────────────────────────────────────────────

  test('TC003 - Login fails with wrong password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Submit with correct username but wrong password
    await loginPage.login(VALID_USER.username, INVALID_CREDENTIALS.wrongPassword);

    // Error message must appear — still on sign-in page
    await expect(page).toHaveURL(/sign-in/);
    await expect(loginPage.errorMessage).not.toBeEmpty({ timeout: 8000 });
  });

  test('TC004 - Login fails with non-existent username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Submit with a username that does not exist
    await loginPage.login(INVALID_CREDENTIALS.nonExistentUsername, VALID_USER.password);

    // Should remain on sign-in with an error
    await expect(page).toHaveURL(/sign-in/);
    await expect(loginPage.errorMessage).not.toBeEmpty({ timeout: 8000 });
  });

  test('TC005 - Login fails with empty username', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Leave username blank, fill only password
    await loginPage.fillPassword(VALID_USER.password);
    await loginPage.clickSignIn();

    // Should remain on sign-in; form or browser validation prevents submit
    await expect(page).toHaveURL(/sign-in/);
  });

  test('TC006 - Login fails with empty password', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    // Fill only username, leave password blank
    await loginPage.fillUsername(VALID_USER.username);
    await loginPage.clickSignIn();

    // Should remain on sign-in
    await expect(page).toHaveURL(/sign-in/);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Password visibility toggle
  // ──────────────────────────────────────────────────────────────────────────

  test('TC007 - Password visibility toggle shows and hides password text', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    await loginPage.fillPassword('SomePassword123');

    // Default: password should be masked
    await loginPage.expectPasswordInputType('password');

    // Click the eye icon → password should be visible
    await loginPage.togglePasswordVisibility();
    await loginPage.expectPasswordInputType('text');

    // Click again → password should be masked again
    await loginPage.togglePasswordVisibility();
    await loginPage.expectPasswordInputType('password');
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Navigation from sign-in
  // ──────────────────────────────────────────────────────────────────────────

  test('TC008 - "Forgot Password?" link navigates to the reset page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    await loginPage.clickForgotPassword();

    // Should land on the forgot-password route
    await expect(page).toHaveURL(/forgot-password/);
    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.expectFormVisible();
  });

  test('TC009 - "Register" link navigates to the sign-up page', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto(BASE_URL);

    await loginPage.clickSignUpLink();

    // Should land on the sign-up route
    await expect(page).toHaveURL(/sign-up/);
    const registerPage = new RegisterPage(page);
    await registerPage.expectRegisterFormVisible();
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Sign-up page
  // ──────────────────────────────────────────────────────────────────────────

  test('TC010 - Sign-up page loads with all required fields', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto(BASE_URL);

    await registerPage.expectRegisterFormVisible();

    // "Back to Sign In" link should be present
    await expect(registerPage.signInLink).toBeVisible();
  });

  test('TC011 - Registration fails when passwords do not match', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto(BASE_URL);

    // Submit with deliberately mismatched passwords
    await registerPage.registerWithMismatchedPasswords(
      NEW_USER.username,
      NEW_USER.email,
      'Password@123',
      'DifferentPass@456',
    );

    // Should stay on sign-up and show an error
    await expect(page).toHaveURL(/sign-up/);
    await expect(registerPage.errorMessage).not.toBeEmpty({ timeout: 8000 });
  });

  test('TC012 - Registration fails with too-short password', async ({ page }) => {
    const registerPage = new RegisterPage(page);
    await registerPage.goto(BASE_URL);

    // Wekan requires a minimum password length of 6 characters
    await registerPage.registerWithMismatchedPasswords(
      NEW_USER.username,
      NEW_USER.email,
      INVALID_CREDENTIALS.shortPassword,
      INVALID_CREDENTIALS.shortPassword,
    );

    // Should stay on sign-up
    await expect(page).toHaveURL(/sign-up/);
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Forgot-password page
  // ──────────────────────────────────────────────────────────────────────────

  test('TC013 - Forgot-password page loads and form is visible', async ({ page }) => {
    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.goto(BASE_URL);

    await forgotPage.expectFormVisible();
    await forgotPage.expectSignInLinkVisible();
  });

  test('TC014 - Forgot-password with unknown email shows feedback', async ({ page }) => {
    const forgotPage = new ForgotPasswordPage(page);
    await forgotPage.goto(BASE_URL);

    // Submit a non-existent email address
    await forgotPage.requestPasswordReset('nobody@unknown-domain-xyz.com');

    // Wekan shows a message regardless (avoids email enumeration) — assert
    // something visible appears (either success or error text)
    await expect(forgotPage.feedbackMessage).not.toBeEmpty({ timeout: 10000 });
  });

  // ──────────────────────────────────────────────────────────────────────────
  // Logout
  // ──────────────────────────────────────────────────────────────────────────

  test('TC015 - Logout ends the session and redirects to sign-in', async ({ page }) => {
    // First, log in
    await loginAndWait(page);

    // Open the user avatar menu (headerUserBar > .js-open-header-member-menu)
    await page.locator('.js-open-header-member-menu').click();

    // Click the Logout option (.js-logout inside the pop-over list)
    await page.locator('.js-logout').click();

    // After logout Wekan redirects to home which bounces to sign-in
    await expect(page).toHaveURL(/sign-in|^\/?$/, { timeout: 10000 });

    // Accessing a protected route should redirect back to sign-in
    await page.goto(BASE_URL);
    await expect(page).toHaveURL(/sign-in/, { timeout: 8000 });
  });

});
