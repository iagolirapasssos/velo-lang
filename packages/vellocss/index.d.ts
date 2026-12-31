export type Tone = "primary" | "accent" | "neutral" | "success" | "warning" | "danger" | "info";
export type Mode = "light" | "dark" | "auto";
/** Colors are web codes such as "#5b4bdb". What you leave out has a default. */
export interface ThemeOptions {
  primary?: string; accent?: string; neutral?: string;
  success?: string; warning?: string; danger?: string; info?: string;
  radius?: string; gutter?: string; wide?: string;
  font?: string; font_title?: string; font_mono?: string;
}
export type Theme = ThemeOptions | "velo" | "ocean" | "forest" | "sunset" | "rose" | "sun" | "graphite" | null;
export const VERSION: string;
export const PRESETS: Record<string, ThemeOptions>;
export const CLASSES: Record<string, string[]>;
export function sheet(options?: { theme?: Theme; classes?: string[]; minify?: boolean }): string;
export function build(sources: string | string[], options?: { theme?: Theme; minify?: boolean }): string;
export function tokens(theme?: Theme): string;
export function utilities(names: string[]): string;
export function utility(name: string): string | null;
export function classesIn(source: string): string[];
export function commonClasses(): string[];
export function palette(color: string): Record<string, string>;
/** From 1 to 21. Ordinary text needs 4.5 (WCAG AA). */
export function contrast(a: string, b: string): number;
export function readableOn(background: string): string;
export function minify(css: string): string;
export function setMode(mode: Mode): Mode;
export function mode(): "light" | "dark";
export function toggleMode(): Mode;
export function rememberMode(): void;
export function toast(message: string, options?: { tone?: Tone; seconds?: number }): HTMLElement;
export function tabs(selector?: string): void;
