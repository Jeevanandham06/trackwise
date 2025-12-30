const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  const page = await browser.newPage();

  const results = {
    console: [],
    errors: [],
    dialogs: []
  };

  page.on('console', msg => results.console.push(msg.text()));
  page.on('pageerror', err => results.errors.push(err.message));
  page.on('dialog', async dialog => {
    results.dialogs.push(dialog.message());
    if (dialog.type() === 'prompt' || dialog.type() === 'confirm' || dialog.type() === 'alert') {
      try { await dialog.accept('Automated test message'); } catch (e) { try { await dialog.dismiss(); } catch(e2){} }
    } else {
      await dialog.dismiss();
    }
  });

  try {
    await page.goto('http://localhost:3001/live-tracking', { waitUntil: 'networkidle2', timeout: 30000 });

    // Wait for vehicles list
    await page.waitForSelector('.vehicles-container .vehicle-card', { timeout: 10000 });

    // Click first vehicle card to select
    await page.click('.vehicles-container .vehicle-card');
    await page.waitForTimeout(500);

    // Click Message button inside selected detail panel
    const messageBtn = await page.$('.vehicle-details-panel .action-btn.secondary, .vehicle-actions .action-sm:nth-of-type(2)');
    if (messageBtn) {
      await messageBtn.click();
      await page.waitForTimeout(500);
    }

    // Click History button (trigger alert)
    const historyBtn = await page.$('.vehicle-details-panel .action-btn.primary, .vehicle-actions .action-sm');
    if (historyBtn) {
      await historyBtn.click();
      await page.waitForTimeout(500);
    }

    // Click a map marker (custom marker) if present
    const marker = await page.$('.custom-vehicle-marker');
    if (marker) {
      await marker.click();
      // Wait for popup content
      await page.waitForSelector('.vehicle-popup', { timeout: 5000 });
    }

    // Collect any visible error overlays
    const redbox = await page.$('.react-error-overlay, .redbox');
    if (redbox) {
      results.errors.push('React error overlay detected');
    }

  } catch (err) {
    results.errors.push(`Test runner error: ${err.message}`);
  }

  console.log('=== INTERACTIVE CHECK RESULTS ===');
  console.log(JSON.stringify(results, null, 2));

  await browser.close();
})();