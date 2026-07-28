// @ts-check
/**
 * LoginPage — Page Object for Wekan's sign-in screen.
 *
 * Wekan uses Meteor AccountsTemplates (useraccounts package).
 * Routes:    /sign-in
 * Layout:    section.auth-layout > section.auth-dialog
 * Fields:    #at-field-username  (username or email)
 *            .password-field     (first password-input component)
 * Error div: #login-error-message (aria-live="assertive")
 * Toggle:    .password-toggle-btn (eye icon inside .password-input-container)
 */

import { expect } from '@playwright/test';

export class LoginPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Layout ---
    this.authDialog = page.locator('section.auth-dialog');

    // --- Logo ---
    this.logo = page.locator('section.auth-layout img').first();

    // --- Sign-in form fields ---
    // Wekan renders a combined username-or-email field as #at-field-username on the sign-in page
    this.usernameOrEmailInput = page.locator('#at-field-username');
    // Password field rendered by the custom passwordInput template
    this.passwordInput = page.locator('.password-field').first();
    // Password visibility toggle (eye icon)
    this.passwordToggleBtn = page.locator('.password-toggle-btn').first();

    // --- Submit button ---
    this.signInBtn = page.locator('#at-btn');

    // --- Error message ---
    // aria-live region used by Wekan for all auth errors
    this.errorMessage = page.locator('#login-error-message');

    // --- Navigation links ---
    this.forgotPasswordLink = page.locator('.at-pwd-link');
    this.signUpLink = page.locator('.at-signup-link');

    // --- Language selector ---
    this.languageSelect = page.locator('#userform-set-language-select');
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  /** Navigate directly to the sign-in page. */
  async goto(baseURL) {
    await this.page.goto(`${baseURL}/sign-in`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  /**
   * Fill the username/email field.
   * @param {string} value
   */
  async fillUsername(value) {
    await this.usernameOrEmailInput.fill(value);
  }

  /**
   * Fill the password field.
   * @param {string} value
   */
  async fillPassword(value) {
    await this.passwordInput.fill(value);
  }

  /** Click the Sign In button. */
  async clickSignIn() {
    await this.signInBtn.click();
  }

  /**
   * End-to-end login helper — fills both fields and submits.
   * @param {string} username
   * @param {string} password
   */
  async login(username, password) {
    await this.fillUsername(username);
    await this.fillPassword(password);
    await this.clickSignIn();
  }

  /** Click the toggle to show/hide the password. */
  async togglePasswordVisibility() {
    await this.passwordToggleBtn.click();
  }

  /** Click the "Forgot Password?" link. */
  async clickForgotPassword() {
    await this.forgotPasswordLink.click();
  }

  /** Click the "Register / Sign Up" link. */
  async clickSignUpLink() {
    await this.signUpLink.click();
  }

  // ---------------------------------------------------------------------------
  // Assertions
  // ---------------------------------------------------------------------------

  /** Assert that the sign-in form is visible. */
  async expectSignInFormVisible() {
    await expect(this.authDialog).toBeVisible();
    await expect(this.usernameOrEmailInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.signInBtn).toBeVisible();
  }

  /**
   * Assert that an error message containing the given text is shown.
   * @param {string} text
   */
  async expectErrorContaining(text) {
    await expect(this.errorMessage).toContainText(text, { timeout: 8000 });
  }

  /**
   * Assert successful login by confirming navigation away from the auth page
   * (Wekan redirects to '/' — the All Boards page — after login).
   */
  async expectLoginSuccess() {
    await expect(this.page).toHaveURL(/^\/?$|\/boards|^(?!.*sign-in).*$/, { timeout: 15000 });
    // The post-login header contains the home icon
    await expect(this.page.locator('.home-icon.allBoards, #header-quick-access')).toBeVisible({ timeout: 15000 });
  }

  /**
   * Assert that the password input type matches the expected value.
   * @param {'password'|'text'} expectedType
   */
  async expectPasswordInputType(expectedType) {
    await expect(this.passwordInput).toHaveAttribute('type', expectedType);
  }
}
