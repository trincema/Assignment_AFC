import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductPage } from '../src/pages/ProductPage';
import { CartPage } from '../src/pages/CartPage';
import { ProductHelper, ProductInfo } from '../src/utils/ProductHelper';
import { AssignmentParser } from '../src/utils/AssignmentParser';
import { createPlaywrightPage } from '../src/tools/PlaywrightBrowser';

/**
 * Comprehensive test that reads assignments from each page and executes them
 * This is the main test that meets the assignment requirements
 * 
 * TEST LAYER: Uses Page Object Model (decoupled from tool)
 */
test.describe('Assignment-Based Tests', () => {
  test('should read and execute assignments from all pages', async ({ page }) => {
    // Wrap Playwright page with interface abstraction
    const abstractPage = createPlaywrightPage(page);
    
    // Step 1: Home Page
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    // Read home page assignment
    const homeAssignment = await homePage.getAssignmentText();
    console.log('=== HOME PAGE ASSIGNMENT ===');
    console.log(homeAssignment);
    expect(homeAssignment).toBeTruthy();

    // Step 2: Navigate based on temperature
    const temperature = await homePage.getTemperature();
    console.log(`Current temperature: ${temperature}°C`);

    await homePage.navigateBasedOnTemperature();

    // Step 3: Product Page
    const productPage = new ProductPage(abstractPage);

    // Read product page assignment
    const productAssignment = await productPage.getAssignmentText();
    console.log('=== PRODUCT PAGE ASSIGNMENT ===');
    console.log(productAssignment);
    expect(productAssignment).toBeTruthy();

    // Parse assignment conditions
    const productConditions = AssignmentParser.parse(productAssignment);
    console.log('Parsed conditions:', productConditions);

    // Get all products
    const productElements = await productPage.getProducts();
    expect(productElements.length).toBeGreaterThan(0);
    console.log(`Found ${productElements.length} products`);

    // Get product details
    const products: ProductInfo[] = [];
    for (const element of productElements) {
      const details = await productPage.getProductDetails(element);
      products.push(details);
      const spfInfo = details.spf ? ` SPF-${details.spf}` : '';
      const ingredientInfo = details.ingredients && details.ingredients.length > 0 
        ? ` (${details.ingredients.join(', ')})` : '';
      console.log(`  - ${details.name}: $${details.price}${spfInfo}${ingredientInfo}`);
    }

    // Execute assignment conditions
    const productsToAdd: ProductInfo[] = [];
    
    for (const condition of productConditions) {
      console.log(`Executing condition: ${condition.description}`);
      
      if (condition.type === 'add_product') {
        if (condition.params?.spf) {
          // Handle SPF-specific requirements (sunscreens)
          const spf = condition.params.spf as number;
          const cheapestSPF = ProductHelper.findCheapestWithSPF(products, spf);
          if (cheapestSPF) {
            productsToAdd.push(cheapestSPF);
            console.log(`  -> Adding cheapest SPF-${spf}: ${cheapestSPF.name} ($${cheapestSPF.price})`);
          } else {
            console.log(`  -> Warning: No product found with SPF-${spf}`);
          }
        } else if (condition.params?.ingredient) {
          // Handle ingredient-specific requirements (moisturizers)
          const ingredient = condition.params.ingredient as string;
          const cheapestIngredient = ProductHelper.findCheapestWithIngredient(products, ingredient);
          if (cheapestIngredient) {
            productsToAdd.push(cheapestIngredient);
            console.log(`  -> Adding cheapest with ${ingredient}: ${cheapestIngredient.name} ($${cheapestIngredient.price})`);
          } else {
            console.log(`  -> Warning: No product found containing ${ingredient}`);
          }
        } else if (condition.params?.strategy === 'cheapest') {
          const cheapest = ProductHelper.findCheapest(products);
          productsToAdd.push(cheapest);
          console.log(`  -> Adding cheapest: ${cheapest.name} ($${cheapest.price})`);
        } else if (condition.params?.strategy === 'expensive') {
          const expensive = ProductHelper.findMostExpensive(products);
          productsToAdd.push(expensive);
          console.log(`  -> Adding most expensive: ${expensive.name} ($${expensive.price})`);
        } else {
          // Default: add cheapest
          const cheapest = ProductHelper.findCheapest(products);
          productsToAdd.push(cheapest);
          console.log(`  -> Adding cheapest (default): ${cheapest.name} ($${cheapest.price})`);
        }
      }
    }

    // If no specific condition found, add cheapest by default
    if (productsToAdd.length === 0) {
      const cheapest = ProductHelper.findCheapest(products);
      productsToAdd.push(cheapest);
      console.log(`No specific condition found, adding cheapest: ${cheapest.name} ($${cheapest.price})`);
    }

    // Add products to cart
    for (const product of productsToAdd) {
      await productPage.addProductToCart(product.element);
      await page.waitForTimeout(500);
    }

    // Step 4: Cart Page
    await productPage.goToCart();
    const cartPage = new CartPage(abstractPage);

    // Read cart page assignment
    const cartAssignment = await cartPage.getAssignmentText();
    console.log('=== CART PAGE ASSIGNMENT ===');
    console.log(cartAssignment);
    expect(cartAssignment).toBeTruthy();

    // Parse cart assignment
    const cartConditions = AssignmentParser.parse(cartAssignment);
    console.log('Cart conditions:', cartConditions);

    // Get cart items
    const cartItems = await cartPage.getCartItems();
    expect(cartItems.length).toBeGreaterThan(0);
    console.log(`Cart contains ${cartItems.length} items`);

    // Verify cart items
    const cartProducts: ProductInfo[] = [];
    for (const item of cartItems) {
      const itemDetails = await cartPage.getItemDetails(item);
      cartProducts.push({
        name: itemDetails.name,
        price: itemDetails.price,
        element: item
      });
      console.log(`  - ${itemDetails.name}: $${itemDetails.price}`);
    }

    // Execute cart assignment conditions
    for (const condition of cartConditions) {
      console.log(`Executing cart condition: ${condition.description}`);
      
      if (condition.type === 'verify_total') {
        const expectedTotal = ProductHelper.calculateTotal(cartProducts);
        const actualTotal = await cartPage.getTotal();
        console.log(`  -> Expected total: $${expectedTotal}, Actual total: $${actualTotal}`);
        expect(actualTotal).toBe(expectedTotal);
      }
      
      if (condition.type === 'verify_cart') {
        expect(cartItems.length).toBeGreaterThan(0);
        console.log(`  -> Cart verification passed: ${cartItems.length} items in cart`);
      }
    }

    // Final verification: total should match sum of items
    // Note: Cart displays prices in Rupees, so we calculate expected from cart items
    const expectedTotal = ProductHelper.calculateTotal(cartProducts);
    const actualTotal = await cartPage.getTotal();
    
    // The cart page shows prices in Rupees, so the total will be in Rupees
    // We verify that the total matches the sum of cart item prices (both in Rupees)
    expect(actualTotal).toBe(expectedTotal);
    console.log(`\n=== TEST COMPLETED ===`);
    console.log(`Final total verification: ${actualTotal} (expected: ${expectedTotal})`);
    console.log(`Note: Prices are displayed in Rupees on the cart page`);
  });
});

