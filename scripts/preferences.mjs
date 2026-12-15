/** 显示偏好存储；平台只需提供 get/set 接口，便于浏览器和微信本地存储复用。 */
export const DEFAULT_PREFERENCE = Object.freeze({ size: 'standard', lineHeight: 'compact' });
export const PREFERENCE_KEY = 'ui-standard:preferences:v1';
const sizes = new Set(['standard', 'large']);
const lines = new Set(['compact', 'standard', 'relaxed']);
export function normalizePreference(value) {
  const v = value && typeof value === 'object' ? value : {};
  return { size: sizes.has(v.size) ? v.size : DEFAULT_PREFERENCE.size, lineHeight: lines.has(v.lineHeight) ? v.lineHeight : DEFAULT_PREFERENCE.lineHeight };
}
export function preferenceStorageKey(accountId = 'guest') {
  const safe = String(accountId || 'guest').trim().slice(0, 160) || 'guest';
  return `${PREFERENCE_KEY}:${encodeURIComponent(safe)}`;
}
export function loadPreference(storage, accountId) {
  try {
    const stored = storage.getItem(preferenceStorageKey(accountId));
    const parsed = typeof stored === 'string' ? JSON.parse(stored) : stored;
    return { value: normalizePreference(parsed), storageError: false };
  }
  catch { return { value: { ...DEFAULT_PREFERENCE }, storageError: true }; }
}
export function savePreference(storage, accountId, value) {
  const normalized = normalizePreference(value);
  try { storage.setItem(preferenceStorageKey(accountId), JSON.stringify(normalized)); return { value: normalized, storageError: false }; }
  catch { return { value: normalized, storageError: true }; }
}
export function applyPreference(element, value) {
  const pref = normalizePreference(value);
  element.dataset.uiSize = pref.size;
  element.dataset.uiLineHeight = pref.lineHeight;
  element.style.setProperty('--ui-font-offset', pref.size === 'large' ? '1px' : '0px');
  element.style.setProperty('--ui-line-height', pref.lineHeight === 'compact' ? '1.2' : pref.lineHeight === 'relaxed' ? '1.5' : '1.3');
}
