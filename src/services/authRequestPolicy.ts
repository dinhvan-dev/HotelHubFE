export function isCredentialRequest(url?: string): boolean {
  return /\/api\/auth\/(login|register|refresh-token)$/.test((url || '').split('?')[0]);
}
