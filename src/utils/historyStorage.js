import AsyncStorage from '@react-native-async-storage/async-storage';
import {detectQRType} from './qrTypeDetector';

const HISTORY_KEY = 'SCAN_HISTORY';
const MAX_HISTORY_ITEMS = 500;
// Serialize read-modify-write operations to prevent lost updates.
let queue = Promise.resolve();
function enqueue(operation) {
  const result = queue.then(operation);
  queue = result.catch(() => {});
  return result;
}

async function readHistory() {
  const raw = await AsyncStorage.getItem(HISTORY_KEY);
  if (!raw) return [];
  let data;
  try {
    data = JSON.parse(raw);
  } catch (_) {
    return [];
  }
  return Array.isArray(data) ? data.filter(item =>
    item && typeof item.id === 'string' && typeof item.value === 'string' &&
    Number.isFinite(item.createdAt)).slice(0, MAX_HISTORY_ITEMS) : [];
}

export function saveScan(value) {
  if (typeof value !== 'string' || !value.trim()) return Promise.resolve();
  return enqueue(async () => {
    const history = await readHistory();
    const now = Date.now();
    const existing = history.slice(0, 10).find(item => item.value === value);
    const type = detectQRType(value).type;
    let id = existing?.id || String(now);
    while (!existing && history.some(item => item.id === id)) id += '-1';
    const entry = {id, value, type: type === 'url' ? 'link' : 'text', qrType: type, createdAt: now};
    const updated = [entry, ...history.filter(item => item.id !== id)].slice(0, MAX_HISTORY_ITEMS);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  });
}

export function getHistory() {
  return enqueue(readHistory);
}

export function clearHistory() {
  return enqueue(() => AsyncStorage.removeItem(HISTORY_KEY));
}

export function deleteHistoryItem(id) {
  return enqueue(async () => {
    const history = await readHistory();
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history.filter(item => item.id !== id)));
  });
}
