import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductPage } from '../src/pages/ProductPage';
import { ProductHelper, ProductInfo } from '../src/utils/ProductHelper';
import { AssignmentParser } from '../src/utils/AssignmentParser';
import { createPlaywrightPage } from '../src/tools/PlaywrightBrowser';

test.describe('Product Page Tests', () => {
  test('should read assignment and add cheapest product', async ({ page }) => {
    const abstractPage = createPlaywrightPage(page);
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    // Navigate to product page based on temperature
    await homePage.navigateBasedOnTemperature();

    const productPage = new ProductPage(abstractPage);

    // Read assignment
    const assignment = await productPage.getAssignmentText();
    console.log('Product page assignment:', assignment);

    // Parse assignment conditions
    const conditions = AssignmentParser.parse(assignment);

    // Get all products
    const productElements = await productPage.getProducts();
    expect(productElements.length).toBeGreaterThan(0);

    // Get product details
    const products: ProductInfo[] = [];
    for (const element of productElements) {
      const details = await productPage.getProductDetails(element);
      products.push(details);
    }

    // Find cheapest product based on assignment
    const cheapestProduct = ProductHelper.findCheapest(products);
    console.log(`Cheapest product: ${cheapestProduct.name} - $${cheapestProduct.price}`);

    // Add to cart
    await productPage.addProductToCart(cheapestProduct.element);

    // Verify product was added (check for cart indicator or navigate to cart)
    await productPage.goToCart();
    expect(abstractPage.url()).toContain('cart');
  });

  test('should read assignment and add most expensive product', async ({ page }) => {
    const abstractPage = createPlaywrightPage(page);
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    await homePage.navigateBasedOnTemperature();

    const productPage = new ProductPage(abstractPage);

    // Read assignment
    const assignment = await productPage.getAssignmentText();
    const conditions = AssignmentParser.parse(assignment);

    // Get all products
    const productElements = await productPage.getProducts();
    expect(productElements.length).toBeGreaterThan(0);

    // Get product details
    const products: ProductInfo[] = [];
    for (const element of productElements) {
      const details = await productPage.getProductDetails(element);
      products.push(details);
    }

    // Find most expensive product
    const expensiveProduct = ProductHelper.findMostExpensive(products);
    console.log(`Most expensive product: ${expensiveProduct.name} - $${expensiveProduct.price}`);

    // Add to cart
    await productPage.addProductToCart(expensiveProduct.element);

    await productPage.goToCart();
    expect(abstractPage.url()).toContain('cart');
  });

  test('should verify all products have prices displayed', async ({ page }) => {
    const abstractPage = createPlaywrightPage(page);
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    await homePage.navigateBasedOnTemperature();

    const productPage = new ProductPage(abstractPage);
    const productElements = await productPage.getProducts();

    for (const element of productElements) {
      const details = await productPage.getProductDetails(element);
      expect(details.price).toBeGreaterThan(0);
      expect(details.name.length).toBeGreaterThan(0);
    }
  });
});

