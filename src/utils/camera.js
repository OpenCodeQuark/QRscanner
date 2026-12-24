import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {AppState} from 'react-native';
import {useEffect, useState} from 'react';

export const isAppForeground = state =>
  state === 'active' || state == null;

const isGranted = status => status === 'granted' || status === 'authorized';

// null means permission is still being checked (not denied).
export const useCameraPermission = () => {
  const [hasPermission, setHasPermission] = useState(null);

  useEffect(() => {
    let mounted = true;
    let requesting = false;

    // VisionCamera v4 status reads are synchronous. Ignore foreground events
    // while Android's permission dialog is open; its result is authoritative.
    const refresh = () => {
      if (!mounted || requesting) return;
      try {
        setHasPermission(isGranted(Camera.getCameraPermissionStatus()));
      } catch (_) {
        setHasPermission(false);
      }
    };

    const initialize = async () => {
      requesting = true;
      try {
        let status = Camera.getCameraPermissionStatus();
        if (status === 'not-determined') {
          status = await Camera.requestCameraPermission();
        }
        if (mounted) setHasPermission(isGranted(status));
      } catch (_) {
        if (mounted) setHasPermission(false);
      } finally {
        requesting = false;
      }
    };

    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') refresh();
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
