import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {AppState, Platform, PermissionsAndroid} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {isAppForeground, useCameraPermission, useBackCameraDevice} from '../src/utils/camera';

jest.mock('@react-native-async-storage/async-storage', () => ({
  getItem: jest.fn(),
  setItem: jest.fn(),
}));

jest.mock('react-native-vision-camera', () => ({
  Camera: {
    getCameraPermissionStatus: jest.fn(),
    requestCameraPermission: jest.fn(),
    getAvailableCameraDevices: jest.fn(),
  },
  useCameraDevices: jest.fn(),
}));

const originalPlatform = Platform.OS;
const originalAppState = AppState.currentState;
let listeners;
let renderer;
let observed;
const back = {id: 'back', position: 'back'};
const front = {id: 'front', position: 'front'};
const emptyDevices = [];

function Probe({refreshKey = 0}) {
  const permission = useCameraPermission();
  const device = useBackCameraDevice(permission, refreshKey);
  observed = {permission, device};
  return null;
}

beforeEach(() => {
  jest.clearAllMocks();
  Platform.OS = 'ios';
  AppState.currentState = 'active';
  AsyncStorage.getItem.mockResolvedValue(null);
  AsyncStorage.setItem.mockResolvedValue(undefined);
  listeners = new Set();
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, callback) => {
    listeners.add(callback);
    return {remove: () => listeners.delete(callback)};
  });
  useCameraDevices.mockReturnValue(emptyDevices);
  Camera.getAvailableCameraDevices.mockReturnValue([front, back]);
});

afterEach(async () => {
  if (renderer) {
    await ReactTestRenderer.act(async () => renderer.unmount());
    renderer = null;
  }
  Platform.OS = originalPlatform;
  AppState.currentState = originalAppState;
  jest.restoreAllMocks();
});

test('initial unknown AppState does not block camera activation', () => {
  expect(isAppForeground(null)).toBe(true);
  expect(isAppForeground('active')).toBe(true);
  expect(isAppForeground('background')).toBe(false);
  expect(isAppForeground('inactive')).toBe(false);
});

test('first permission grant refreshes a stale camera device list without relaunch', async () => {
  let resolve;
  Camera.getCameraPermissionStatus.mockReturnValue('not-determined');
  Camera.requestCameraPermission.mockReturnValue(new Promise(done => {resolve = done;}));
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe />);
  });
  expect(observed.permission).toBeNull();
  await ReactTestRenderer.act(async () => {
    listeners.forEach(callback => callback('active'));
  });
  expect(observed.permission).toBeNull();
  await ReactTestRenderer.act(async () => resolve('granted'));
  expect(observed).toEqual({permission: true, device: back});
  expect(Camera.requestCameraPermission).toHaveBeenCalledTimes(1);
});

test('denied permission does not prompt repeatedly, and Settings grant works', async () => {
  Camera.getCameraPermissionStatus.mockReturnValue('denied');
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe />);
  });
  expect(observed).toEqual({permission: false, device: null});
  expect(Camera.requestCameraPermission).not.toHaveBeenCalled();
  Camera.getCameraPermissionStatus.mockReturnValue('granted');
  await ReactTestRenderer.act(async () => {
    listeners.forEach(callback => callback('active'));
  });
  expect(observed).toEqual({permission: true, device: back});
});

test('foreground and manual retry re-enumerate devices while permission stays granted', async () => {
  Camera.getCameraPermissionStatus.mockReturnValue('granted');
  Camera.getAvailableCameraDevices.mockReturnValue([]);
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe />);
  });
  expect(observed).toEqual({permission: true, device: null});

  Camera.getAvailableCameraDevices.mockReturnValue([front]);
  await ReactTestRenderer.act(async () => {
    listeners.forEach(callback => callback('active'));
  });
  expect(observed.device).toBe(front);

  Camera.getAvailableCameraDevices.mockReturnValue([front, back]);
  await ReactTestRenderer.act(async () => {
    renderer.update(<Probe refreshKey={1} />);
  });
  expect(observed.device).toBe(back);
});

test('Android requests on first startup even if the camera initially reports denied', async () => {
  Platform.OS = 'android';
  jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(false);
  Camera.getCameraPermissionStatus.mockReturnValue('denied');
  Camera.requestCameraPermission.mockResolvedValue('granted');
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe />);
  });
  await ReactTestRenderer.act(async () => {});
  expect(observed.permission).toBe(true);
  expect(Camera.requestCameraPermission).toHaveBeenCalledTimes(1);
  expect(AsyncStorage.setItem).toHaveBeenCalledWith('@camera_permission_requested', '1');
});

test('Android does not automatically re-prompt after a prior denial', async () => {
  Platform.OS = 'android';
  const check = jest.spyOn(PermissionsAndroid, 'check').mockResolvedValue(false);
  AsyncStorage.getItem.mockResolvedValue('1');
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe />);
  });
  await ReactTestRenderer.act(async () => {});
  expect(observed.permission).toBe(false);
  expect(Camera.requestCameraPermission).not.toHaveBeenCalled();
  check.mockResolvedValue(true);
  await ReactTestRenderer.act(async () => {
    listeners.forEach(callback => callback('active'));
  });
  expect(observed.permission).toBe(true);
});

test('waits for first foreground when the application starts inactive', async () => {
  AppState.currentState = 'background';
  Camera.getCameraPermissionStatus.mockReturnValue('not-determined');
  Camera.requestCameraPermission.mockResolvedValue('granted');
  await ReactTestRenderer.act(async () => {
    renderer = ReactTestRenderer.create(<Probe />);
  });
  expect(Camera.requestCameraPermission).not.toHaveBeenCalled();
  await ReactTestRenderer.act(async () => {
    AppState.currentState = 'active';
    listeners.forEach(callback => callback('active'));
  });
  expect(Camera.requestCameraPermission).toHaveBeenCalledTimes(1);
  expect(observed.permission).toBe(true);
});
