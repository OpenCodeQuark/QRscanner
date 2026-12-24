import React, {useCallback, useEffect, useRef, useState} from 'react';
import {Text, StyleSheet, Animated, Pressable} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

const TOAST_DURATION = 3000;
const ANIMATION_DURATION = 300;
let toastRef = null;

export const ToastNotification = () => {
  const [visible, setVisible] = useState(false);
  const [message, setMessage] = useState('');
  const [type, setType] = useState('success');
  const translateY = useRef(new Animated.Value(-100)).current;
  const timerRef = useRef(null);
  const hideRef = useRef(null);

  const hide = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    Animated.timing(translateY, {
      toValue: -100,
      duration: ANIMATION_DURATION,
      useNativeDriver: true,
    }).start(({finished}) => {
      if (finished) {
        setVisible(false);
      }
    });
  }, [translateY]);

  hideRef.current = hide;

  const show = useCallback(({message: nextMessage, type: nextType = 'success'}) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    translateY.stopAnimation();
    setMessage(nextMessage);
    setType(nextType);
    setVisible(true);
    Animated.spring(translateY, {
      toValue: 0,
      useNativeDriver: true,
      tension: 50,
      friction: 8,
    }).start();
    timerRef.current = setTimeout(() => hideRef.current?.(), TOAST_DURATION);
  }, [translateY]);

  useEffect(() => {
    const handler = {show};
    toastRef = handler;
    return () => {
      if (toastRef === handler) {
        toastRef = null;
      }
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
      translateY.stopAnimation();
    };
  }, [show, translateY]);

  if (!visible) {
    return null;
  }

  const icons = {
    success: {name: 'check-circle', color: '#10b981'},
    error: {name: 'error', color: '#ef4444'},
    info: {name: 'info', color: '#3b82f6'},
    warning: {name: 'warning', color: '#f59e0b'},
  };
  const selectedIcon = icons[type] || icons.info;

  return (
    <Animated.View style={[styles.container, {transform: [{translateY}]}]}>
      <Pressable accessibilityRole="button" style={styles.toast} onPress={hide}>
        <MaterialIcons name={selectedIcon.name} size={hp(2.8)} color={selectedIcon.color} />
        <Text style={styles.message} numberOfLines={2}>{message}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel="Dismiss notification" onPress={hide} style={styles.closeBtn}>
          <MaterialIcons name="close" size={hp(2.2)} color="#9ca3af" />
        </Pressable>
      </Pressable>
    </Animated.View>
  );
};

ToastNotification.show = ({message, type = 'success'}) => {
  toastRef?.show({message, type});
};
ToastNotification.success = message => ToastNotification.show({message, type: 'success'});
ToastNotification.error = message => ToastNotification.show({message, type: 'error'});
ToastNotification.info = message => ToastNotification.show({message, type: 'info'});
ToastNotification.warning = message => ToastNotification.show({message, type: 'warning'});

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: hp(6),
    left: wp(4),
    right: wp(4),
    zIndex: 9999,
  },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#1c1c1e',
    borderRadius: wp(4),
    padding: wp(4),
    paddingVertical: hp(1.8),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 4},
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
    gap: wp(3),
    borderLeftWidth: 4,
    borderLeftColor: '#10b981',
  },
  message: {flex: 1, fontSize: rf(1.7), color: '#ffffff', fontWeight: '500'},
  closeBtn: {padding: wp(1)},
});
