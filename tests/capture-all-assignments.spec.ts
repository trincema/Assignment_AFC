import { test } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { ProductPage } from '../src/pages/ProductPage';
import { CartPage } from '../src/pages/CartPage';
import { createPlaywrightPage } from '../src/tools/PlaywrightBrowser';
import * as fs from 'fs';

/**
 * Test to capture and save ALL assignment requirements from the info icon
 * This captures both Moisturizers and Sunscreens pages
 */
test('capture all assignment requirements including both product pages', async ({ page }) => {
  const abstractPage = createPlaywrightPage(page);
  const assignments: Array<{
    page: string;
    url: string;
    assignment: string;
    timestamp: string;
  }> = [];

  // Step 1: Home Page
  const homePage = new HomePage(abstractPage);
  await homePage.goto('/');
  
  const homeAssignment = await homePage.getAssignmentText();
  assignments.push({
    page: 'Home Page',
    url: page.url(),
    assignment: homeAssignment || 'Assignment not found',
    timestamp: new Date().toISOString()
  });
  console.log('✅ Captured Home Page assignment');

  // Step 2: Navigate to Moisturizers page
  await homePage.goto('/moisturizer');
  const moisturizersPage = new ProductPage(abstractPage);
  await moisturizersPage.waitForPageLoad();
  
  const moisturizersAssignment = await moisturizersPage.getAssignmentText();
  assignments.push({
    page: 'Moisturizers Product Page',
    url: page.url(),
    assignment: moisturizersAssignment || 'Assignment not found',
    timestamp: new Date().toISOString()
  });
  console.log('✅ Captured Moisturizers Page assignment');

  // Step 3: Navigate to Sunscreens page
  await homePage.goto('/sunscreen');
  const sunscreensPage = new ProductPage(abstractPage);
  await sunscreensPage.waitForPageLoad();
  
  const sunscreensAssignment = await sunscreensPage.getAssignmentText();
  assignments.push({
    page: 'Sunscreens Product Page',
    url: page.url(),
    assignment: sunscreensAssignment || 'Assignment not found',
    timestamp: new Date().toISOString()
  });
  console.log('✅ Captured Sunscreens Page assignment');

  // Step 4: Go to Cart (need to add a product first to access cart)
  await sunscreensPage.goto('/sunscreen');
  const products = await sunscreensPage.getProducts();
  if (products.length > 0) {
    await sunscreensPage.addProductToCart(products[0]);
    await sunscreensPage.goToCart();
    
    const cartPage = new CartPage(abstractPage);
    const cartAssignment = await cartPage.getAssignmentText();
    
    assignments.push({
      page: 'Cart Page',
      url: page.url(),
      assignment: cartAssignment || 'Assignment not found',
      timestamp: new Date().toISOString()
    });
    console.log('✅ Captured Cart Page assignment');
  }

  // Save all assignments to markdown file
  let content = '# Weather Shopper Assignment Requirements\n\n';
  content += `*Last updated: ${new Date().toLocaleString()}*\n\n`;
  content += 'This file contains the assignment requirements extracted from the info icon ("i") on each page.\n\n';
  content += '---\n\n';

  for (const assignment of assignments) {
    content += `## ${assignment.page}\n\n`;
    content += `**URL:** ${assignment.url}\n\n`;
    content += `**Timestamp:** ${new Date(assignment.timestamp).toLocaleString()}\n\n`;
    content += `### Assignment:\n\n`;
    content += `${assignment.assignment}\n\n`;
    content += '---\n\n';
  }

  // Add summary section
  content += '## Summary\n\n';
  content += `Total assignments captured: ${assignments.length}\n\n`;
  content += '### Pages Covered:\n\n';
  const uniquePages = [...new Set(assignments.map(a => a.page))];
  uniquePages.forEach(pageName => {
    const count = assignments.filter(a => a.page === pageName).length;
    content += `- **${pageName}**: ${count} assignment(s)\n`;
  });

  fs.writeFileSync('ASSIGNMENTS.md', content, 'utf-8');
  console.log(`\n✅ All assignments saved to: ASSIGNMENTS.md`);
  console.log(`📝 Captured ${assignments.length} assignments total.\n`);
});

