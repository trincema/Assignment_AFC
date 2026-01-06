import { Page, Locator, Browser, BrowserContext } from '@playwright/test';
import { IPage, ILocator, IBrowser, IBrowserContext } from '../interfaces/IBrowser';

/**
 * Playwright implementation of ILocator
 */
export class PlaywrightLocator implements ILocator {
  constructor(private playwrightLocator: Locator) {}

  async count(): Promise<number> {
    return await this.playwrightLocator.count();
  }

  async textContent(options?: { timeout?: number }): Promise<string | null> {
    return await this.playwrightLocator.textContent(options);
  }

  async click(options?: { timeout?: number }): Promise<void> {
    await this.playwrightLocator.click(options);
  }

  async isVisible(options?: { timeout?: number }): Promise<boolean> {
    return await this.playwrightLocator.isVisible(options);
  }

  async scrollIntoViewIfNeeded(): Promise<void> {
    await this.playwrightLocator.scrollIntoViewIfNeeded();
  }

  locator(selector: string): ILocator {
    return new PlaywrightLocator(this.playwrightLocator.locator(selector));
  }

  nth(index: number): ILocator {
    return new PlaywrightLocator(this.playwrightLocator.nth(index));
  }

  first(): ILocator {
    return new PlaywrightLocator(this.playwrightLocator.first());
  }

  last(): ILocator {
    return new PlaywrightLocator(this.playwrightLocator.last());
  }
}

/**
 * Playwright implementation of IPage
 */
export class PlaywrightPage implements IPage {
  constructor(private playwrightPage: Page) {}

  async goto(url: string, options?: { waitUntil?: 'load' | 'domcontentloaded' | 'networkidle' }): Promise<void> {
    const playwrightOptions: any = {};
    if (options?.waitUntil) {
      playwrightOptions.waitUntil = options.waitUntil;
    }
    await this.playwrightPage.goto(url, playwrightOptions);
  }

  url(): string {
    return this.playwrightPage.url();
  }

  async waitForLoadState(state?: 'load' | 'domcontentloaded' | 'networkidle'): Promise<void> {
    await this.playwrightPage.waitForLoadState(state);
  }

  async waitForTimeout(milliseconds: number): Promise<void> {
    await this.playwrightPage.waitForTimeout(milliseconds);
  }

  async textContent(selector: string, options?: { timeout?: number }): Promise<string | null> {
    const element = this.playwrightPage.locator(selector).first();
    return await element.textContent(options);
  }

  locator(selector: string): ILocator {
    return new PlaywrightLocator(this.playwrightPage.locator(selector));
  }

  async screenshot(options?: { path?: string }): Promise<Buffer | void> {
    return await this.playwrightPage.screenshot(options);
  }

  /**
   * Get the underlying Playwright page (for advanced use cases)
   */
  getPlaywrightPage(): Page {
    return this.playwrightPage;
  }
}

/**
 * Playwright implementation of IBrowserContext
 */
export class PlaywrightBrowserContext implements IBrowserContext {
  constructor(private playwrightContext: BrowserContext) {}

  async newPage(): Promise<IPage> {
    const page = await this.playwrightContext.newPage();
    return new PlaywrightPage(page);
  }

  async close(): Promise<void> {
    await this.playwrightContext.close();
  }
}

/**
 * Playwright implementation of IBrowser
 */
export class PlaywrightBrowser implements IBrowser {
  constructor(private playwrightBrowser: Browser) {}

  async newPage(): Promise<IPage> {
    const context = await this.playwrightBrowser.newContext();
    const page = await context.newPage();
    return new PlaywrightPage(page);
  }

  async close(): Promise<void> {
    await this.playwrightBrowser.close();
  }
}

/**
 * Factory to create Playwright page wrapper from Playwright test page
 */
export function createPlaywrightPage(page: Page): IPage {
  return new PlaywrightPage(page);
}

