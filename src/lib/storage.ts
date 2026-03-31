import { Provider } from "./constants";

const KEY_PREFIX = "pp_apikey_";

export function getApiKey(provider: Provider): string {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(`${KEY_PREFIX}${provider}`) ?? "";
}

export function setApiKey(provider: Provider, key: string): void {
  if (typeof window === "undefined") return;
  if (key) {
    localStorage.setItem(`${KEY_PREFIX}${provider}`, key);
  } else {
    localStorage.removeItem(`${KEY_PREFIX}${provider}`);
  }
}

export function hasApiKey(provider: Provider): boolean {
  if (provider === Provider.Ollama) return true;
  return !!getApiKey(provider);
}

export function getConfiguredProviders(): Provider[] {
  return Object.values(Provider).filter((p) => hasApiKey(p as Provider)) as Provider[];
}
