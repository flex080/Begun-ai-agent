export interface BrowserConfig {
  headless?: boolean;
  viewport?: { width: number; height: number };
  userAgent?: string;
  timeout?: number;
}

export interface NavigationResult {
  url: string;
  title: string;
  content: string;
  screenshot?: string;
}

export interface ElementInfo {
  tag: string;
  text: string;
  attributes: Record<string, string>;
  selector: string;
}

export interface ExtractResult {
  url: string;
  title: string;
  data: string;
}
