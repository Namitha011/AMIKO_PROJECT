// @ts-check
/**
 * LoginPage — Page Object for Wekan's sign-in screen.
 *
 * Wekan uses Meteor AccountsTemplates (useraccounts package).
 * Routes:    /sign-in
 * Layout:    section.auth-layout > section.auth-dialog
 * Fields:    #at-field-username  (username or email combined field)
 *            .password-field     (first password-input component)
 * Errors:    #login-error-message (aria-live region for server errors)
 *            .at-error            (inline field-level errors)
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
    // Wekan renders a combined username-or-email field as #at-field-username on sign-in
    this.usernameOrEmailInput = page.locator('#at-field-username');
    // Password field rendered by the custom passwordInput template
    this.passwordInput = page.locator('.password-field').first();
    // Password visibility toggle (eye icon)
    this.passwordToggleBtn = page.locator('.password-toggle-btn').first();

    // --- Submit button ---
    this.signInBtn = page.locator('#at-btn');

    // --- Error messages ---
    // Server-side errors come through the aria-live region
    this.serverErrorMessage = page.locator('#login-error-message');
    // Field-level inline errors (e.g. "User not found", "Incorrect password")
    this.inlineError = page.locator('.at-error').first();
    // Combined locator — whichever fires first
    this.anyError = page.locator('#login-error-message, .at-error');

    // --- Navigation links ---
    // Wekan renders these as <a class="at-link at-pwd"> and <a class="at-link at-signup">
    this.forgotPasswordLink = page.locator('a.at-link.at-pwd, .at-pwd-link, a[href*="forgot"]').first();
    this.signUpLink = page.locator('a.at-link.at-signup, .at-signup-link, a[href*="sign-up"]').first();

    // --- Language selector ---
    this.languageSelect = page.locator('#userform-set-language-select');
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  /** Navigate to sign-in and wait for the password form to be shown by Wekan's JS. */
  async goto(baseURL) {
    await this.page.goto(`${baseURL}/sign-in`);
    await this.page.waitForLoadState('domcontentloaded');
    // Wekan's layouts.js reveals .at-pwd-form asynchronously after checking
    // server settings — wait up to 10 s for the password field to appear
    await this.passwordInput.waitFor({ state: 'visible', timeout: 10000 }).catch(() => {});
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  /** Fill the username/email field. */
  async fillUsername(value) {
    await this.usernameOrEmailInput.fill(value);
  }

  /** Fill the password field. */
  async fillPassword(value) {
    await this.passwordInput.fill(value);
  }

  /** Click the Sign In button. */
  async clickSignIn() {
    await this.signInBtn.click();
  }

  /** End-to-end login helper — fills both fields and submits. */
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
    await expect(this.authDialog).toBeVisible({ timeout: 10000 });
    await expect(this.usernameOrEmailInput).toBeVisible({ timeout: 10000 });
    await expect(this.passwordInput).toBeVisible({ timeout: 10000 });
    await expect(this.signInBtn).toBeVisible({ timeout: 10000 });
  }

  /**
   * Assert that ANY error message is shown after a failed login attempt.
   * Wekan can surface errors in #login-error-message (server) or .at-error (inline).
   */
  async expectAnyErrorVisible() {
    // Wait for either error source to contain text
    await expect(async () => {
      const serverText = await this.serverErrorMessage.textContent() ?? '';
      const inlineText = await this.inlineError.textContent().catch(() => '') ?? '';
      expect(serverText.trim().length + inlineText.trim().length).toBeGreaterThan(0);
    }).toPass({ timeout: 10000 });
  }

  /**
   * Assert successful login — Wekan redirects to '/' (All Boards) after login.
   * The post-login header (#header-quick-access) is the most reliable signal.
   */
  async expectLoginSuccess() {
    // Wait for navigation away from /sign-in
    await expect(this.page).not.toHaveURL(/sign-in/, { timeout: 20000 });
    // Wait for the post-login header to appear
    await expect(
      this.page.locator('#header-quick-access, .home-icon, #header-user-bar')
    ).toBeVisible({ timeout: 20000 });
  }

  /**
   * Assert that the password input type matches the expected value.
   * @param {'password'|'text'} expectedType
   */
  async expectPasswordInputType(expectedType) {
    await expect(this.passwordInput).toHaveAttribute('type', expectedType);
  }
}
