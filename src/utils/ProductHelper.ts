import { ILocator } from '../interfaces/IBrowser';

/**
 * Product helper utilities
 */
export interface ProductInfo {
  name: string;
  price: number;
  spf?: number; // SPF rating for sunscreens
  ingredients?: string[]; // Ingredients for moisturizers (e.g., ['aloe', 'almond'])
  element: ILocator;
}

export class ProductHelper {
  /**
   * Find cheapest product from a list
   */
  static findCheapest(products: ProductInfo[]): ProductInfo {
    if (products.length === 0) {
      throw new Error('No products available');
    }
    return products.reduce((cheapest, current) => 
      current.price < cheapest.price ? current : cheapest
    );
  }

  /**
   * Find most expensive product from a list
   */
  static findMostExpensive(products: ProductInfo[]): ProductInfo {
    if (products.length === 0) {
      throw new Error('No products available');
    }
    return products.reduce((expensive, current) => 
      current.price > expensive.price ? current : expensive
    );
  }

  /**
   * Calculate total price
   */
  static calculateTotal(products: ProductInfo[]): number {
    return products.reduce((sum, product) => sum + product.price, 0);
  }

  /**
   * Filter products by SPF rating
   */
  static filterBySPF(products: ProductInfo[], spf: number): ProductInfo[] {
    return products.filter(p => p.spf === spf);
  }

  /**
   * Find cheapest product with specific SPF
   */
  static findCheapestWithSPF(products: ProductInfo[], spf: number): ProductInfo | null {
    const filtered = this.filterBySPF(products, spf);
    if (filtered.length === 0) return null;
    return this.findCheapest(filtered);
  }

  /**
   * Filter products by ingredient
   */
  static filterByIngredient(products: ProductInfo[], ingredient: string): ProductInfo[] {
    const lowerIngredient = ingredient.toLowerCase();
    return products.filter(p => 
      p.ingredients?.some(ing => ing.toLowerCase() === lowerIngredient) ||
      p.name.toLowerCase().includes(lowerIngredient)
    );
  }

  /**
   * Find cheapest product with specific ingredient
   */
  static findCheapestWithIngredient(products: ProductInfo[], ingredient: string): ProductInfo | null {
    const filtered = this.filterByIngredient(products, ingredient);
    if (filtered.length === 0) return null;
    return this.findCheapest(filtered);
  }
}

