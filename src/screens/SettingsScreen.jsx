import React, { useState, useContext, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ThemeContext } from '../theme/ThemeContext';
import DeviceInfo from 'react-native-device-info';
import AppHeader from '../components/AppHeader';
import { loadSettings, saveSettings } from '../utils/settingsStorage';

import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function SettingsScreen() {
  const navigation = useNavigation();
  const settingsRef = useRef(null);
  const [soundOn, setSoundOn] = useState(true);
  const [vibrationOn, setVibrationOn] = useState(true);

  const { theme, setTheme, colors, dynamicAvailable } = useContext(ThemeContext);
  const styles = getStyles(colors);

  // Load settings on mount
  useEffect(() => {
    loadUserSettings();
  }, []);

  const loadUserSettings = async () => {
    const settings = await loadSettings();
    settingsRef.current = settings;
    setSoundOn(settings.soundOn);
    setVibrationOn(settings.vibrationOn);
  };

  const updateSetting = async (key, value) => {
    const currentSettings = {...(settingsRef.current || {soundOn, vibrationOn}), [key]: value};
    settingsRef.current = currentSettings;
    // Update state immediately; persist the latest complete snapshot.
    if (key === 'soundOn') setSoundOn(value);
    if (key === 'vibrationOn') setVibrationOn(value);
    await saveSettings(currentSettings);
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="Settings"
      />
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* GENERAL */}
        <Section title="General" colors={colors} styles={styles}>
          <SettingToggle
            icon="volume-up"
            label="Sound on Scan"
            value={soundOn}
            onChange={val => updateSetting('soundOn', val)}
            colors={colors}
            styles={styles}
          />
          <SettingToggle
            icon="vibration"
            label="Vibration"
            value={vibrationOn}
            onChange={val => updateSetting('vibrationOn', val)}
            noDivider
            colors={colors}
            styles={styles}
          />
        </Section>

        {/* APPEARANCE */}
        <Section title="Appearance" colors={colors} styles={styles}>
          <View>
            <View style={styles.row}>
              <View style={styles.iconWrap}>
                <MaterialIcons
                  name="palette"
                  size={hp(2.6)}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.rowLabel}>App Theme</Text>
            </View>

            <View style={styles.themeRow}>
              {(dynamicAvailable ? ['Light', 'Dark', 'System', 'Dynamic'] : ['Light', 'Dark', 'System']).map(item => (
                <Pressable
                  key={item}
                  accessibilityRole="button"
                  accessibilityState={{selected: theme === item}}
                  onPress={() => setTheme(item)}
                  style={[
                    styles.themeBtn,
                    {flexBasis: dynamicAvailable ? '44%' : 0},
                    theme === item && styles.themeBtnActive,
                  ]}>
                  <Text
                    style={[
                      styles.themeText,
                      theme === item && styles.themeTextActive,
                    ]}>
                    {item}
                  </Text>
                </Pressable>
              ))}
            </View>
            {theme === 'Dynamic' && (
              <Text style={styles.dynamicHint}>Uses your Android system colors (Material You).</Text>
            )}
          </View>
        </Section>

        {/* INFORMATION */}
        <Section title="Information" colors={colors} styles={styles}>
          <SettingLink
            icon="info"
            label="About"
            colors={colors}
            styles={styles}
            onPress={() => navigation.navigate('About')}
          />
          <SettingLink
            icon="help"
            label="Help & Support"
            colors={colors}
            styles={styles}
            onPress={() => navigation.navigate('Help')}
          />
          <SettingLink
            icon="policy"
            label="Privacy Policy"
            noDivider
            colors={colors}
            styles={styles}
            onPress={() => navigation.navigate('PrivacyPolicy')}
          />
        </Section>

        {/* FOOTER */}
        <View style={styles.footer}>
          <Text style={styles.footerTitle}>SCANIVOQR</Text>
          <Text style={styles.footerSub}>
            Version {DeviceInfo.getVersion()} ({DeviceInfo.getBuildNumber()})
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

