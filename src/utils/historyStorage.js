import AsyncStorage from '@react-native-async-storage/async-storage';
import { detectQRType } from './qrTypeDetector';

const HISTORY_KEY = 'SCAN_HISTORY';
const MAX_HISTORY_ITEMS = 500;

/**
 * Save a scanned QR code to history
 * @param {string} value - Scanned QR code value
 */
export async function saveScan(value) {
  try {
    if (!value || typeof value !== 'string') return;

    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    const history = raw ? JSON.parse(raw) : [];

    // Check for duplicates (same value within last 10 scans)
    const recentDuplicate = history
      .slice(0, 10)
      .find(item => item.value === value.trim());

    if (recentDuplicate) {
      // Update timestamp of existing item and move to top
      const filtered = history.filter(item => item.id !== recentDuplicate.id);
      recentDuplicate.createdAt = Date.now();
      filtered.unshift(recentDuplicate);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
      return;
    }

    // Detect QR type
    const qrInfo = detectQRType(value);

    // Add new scan to history
    history.unshift({
      id: Date.now().toString(),
      value: value.trim(),
      type: qrInfo.type === 'url' ? 'link' : 'text', // Keep simple type for filtering
      qrType: qrInfo.type, // Store detailed type
      createdAt: Date.now(),
    });

    // Limit history size
    if (history.length > MAX_HISTORY_ITEMS) {
      history.length = MAX_HISTORY_ITEMS;
    }

    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
  } catch (e) {
    console.error('Save scan error:', e);
  }
}

/**
 * Get all scan history
 * @returns {Promise<Array>} Array of history items
 */
export async function getHistory() {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (e) {
    console.error('Get history error:', e);
    return [];
  }
}

/**
 * Clear all scan history
 */
export async function clearHistory() {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch (e) {
    console.error('Clear history error:', e);
  }
}

/**
 * Delete a single history item by ID
 * @param {string} id - ID of item to delete
 */
export async function deleteHistoryItem(id) {
  try {
    const history = await getHistory();
    const filtered = history.filter(item => item.id !== id);
    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(filtered));
  } catch (e) {
    console.error('Delete history item error:', e);
  }
}
