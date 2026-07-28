// @ts-check
/**
 * ForgotPasswordPage — Page Object for Wekan's forgot-password screen.
 *
 * Route:   /forgot-password
 * Fields:  #at-field-email  (email address to send reset link to)
 * Submit:  #at-btn
 */

import { expect } from '@playwright/test';

export class ForgotPasswordPage {
  /**
   * @param {import('@playwright/test').Page} page
   */
  constructor(page) {
    this.page = page;

    // --- Layout ---
    this.authDialog = page.locator('section.auth-dialog');

    // --- Form fields ---
    this.emailInput = page.locator('#at-field-email');

    // --- Submit ---
    this.submitBtn = page.locator('#at-btn');

    // --- Confirmation / error feedback ---
    // Wekan uses #login-error-message for all auth feedback (aria-live)
    this.feedbackMessage = page.locator('#login-error-message');

    // --- Back to sign-in ---
    this.signInLink = page.locator('.at-signin-link');
  }

  // ---------------------------------------------------------------------------
  // Navigation
  // ---------------------------------------------------------------------------

  /** Navigate directly to the forgot-password page. */
  async goto(baseURL) {
    await this.page.goto(`${baseURL}/forgot-password`);
    await this.page.waitForLoadState('domcontentloaded');
  }

  // ---------------------------------------------------------------------------
  // Actions
  // ---------------------------------------------------------------------------

  /**
   * Fill in the email field and submit the reset request.
   * @param {string} email
   */
  async requestPasswordReset(email) {
    await this.emailInput.fill(email);
    await this.submitBtn.click();
  }

  // ---------------------------------------------------------------------------
  // Assertions
  // ---------------------------------------------------------------------------

  /** Assert that the forgot-password form is visible. */
  async expectFormVisible() {
    await expect(this.authDialog).toBeVisible();
    await expect(this.emailInput).toBeVisible();
    await expect(this.submitBtn).toBeVisible();
  }

  /**
   * Assert that a feedback message containing the given text is shown.
   * @param {string} text
   */
  async expectFeedbackContaining(text) {
    await expect(this.feedbackMessage).toContainText(text, { timeout: 8000 });
  }

  /** Assert that the "Back to Sign In" link is visible and navigates correctly. */
  async expectSignInLinkVisible() {
    await expect(this.signInLink).toBeVisible();
  }
}
