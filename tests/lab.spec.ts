import { test, expect } from '@playwright/test';
import { appConfig } from '../playwright.config';
import { LabPage } from '../pages/LabPage';

test.describe('Browser / Context / Page Lab', () => {
  test('increments counter, saves notes, persists across reload, and resets state', async ({
    page,
  }) => {
    const lab = new LabPage(page);

    await lab.goto(appConfig.baseUrl);
    await lab.resetState();
    await lab.expectContextBadge('PRIMARY PAGE');

    await lab.incrementCounter(3);
    await lab.expectCounter(3);

    await lab.addNote(appConfig.sampleNote);
    await lab.expectNotes([appConfig.sampleNote]);

    const logs = await lab.getEventLogs();
    expect(logs[0]).toContain(`Saved note: ${appConfig.sampleNote}`);

    await page.reload({ waitUntil: 'domcontentloaded' });
    await lab.expectCounter(3);
    await lab.expectNotes([appConfig.sampleNote]);

    await lab.resetState();
    await lab.expectCounter(0);
    await lab.expectNotes([]);
  });

  test('opens external help tab and secondary window as CHILD / POPUP PAGE', async ({ page }) => {
    const lab = new LabPage(page);

    await lab.goto(appConfig.baseUrl);
    await lab.expectContextBadge('PRIMARY PAGE');

    const helpTab = await lab.openHelpTab();
    const helpLab = new LabPage(helpTab);
    expect(helpTab.url()).toContain('?tab=help');
    await helpLab.expectContextBadge('CHILD / POPUP PAGE');
    await helpTab.close();

    const secondaryWin = await lab.openSecondaryWindow();
    const secondaryLab = new LabPage(secondaryWin);
    expect(secondaryWin.url()).toContain('?win=secondary');
    await secondaryLab.expectContextBadge('CHILD / POPUP PAGE');
    await secondaryWin.close();
  });

  test('isolates localStorage state across separate BrowserContexts', async ({ browser }) => {
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();

    const labA = new LabPage(await contextA.newPage());
    const labB = new LabPage(await contextB.newPage());

    await labA.goto(appConfig.baseUrl);
    await labA.resetState();
    await labA.incrementCounter(2);
    await labA.addNote('Context A isolated note');

    await labB.goto(appConfig.baseUrl);
    await labB.expectCounter(0);
    await labB.expectNotes([]);

    await contextA.close();
    await contextB.close();
  });
});