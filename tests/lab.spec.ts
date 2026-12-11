import { test, expect, chromium } from '@playwright/test';
import { appConfig } from '../playwright.config';
import { LabPage } from '../pages/LabPage';

test.describe('Browser / Context / Page Lab - Full Task Coverage', () => {
  test('1. Built-in { page, context } fixture: counter, notes, reload persistence, and reset', async ({
    page,
    context,
  }) => {
    const lab = new LabPage(page);

    await lab.goto(appConfig.baseUrl);
    await lab.resetState();
    await lab.expectContextBadge('PRIMARY PAGE');
    expect(context.pages()).toContain(page);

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

  test('2. Popup tab (?tab=help) and secondary window (?win=secondary) handling', async ({
    page,
  }) => {
    const lab = new LabPage(page);

    await lab.goto(appConfig.baseUrl);
    await lab.expectContextBadge('PRIMARY PAGE');

    const helpTab = await lab.openHelpTab();
    const helpLab = new LabPage(helpTab);
    expect(helpTab.url()).toContain('?tab=help');
    await helpLab.expectContextBadge('CHILD / POPUP PAGE');
    expect(helpTab.isClosed()).toBe(false);
    await helpTab.close();
    expect(helpTab.isClosed()).toBe(true);

    const secondaryWin = await lab.openSecondaryWindow();
    const secondaryLab = new LabPage(secondaryWin);
    expect(secondaryWin.url()).toContain('?win=secondary');
    await secondaryLab.expectContextBadge('CHILD / POPUP PAGE');
    expect(secondaryWin.isClosed()).toBe(false);
    await secondaryWin.close();
    expect(secondaryWin.isClosed()).toBe(true);
  });

  test('3. Multiple pages inside the SAME BrowserContext share localStorage state', async ({
    context,
  }) => {
    const page1 = await context.newPage();
    const page2 = await context.newPage();

    const lab1 = new LabPage(page1);
    const lab2 = new LabPage(page2);

    await lab1.goto(appConfig.baseUrl);
    await lab1.resetState();

    await lab2.goto(appConfig.baseUrl);
    await lab2.expectCounter(0);

    await lab1.incrementCounter(2);
    await lab1.addNote('Shared context note');
    await lab1.expectCounter(2);
    await lab1.expectNotes(['Shared context note']);

    // Verify page2 reflects updated localStorage (reload ensures deterministic assertion across tabs)
    await page2.reload({ waitUntil: 'domcontentloaded' });
    await lab2.expectCounter(2);
    await lab2.expectNotes(['Shared context note']);

    await page2.close();
    expect(page2.isClosed()).toBe(true);
    await page1.close();
    expect(page1.isClosed()).toBe(true);
  });

  test('4. Incognito-like isolation across separate BrowserContexts', async ({ browser }) => {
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

  test('5. Manual browser lifecycle, creating/closing contexts & pages, and isClosed() checks', async () => {
    const manualBrowser = await chromium.launch({
      headless: appConfig.headless,
      slowMo: appConfig.slowMo,
    });

    try {
      const manualContext = await manualBrowser.newContext();
      const manualPage = await manualContext.newPage();
      const lab = new LabPage(manualPage);

      expect(manualPage.isClosed()).toBe(false);

      await lab.goto(appConfig.baseUrl);
      await lab.resetState();
      await lab.incrementCounter(1);
      await lab.expectCounter(1);

      await manualPage.close();
      expect(manualPage.isClosed()).toBe(true);

      await manualContext.close();
    } finally {
      await manualBrowser.close();
      expect(manualBrowser.isConnected()).toBe(false);
    }
  });
});