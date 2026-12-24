import AsyncStorage from '@react-native-async-storage/async-storage';
import {saveScan, getHistory, clearHistory, deleteHistoryItem} from '../src/utils/historyStorage';

jest.mock('@react-native-async-storage/async-storage', () => {
  let value = null;
  return {
    getItem: jest.fn(async () => value),
    setItem: jest.fn(async (_, next) => { value = next; }),
    removeItem: jest.fn(async () => { value = null; }),
  };
});

beforeEach(async () => { await clearHistory(); });

test('serializes simultaneous scans and keeps unique identifiers', async () => {
  await Promise.all([saveScan('one'), saveScan('two'), saveScan('three')]);
  const history = await getHistory();
  expect(history.map(item => item.value)).toEqual(['three', 'two', 'one']);
  expect(new Set(history.map(item => item.id)).size).toBe(3);
});

test('moves recent duplicate to top and preserves payload exactly', async () => {
  await saveScan(' text ');
  await saveScan('other');
  await saveScan(' text ');
  expect((await getHistory()).map(item => item.value)).toEqual([' text ', 'other']);
});

test('handles corrupt storage and supports deletion', async () => {
  await AsyncStorage.setItem('SCAN_HISTORY', '{"bad":true}');
  expect(await getHistory()).toEqual([]);
  await saveScan('new');
  await deleteHistoryItem((await getHistory())[0].id);
  expect(await getHistory()).toEqual([]);
});
