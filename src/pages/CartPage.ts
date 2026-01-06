import { ILocator } from '../interfaces/IBrowser';
import { BasePage } from './BasePage';

/**
 * Cart page object model
 */
export class CartPage extends BasePage {
  readonly cartItems: ILocator;
  readonly totalAmount: ILocator;
  readonly payButton: ILocator;

  constructor(page: import('../interfaces/IBrowser').IPage) {
    super(page);
    // Cart items are in table body rows (exclude header row)
    this.cartItems = page.locator('table tbody tr, .cart-item, [class*="cart-item"]');
    // Filter out header row if it exists
    this.totalAmount = page.locator('text=/Total|total/').first();
    this.payButton = page.locator('button:has-text("Pay"), button:has-text("Checkout")').first();
  }

  /**
   * Get all cart items (excluding header row)
   */
  async getCartItems(): Promise<ILocator[]> {
    const allRows = this.cartItems;
    const count = await allRows.count();
    const items: ILocator[] = [];
    
    for (let i = 0; i < count; i++) {
      const row = allRows.nth(i);
      const rowText = await row.textContent() || '';
      
      // Skip header rows (contain "Item", "Price", "Name", etc.)
      const lowerText = rowText.toLowerCase();
      if (lowerText.includes('item') && lowerText.includes('price') && !lowerText.match(/\d+/)) {
        continue; // Skip header row
      }
      
      // Skip empty rows
      if (rowText.trim().length === 0) {
        continue;
      }
      
      items.push(row);
    }
    
    return items;
  }

  /**
   * Get all cart items
   */
  async getCartItems(): Promise<ILocator[]> {
    const count = await this.cartItems.count();
    const items: ILocator[] = [];
    for (let i = 0; i < count; i++) {
      items.push(this.cartItems.nth(i));
    }
    return items;
  }

  /**
   * Get item details from cart
   */
  async getItemDetails(item: ILocator): Promise<{
    name: string;
    price: number;
  }> {
    // Cart table structure: Item | Price
    // Try to get price from the price column (usually last column)
    let price = 0;
    const priceCell = item.locator('td:last-child, td:nth-child(2)').first();
    if (await priceCell.count() > 0) {
      const priceText = await priceCell.textContent() || '';
      const priceMatch = priceText.match(/(\d+)/);
      if (priceMatch) {
        price = parseInt(priceMatch[1], 10);
      }
    }
    
    // Fallback: extract from full row text
    if (price === 0) {
      const text = await item.textContent() || '';
      // Look for number at the end (price is usually last)
      const matches = text.match(/\d+/g);
      if (matches && matches.length > 0) {
        // Get the last number (likely the price)
        price = parseInt(matches[matches.length - 1], 10);
      }
    }
    
    // Extract name from first column
    let name = '';
    const nameCell = item.locator('td:first-child, .item-name, [class*="name"]').first();
    if (await nameCell.count() > 0) {
      name = await nameCell.textContent() || '';
    } else {
      // Fallback: extract from full text (everything before the price)
      const text = await item.textContent() || '';
      // Remove price numbers to get name
      name = text.replace(/\d+/g, '').trim();
    }

    return { name: name.trim(), price };
  }

  /**
   * Get total amount
   */
  async getTotal(): Promise<number> {
    // Try multiple strategies to find total
    let totalText = '';
    
    // Strategy 1: Look for paragraph containing "Total:"
    try {
      const totalParagraph = this.page.locator('p:has-text("Total"), p:has-text("total")').first();
      if (await totalParagraph.count() > 0) {
        totalText = await totalParagraph.textContent() || '';
      }
    } catch (e) {
      // Continue
    }
    
    // Strategy 2: Look for "Total:" text and get parent
    if (!totalText) {
      try {
        const totalElement = this.page.locator('text=/Total:/i').first();
        if (await totalElement.count() > 0) {
          const parent = totalElement.locator('..');
          totalText = await parent.textContent() || '';
        }
      } catch (e) {
        // Continue
      }
    }
    
    // Strategy 3: Look in table footer
    if (!totalText) {
      try {
        const footerCell = this.page.locator('table tfoot td:last-child, table tfoot th:last-child').last();
        if (await footerCell.count() > 0) {
          totalText = await footerCell.textContent() || '';
        }
      } catch (e) {
        // Continue
      }
    }
    
    // Strategy 4: Look for row containing "Total"
    if (!totalText) {
      try {
        const totalRow = this.page.locator('tr:has-text("Total"), tr:has-text("total")').first();
        if (await totalRow.count() > 0) {
          const lastCell = totalRow.locator('td:last-child, th:last-child').first();
          if (await lastCell.count() > 0) {
            totalText = await lastCell.textContent() || '';
          } else {
            totalText = await totalRow.textContent() || '';
          }
        }
      } catch (e) {
        // Continue
      }
    }
    
    // Strategy 5: Use the totalAmount locator
    if (!totalText) {
      try {
        totalText = await this.totalAmount.textContent() || '';
      } catch (e) {
        // Continue
      }
    }
    
    // Extract number from text - look for "Total:" or "Total" followed by number
    if (!totalText) {
      return 0;
    }
    
    // Try to find number after "Total:" or "Total" - handle "Total: Rupees 417" format
    // Match patterns like: "Total: Rupees 417", "Total: 417", "Total 417", etc.
    const totalMatch = totalText.match(/Total[:\s]+(?:Rupees|Rs|USD|\$|Rupee)?\s*(\d+)/i);
    if (totalMatch) {
      const total = parseInt(totalMatch[1], 10);
      // The website shows prices in Rupees, but we need to convert or just use the number
      // For now, return the number as-is since the test calculates expected from item prices
      return total;
    }
    
    // Fallback: extract all numbers and return the largest reasonable one
    const matches = totalText.match(/\d+/g);
    if (!matches || matches.length === 0) {
      return 0;
    }
    
    // Filter to reasonable range (0-1000 for this app)
    const numbers = matches.map(m => parseInt(m, 10)).filter(n => n > 0 && n <= 1000);
    
    if (numbers.length === 0) {
      return 0;
    }
    
    // Return the largest number (likely the total)
    return Math.max(...numbers);
  }

  /**
   * Proceed to payment
   */
  async proceedToPayment() {
    await this.payButton.click();
    await this.waitForPageLoad();
  }
}

