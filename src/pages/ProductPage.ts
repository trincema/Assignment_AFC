import { ILocator } from '../interfaces/IBrowser';
import { BasePage } from './BasePage';

/**
 * Product page object model (for both Moisturizers and Sunscreens)
 */
export class ProductPage extends BasePage {
  readonly productCards: ILocator;
  readonly cartButton: ILocator;

  constructor(page: import('../interfaces/IBrowser').IPage) {
    super(page);
    // Try multiple selectors for product cards - they might be in table rows, divs, or other structures
    this.productCards = page.locator(
      '.product, [class*="product"], ' +
      '.card, [class*="card"], ' +
      'table tbody tr, ' +
      'div:has(button:has-text("Add")), ' +
      'div:has(button:has-text("Buy")), ' +
      '[class*="item"]'
    );
    this.cartButton = page.locator('button:has-text("Cart"), a:has-text("Cart"), [href*="cart"]').first();
  }

  /**
   * Get all product elements
   */
  async getProducts(): Promise<ILocator[]> {
    const count = await this.productCards.count();
    const products: ILocator[] = [];
    for (let i = 0; i < count; i++) {
      products.push(this.productCards.nth(i));
    }
    return products;
  }

  /**
   * Get product details (name, price, SPF, ingredients, etc.)
   */
  async getProductDetails(product: ILocator): Promise<{
    name: string;
    price: number;
    spf?: number;
    ingredients?: string[];
    element: ILocator;
  }> {
    // Get all text from the product element
    const productText = await product.textContent() || '';
    
    // Try to get name from various selectors
    let name = '';
    const nameSelectors = ['h3', 'h4', '.product-name', '[class*="name"]', 'td:first-child', 'p:first-child'];
    for (const selector of nameSelectors) {
      const nameElement = product.locator(selector).first();
      if (await nameElement.count() > 0) {
        name = (await nameElement.textContent() || '').trim();
        if (name) break;
      }
    }
    
    // If no name found, try to extract from full text
    if (!name && productText) {
      const lines = productText.split('\n').map(l => l.trim()).filter(l => l.length > 0);
      name = lines[0] || '';
    }

    // Extract price - try multiple selectors
    let priceText = productText;
    const priceSelectors = [
      'text=/\\$?\\d+/',
      '[class*="price"]',
      'td:last-child',
      'td:nth-child(2)',
      'td:nth-child(3)'
    ];
    
    for (const selector of priceSelectors) {
      try {
        const priceElement = product.locator(selector).first();
        if (await priceElement.count() > 0) {
          const text = await priceElement.textContent();
          if (text && text.match(/\d+/)) {
            priceText = text;
            break;
          }
        }
      } catch (e) {
        // Continue to next selector
      }
    }
    
    const priceMatch = priceText.match(/(\d+)/);
    const price = priceMatch ? parseInt(priceMatch[1], 10) : 0;

    // Extract SPF from product text (look for SPF-50, SPF-30, SPF 50, etc.)
    let spf: number | undefined;
    const spfMatch = productText.match(/SPF[-\s]?(\d+)/i);
    if (spfMatch) {
      spf = parseInt(spfMatch[1], 10);
    }

    // Extract ingredients from product name/text (Aloe, almond, etc.)
    const ingredients: string[] = [];
    const lowerText = productText.toLowerCase();
    if (lowerText.includes('aloe')) {
      ingredients.push('aloe');
    }
    if (lowerText.includes('almond')) {
      ingredients.push('almond');
    }

    return { name: name.trim(), price, spf, ingredients: ingredients.length > 0 ? ingredients : undefined, element: product };
  }

  /**
   * Add product to cart
   */
  async addProductToCart(product: ILocator) {
    const addButton = product.locator('button:has-text("Add"), button:has-text("Buy")').first();
    await addButton.click();
    await this.page.waitForTimeout(1000); // Wait longer for cart to update
  }

  /**
   * Navigate to cart
   */
  async goToCart() {
    await this.cartButton.click();
    await this.waitForPageLoad();
  }
}

