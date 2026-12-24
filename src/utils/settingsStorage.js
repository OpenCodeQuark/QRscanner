import AsyncStorage from '@react-native-async-storage/async-storage';

const THEME_KEY = '@app_theme';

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
        await AsyncStorage.setItem('@app_settings', JSON.stringify(settings));
    } catch (error) {
        console.error('Error saving settings:', error);
    }
}

/**
 * Load saved theme preference
 * @returns {Promise<string>} Theme name ('Dark', 'Light', or 'System')
 */
export async function loadTheme() {
    try {
        const theme = await AsyncStorage.getItem(THEME_KEY);
        return theme || 'Dark';
    } catch (error) {
        console.error('Error loading theme:', error);
        return 'Dark';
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
