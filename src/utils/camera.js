import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {AppState} from 'react-native';
import {useEffect, useState} from 'react';

// null means permission is still being checked (not denied).
export const useCameraPermission = () => {
  const [hasPermission, setHasPermission] = useState(null);

  useEffect(() => {
    let active = true;
    const checkPermission = async (request = false) => {
      try {
        let status = await Camera.getCameraPermissionStatus();
        if (request && status !== 'granted' && status !== 'authorized') {
          status = await Camera.requestCameraPermission();
        }
        if (active) {
          setHasPermission(status === 'granted' || status === 'authorized');
        }
      } catch (_) {
        if (active) {
          setHasPermission(false);
        }
      }
    };
    checkPermission(true);
    const subscription = AppState.addEventListener('change', status => {
      if (status === 'active') {
        checkPermission(false);
      }
    });
    return () => {
      active = false;
      subscription.remove();
    };
  }, []);

  return hasPermission;
};

export const useBackCameraDevice = hasPermission => {
  const devices = useCameraDevices();
  const [device, setDevice] = useState(null);

  useEffect(() => {
    if (!hasPermission) {
      setDevice(null);
      return;
    }
    const backCamera = Array.isArray(devices)
      ? devices.find(camera => camera.position === 'back')
      : devices?.back;
    const frontCamera = Array.isArray(devices)
      ? devices.find(camera => camera.position === 'front')
      : devices?.front;
    setDevice(backCamera || frontCamera || null);
  }, [hasPermission, devices]);

  return device;
};
