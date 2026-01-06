# Finding the "i" Info Icon on the Web Page

## Location Overview

The info icon ("i") appears in the **page header**, right next to the main heading text on each page. It's a small **circled information icon** that you can click to see the assignment requirements.

## Where to Find It on Each Page

### 1. Home Page
**Location:** Next to "Current temperature" heading

```
┌─────────────────────────────────────┐
│  Current temperature  [i]           │  ← The "i" is here
│                                      │
│           41°C                       │
│                                      │
│  [Buy moisturizers]  [Buy sunscreens]│
└─────────────────────────────────────┘
```

**Visual Guide:**
- Look at the top of the page
- Find the text "Current temperature"
- The info icon appears immediately after this text (usually on the same line or very close)

### 2. Product Pages (Moisturizers / Sunscreens)
**Location:** Next to the page heading ("Moisturizers" or "Sunscreens")

```
┌─────────────────────────────────────┐
│  Moisturizers  [i]                  │  ← The "i" is here
│                                      │
│  [Product 1]  [Product 2]  ...     │
└─────────────────────────────────────┘
```

**Visual Guide:**
- Look at the top of the product listing page
- Find the heading "Moisturizers" or "Sunscreens"
- The info icon appears right next to this heading

### 3. Cart Page
**Location:** Next to "Cart" heading

```
┌─────────────────────────────────────┐
│  Cart  [i]                          │  ← The "i" is here
│                                      │
│  [Cart Items Table]                 │
└─────────────────────────────────────┘
```

**Visual Guide:**
- Look at the top of the cart page
- Find the heading "Cart"
- The info icon appears next to it

## How to Find It Using Browser DevTools

1. **Open the website** in your browser: https://weathershopper.pythonanywhere.com/

2. **Open Developer Tools:**
   - Press `F12` or `Ctrl+Shift+I` (Windows/Linux)
   - Or `Cmd+Option+I` (Mac)
   - Or right-click → "Inspect"

3. **Use the Element Inspector:**
   - Click the element selector tool (or press `Ctrl+Shift+C`)
   - Hover over the page heading (e.g., "Current temperature")
   - The info icon should be highlighted nearby

4. **Search in Elements Panel:**
   - In the Elements/Inspector tab, press `Ctrl+F` to search
   - Search for: `info`, `i`, or look for `<i>` tags
   - The icon is usually an `<i>` tag with classes like:
     - `class="info"`
     - `class="info-icon"`
     - Or similar variations

## What the Icon Looks Like

The info icon typically appears as:
- A **circled lowercase "i"** (ℹ️)
- Sometimes styled as a button or link
- Usually small (12-16px)
- Often blue or gray in color
- May have a tooltip on hover

## HTML Structure Example

The icon is usually structured like this in the HTML:

```html
<h1>
  Current temperature
  <i class="info" data-toggle="tooltip">i</i>
</h1>
```

Or:

```html
<div class="header">
  <h2>Moisturizers</h2>
  <button class="info-icon" aria-label="Info">i</button>
</div>
```

## How the Framework Finds It

The framework uses multiple strategies (see `src/pages/BasePage.ts`):

1. **Direct CSS selectors:**
   - `i[class*="info"]` - `<i>` tags with "info" in class
   - `.info-icon` - Elements with info-icon class
   - `[title*="info"]` - Elements with "info" in title attribute

2. **Proximity search:**
   - Looks near headings (`<h1>`, `<h2>`, etc.)
   - Checks parent containers of headings
   - Searches for siblings of heading elements

3. **Fallback methods:**
   - Text-based search
   - Button/link patterns
   - Tooltip attributes

## Quick Test

To verify you found the right icon:

1. **Hover over it** - You might see a tooltip
2. **Click it** - A modal/popup should appear with assignment text
3. **Inspect it** - Right-click → Inspect to see the HTML

## Troubleshooting

### Can't find the icon?

1. **Check if JavaScript is enabled** - The icon might be dynamically added
2. **Wait for page to fully load** - Some icons appear after page load
3. **Try different browsers** - Some browsers render icons differently
4. **Check page source** - View page source (`Ctrl+U`) and search for "info" or "assignment"

### Icon not clickable?

- The icon might require JavaScript to be interactive
- Try right-clicking and selecting "Inspect Element" to see the actual HTML structure
- Check browser console for JavaScript errors

## Visual Reference

Based on the image you shared earlier, the icon appears as a small **circled "i"** next to the heading text, similar to how information icons appear in Bootstrap tooltips or help text.

---

**Tip:** Run the test in headed mode to see the framework automatically find and click the icon:
```bash
npx playwright test tests/assignment-based.spec.ts --project=chromium --headed
```

