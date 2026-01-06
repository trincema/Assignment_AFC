# Test Summary

## Test Files and Count

We have **5 test files** with **10 individual tests**:

### 1. `assignment-based.spec.ts` (1 test)
- **Main comprehensive test** - Tests all 3 assignment tasks
- ✅ Reads assignments from all pages
- ✅ Executes product selection based on SPF/ingredients
- ✅ Verifies cart totals

### 2. `homepage.spec.ts` (3 tests)
- ✅ `should display temperature and read assignment from info icon`
- ✅ `should navigate to correct page based on temperature`
- ✅ `should have working navigation buttons`

### 3. `product-page.spec.ts` (3 tests)
- ✅ `should read assignment and add cheapest product`
- ✅ `should read assignment and add most expensive product`
- ✅ `should verify all products have prices displayed`

### 4. `cart-page.spec.ts` (2 tests)
- ✅ `should verify cart total matches sum of items`
- ⚠️ `should verify all added items are in cart` (needs fix)

### 5. `capture-all-assignments.spec.ts` (1 test)
- ✅ `capture all assignment requirements including both product pages`
- Utility test to save assignments to `ASSIGNMENTS.md`

## Video Recordings

**Each test execution creates 1 video file.**

When you run:
- **1 test file** → 1 video (what we did initially)
- **All test files** → 10 videos (one per test)

### Current Videos (after running all tests):

1. `assignment-based-Assignmen-15290--assignments-from-all-pages-chromium/video.webm`
2. `capture-all-assignments-ca-d4b70-ncluding-both-product-pages-chromium/video.webm`
3. `cart-page-Cart-Page-Tests--877d0-all-added-items-are-in-cart-chromium/video.webm`
4. `cart-page-Cart-Page-Tests--bb0ad--total-matches-sum-of-items-chromium/video.webm`
5. `homepage-Home-Page-Tests-s-bd92d--working-navigation-buttons-chromium/video.webm`
6. `homepage-Home-Page-Tests-s-ca4c6-d-assignment-from-info-icon-chromium/video.webm`
7. `homepage-Home-Page-Tests-s-f5f54-t-page-based-on-temperature-chromium/video.webm`
8. `product-page-Product-Page--59498--add-most-expensive-product-chromium/video.webm`
9. `product-page-Product-Page--a81ef-ducts-have-prices-displayed-chromium/video.webm`
10. `product-page-Product-Page--bab4f-nt-and-add-cheapest-product-chromium/video.webm`

## Test Results

**Last Run:**
- ✅ **8 tests passed**
- ❌ **2 tests failed** (both related to cart total calculation - needs fixing)

## Running Tests

### Run All Tests (creates 10 videos):
```bash
npx playwright test --project=chromium
```

### Run Specific Test File:
```bash
# Main comprehensive test
npx playwright test tests/assignment-based.spec.ts --project=chromium

# Home page tests (3 videos)
npx playwright test tests/homepage.spec.ts --project=chromium

# Product page tests (3 videos)
npx playwright test tests/product-page.spec.ts --project=chromium

# Cart page tests (2 videos)
npx playwright test tests/cart-page.spec.ts --project=chromium
```

## Viewing Videos

### Option 1: HTML Report (Best)
```bash
npx playwright show-report
```
Shows all tests with clickable video links.

### Option 2: Direct Access
Navigate to `test-results/` folder - each test has its own folder with `video.webm`.

## Notes

- Each test creates its own video file
- Videos are saved even if tests pass
- Video location: `test-results/[test-name]-[browser]/video.webm`
- Videos are in WebM format (playable in Chrome, Firefox, VLC)

