import { ILocator } from '../interfaces/IBrowser';
import { BasePage } from './BasePage';

/**
 * Home page object model
 */
export class HomePage extends BasePage {
  readonly temperatureDisplay: ILocator;
  readonly moisturizersButton: ILocator;
  readonly sunscreensButton: ILocator;

  constructor(page: import('../interfaces/IBrowser').IPage) {
    super(page);
    // Try multiple selectors - page may use "13°C" or "13℃" (Unicode Celsius symbol)
    this.temperatureDisplay = page.locator('text=/\\d+[°℃]C?/').first();
    this.moisturizersButton = page.locator('button:has-text("Buy moisturizers"), a:has-text("Buy moisturizers")').first();
    this.sunscreensButton = page.locator('button:has-text("Buy sunscreens"), a:has-text("Buy sunscreens")').first();
  }

  /**
   * Get current temperature value
   */
  async getTemperature(): Promise<number> {
    // Try multiple strategies to find temperature
    // The page may display "13℃" (Unicode) or "13°C" (ASCII)
    
    // First try the direct selector
    let tempText: string | null = null;
    try {
      tempText = await this.temperatureDisplay.textContent({ timeout: 5000 });
    } catch (e) {
      // Selector didn't work, try alternative approach
    }
    
    // If not found, search the entire page content
    if (!tempText) {
      try {
        const bodyText = await this.page.textContent('body', { timeout: 5000 });
        if (bodyText) {
          // Look for temperature pattern: number followed by °C or ℃
          const match = bodyText.match(/(\d+)\s*[°℃]C?/);
          if (match) {
            const temp = parseInt(match[1], 10);
            if (temp > 0 && temp < 100) {
              return temp;
            }
          }
        }
      } catch (e) {
        // Continue to fallback
      }
    }
    
    if (!tempText) {
      throw new Error('Temperature not found on page');
    }
    
    // Extract number from text (handles both "13°C" and "13℃")
    const match = tempText.match(/(\d+)/);
    if (!match) {
      throw new Error('Could not extract temperature number from text');
    }
    
    const temp = parseInt(match[1], 10);
    if (temp <= 0 || temp >= 100) {
      throw new Error(`Invalid temperature value: ${temp}`);
    }
    
    return temp;
  }

  /**
   * Navigate to moisturizers page
   */
  async goToMoisturizers() {
    await this.moisturizersButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Navigate to sunscreens page
   */
  async goToSunscreens() {
    await this.sunscreensButton.click();
    await this.waitForPageLoad();
  }

  /**
   * Determine which page to navigate based on temperature
   */
  async navigateBasedOnTemperature(): Promise<'moisturizers' | 'sunscreens'> {
    const temp = await this.getTemperature();
    if (temp < 19) {
      await this.goToMoisturizers();
      return 'moisturizers';
    } else {
      await this.goToSunscreens();
      return 'sunscreens';
    }
  }
}

