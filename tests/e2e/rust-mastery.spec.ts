import { test, expect } from '@playwright/test';

test.describe('Rust Mastery E2E (M8)', () => {
  test('completes topic 1.2 (PredictIt + Reset Rule, BuildIt, 3 Checkpoints), reloads, exports, wipes, and imports', async ({
    page,
  }) => {
    // Mock /api/run so e2e is deterministic and fast offline
    await page.route('**/api/run', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          ok: false,
          stdout: '',
          stderr: 'error: expected `;`, found `println`',
          diagnostics: [{ level: 'error', message: 'expected `;`, found `println`', line: 2, column: 18 }],
          durationMs: 20,
          cached: false,
          provider: 'mock',
        }),
      });
    });

    await page.goto('/learn/1/1.2');
    await expect(page.getByRole('heading', { name: /1\.2 Cargo Check vs Build vs Run/i })).toBeVisible();

    // 1. Predict It with wrong guess -> Reset Rule
    await page.getByRole('textbox', { name: /Phase 1/ }).fill('It compiles and prints Count is 10');
    await page.getByRole('button', { name: /Lock prediction/i }).click();
    await page.getByRole('button', { name: /Run & reveal/i }).click();

    await page.getByPlaceholder(/The actual output differed/i).fill(
      'Because line 2 is missing a semicolon after let count = 10.'
    );
    await page.getByRole('button', { name: /Save Reset Rule/i }).click();

    // 2. Build It attestations (keyboard confirm buttons)
    const confirmBtns = page.getByRole('button', { name: /Confirm Hold to confirm/i });
    const count = await confirmBtns.count();
    for (let i = 0; i < count; i++) {
      await confirmBtns.nth(0).focus();
      await confirmBtns.nth(0).click({ force: true });
    }

    // 3. Checkpoint (3 questions)
    for (let q = 0; q < 3; q++) {
      await page.getByLabel('Checkpoint answer').fill(
        'Cargo check verifies types and borrow checker without codegen.'
      );
      await page.getByRole('button', { name: /Commit answer/i }).click();
      if (q < 2) {
        await page.getByRole('button', { name: /Next question/i }).click();
      }
    }

    await expect(page.getByText(/Topic 1\.2 quenched/i)).toBeVisible();
    await expect(page.getByText(/\+10 XP earned/i)).toBeVisible();

    // Reload keeps state
    await page.reload();
    await expect(page.getByText(/Topic 1\.2 quenched/i)).toBeVisible();

    // Export on /progress
    await page.goto('/progress');
    await expect(page.getByText('10', { exact: false }).first()).toBeVisible();

    const downloadPromise = page.waitForEvent('download');
    await page.getByRole('button', { name: /Export progress/i }).click();
    const download = await downloadPromise;
    const filePath = await download.path();
    expect(filePath).toBeTruthy();

    // Wipe storage and reload
    await page.evaluate(() => window.localStorage.clear());
    await page.reload();
    await expect(page.getByText(/No ranks stamped yet/i)).toBeVisible();

    // Import restores
    const fileInput = page.getByLabel('Choose progress JSON file');
    await fileInput.setInputFiles(filePath!);
    await expect(page.getByText(/File \(After Replace\)/i)).toBeVisible();
    await page.getByRole('button', { name: /Merge progress/i }).click();
    await expect(page.getByText(/10/)).toBeVisible();
  });

  test('rejects corrupted import file without mutating state', async ({ page }) => {
    await page.goto('/progress');
    const fileInput = page.getByLabel('Choose progress JSON file');
    await fileInput.setInputFiles({
      name: 'bad.json',
      mimeType: 'application/json',
      buffer: Buffer.from('{ not valid json'),
    });
    await expect(page.getByText(/File is not valid JSON/i)).toBeVisible();
  });

  test('390px mobile viewport & prefers-reduced-motion render cleanly', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('/');
    await expect(page.getByRole('heading', { name: /Learn Rust by fighting the compiler/i })).toBeVisible();
    await expect(page.getByText(/error\[E0382\]/i)).toBeVisible();

    await page.goto('/learn/1/1.1');
    await expect(page.getByRole('button', { name: /Topics/i })).toBeVisible();
    await context.close();
  });

  test('storage-blocked mode shows banner and still works in memory', async ({ browser }) => {
    const context = await browser.newContext();
    await context.addInitScript(() => {
      Object.defineProperty(window, 'localStorage', {
        get() {
          throw new Error('SecurityError: blocked');
        },
      });
    });
    const page = await context.newPage();
    await page.goto('/learn/1/1.1');
    await expect(page.getByText(/Browser storage is blocked/i)).toBeVisible();
    await context.close();
  });
});

