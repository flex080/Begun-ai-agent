import { chromium, type Browser as PlaywrightBrowser, type Page } from 'playwright';
import type { BrowserConfig, NavigationResult, ExtractResult } from './types.js';

export class Browser {
  private browser: PlaywrightBrowser | null = null;
  private page: Page | null = null;
  private config: BrowserConfig;

  constructor(config: BrowserConfig = {}) {
    this.config = {
      headless: true,
      viewport: { width: 1280, height: 720 },
      timeout: 30000,
      ...config,
    };
  }

  async start(): Promise<void> {
    this.browser = await chromium.launch({ headless: this.config.headless });
    const context = await this.browser.newContext({
      viewport: this.config.viewport,
      userAgent: this.config.userAgent,
    });
    this.page = await context.newPage();
    this.page.setDefaultTimeout(this.config.timeout!);
  }

  async navigate(url: string): Promise<NavigationResult> {
    if (!this.page) throw new Error('Browser not started');
    await this.page.goto(url, { waitUntil: 'networkidle' });
    return {
      url: this.page.url(),
      title: await this.page.title(),
      content: await this.page.evaluate(() => document.body.innerText),
    };
  }

  async click(selector: string): Promise<void> {
    if (!this.page) throw new Error('Browser not started');
    await this.page.click(selector);
    await this.page.waitForLoadState('networkidle');
  }

  async type(selector: string, value: string): Promise<void> {
    if (!this.page) throw new Error('Browser not started');
    await this.page.fill(selector, value);
  }

  async screenshot(): Promise<string> {
    if (!this.page) throw new Error('Browser not started');
    const buf = await this.page.screenshot({ type: 'png' });
    return buf.toString('base64');
  }

  async extract(): Promise<ExtractResult> {
    if (!this.page) throw new Error('Browser not started');
    return {
      url: this.page.url(),
      title: await this.page.title(),
      data: await this.page.evaluate(() => {
        const main = document.querySelector('main') || document.body;
        return main.innerText;
      }),
    };
  }

  async search(query: string): Promise<ExtractResult> {
    await this.navigate(`https://www.google.com/search?q=${encodeURIComponent(query)}`);
    return this.extract();
  }

  async scroll(deltaX: number, deltaY: number): Promise<void> {
    if (!this.page) throw new Error('Browser not started');
    await this.page.evaluate(([x, y]) => window.scrollBy(x, y), [deltaX, deltaY]);
  }

  async evaluate(script: string): Promise<unknown> {
    if (!this.page) throw new Error('Browser not started');
    return await this.page.evaluate(script);
  }

  async close(): Promise<void> {
    await this.browser?.close();
    this.browser = null;
    this.page = null;
  }

  getPage(): Page | null {
    return this.page;
  }
}
