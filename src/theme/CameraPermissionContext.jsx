import React, {createContext} from 'react';
import {useCameraPermission} from '../utils/camera';

export const CameraPermissionContext = createContext(null);

export function CameraPermissionProvider({children}) {
  const hasPermission = useCameraPermission();
  return (
    <CameraPermissionContext.Provider value={hasPermission}>
      {children}
    </CameraPermissionContext.Provider>
  );
}
