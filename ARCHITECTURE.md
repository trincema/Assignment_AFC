# Architecture - Layered Design with Tool Abstraction

## Overview

The framework follows a **3-layer architecture** that decouples the testing tool (Playwright) from the business logic, allowing easy switching to other tools (Selenium, Cypress, etc.) in the future.

## Architecture Layers

```
┌─────────────────────────────────────┐
│      TEST LAYER                     │  ← Tests (Playwright test syntax)
│  (tests/*.spec.ts)                  │
└──────────────┬──────────────────────┘
               │
               │ Uses
               ▼
┌─────────────────────────────────────┐
│   PAGE OBJECT MODEL LAYER           │  ← Business Logic (Tool-agnostic)
│  (src/pages/*.ts)                   │
│  - BasePage                         │
│  - HomePage                         │
│  - ProductPage                      │
│  - CartPage                         │
└──────────────┬──────────────────────┘
               │
               │ Uses
               ▼
┌─────────────────────────────────────┐
│      TOOL LAYER (INTERFACE)         │  ← Abstraction Layer
│  (src/interfaces/IBrowser.ts)      │
│  - IPage                            │
│  - ILocator                         │
│  - IBrowser                         │
└──────────────┬──────────────────────┘
               │
               │ Implemented by
               ▼
┌─────────────────────────────────────┐
│   TOOL IMPLEMENTATION LAYER         │  ← Playwright Implementation
│  (src/tools/PlaywrightBrowser.ts)  │
│  - PlaywrightPage                   │
│  - PlaywrightLocator                │
│  - createPlaywrightPage()           │
└─────────────────────────────────────┘
```

## Layer Details

### 1. Test Layer (`tests/`)

**Purpose:** Define test scenarios and assertions

**Characteristics:**
- Uses Playwright test syntax (`test`, `expect`)
- Receives Playwright `page` object from test framework
- Wraps Playwright page with `createPlaywrightPage(page)` 
- Passes abstracted page to Page Objects
- **No direct tool dependencies** - only uses Page Objects

**Example:**
```typescript
test('should read assignment', async ({ page }) => {
  const abstractPage = createPlaywrightPage(page);  // Wrap tool
  const homePage = new HomePage(abstractPage);       // Use Page Object
  await homePage.goto('/');
  // ...
});
```

### 2. Page Object Model Layer (`src/pages/`)

**Purpose:** Encapsulate page interactions and business logic

**Characteristics:**
- **Tool-agnostic** - uses interfaces (`IPage`, `ILocator`)
- Contains page-specific logic (navigation, element selection)
- Reusable across different testing tools
- No knowledge of underlying tool implementation

**Example:**
```typescript
export class HomePage extends BasePage {
  constructor(page: IPage) {  // Interface, not Playwright
    super(page);
    this.temperatureDisplay = page.locator('text=/\\d+°C/').first();
  }
}
```

### 3. Tool Layer (Interface) (`src/interfaces/`)

**Purpose:** Define contracts for browser interactions

**Interfaces:**
- `IPage` - Page operations (goto, wait, locator)
- `ILocator` - Element operations (click, textContent, isVisible)
- `IBrowser` - Browser management (newPage, close)

**Benefits:**
- Allows switching tools without changing Page Objects
- Clear contract for what operations are needed
- Type-safe abstraction

### 4. Tool Implementation Layer (`src/tools/`)

**Purpose:** Implement interfaces using specific testing tool

**Current Implementation:** Playwright
- `PlaywrightPage` - Implements `IPage`
- `PlaywrightLocator` - Implements `ILocator`
- `createPlaywrightPage()` - Factory function

**Future:** Could add:
- `SeleniumBrowser.ts` - Selenium implementation
- `CypressBrowser.ts` - Cypress implementation
- `PuppeteerBrowser.ts` - Puppeteer implementation

## Benefits of This Architecture

### ✅ **Tool Independence**
- Page Objects don't depend on Playwright
- Easy to switch to Selenium, Cypress, or other tools
- Only need to implement the interface

### ✅ **Maintainability**
- Clear separation of concerns
- Changes to tool implementation don't affect tests
- Business logic separated from tool specifics

### ✅ **Testability**
- Can mock interfaces for unit testing
- Page Objects can be tested independently
- Tool implementations can be tested separately

### ✅ **Reusability**
- Page Objects work with any tool that implements the interface
- Tests can be adapted to different tools easily
- Business logic is portable

## Switching to Another Tool

To switch from Playwright to another tool (e.g., Selenium):

1. **Create new implementation:**
   ```typescript
   // src/tools/SeleniumBrowser.ts
   export class SeleniumPage implements IPage { ... }
   export class SeleniumLocator implements ILocator { ... }
   export function createSeleniumPage(driver: WebDriver): IPage { ... }
   ```

2. **Update tests:**
   ```typescript
   // Change from:
   const abstractPage = createPlaywrightPage(page);
   
   // To:
   const abstractPage = createSeleniumPage(driver);
   ```

3. **No changes needed:**
   - Page Objects (they use interfaces)
   - Business logic
   - Test structure

## File Structure

```
src/
├── interfaces/          # Tool abstraction layer
│   └── IBrowser.ts      # IPage, ILocator, IBrowser interfaces
│
├── tools/               # Tool implementations
│   └── PlaywrightBrowser.ts  # Playwright implementation
│
├── pages/               # Page Object Model layer
│   ├── BasePage.ts
│   ├── HomePage.ts
│   ├── ProductPage.ts
│   └── CartPage.ts
│
└── utils/               # Utilities
    ├── AssignmentParser.ts
    └── ProductHelper.ts

tests/                   # Test layer
├── assignment-based.spec.ts
├── homepage.spec.ts
├── product-page.spec.ts
└── cart-page.spec.ts
```

## Design Principles

1. **Dependency Inversion:** High-level modules (Page Objects) depend on abstractions (interfaces), not concrete implementations
2. **Single Responsibility:** Each layer has one clear purpose
3. **Open/Closed:** Open for extension (new tools), closed for modification (Page Objects)
4. **Interface Segregation:** Small, focused interfaces (IPage, ILocator)

## Summary

This architecture provides:
- ✅ **Decoupled tool layer** - Easy to switch tools
- ✅ **Clean separation** - Tests → Page Objects → Interfaces → Implementations
- ✅ **Maintainable code** - Changes isolated to specific layers
- ✅ **Future-proof** - Ready for tool migration

