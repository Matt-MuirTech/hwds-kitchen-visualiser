// Config is read from the HOST element's data- attributes (or a window object),
// never hard-coded — so Shopify/Liquid can set the API URL, currency and asset
// base without a rebuild. See docs/Tech-Setup.md §3.

export interface AppConfig {
  /** Lead submission endpoint. Empty string => stub (console) mode. */
  apiUrl: string;
  /** Display currency, e.g. "ZAR". */
  currency: string;
  /** Optional base URL for externally-hosted assets. */
  assetsBase: string;
}

const DEFAULTS: AppConfig = {
  apiUrl: '',
  currency: 'ZAR',
  assetsBase: '',
};

/** Read config from the mount element's data- attributes, falling back to defaults. */
export function readConfig(host: HTMLElement | null): AppConfig {
  if (!host) return { ...DEFAULTS };
  return {
    apiUrl: host.dataset.api ?? DEFAULTS.apiUrl,
    currency: host.dataset.currency ?? DEFAULTS.currency,
    assetsBase: host.dataset.assets ?? DEFAULTS.assetsBase,
  };
}
