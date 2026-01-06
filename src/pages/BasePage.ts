import { IPage, ILocator } from '../interfaces/IBrowser';

/**
 * Base page class with common functionality
 * Uses interface abstraction to decouple from specific testing tool
 */
export class BasePage {
  readonly page: IPage;

  constructor(page: IPage) {
    this.page = page;
  }

  /**
   * Navigate to a specific path
   */
  async goto(path: string = '/') {
    await this.page.goto(path);
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Wait for page to be fully loaded
   */
  async waitForPageLoad() {
    await this.page.waitForLoadState('domcontentloaded');
    await this.page.waitForLoadState('networkidle');
  }

  /**
   * Get the info icon (letter "i") locator
   * This is typically next to the page heading
   */
  getInfoIcon(): ILocator {
    // Try multiple selectors to find the info icon
    // Common patterns: <i> tag, button with info icon, span with info class
    return this.page.locator(
      'i[class*="info"], i[class*="Info"], ' +
      '.info-icon, .info, [class*="info-icon"], ' +
      '[title*="info" i], [aria-label*="info" i], ' +
      'button[class*="info"], a[class*="info"], ' +
      'span[class*="info"], [data-toggle*="tooltip"], ' +
      '[data-bs-toggle*="tooltip"]'
    ).first();
  }

  /**
   * Get the assignment text by clicking the info icon
   */
  async getAssignmentText(): Promise<string> {
    // First, try to find the info icon near headings
    let infoIcon = this.getInfoIcon();
    
    // If not found, try finding it near common heading text
    if (await infoIcon.count() === 0) {
      // Look for info icon near headings like "Current temperature", "Moisturizers", "Sunscreens", "Cart"
      const headingSelectors = [
        'h1, h2, h3, h4',
        '[class*="heading"]',
        '[class*="title"]'
      ];
      
      for (const headingSelector of headingSelectors) {
        const headings = this.page.locator(headingSelector);
        const count = await headings.count();
        for (let i = 0; i < count; i++) {
          const heading = headings.nth(i);
          // Look for info icon as sibling or within the same container
          const parent = heading.locator('..');
          const siblingInfo = parent.locator('i, [class*="info"], button, a').first();
          if (await siblingInfo.count() > 0) {
            infoIcon = siblingInfo;
            break;
          }
        }
        if (await infoIcon.count() > 0) break;
      }
    }

    // Try alternative selectors if still not found
    if (await infoIcon.count() === 0) {
      const altSelectors = [
        'text=/^i$/',
        '[class*="assignment"]',
        '[data-testid*="assignment"]',
        '[id*="assignment"]',
        'button:has-text("i")',
        'a:has-text("i")'
      ];
      
      for (const selector of altSelectors) {
        const element = this.page.locator(selector).first();
        if (await element.count() > 0) {
          infoIcon = element;
          break;
        }
      }
    }

    // Click the info icon if found
    if (await infoIcon.count() > 0) {
      try {
        await infoIcon.scrollIntoViewIfNeeded();
        await infoIcon.click({ timeout: 2000 });
        // Wait for modal/popup/tooltip to appear
        await this.page.waitForTimeout(1000);
      } catch (error) {
        console.log('Could not click info icon, trying alternative methods');
      }
    }

    // Try to find the assignment text in various locations (modals, popovers, tooltips)
    const assignmentSelectors = [
      '.modal-body',
      '.modal-content',
      '.popover-body',
      '.popover-content',
      '.tooltip',
      '.tooltip-inner',
      '[role="dialog"]',
      '[role="tooltip"]',
      '.assignment-content',
      '[class*="assignment"]',
      '[data-testid*="assignment"]',
      '.alert',
      '.alert-info',
      '[class*="popover"]',
      '[class*="modal"]'
    ];

    for (const selector of assignmentSelectors) {
      const element = this.page.locator(selector);
      if (await element.count() > 0) {
        const text = await element.textContent();
        if (text && text.trim().length > 10) { // Ensure meaningful content
          // Close modal if it's a modal
          if (selector.includes('modal')) {
            try {
              const closeButton = element.locator('button[aria-label="Close"], .close, [data-dismiss="modal"]').first();
              if (await closeButton.count() > 0) {
                await closeButton.click();
                await this.page.waitForTimeout(300);
              }
            } catch (e) {
              // Ignore close errors
            }
          }
          return text.trim();
        }
      }
    }

    // If no modal found, check if assignment is visible in page content
    // Look for common assignment text patterns
    const pageContent = await this.page.textContent('body');
    if (pageContent) {
      // Try to extract assignment-like text (usually contains keywords)
      const assignmentKeywords = ['add', 'select', 'verify', 'check', 'calculate', 'total', 'cheapest', 'expensive'];
      const lines = pageContent.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      for (const line of lines) {
        const lowerLine = line.toLowerCase();
        if (assignmentKeywords.some(keyword => lowerLine.includes(keyword)) && line.length > 20) {
          return line;
        }
      }
    }

    // Last resort: return empty string (test will handle this)
    return '';
  }
}

