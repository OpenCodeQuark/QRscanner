import {useEffect} from 'react';
import {
  useSharedValue,
  withRepeat,
  withTiming,
  Easing,
  cancelAnimation,
  useAnimatedStyle,
} from 'react-native-reanimated';
import {responsiveHeight as hp} from 'react-native-responsive-dimensions';

// Initialize laser animation
export const useLaserAnimation = (device, hasPermission) => {
  const laserY = useSharedValue(0);

  useEffect(() => {
    if (device && hasPermission) {
      laserY.value = withRepeat(
        withTiming(hp(30), {duration: 1800, easing: Easing.inOut(Easing.sin)}),
        -1,
        true,
      );
    }
    return () => cancelAnimation(laserY);
  }, [device, hasPermission, laserY]);

  const laserStyle = useAnimatedStyle(() => ({
    transform: [{translateY: laserY.value}],
    opacity: 0.8 + Math.sin(laserY.value / 20) * 0.2,
  }));

  return laserStyle;
};
