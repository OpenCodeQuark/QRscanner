import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {AppState, Platform, PermissionsAndroid} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useEffect, useState} from 'react';

export const isAppForeground = state =>
  state === 'active' || state == null;

const isGranted = status => status === 'granted' || status === 'authorized';
const CAMERA_PROMPT_KEY = '@camera_permission_requested';

const readPermission = async () => Platform.OS === 'android'
  ? PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA)
  : isGranted(Camera.getCameraPermissionStatus());

// null means permission is still being checked (not denied).
export const useCameraPermission = () => {
  const [hasPermission, setHasPermission] = useState(null);

  useEffect(() => {
    let mounted = true;
    let requesting = false;
    let initialized = false;
    let refreshing = false;

    const refresh = async () => {
      if (!mounted || requesting || refreshing) return;
      refreshing = true;
      try {
        const granted = await readPermission();
        if (mounted && !requesting) setHasPermission(granted);
      } catch (_) {
        if (mounted && !requesting) setHasPermission(false);
      } finally {
        refreshing = false;
      }
    };

    const initialize = async () => {
      if (!mounted || initialized || requesting || !isAppForeground(AppState.currentState)) return;
      requesting = true;
      try {
        let granted = await readPermission();
        if (Platform.OS === 'android') {
          // Android may report "denied" even before the first request.
          // Persist a marker so a refusal is not automatically prompted on every launch.
          const prompted = await AsyncStorage.getItem(CAMERA_PROMPT_KEY).catch(() => null);
          if (!mounted || !isAppForeground(AppState.currentState)) return;
          if (!granted && !prompted) {
            granted = isGranted(await Camera.requestCameraPermission());
          }
          if (!prompted) await AsyncStorage.setItem(CAMERA_PROMPT_KEY, '1').catch(() => {});
        } else if (!granted && Camera.getCameraPermissionStatus() === 'not-determined') {
          granted = isGranted(await Camera.requestCameraPermission());
        }
        initialized = true;
        if (mounted) setHasPermission(granted);
      } catch (_) {
        if (mounted) setHasPermission(false);
      } finally {
        requesting = false;
      }
    };

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        if (initialized) refresh();
        else initialize();
      }
    });
    initialize();

    return () => {
      mounted = false;
      subscription.remove();
    };
  }, []);

  return hasPermission;
};

export const selectCameraDevice = devices =>
  devices.find(camera => camera.position === 'back') ||
  devices.find(camera => camera.position === 'front') || null;

export const useBackCameraDevice = (hasPermission, refreshKey = 0) => {
  const devices = useCameraDevices();
  const [foregroundCount, setForegroundCount] = useState(0);
  const [device, setDevice] = useState(null);
  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') setForegroundCount(count => count + 1);
    });
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!hasPermission) {
      setDevice(null);
      return;
    }
    // Refresh the native snapshot after permission grant, foreground and retry.
    // These events are intentional effect triggers even if devices is unchanged.
    try {
      setDevice(selectCameraDevice(Camera.getAvailableCameraDevices()) ||
        selectCameraDevice(devices));
    } catch (_) {
      setDevice(selectCameraDevice(devices));
    }
  }, [hasPermission, devices, foregroundCount, refreshKey]);

  return hasPermission ? device : null;
};
