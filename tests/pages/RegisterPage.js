// @ts-check
/**
 * RegisterPage — Page Object for Wekan's sign-up screen.
 *
 * Wekan uses Meteor AccountsTemplates (useraccounts package).
 * Route:   /sign-up
 * Fields:  #at-field-username     (username)
 *          #at-field-email        (email)
 *          .password-field:nth(0) (password)
 *          .password-field:nth(1) (confirm password)
 * Error:   #login-error-message  (shared aria-live region)
 */

import { expect } from '@playwright/test';

export class RegisterPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Layout ---
    this.authDialog = page.locator('section.auth-dialog');

    // --- Form fields ---
    this.usernameInput = page.locator('#at-field-username');
    this.emailInput = page.locator('#at-field-email');
    // passwordInput template renders two .password-field inputs on the sign-up form
    this.passwordInput = page.locator('.password-field').nth(0);
    this.confirmPasswordInput = page.locator('.password-field').nth(1);

    // --- Submit ---
    this.registerBtn = page.locator('#at-btn');

    // --- Error / feedback ---
    // Server errors go to #login-error-message; field-level errors go to .at-error
    this.errorMessage = page.locator('#login-error-message, .at-error');

    // --- Navigation links ---
    // "Sign In" link on the register page
    this.signInLink = page.locator('a.at-link.at-signin, .at-signin-link, a[href*="sign-in"]').first();
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  /** Navigate directly to the sign-up page. */
  async goto(baseURL) {
    await this.page.goto(`${baseURL}/sign-up`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  /**
   * Fill all registration fields and submit.
   * @param {string} username
   * @param {string} email
   * @param {string} password
   */
  async register(username, email, password) {
    await this.usernameInput.fill(username);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.registerBtn.click();
  }

  /**
   * Fill only username and password (omit email — for validation tests).
   * @param {string} username
   * @param {string} password
   */
  async registerWithoutEmail(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(password);
    await this.registerBtn.click();
  }

  /**
   * Fill with mismatched passwords — for confirm-password validation tests.
   * @param {string} username
   * @param {string} email
   * @param {string} password
   * @param {string} confirmPassword
   */
  async registerWithMismatchedPasswords(username, email, password, confirmPassword) {
    await this.usernameInput.fill(username);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.confirmPasswordInput.fill(confirmPassword);
    await this.registerBtn.click();
  }

  // ---------------------------------------------------------------------------
  // Assertions
  // ---------------------------------------------------------------------------

  /** Assert that the registration form is visible. */
  async expectRegisterFormVisible() {
    await expect(this.authDialog).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.confirmPasswordInput).toBeVisible();
    await expect(this.registerBtn).toBeVisible();
  }

  /**
   * Assert that an error message containing the given text is shown.
   * @param {string} text
   */
  async expectErrorContaining(text) {
    await expect(this.errorMessage).toContainText(text, { timeout: 8000 });
  }

  /**
   * Assert successful registration — Wekan redirects to '/' (All Boards) on success.
   */
  async expectRegistrationSuccess() {
    await expect(this.page).toHaveURL(/^\/?$|\/boards/, { timeout: 15000 });
    await expect(this.page.locator('#header-quick-access')).toBeVisible({ timeout: 15000 });
  }
}
