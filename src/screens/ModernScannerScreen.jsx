import React, { useCallback, useEffect, useRef, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Platform,
  AppState,
  Linking,
  Alert,
  NativeModules,
  ActivityIndicator,
  useWindowDimensions,
} from 'react-native';
import { Camera, useCodeScanner } from 'react-native-vision-camera';
import {
  useFocusEffect,
  useNavigation,
  useIsFocused,
} from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ThemeContext } from '../theme/ThemeContext';
import AppHeader from '../components/AppHeader';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
} from 'react-native-responsive-dimensions';
import { isAppForeground, useBackCameraDevice } from '../utils/camera';
import { CameraPermissionContext } from '../theme/CameraPermissionContext';
import { getZoomBounds, clampZoom, stepZoom } from '../utils/zoom';
import { useFeedback } from '../utils/feedback';
import { interpretGalleryScan } from '../utils/galleryScan';
import { firstScannableValue } from '../utils/liveScan';

export default function ModernScannerScreen() {
  const navigation = useNavigation();
  const { colors } = useContext(ThemeContext);
  const scannedRef = useRef(false);
  const galleryBusyRef = useRef(false);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const galleryAvailable = Platform.OS === 'android' && !!NativeModules.GalleryScanner;

  const [torchOn, setTorchOn] = useState(false);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState(false);
  const [cameraGeneration, setCameraGeneration] = useState(0);
  const {width, height} = useWindowDimensions();
  const frameSize = Math.min(width * 0.74, height * 0.38, 320);
  const isFocused = useIsFocused();
  const isFocusedRef = useRef(isFocused);

  const hasPermission = useContext(CameraPermissionContext);
  const device = useBackCameraDevice(hasPermission, cameraGeneration);
  const triggerFeedback = useFeedback();
  const [selectedZoom, setSelectedZoom] = useState(null);
  const zoomBounds = getZoomBounds(device);
  const zoom = clampZoom(selectedZoom, zoomBounds);
  const zoomAvailable = zoomBounds.max - zoomBounds.min > 0.01;

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      setGalleryBusy(galleryBusyRef.current);
      setCameraError(false);
      setCameraActive(isAppForeground(AppState.currentState) && !galleryBusyRef.current);
      scannedRef.current = galleryBusyRef.current;

      return () => {
        isFocusedRef.current = false;
        setCameraActive(false);
        setTorchOn(false);
        scannedRef.current = true;
      };
    }, []),
  );

  useEffect(() => {
    isFocusedRef.current = isFocused;
  }, [isFocused]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      if (nextAppState.match(/inactive|background/)) {
        setCameraActive(false);
        setTorchOn(false);
        scannedRef.current = true;
      } else if (nextAppState === 'active' && isFocusedRef.current && !galleryBusyRef.current) {
        setCameraActive(true);
        scannedRef.current = false;
      }
    });

    return () => subscription.remove();
  }, []);

  const onScanJS = useCallback(
    value => {
      if (!value || scannedRef.current || galleryBusyRef.current || !isFocusedRef.current || !isAppForeground(AppState.currentState)) return;
      scannedRef.current = true;
      setCameraActive(false);
      setTorchOn(false);

      triggerFeedback('success');

      navigation.push('ScanResult', {
        value,
        timestamp: Date.now(),
        source: 'camera',
      });
    },
    [navigation, triggerFeedback],
  );

  const scanFromGallery = useCallback(async () => {
    if (!galleryAvailable || galleryBusyRef.current || scannedRef.current || !isFocusedRef.current) return;
    galleryBusyRef.current = true;
    scannedRef.current = true;
    setGalleryBusy(true);
    setCameraActive(false);
    setTorchOn(false);
    let navigated = false;
    try {
      const result = interpretGalleryScan(await NativeModules.GalleryScanner.scanImage());
      if (!isFocusedRef.current) return;
      if (result.status === 'success') {
        triggerFeedback('success');
        navigation.push('ScanResult', {
          value: result.value,
          timestamp: Date.now(),
          source: 'gallery',
        });
        navigated = true;
      } else if (result.status === 'not-found') {
        Alert.alert('No QR code found', 'Choose a clear image containing a QR code.');
      } else if (result.status === 'multiple') {
        Alert.alert('Multiple QR codes found', 'Crop the image to one QR code and try again.');
      }
    } catch (_) {
      if (isFocusedRef.current) {
        Alert.alert('Unable to scan image', 'Choose another image and try again.');
      }
    } finally {
      galleryBusyRef.current = false;
      if (isFocusedRef.current) {
        setGalleryBusy(false);
        if (!navigated) {
          scannedRef.current = false;
          setCameraActive(isAppForeground(AppState.currentState));
        }
      }
    }
  }, [galleryAvailable, navigation, triggerFeedback]);

  // VisionCamera v4 native scanner: no JS frame processing or Worklets bridge.
  const codeScanner = useCodeScanner({
    codeTypes: ['qr', 'ean-13', 'ean-8', 'code-128', 'code-39'],
    onCodeScanned: codes => {
      const value = firstScannableValue(codes);
      if (value) onScanJS(value);
    },
  });

  const onCameraError = useCallback(() => {
    if (!isFocusedRef.current || galleryBusyRef.current) return;
    setCameraActive(false);
    setTorchOn(false);
    setCameraError(true);
  }, []);

  const retryCamera = useCallback(() => {
    if (!isFocusedRef.current || galleryBusyRef.current) return;
    setCameraGeneration(generation => generation + 1);
    scannedRef.current = false;
    setCameraError(false);
    setCameraActive(isAppForeground(AppState.currentState));
  }, []);

  const styles = getStyles(colors);
  const noDevice = hasPermission === true && !device;

  if (!device || !hasPermission || cameraError) {
    const denied = hasPermission === false;
    return (
      <View style={styles.root}>
      <AppHeader title="Scan" />
      <View style={styles.center}>
        <MaterialIcons
          name={denied || cameraError || noDevice ? 'no-photography' : 'camera-alt'}
          size={hp(7)}
          color={colors.primary}
        />
        <Text style={styles.loadingText}>
          {cameraError || noDevice ? 'Camera unavailable' : denied ? 'Camera access required' : 'Initializing camera…'}
        </Text>
        <Text style={styles.loadingSubtext}>
          {cameraError || noDevice
            ? 'Try restarting the camera, or scan an image from Gallery.'
            : denied
              ? 'Allow camera access in Settings to scan QR codes.'
              : 'Checking the camera and permissions'}
        </Text>
        {galleryAvailable && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Scan QR from gallery"
            accessibilityState={{disabled: galleryBusy, busy: galleryBusy}}
            disabled={galleryBusy}
            style={[styles.actionButton, galleryBusy && styles.disabledButton]}
            onPress={scanFromGallery}>
            {galleryBusy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <MaterialIcons name="photo-library" color="#fff" size={hp(3)} />
            )}
            <Text style={styles.actionLabel}>{galleryBusy ? 'Scanning…' : 'Gallery'}</Text>
          </Pressable>
        )}
        {(cameraError || noDevice) && (
          <Pressable accessibilityRole="button" style={styles.permissionButton} onPress={retryCamera}>
            <Text style={styles.permissionLabel}>Retry camera</Text>
          </Pressable>
        )}
        {denied && (
          <Pressable
            accessibilityRole="button"
            style={styles.permissionButton}
            onPress={() => Linking.openSettings().catch(() => Alert.alert('Unable to open Settings'))}>
            <MaterialIcons name="settings" color={colors.onPrimary} size={hp(2.5)} />
            <Text style={styles.permissionLabel}>Open Settings</Text>
          </Pressable>
        )}
      </View>
      </View>
    );
  }

  const isCameraEnabled = cameraActive && isFocused && !galleryBusy;

  return (
    <View style={styles.root}>
      <Camera
        key={cameraGeneration}
        codeScanner={codeScanner}
        onError={onCameraError}
        style={StyleSheet.absoluteFillObject}
        device={device}
        isActive={isCameraEnabled}
        zoom={zoom}
        torch={torchOn && device.hasTorch ? 'on' : 'off'}
      />

      <AppHeader title="Scan" />

      {/* SCANNER OVERLAY */}
      <View pointerEvents="none" style={styles.overlay}>
        <View style={[styles.scannerBox, {width: frameSize, height: frameSize}]}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
          <View style={styles.innerFrame} />
        </View>
      </View>

      {/* BOTTOM CONTROLS */}
      <View style={styles.bottomContent}>
        <Text style={styles.instructionText}>Point at a QR code or barcode</Text>

        {zoomAvailable && (
          <View style={styles.zoomRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zoom out"
              disabled={zoom <= zoomBounds.min + 0.001 || galleryBusy}
              style={[styles.zoomButton, zoom <= zoomBounds.min + 0.001 && styles.disabledButton]}
              onPress={() => setSelectedZoom(current => stepZoom(current, -1, zoomBounds))}>
              <MaterialIcons name="remove" size={22} color="#fff" />
            </Pressable>
            <Pressable accessibilityRole="button" accessibilityLabel="Reset zoom"
              style={styles.zoomValueButton} onPress={() => setSelectedZoom(null)}>
              <Text style={styles.zoomValue}>{(zoom / zoomBounds.neutral).toFixed(1)}x</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Zoom in"
              disabled={zoom >= zoomBounds.max - 0.001 || galleryBusy}
              style={[styles.zoomButton, zoom >= zoomBounds.max - 0.001 && styles.disabledButton]}
              onPress={() => setSelectedZoom(current => stepZoom(current, 1, zoomBounds))}>
              <MaterialIcons name="add" size={22} color="#fff" />
            </Pressable>
          </View>
        )}

        {/* SCAN CONTROLS */}
        <View style={styles.actionRow}>
          {galleryAvailable && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Scan QR from gallery"
            accessibilityState={{disabled: galleryBusy, busy: galleryBusy}}
            disabled={galleryBusy}
            style={[styles.actionButton, galleryBusy && styles.disabledButton]}
            onPress={scanFromGallery}>
            {galleryBusy ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <MaterialIcons name="photo-library" color="#fff" size={hp(3)} />
            )}
            <Text style={styles.actionLabel}>{galleryBusy ? 'Scanning…' : 'Gallery'}</Text>
          </Pressable>
        )}
          {device.hasTorch && (
            <Pressable
              style={[styles.actionButton, torchOn && styles.actionButtonActive]}
              disabled={galleryBusy}
              accessibilityRole="button"
              accessibilityLabel="Toggle flashlight"
              accessibilityState={{checked: torchOn, disabled: galleryBusy}}
              onPress={() => setTorchOn(previous => !previous)}>
              <MaterialIcons
                name={torchOn ? 'flashlight-off' : 'flashlight-on'}
                size={hp(3)}
                color={torchOn ? '#365F64' : '#fff'}
              />
              <Text
                style={[
                  styles.actionLabel,
                  torchOn && { color: '#365F64' },
                ]}>
                {torchOn ? 'Torch on' : 'Flashlight'}
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const getStyles = colors =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.backgroundDark },

    center: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp(8), gap: hp(1.5) },
    permissionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: hp(3),
      gap: wp(2),
      minHeight: 48,
      paddingVertical: 12,
      paddingHorizontal: wp(5),
      borderRadius: 12,
      backgroundColor: colors.primary,
    },

    permissionLabel: { color: colors.onPrimary, fontSize: 14, fontWeight: '600' },

    loadingText: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '600',
      marginTop: hp(1.5),
    },

    loadingSubtext: {
      color: colors.textSecondary,
      fontSize: 14,
      marginTop: hp(0.5),
      textAlign: 'center',
    },

    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.12)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    scannerBox: {
      maxWidth: '100%',
    },

    innerFrame: {
      flex: 1,
      borderRadius: wp(4),
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.15)',
    },

    corner: {
      position: 'absolute',
      width: wp(9),
      height: wp(9),
      borderColor: '#D3EFEF',
    },

    topLeft: {
      top: -2,
      left: -2,
      borderTopWidth: 3,
      borderLeftWidth: 3,
      borderTopLeftRadius: wp(2.5),
    },

    topRight: {
      top: -2,
      right: -2,
      borderTopWidth: 3,
      borderRightWidth: 3,
      borderTopRightRadius: wp(2.5),
    },

    bottomLeft: {
      bottom: -2,
      left: -2,
      borderBottomWidth: 3,
      borderLeftWidth: 3,
      borderBottomLeftRadius: wp(2.5),
    },

    bottomRight: {
      bottom: -2,
      right: -2,
      borderBottomWidth: 3,
      borderRightWidth: 3,
      borderBottomRightRadius: wp(2.5),
    },

    bottomContent: {
      paddingHorizontal: 20,
      paddingVertical: 16,
      backgroundColor: 'rgba(20,30,36,0.94)',
      gap: 12,
    },

    instructionText: {
      color: '#fff',
      fontSize: 14,
      textAlign: 'center',
      fontWeight: '600',
    },

    zoomRow: {flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8},
    zoomButton: {width: 44, height: 44, borderRadius: 22, backgroundColor: 'rgba(255,255,255,0.16)', alignItems: 'center', justifyContent: 'center'},
    zoomValueButton: {minWidth: 64, minHeight: 44, alignItems: 'center', justifyContent: 'center'},
    zoomValue: {color: '#fff', fontSize: 14, fontWeight: '600'},
    actionRow: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: wp(3),
    },

    actionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: wp(2),
      backgroundColor: 'rgba(34,43,52,0.92)',
      minHeight: 52,
      justifyContent: 'center',
      paddingHorizontal: 16,
      paddingVertical: 10,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.2)',
    },

    disabledButton: { opacity: 0.6 },

    actionButtonActive: {
      backgroundColor: 'rgba(235,241,242,0.96)',
      borderColor: colors.primary,
    },

    actionLabel: {
      color: '#fff',
      fontSize: 14,
      fontWeight: '600',
    },
  });
