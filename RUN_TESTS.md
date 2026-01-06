# Commands to Execute Tests

## Default Behavior

**Yes, tests run in HEADLESS mode by default** (no browser window visible).

To see the browser, use the `--headed` flag.

## Quick Commands

### Run All Tests (Headless)
```bash
npm test
```

### Run Main Comprehensive Test (All 3 Assignments)
```bash
npx playwright test tests/assignment-based.spec.ts --project=chromium
```

### Run with Browser Visible (Headed Mode)
```bash
npx playwright test tests/assignment-based.spec.ts --project=chromium --headed
```

### Run with UI Mode (Interactive)
```bash
npx playwright test --ui
```

### Run with Debug Mode (Step Through)
```bash
npx playwright test tests/assignment-based.spec.ts --project=chromium --debug
```

### Run Specific Test Files

**Home Page Tests:**
```bash
npx playwright test tests/homepage.spec.ts --project=chromium
```

**Product Page Tests:**
```bash
npx playwright test tests/product-page.spec.ts --project=chromium
```

**Cart Page Tests:**
```bash
npx playwright test tests/cart-page.spec.ts --project=chromium
```

**Capture All Assignments:**
```bash
npx playwright test tests/capture-all-assignments.spec.ts --project=chromium
```

## Recommended Command

For the best experience, run the main test in headed mode to see it execute:

```bash
npx playwright test tests/assignment-based.spec.ts --project=chromium --headed --timeout=120000
```

This will:
- ✅ Show the browser window
- ✅ Execute all 3 assignment tasks
- ✅ Display console output with assignment text
- ✅ Show which products are selected
- ✅ Verify cart totals

## View Test Report

After running tests, view the HTML report:

```bash
npx playwright show-report
```

## Common Options

- `--project=chromium` - Run only on Chromium (faster)
- `--headed` - Show browser window
- `--timeout=120000` - Increase timeout to 2 minutes
- `--workers=1` - Run tests sequentially (one at a time)
- `--reporter=list` - Simple text reporter
- `--reporter=html` - HTML report (default)

