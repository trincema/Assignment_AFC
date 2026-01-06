/**
 * Utility to parse assignment text and extract conditions
 */
export interface AssignmentCondition {
  type: 'add_product' | 'verify_price' | 'verify_cart' | 'navigate' | 'verify_total' | 'custom';
  description: string;
  params?: Record<string, any>;
}

export class AssignmentParser {
  /**
   * Parse assignment text and extract test conditions
   */
  static parse(assignmentText: string): AssignmentCondition[] {
    const conditions: AssignmentCondition[] = [];
    const text = assignmentText.toLowerCase();

    // Common assignment patterns - handle "add two" products with specific requirements
    if (text.includes('add') && (text.includes('product') || text.includes('sunscreen') || text.includes('moisturizer'))) {
      // Check for SPF requirements (sunscreens)
      const spf50Match = text.match(/spf[-\s]?50/i);
      const spf30Match = text.match(/spf[-\s]?30/i);
      
      // Check for ingredient requirements (moisturizers)
      const aloeMatch = text.match(/contains?\s+aloe/i);
      const almondMatch = text.match(/contains?\s+almond/i);
      
      // Handle multiple products (e.g., "add two sunscreens")
      if (spf50Match && spf30Match) {
        // Both SPF-50 and SPF-30 mentioned - add both
        if (text.includes('cheapest') || text.includes('least expensive') || text.includes('lowest')) {
          conditions.push({
            type: 'add_product',
            description: 'Add cheapest product with SPF-50',
            params: { strategy: 'cheapest', spf: 50 }
          });
          conditions.push({
            type: 'add_product',
            description: 'Add cheapest product with SPF-30',
            params: { strategy: 'cheapest', spf: 30 }
          });
        }
      } else if (spf50Match) {
        const spfValue = 50;
        if (text.includes('cheapest') || text.includes('least expensive') || text.includes('lowest')) {
          conditions.push({
            type: 'add_product',
            description: `Add cheapest product with SPF-${spfValue}`,
            params: { strategy: 'cheapest', spf: spfValue }
          });
        }
      } else if (spf30Match) {
        const spfValue = 30;
        if (text.includes('cheapest') || text.includes('least expensive') || text.includes('lowest')) {
          conditions.push({
            type: 'add_product',
            description: `Add cheapest product with SPF-${spfValue}`,
            params: { strategy: 'cheapest', spf: spfValue }
          });
        }
      } else if (aloeMatch && almondMatch) {
        // Both Aloe and almond mentioned - add both
        if (text.includes('cheapest') || text.includes('least expensive') || text.includes('lowest')) {
          conditions.push({
            type: 'add_product',
            description: 'Add cheapest product containing Aloe',
            params: { strategy: 'cheapest', ingredient: 'aloe' }
          });
          conditions.push({
            type: 'add_product',
            description: 'Add cheapest product containing almond',
            params: { strategy: 'cheapest', ingredient: 'almond' }
          });
        }
      } else if (aloeMatch) {
        if (text.includes('cheapest') || text.includes('least expensive') || text.includes('lowest')) {
          conditions.push({
            type: 'add_product',
            description: 'Add cheapest product containing Aloe',
            params: { strategy: 'cheapest', ingredient: 'aloe' }
          });
        }
      } else if (almondMatch) {
        if (text.includes('cheapest') || text.includes('least expensive') || text.includes('lowest')) {
          conditions.push({
            type: 'add_product',
            description: 'Add cheapest product containing almond',
            params: { strategy: 'cheapest', ingredient: 'almond' }
          });
        }
      } else if (text.includes('cheapest') || text.includes('lowest') || text.includes('least expensive')) {
        conditions.push({
          type: 'add_product',
          description: 'Add the cheapest product',
          params: { strategy: 'cheapest' }
        });
      } else if (text.includes('expensive') || text.includes('highest')) {
        conditions.push({
          type: 'add_product',
          description: 'Add the most expensive product',
          params: { strategy: 'expensive' }
        });
      } else {
        conditions.push({
          type: 'add_product',
          description: 'Add a product',
          params: { strategy: 'any' }
        });
      }
    }

    if (text.includes('verify') || text.includes('check')) {
      if (text.includes('price')) {
        conditions.push({
          type: 'verify_price',
          description: 'Verify product prices are displayed'
        });
      }
      if (text.includes('cart') || text.includes('items')) {
        conditions.push({
          type: 'verify_cart',
          description: 'Verify cart contains added items'
        });
      }
      if (text.includes('total')) {
        conditions.push({
          type: 'verify_total',
          description: 'Verify total amount is correct'
        });
      }
    }

    if (text.includes('navigate') || text.includes('go to') || text.includes('click')) {
      conditions.push({
        type: 'navigate',
        description: 'Navigate based on temperature'
      });
    }

    // If no specific conditions found, add generic ones
    if (conditions.length === 0) {
      conditions.push({
        type: 'custom',
        description: assignmentText
      });
    }

    return conditions;
  }

  /**
   * Extract key phrases from assignment
   */
  static extractKeyPhrases(text: string): string[] {
    const phrases: string[] = [];
    const lowerText = text.toLowerCase();

    // Common phrases
    const commonPhrases = [
      'cheapest',
      'most expensive',
      'lowest price',
      'highest price',
      'add to cart',
      'verify',
      'check',
      'total',
      'sum',
      'calculate'
    ];

    commonPhrases.forEach(phrase => {
      if (lowerText.includes(phrase)) {
        phrases.push(phrase);
      }
    });

    return phrases;
  }
}

