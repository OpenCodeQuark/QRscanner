import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import {AppState} from 'react-native';
import {Camera, useCameraDevices} from 'react-native-vision-camera';
import {isAppForeground, useCameraPermission, useBackCameraDevice} from '../src/utils/camera';

jest.mock('react-native-vision-camera', () => ({
  Camera: {
    getCameraPermissionStatus: jest.fn(),
    requestCameraPermission: jest.fn(),
    getAvailableCameraDevices: jest.fn(),
  },
  useCameraDevices: jest.fn(),
}));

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
