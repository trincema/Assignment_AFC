import { test, expect } from '@playwright/test';
import { HomePage } from '../src/pages/HomePage';
import { createPlaywrightPage } from '../src/tools/PlaywrightBrowser';

test.describe('Home Page Tests', () => {
  test('should display temperature and read assignment from info icon', async ({ page }) => {
    const homePage = new HomePage(createPlaywrightPage(page));
    await homePage.goto('/');

    // Verify temperature is displayed
    const temperature = await homePage.getTemperature();
    expect(temperature).toBeGreaterThan(0);
    expect(temperature).toBeLessThan(100);

    // Read assignment from info icon
    const assignment = await homePage.getAssignmentText();
    expect(assignment).toBeTruthy();
    expect(assignment.length).toBeGreaterThan(0);

    console.log('Assignment text:', assignment);
  });

  test('should navigate to correct page based on temperature', async ({ page }) => {
    const abstractPage = createPlaywrightPage(page);
    const homePage = new HomePage(abstractPage);
    await homePage.goto('/');

    const temperature = await homePage.getTemperature();
    const pageType = await homePage.navigateBasedOnTemperature();

    if (temperature < 19) {
      expect(pageType).toBe('moisturizers');
      expect(abstractPage.url()).toContain('moisturizer');
    } else {
      expect(pageType).toBe('sunscreens');
      expect(abstractPage.url()).toContain('sunscreen');
    }
  });

  test('should have working navigation buttons', async ({ page }) => {
    const homePage = new HomePage(createPlaywrightPage(page));
    await homePage.goto('/');

    // Test moisturizers button
    const moisturizersVisible = await homePage.moisturizersButton.isVisible();
    const sunscreensVisible = await homePage.sunscreensButton.isVisible();

    expect(moisturizersVisible || sunscreensVisible).toBeTruthy();
  });
});

