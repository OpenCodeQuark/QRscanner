import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@app_theme';
let settingsQueue = Promise.resolve();

/**
 * Default settings for the app
 */
export const defaultSettings = {
    soundOn: true,
    vibrationOn: true,
};

/**
 * Load user settings from AsyncStorage
 * @returns {Promise<Object>} User settings object
 */
export async function loadSettings() {
    try {
        const raw = await AsyncStorage.getItem('@app_settings');
        if (raw) {
            return { ...defaultSettings, ...JSON.parse(raw) };
        }
        return defaultSettings;
    } catch (error) {
        console.error('Error loading settings:', error);
        return defaultSettings;
    }
}

/**
 * Save user settings to AsyncStorage
 * @param {Object} settings - Settings object to save
 */
export async function saveSettings(settings) {
    try {
        const snapshot = JSON.stringify(settings);
        const write = settingsQueue.then(() => AsyncStorage.setItem('@app_settings', snapshot));
        settingsQueue = write.catch(() => {});
        await write;
    } catch (error) {
        console.error('Error saving settings:', error);
    }
}

/**
 * Load saved theme preference
 * @returns {Promise<string>} Theme name ('Dark', 'Light', 'System', or 'Dynamic')
 */
export async function loadTheme() {
    try {
        const theme = await AsyncStorage.getItem(THEME_KEY);
        return ['Dark', 'Light', 'System', 'Dynamic'].includes(theme) ? theme : 'System';
    } catch (error) {
        console.error('Error loading theme:', error);
        return 'System';
    }
}

/**
 * Save theme preference
 * @param {string} theme - Theme name to save
 */
export async function saveTheme(theme) {
    try {
        await AsyncStorage.setItem(THEME_KEY, theme);
    } catch (error) {
        console.error('Error saving theme:', error);
    }
}
