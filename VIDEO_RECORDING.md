# Video Recording Configuration

## Overview

The framework is configured to record videos for **all test executions**. Videos are automatically saved in the `test-results/` directory.

## Configuration

In `playwright.config.ts`, video recording is enabled:

```typescript
video: 'on', // Record video for all tests
```

## Video Options

You can change the video recording behavior by modifying the `video` option in `playwright.config.ts`:

- **`'on'`** - Record video for all tests (current setting)
- **`'retain-on-failure'`** - Only keep videos for failed tests (saves disk space)
- **`'on-first-retry'`** - Record video only when retrying a failed test
- **`'off'`** - No video recording

## Video Location

Videos are saved in:
```
test-results/
└── [test-name]-[browser]/
    └── video.webm
```

Example:
```
test-results/
└── assignment-based-Assignmen-15290--assignments-from-all-pages-chromium/
    └── video.webm
```

## Viewing Videos

### Option 1: HTML Report
After running tests, open the HTML report:
```bash
npx playwright show-report
```
The report includes video links for each test.

### Option 2: Direct File Access
Navigate to `test-results/` directory and open the `.webm` files directly in your browser or video player.

### Option 3: Test Results Folder
Videos are organized by test name and browser:
- Each test gets its own folder
- Videos are named `video.webm`
- Easy to identify which test the video belongs to

## Video Format

- **Format:** WebM (`.webm`)
- **Codec:** VP8/VP9
- **Playable in:** Chrome, Firefox, Edge, VLC, and most modern video players

## Disk Space Considerations

If you want to save disk space, you can change to:

```typescript
video: 'retain-on-failure', // Only keep videos for failed tests
```

This will:
- Record videos for all tests
- Delete videos for passed tests
- Keep videos only for failed tests

## Custom Video Settings

You can also configure video size and quality in `playwright.config.ts`:

```typescript
use: {
  video: {
    mode: 'on',
    size: { width: 1280, height: 720 }, // Optional: set video size
  },
}
```

## Example Usage

1. **Run tests:**
   ```bash
   npx playwright test tests/assignment-based.spec.ts --project=chromium
   ```

2. **Videos are automatically saved** in `test-results/`

3. **View in HTML report:**
   ```bash
   npx playwright show-report
   ```

4. **Or open directly:**
   - Navigate to `test-results/[test-name]/video.webm`
   - Open with any video player

## Benefits

✅ **Debugging:** See exactly what happened during test execution
✅ **Documentation:** Visual proof of test execution
✅ **CI/CD:** Videos help debug failures in automated pipelines
✅ **Training:** Great for demonstrating test behavior

## Notes

- Videos are saved even if tests pass
- Each test execution creates a new video
- Videos are overwritten on test re-runs (unless you change the output directory)
- Consider using `retain-on-failure` in CI/CD to save space


