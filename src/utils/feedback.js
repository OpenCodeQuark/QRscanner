import { useCallback } from 'react';
import { Vibration } from 'react-native';
import Sound from 'react-native-sound';
import { loadSettings } from './settingsStorage';

// Initialize sound file (place a scan.mp3 in assets or use a beep sound)
Sound.setCategory('Playback');

let scanSound = null;

// Load sound on module initialization
try {
  scanSound = new Sound('default', Sound.MAIN_BUNDLE, error => {
    if (error) {
      console.log('Failed to load sound', error);
    }
  });
} catch (e) {
  console.log('Sound init error:', e);
}

/**
 * Custom hook for scan feedback (vibration + sound)
 * Respects user settings for sound and vibration
 */
export const useFeedback = () => {
  const triggerFeedback = useCallback(async (type = 'success') => {
    try {
      const settings = await loadSettings();

      // Play vibration if enabled
      if (settings.vibrationOn) {
        if (type === 'success') {
          Vibration.vibrate(100);
        } else if (type === 'error') {
          Vibration.vibrate([0, 50, 50, 50]); // Double vibration for error
        }
      }

      // Play sound if enabled
      if (settings.soundOn && scanSound) {
        scanSound.setVolume(0.5);
        scanSound.play(success => {
          if (!success) {
            console.log('Sound playback failed');
          }
        });
      }
    } catch (e) {
      console.error('Feedback error:', e);
      // Fallback to basic vibration
      Vibration.vibrate(100);
    }
  }, []);

  return triggerFeedback;
};

/**
 * Standalone function to trigger feedback without hooks
 * @param {string} type - 'success' or 'error'
 */
export async function triggerScanFeedback(type = 'success') {
  const settings = await loadSettings();

  if (settings.vibrationOn) {
    if (type === 'success') {
      Vibration.vibrate(100);
    } else {
      Vibration.vibrate([0, 50, 50, 50]);
    }
  }

  if (settings.soundOn && scanSound) {
    scanSound.setVolume(0.5);
    scanSound.play();
  }
}
