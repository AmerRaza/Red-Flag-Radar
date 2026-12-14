const STORAGE_KEY = 'red-flag-radar-pin';

async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}

export async function setPin(pin: string): Promise<void> {
  const hash = await sha256(pin);
  localStorage.setItem(STORAGE_KEY, hash);
}

export async function verifyPin(pin: string): Promise<boolean> {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (!stored) return false;
  const hash = await sha256(pin);
  return hash === stored;
}

export function isPinSet(): boolean {
  return localStorage.getItem(STORAGE_KEY) !== null;
}

export function removePin(): void {
  localStorage.removeItem(STORAGE_KEY);
}