/* ---------------- SUB COMPONENTS ---------------- */

function Section({ title, children, colors, styles }) {
  return (
    <>
      <Text style={styles.sectionTitle}>{title}</Text>
      <View style={styles.card}>{children}</View>
    </>
  );
}

function SettingToggle({
  icon,
  label,
  value,
  onChange,
  noDivider,
  colors,
  styles,
}) {
  return (
    <View style={[styles.item, noDivider && styles.noDivider]}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <MaterialIcons name={icon} size={hp(2.6)} color={colors.primary} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <Switch
        accessibilityLabel={label}
        value={value}
        onValueChange={onChange}
        thumbColor="#fff"
        trackColor={{ false: colors.switchOff, true: colors.primary }}
      />
    </View>
  );
}

function SettingLink({ icon, label, noDivider, onPress, colors, styles }) {
  return (
    <Pressable
      style={[styles.item, noDivider && styles.noDivider]}
      accessibilityRole="button"
      onPress={onPress}>
      <View style={styles.row}>
        <View style={styles.iconWrap}>
          <MaterialIcons name={icon} size={hp(2.6)} color={colors.primary} />
        </View>
        <Text style={styles.rowLabel}>{label}</Text>
      </View>
      <MaterialIcons
        name="chevron-right"
        size={hp(2.6)}
        color={colors.textSecondary}
      />
    </Pressable>
  );
}

/* ---------------- STYLES ---------------- */
const getStyles = colors =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.backgroundDark },

    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: wp(4),
      paddingVertical: hp(1.5),
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },

    backBtn: {
      width: hp(5),
      height: hp(5),
      justifyContent: 'center',
    },

    headerTitle: {
      flex: 1,
      textAlign: 'center',
      fontSize: rf(2.2),
      fontWeight: '700',
      color: colors.textPrimary,
    },

    sectionTitle: {
      marginLeft: wp(4),
      marginTop: 24,
      marginBottom: hp(1),
      fontSize: 13,
      fontWeight: '600',
      letterSpacing: 0.3,
      color: colors.textSecondary,
    },

    card: {
      marginHorizontal: wp(4),
      padding: wp(1.5),
      backgroundColor: colors.cardDark,
      borderWidth: 1,
      borderColor: colors.divider,
      borderRadius: 12,
      overflow: 'hidden',
    },

    item: {
      minHeight: 56,
      paddingHorizontal: wp(4),
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.divider,
    },

    noDivider: { borderBottomWidth: 0 },

    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: wp(3),
    },

    iconWrap: {
      width: hp(5),
      height: hp(5),
      borderRadius: wp(2.5),
      backgroundColor: colors.iconBg,
      alignItems: 'center',
      justifyContent: 'center',
    },

    rowLabel: {
      fontSize: 16,
      fontWeight: '500',
      color: colors.textPrimary,
    },

    themeRow: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      backgroundColor: colors.switchOff,
      borderRadius: wp(3),
      padding: wp(1),
      marginTop: hp(1.5),
    },

    themeBtn: {
      flexGrow: 1,
      paddingVertical: 12,
      minHeight: 44,
      borderRadius: 10,
      alignItems: 'center',
    },

    themeBtnActive: { backgroundColor: colors.cardDark },

    themeText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.textSecondary,
    },

    dynamicHint: {color: colors.textSecondary, fontSize: 12, margin: 8},

    themeTextActive: { color: colors.primary },

    footer: {
      alignItems: 'center',
      paddingVertical: hp(5),
      opacity: 0.6,
    },

    footerTitle: {
      fontSize: rf(1.4),
      fontWeight: '600',
      color: colors.textSecondary,
    },

    footerSub: {
      fontSize: rf(1.2),
      color: colors.textSecondary,
      marginTop: hp(0.3),
    },
  });
