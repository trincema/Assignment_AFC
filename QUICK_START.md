# Quick Start Guide

## Finding the Assignment ("i" icon)

The assignment is located in the **page header**, next to the main heading text. Based on the image you shared:

1. **Home Page**: The info icon appears next to "Current temperature" heading
2. **Product Pages**: The info icon appears next to "Moisturizers" or "Sunscreens" heading  
3. **Cart Page**: The info icon appears next to "Cart" heading

The icon typically looks like a **circled "i"** or an information icon.

## How the Framework Finds It

The framework uses multiple strategies to find the info icon:

1. **Direct selectors**: Looks for `<i>` tags with "info" in class name
2. **Near headings**: Searches for info icons near `<h1>`, `<h2>`, etc.
3. **Alternative patterns**: Tries buttons, links, or spans with info-related classes
4. **Fallback**: Uses text-based search if icon selectors fail

## Installation

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install
```

## Running the Main Test

The main comprehensive test that reads assignments from all pages:

```bash
npx playwright test tests/assignment-based.spec.ts --headed
```

This test will:
1. ✅ Find and click the info icon on home page
2. ✅ Read the assignment text
3. ✅ Navigate based on temperature
4. ✅ Find and click the info icon on product page
5. ✅ Read and parse the assignment
6. ✅ Execute the assignment (e.g., add cheapest product)
7. ✅ Find and click the info icon on cart page
8. ✅ Read and verify cart assignment

## Debugging

If the info icon is not found, you can:

1. **Run in headed mode** to see what's happening:
   ```bash
   npx playwright test --headed
   ```

2. **Use debug mode** to step through:
   ```bash
   npx playwright test --debug
   ```

3. **Check the console output** - the framework logs:
   - Assignment text found
   - Parsed conditions
   - Products found
   - Actions taken

4. **Inspect the page** - The framework tries multiple selectors, but you can add custom ones in `src/pages/BasePage.ts`:
   ```typescript
   getInfoIcon(): Locator {
     // Add your custom selector here
     return this.page.locator('your-custom-selector').first();
   }
   ```

## Common Issues

### "Info icon not found"
- The page structure might be different
- Check browser DevTools to see the actual HTML structure
- Add custom selector to `BasePage.getInfoIcon()`

### "Assignment text is empty"
- The modal/popup might use different classes
- Add custom selector to `BasePage.getAssignmentText()` assignment selectors array

### "Products not found"
- Product cards might use different HTML structure
- Update selectors in `ProductPage` class

## Test Structure

```
tests/
├── assignment-based.spec.ts  ← MAIN TEST (reads all assignments)
├── homepage.spec.ts          ← Home page specific tests
├── product-page.spec.ts      ← Product page tests
└── cart-page.spec.ts         ← Cart verification tests
```

## Next Steps

1. Run the main test: `npm test`
2. Check the console output for assignment text
3. Verify the framework correctly parses and executes assignments
4. Adjust selectors if needed based on actual page structure

