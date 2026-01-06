/**
 * Browser abstraction interface
 * This allows switching between different testing tools (Playwright, Selenium, Cypress, etc.)
 */

export interface ILocator {
  /**
   * Get the count of elements matching this locator
   */
  count(): Promise<number>;

  /**
   * Get text content of the element
   */
  textContent(options?: { timeout?: number }): Promise<string | null>;

  /**
   * Click the element
   */
  click(options?: { timeout?: number }): Promise<void>;

  /**
   * Check if element is visible
   */
  isVisible(options?: { timeout?: number }): Promise<boolean>;

  /**
   * Scroll element into view if needed
   */
  scrollIntoViewIfNeeded(): Promise<void>;

  /**
   * Get a child locator
   */
  locator(selector: string): ILocator;

  /**
   * Get nth element
   */
  nth(index: number): ILocator;

  /**
   * Get first element
   */
  first(): ILocator;

  /**
   * Get last element
   */
  last(): ILocator;
}

export interface IPage {
  /**
   * Navigate to a URL
   */
  goto(url: string, options?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' }): Promise<void>;

  /**
   * Get current URL
   */
  url(): string;

  /**
   * Wait for page load state
   */
  waitForLoadState(state?: 'load' | 'domcontentloaded' | 'networkidle'): Promise<void>;

  /**
   * Wait for timeout
   */
  waitForTimeout(milliseconds: number): Promise<void>;

  /**
   * Get text content from selector
   */
  textContent(selector: string, options?: { timeout?: number }): Promise<string | null>;

  /**
   * Create a locator
   */
  locator(selector: string): ILocator;

  /**
   * Take a screenshot
   */
  screenshot(options?: { path?: string }): Promise<Buffer | void>;
}

export interface IBrowser {
  /**
   * Create a new page
   */
  newPage(): Promise<IPage>;

  /**
   * Close the browser
   */
  close(): Promise<void>;
}

export interface IBrowserContext {
  /**
   * Create a new page
   */
  newPage(): Promise<IPage>;

  /**
   * Close the context
   */
  close(): Promise<void>;
}

