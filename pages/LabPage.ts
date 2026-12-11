import { Page, Locator, expect } from '@playwright/test';

export class LabPage {
  readonly page: Page;
  readonly openPopupBtn: Locator;
  readonly openModalWinBtn: Locator;
  readonly resetStateBtn: Locator;
  readonly pageId: Locator;
  readonly openedAt: Locator;
  readonly ctxBadge: Locator;
  readonly counterVal: Locator;
  readonly incBtn: Locator;
  readonly noteInput: Locator;
  readonly addNoteBtn: Locator;
  readonly notesListItems: Locator;
  readonly eventLogItems: Locator;

  constructor(page: Page) {
    this.page = page;
    this.openPopupBtn = page.locator('#open-popup-btn');
    this.openModalWinBtn = page.locator('#open-modal-win-btn');
    this.resetStateBtn = page.locator('#reset-state-btn');
    this.pageId = page.locator('#page-id');
    this.openedAt = page.locator('#opened-at');
    this.ctxBadge = page.locator('#ctx-badge');
    this.counterVal = page.locator('#counter-val');
    this.incBtn = page.locator('#inc-btn');
    this.noteInput = page.locator('#note-input');
    this.addNoteBtn = page.locator('#add-note-btn');
    this.notesListItems = page.locator('#notes-list li');
    this.eventLogItems = page.locator('#event-log li');
  }

  async goto(url: string): Promise<void> {
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
    await expect(this.pageId).not.toHaveText('');
    await expect(this.openedAt).not.toHaveText('');
  }

  async incrementCounter(times = 1): Promise<void> {
    if (times < 1) {
      throw new Error('times must be at least 1');
    }

    for (let i = 0; i < times; i++) {
      await this.incBtn.click();
    }
  }

  async addNote(noteText: string): Promise<void> {
    const trimmed = noteText.trim();
    if (!trimmed) {
      throw new Error('noteText cannot be empty');
    }

    await this.noteInput.fill(trimmed);
    await this.addNoteBtn.click();
  }

  async resetState(): Promise<void> {
    await this.resetStateBtn.click();
    await expect(this.counterVal).toHaveText('0');
    await expect(this.notesListItems).toHaveCount(0);
  }

  async openHelpTab(): Promise<Page> {
    const [popup] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.openPopupBtn.click(),
    ]);
    await popup.waitForLoadState('domcontentloaded');
    return popup;
  }

  async openSecondaryWindow(): Promise<Page> {
    const [secondaryWindow] = await Promise.all([
      this.page.waitForEvent('popup'),
      this.openModalWinBtn.click(),
    ]);
    await secondaryWindow.waitForLoadState('domcontentloaded');
    return secondaryWindow;
  }

  async getPageId(): Promise<string> {
    return (await this.pageId.innerText()).trim();
  }

  async getContextBadgeText(): Promise<string> {
    return (await this.ctxBadge.innerText()).trim();
  }

  async getCounterValue(): Promise<number> {
    const text = (await this.counterVal.innerText()).trim();
    return Number(text);
  }

  async getNotes(): Promise<string[]> {
    return (await this.notesListItems.allInnerTexts()).map((item) => item.trim());
  }

  async getEventLogs(): Promise<string[]> {
    return (await this.eventLogItems.allInnerTexts()).map((item) => item.trim());
  }

  async expectCounter(expected: number): Promise<void> {
    await expect(this.counterVal).toHaveText(String(expected));
  }

  async expectNotes(expectedNotes: string[]): Promise<void> {
    await expect(this.notesListItems).toHaveCount(expectedNotes.length);
    for (let i = 0; i < expectedNotes.length; i++) {
      await expect(this.notesListItems.nth(i)).toHaveText(expectedNotes[i]);
    }
  }

  async expectContextBadge(expectedText: 'PRIMARY PAGE' | 'CHILD / POPUP PAGE'): Promise<void> {
    await expect(this.ctxBadge).toHaveText(expectedText);
  }
}
