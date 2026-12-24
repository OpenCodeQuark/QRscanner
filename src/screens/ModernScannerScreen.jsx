import React, { useCallback, useEffect, useRef, useState, useContext } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  BackHandler,
  Platform,
  AppState,
  Linking,
  Alert,
  NativeModules,
  ActivityIndicator,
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
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';
import { useCameraPermission, useBackCameraDevice } from '../utils/camera';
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
  const isFocused = useIsFocused();
  const isFocusedRef = useRef(isFocused);

  const hasPermission = useCameraPermission();
  const device = useBackCameraDevice(hasPermission);
  const triggerFeedback = useFeedback();

  useFocusEffect(
    useCallback(() => {
      isFocusedRef.current = true;
      setGalleryBusy(galleryBusyRef.current);
      setCameraError(false);
      setCameraActive(AppState.currentState === 'active' && !galleryBusyRef.current);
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
      if (!value || scannedRef.current || galleryBusyRef.current || !isFocusedRef.current || AppState.currentState !== 'active') return;
      scannedRef.current = true;
      setCameraActive(false);
      setTorchOn(false);

      triggerFeedback('success');

      navigation.replace('ScanResult', {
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
        navigation.replace('ScanResult', {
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
          setCameraActive(AppState.currentState === 'active');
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
    scannedRef.current = false;
    setCameraError(false);
    setCameraActive(AppState.currentState === 'active');
  }, []);

  const styles = getStyles(colors);

  if (!device || !hasPermission || cameraError) {
    const denied = hasPermission === false;
    return (
      <View style={[styles.root, styles.center]}>
        <MaterialIcons
          name={denied || cameraError ? 'no-photography' : 'camera-alt'}
          size={hp(7)}
          color={colors.primary}
        />
        <Text style={styles.loadingText}>
          {cameraError ? 'Camera unavailable' : denied ? 'Camera access required' : 'Initializing camera…'}
        </Text>
        <Text style={styles.loadingSubtext}>
          {cameraError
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
        {cameraError && (
          <Pressable accessibilityRole="button" style={styles.permissionButton} onPress={retryCamera}>
            <Text style={styles.actionLabel}>Retry camera</Text>
          </Pressable>
        )}
        {denied && (
          <Pressable
            accessibilityRole="button"
            style={styles.permissionButton}
            onPress={() => Linking.openSettings()}>
            <MaterialIcons name="settings" color="#fff" size={hp(2.5)} />
            <Text style={styles.actionLabel}>Open Settings</Text>
          </Pressable>
        )}
      </View>
    );
  }

  const isCameraEnabled = cameraActive && isFocused && !galleryBusy;

  return (
    <View style={styles.root}>
      <Camera
        codeScanner={codeScanner}
        onError={onCameraError}
        style={StyleSheet.absoluteFillObject}
        device={device}
        isActive={isCameraEnabled}
        torch={torchOn && device.hasTorch ? 'on' : 'off'}
      />

      {/* SCANNER OVERLAY */}
      <View pointerEvents="none" style={styles.overlay}>
        <View style={styles.scannerBox}>
          <View style={[styles.corner, styles.topLeft]} />
          <View style={[styles.corner, styles.topRight]} />
          <View style={[styles.corner, styles.bottomLeft]} />
          <View style={[styles.corner, styles.bottomRight]} />
          <View style={styles.innerFrame} />
        </View>
      </View>

      {/* HEADER */}
      <AppHeader
        title="QR Scanner"
        leftIcon="close"
        onLeftPress={() => {
          if (Platform.OS === 'android') BackHandler.exitApp();
          else navigation.goBack();
        }}
      />

      {/* BOTTOM CONTROLS */}
      <View style={styles.bottomContent}>
        <View style={styles.instructionBox}>
          <MaterialIcons
            name="center-focus-strong"
            size={hp(2.6)}
            color={colors.primary}
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.instructionText}>
              Align QR code within the frame
            </Text>
            <Text style={styles.subInstruction}>
              Scanning will happen automatically
            </Text>
          </View>
        </View>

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
              onPress={() => setTorchOn(!torchOn)}>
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
                {torchOn ? 'Torch On' : 'Flashlight'}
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

    center: { justifyContent: 'center', alignItems: 'center', paddingHorizontal: wp(8), gap: hp(1.5) },
    permissionButton: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: hp(3),
      gap: wp(2),
      paddingVertical: hp(1.5),
      paddingHorizontal: wp(5),
      borderRadius: wp(3.5),
      backgroundColor: colors.primary,
    },

    loadingText: {
      color: colors.textPrimary,
      fontSize: rf(1.9),
      fontWeight: '600',
      marginTop: hp(1.5),
    },

    loadingSubtext: {
      color: colors.textSecondary,
      fontSize: rf(1.4),
      marginTop: hp(0.5),
      textAlign: 'center',
    },

    overlay: {
      ...StyleSheet.absoluteFillObject,
      backgroundColor: 'rgba(0, 0, 0, 0.14)',
      alignItems: 'center',
      justifyContent: 'center',
    },

    scannerBox: {
      width: wp(72),
      height: wp(72),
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
      borderColor: colors.primary,
      shadowColor: colors.primary,
      shadowOpacity: 0,
      elevation: 0,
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
      position: 'absolute',
      bottom: hp(3.5),
      left: 0,
      right: 0,
      paddingHorizontal: wp(5),
      gap: hp(2.5),
    },

    instructionBox: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: 'rgba(34,43,52,0.92)',
      borderRadius: wp(3.5),
      padding: wp(3.5),
      gap: wp(2.5),
      borderWidth: 1,
      borderColor: 'rgba(255,255,255,0.1)',
    },

    instructionText: {
      color: '#fff',
      fontSize: rf(1.6),
      fontWeight: '600',
    },

    subInstruction: {
      color: 'rgba(255,255,255,0.7)',
      fontSize: rf(1.3),
      marginTop: hp(0.2),
    },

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
      paddingVertical: hp(1.5),
      paddingHorizontal: wp(5),
      borderRadius: wp(3.5),
      borderWidth: 1.5,
      borderColor: 'rgba(255,255,255,0.2)',
    },

    disabledButton: { opacity: 0.6 },

    actionButtonActive: {
      backgroundColor: 'rgba(235,241,242,0.96)',
      borderColor: colors.primary,
    },

    actionLabel: {
      color: '#fff',
      fontSize: rf(1.5),
      fontWeight: '600',
    },
  });
