import React, { useContext } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ThemeContext } from '../theme/ThemeContext';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
} from 'react-native-responsive-dimensions';

export default function AppHeader({
  title,
  leftIcon,
  onLeftPress,
  rightIcon,
  onRightPress,
  transparent = false,
  rightLabel = 'More actions',
}) {
  const { colors } = useContext(ThemeContext);
  const styles = getStyles(colors, transparent);

  return (
    <View style={styles.header}>
      {/* LEFT BUTTON */}
      <View style={styles.leftSection}>
        {leftIcon && (
          <Pressable style={styles.iconBtn} onPress={onLeftPress} accessibilityRole="button" accessibilityLabel="Go back">
            <MaterialIcons name={leftIcon} size={hp(3)} color={colors.textPrimary} />
          </Pressable>
        )}
      </View>

      {/* TITLE */}
      <View style={styles.titleSection}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
      </View>

      {/* RIGHT BUTTON */}
      <View style={styles.rightSection}>
        {rightIcon && (
          <Pressable style={styles.iconBtn} onPress={onRightPress} accessibilityRole="button" accessibilityLabel={rightLabel}>
            <MaterialIcons name={rightIcon} size={hp(3)} color={colors.textPrimary} />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const getStyles = (colors, transparent) =>
  StyleSheet.create({
    header: {
      minHeight: 56,
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: wp(4),
      backgroundColor: transparent
        ? 'transparent'
        : colors.backgroundLight,
      borderBottomWidth: transparent ? 0 : 1,
      borderBottomColor: transparent ? 'transparent' : colors.divider,
    },

    leftSection: {
      width: wp(15),
      alignItems: 'flex-start',
    },

    titleSection: {
      flex: 1,
      alignItems: 'center',
    },

    rightSection: {
      width: wp(15),
      alignItems: 'flex-end',
    },

    iconBtn: {
      width: 48,
      height: 48,
      borderRadius: hp(2.5),
      backgroundColor: transparent ? 'rgba(0,0,0,0.5)' : 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
    },

    title: {
      fontSize: 20,
      fontWeight: '600',
      color: colors.textPrimary,
      letterSpacing: 0.3,
    },
  });
