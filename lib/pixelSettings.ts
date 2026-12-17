// Settings for automatic Web Pixel emails (safe to import in the browser).
export const PIXEL_KEY = 'pixel_automation'
export type PixelAutomation = { enabled: boolean; perRun: number; perDay: number }
export const DEFAULT_PIXEL: PixelAutomation = { enabled: false, perRun: 12, perDay: 80 }
