import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductPage } from '../src/pages/ProductPage';
import { CartPage } from '../src/pages/CartPage';
import { ProductHelper, ProductInfo } from '../src/utils/ProductHelper';
import { AssignmentParser } from '../src/utils/AssignmentParser';
import { createPlaywrightPage } from '../src/tools/PlaywrightBrowser';

test.describe('Cart Page Tests', () => {
  test('should verify cart total matches sum of items', async ({ page }) => {
    const abstractPage = createPlaywrightPage(page);
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    await homePage.navigateBasedOnTemperature();

    const productPage = new ProductPage(abstractPage);

    // Read assignment
    const assignment = await productPage.getAssignmentText();
    console.log('Assignment:', assignment);
    const conditions = AssignmentParser.parse(assignment);

    // Get products and add based on assignment
    const productElements = await productPage.getProducts();
    const products: ProductInfo[] = [];

    for (const element of productElements) {
      const details = await productPage.getProductDetails(element);
      products.push(details);
    }

    // Determine which products to add based on assignment
    const productsToAdd: ProductInfo[] = [];
    
    for (const condition of conditions) {
      if (condition.type === 'add_product') {
        if (condition.params?.strategy === 'cheapest') {
          productsToAdd.push(ProductHelper.findCheapest(products));
        } else if (condition.params?.strategy === 'expensive') {
          productsToAdd.push(ProductHelper.findMostExpensive(products));
        } else {
          // Add first product as default
          productsToAdd.push(products[0]);
        }
      }
    }

    // If no specific condition, add cheapest by default
    if (productsToAdd.length === 0) {
      productsToAdd.push(ProductHelper.findCheapest(products));
    }

    // Add products to cart
    for (const product of productsToAdd) {
      await productPage.addProductToCart(product.element);
      await page.waitForTimeout(500);
    }

    // Navigate to cart
    await productPage.goToCart();
    const cartPage = new CartPage(abstractPage);

    // Read cart assignment
    const cartAssignment = await cartPage.getAssignmentText();
    console.log('Cart assignment:', cartAssignment);

    // Get cart items
    const cartItems = await cartPage.getCartItems();
    expect(cartItems.length).toBeGreaterThan(0);

    // Calculate expected total
    const cartProducts: ProductInfo[] = [];
    for (const item of cartItems) {
      const itemDetails = await cartPage.getItemDetails(item);
      cartProducts.push({
        name: itemDetails.name,
        price: itemDetails.price,
        element: item
      });
    }

    const expectedTotal = ProductHelper.calculateTotal(cartProducts);
    const actualTotal = await cartPage.getTotal();

    console.log(`Expected total: $${expectedTotal}, Actual total: $${actualTotal}`);
    expect(actualTotal).toBe(expectedTotal);
  });

  test('should verify all added items are in cart', async ({ page }) => {
    const abstractPage = createPlaywrightPage(page);
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    await homePage.navigateBasedOnTemperature();

    const productPage = new ProductPage(abstractPage);
    const productElements = await productPage.getProducts();
    const products: ProductInfo[] = [];

    for (const element of productElements) {
      const details = await productPage.getProductDetails(element);
      // Filter out invalid products (headers, placeholders, etc.)
      // Valid products should have a name, price > 0, and not be just "Moisturizers" or "Sunscreens"
      if (details.name && 
          details.price > 0 && 
          details.name.toLowerCase() !== 'moisturizers' && 
          details.name.toLowerCase() !== 'sunscreens' &&
          details.name.length > 5) { // Filter out very short names
        products.push(details);
      }
    }

    expect(products.length).toBeGreaterThanOrEqual(2); // Ensure we have at least 2 valid products

    // Add first two DIFFERENT products (avoid duplicates)
    const productsToAdd: ProductInfo[] = [];
    const addedNames = new Set<string>();
    
    for (const product of products) {
      if (productsToAdd.length >= 2) break;
      // Skip if we already added a product with the same name
      if (!addedNames.has(product.name.toLowerCase())) {
        productsToAdd.push(product);
        addedNames.add(product.name.toLowerCase());
      }
    }
    
    expect(productsToAdd.length).toBe(2); // Ensure we have exactly 2 different products
    console.log(`Adding ${productsToAdd.length} products to cart...`);
    
    for (let i = 0; i < productsToAdd.length; i++) {
      const product = productsToAdd[i];
      console.log(`Adding product ${i + 1}: ${product.name}`);
      await productPage.addProductToCart(product.element);
      await abstractPage.waitForTimeout(1500); // Wait longer for cart to update
    }
    
    // Wait a bit more to ensure cart is fully updated
    await abstractPage.waitForTimeout(1000);

    await productPage.goToCart();
    const cartPage = new CartPage(abstractPage);
    
    // Wait for cart page to load
    await abstractPage.waitForTimeout(1000);

    const cartItems = await cartPage.getCartItems();
    console.log(`Cart contains ${cartItems.length} items (expected: ${productsToAdd.length})`);
    
    // Log cart items for debugging
    for (let i = 0; i < cartItems.length; i++) {
      const item = cartItems[i];
      const details = await cartPage.getItemDetails(item);
      console.log(`  Cart item ${i + 1}: ${details.name} - ${details.price}`);
    }
    
    expect(cartItems.length).toBe(productsToAdd.length);
  });
});

