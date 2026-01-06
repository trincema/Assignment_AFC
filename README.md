# Weather Shopper Test Framework

A flexible Playwright + TypeScript testing framework for Weather Shopper application that reads assignments from the info icon ("i") on each page and executes tests based on those assignments.

## Overview

This framework is designed to:
- Read assignment instructions from the info icon (letter "i") in the page header
- Parse assignment conditions dynamically
- Execute tests based on the parsed conditions
- Support multiple pages: Home, Product (Moisturizers/Sunscreens), and Cart

## Finding the Assignment ("i" icon)

The assignment is located in the **page header**, next to the main heading. It appears as an **information icon** (circled "i"). The framework automatically:
1. Locates the info icon using multiple selector strategies
2. Clicks it to reveal the assignment text
3. Extracts and parses the assignment conditions

## Project Structure

```
.
├── src/
│   ├── pages/           # Page Object Models
│   │   ├── BasePage.ts      # Base page with common functionality
│   │   ├── HomePage.ts      # Home page with temperature logic
│   │   ├── ProductPage.ts   # Product listing page
│   │   └── CartPage.ts      # Shopping cart page
│   └── utils/           # Utility classes
│       ├── AssignmentParser.ts  # Parses assignment text into conditions
│       └── ProductHelper.ts     # Product selection and calculation helpers
├── tests/                # Test files
│   ├── homepage.spec.ts       # Home page tests
│   ├── product-page.spec.ts   # Product page tests
│   ├── cart-page.spec.ts      # Cart page tests
│   └── assignment-based.spec.ts  # Main comprehensive test
├── playwright.config.ts  # Playwright configuration
├── tsconfig.json         # TypeScript configuration
└── package.json          # Dependencies

```

## Setup

1. **Install dependencies:**
```bash
npm install
```

2. **Install Playwright browsers:**
```bash
npx playwright install
```

## Running Tests

### Run all tests:
```bash
npm test
```

### Run in headed mode (see browser):
```bash
npm run test:headed
```

### Run with UI mode:
```bash
npm run test:ui
```

### Run in debug mode:
```bash
npm run test:debug
```

### Run specific test file:
```bash
npx playwright test tests/assignment-based.spec.ts
```

### View test report:
```bash
npm run test:report
```

## Key Features

### 1. Assignment Reading
The framework automatically finds and reads assignments from the info icon on each page:
- Home page: Navigation logic based on temperature
- Product page: Product selection criteria (cheapest, most expensive, etc.)
- Cart page: Verification requirements (total calculation, item count, etc.)

### 2. Dynamic Test Execution
Tests adapt based on the assignment content:
- Parses assignment text for keywords (cheapest, expensive, verify, etc.)
- Executes appropriate actions (add products, verify totals, etc.)
- Handles different assignment variations

### 3. Flexible Selectors
Uses multiple selector strategies to handle different page structures:
- Multiple fallback selectors for info icon
- Flexible product card detection
- Robust cart item identification

### 4. Page Object Model
Clean separation of concerns:
- Each page has its own class
- Reusable methods for common actions
- Easy to maintain and extend

## Test Scenarios

### Main Test: `assignment-based.spec.ts`
This is the comprehensive test that:
1. Reads assignment from home page
2. Navigates based on temperature
3. Reads assignment from product page
4. Adds products based on assignment criteria
5. Reads assignment from cart page
6. Verifies cart contents and totals

### Individual Tests
- `homepage.spec.ts`: Tests home page functionality
- `product-page.spec.ts`: Tests product selection and adding to cart
- `cart-page.spec.ts`: Tests cart verification and total calculation

## Assignment Parsing

The `AssignmentParser` class extracts conditions from assignment text:

- **"cheapest"** or **"lowest"** → Add cheapest product
- **"expensive"** or **"highest"** → Add most expensive product
- **"verify total"** → Verify cart total matches sum of items
- **"verify cart"** → Verify items are in cart
- **"verify price"** → Verify prices are displayed

## Troubleshooting

### Info icon not found?
The framework tries multiple selectors:
- `i[class*="info"]`
- `.info-icon`
- `[title*="info"]`
- `[aria-label*="info"]`
- Text-based selectors

If still not found, check the page HTML structure and add custom selectors to `BasePage.getInfoIcon()`.

### Products not found?
The framework uses flexible selectors for product cards:
- `.product`
- `[class*="product"]`
- `.card`
- `[class*="card"]`

Adjust selectors in `ProductPage` if needed.

## Configuration

Edit `playwright.config.ts` to:
- Change base URL
- Adjust timeouts
- Configure browsers
- Set up reporters

## Notes

- The framework is designed to be flexible and not tied to any specific pattern
- It handles variations in assignment wording
- Multiple fallback strategies ensure robustness
- All tests include detailed console logging for debugging

