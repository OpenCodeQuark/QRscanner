import React, { useContext } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  StyleSheet,
  Linking,
  Share,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ThemeContext } from '../theme/ThemeContext';
import AppHeader from '../components/AppHeader';
import DeviceInfo from 'react-native-device-info';
import { ToastNotification } from '../components/ToastNotification';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function AboutScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const styles = getStyles(colors);

  const openLink = url => {
    Linking.openURL(url).catch(() =>
      ToastNotification.error('Unable to open link'),
    );
  };

  const shareApp = async () => {
    try {
      await Share.share({
        message: 'Check out ScanivoQR - The best QR code scanner app!',
        title: 'Share ScanivoQR',
      });
    } catch (error) {
      console.error('Share failed:', error);
    }
  };

  return (
    <View style={styles.root}>
      <AppHeader
        title="About"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {/* APP LOGO & INFO */}
        <View style={styles.logoSection}>
          <View style={styles.logoWrap}>
            <MaterialIcons name="qr-code-2" size={hp(6)} color="#fff" />
          </View>
          <Text style={styles.appName}>ScanivoQR</Text>
          <Text style={styles.version}>
            Version {DeviceInfo.getVersion()} (Build {DeviceInfo.getBuildNumber()})
          </Text>
        </View>

        {/* MISSION */}
        <Section title="Our Mission" colors={colors}>
          <Text style={styles.cardText}>
            ScanivoQR is designed to be the fastest, most secure QR and
            Barcode scanner. Our mission is to bridge the gap between physical
            and digital worlds with a seamless, professional experience.
          </Text>

          <View style={styles.featureGrid}>
            <FeatureItem
              icon="bolt"
              label="Instant Recognition"
              colors={colors}
            />
            <FeatureItem
              icon="security"
              label="Advanced Privacy"
              colors={colors}
            />
            <FeatureItem icon="devices" label="Multi-Platform" colors={colors} />
            <FeatureItem
              icon="favorite"
              label="User Friendly"
              colors={colors}
            />
          </View>
        </Section>

        {/* FEATURES */}
        <Section title="Key Features" colors={colors}>
          <FeatureRow icon="qr-code-scanner" text="9+ QR code types supported" colors={colors} />
          {Platform.OS === 'android' && <FeatureRow icon="photo-library" text="Scan QR codes from gallery" colors={colors} />}
          <FeatureRow icon="history" text="Automatic scan history" colors={colors} />
          <FeatureRow icon="smartphone" text="Smart type detection" colors={colors} />
          <FeatureRow icon="palette" text="Dark & Light themes" colors={colors} />
          <FeatureRow icon="offline-bolt" text="Works offline" colors={colors} />
          <FeatureRow icon="lock" text="Privacy-focused design" colors={colors} />
        </Section>

        <Section title="Developer Credits" colors={colors}>
          <Text style={styles.cardText}>
            Originally developed by i-nirbhay10. This project is maintained by OpenCodeQuark.
          </Text>
          <ActionLink icon="person" label="Original Developer — i-nirbhay10" colors={colors}
            onPress={() => openLink('https://github.com/i-nirbhay10')} />
          <ActionLink icon="code" label="Original ScanivoQR Repository" colors={colors}
            onPress={() => openLink('https://github.com/i-nirbhay10/ScanivoQR')} noDivider />
        </Section>

        {/* CONNECT */}
        <Section title="Connect With Us" colors={colors}>
          <ActionLink
            icon="language"
            label="Visit Website"
            colors={colors}
            onPress={() => openLink('https://OpenCodeQuark.org')}
          />
          <ActionLink
            icon="code"
            label="Source Repository"
            colors={colors}
            onPress={() => openLink('https://github.com/OpenCodeQuark/QRscanner')}
          />
          <ActionLink
            icon="share"
            label="Share with Friends"
            colors={colors}
            onPress={shareApp}
            noDivider
          />
        </Section>

        {/* FOOTER */}
        <View style={styles.footer}>
          <MaterialIcons name="favorite" size={hp(2.4)} color={colors.primary} />
          <Text style={styles.footerText}>Made with passion</Text>
          <Text style={styles.footerCopyright}>
            © 2026 ScanivoQR. All rights reserved.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

/* SUB COMPONENTS */

function Section({ title, children, colors }) {
  return (
    <View style={{ marginBottom: hp(3) }}>
      <Text
        style={{
          color: colors.primary,
          fontSize: rf(1.5),
          fontWeight: '800',
          textTransform: 'uppercase',
          marginBottom: hp(1.5),
          letterSpacing: 1.2,
        }}>
        {title}
      </Text>
      <View
        style={{
          backgroundColor: colors.cardDark,
          borderRadius: wp(5),
          padding: wp(5),
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 8,
          elevation: 3,
        }}>
        {children}
      </View>
    </View>
  );
}

function FeatureItem({ icon, label, colors }) {
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        paddingVertical: hp(2),
      }}>
      <View
        style={{
          width: hp(7),
          height: hp(7),
          borderRadius: hp(3.5),
          backgroundColor: colors.iconBg,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: hp(1),
        }}>
        <MaterialIcons name={icon} size={hp(3.2)} color={colors.primary} />
      </View>
      <Text
        style={{
          fontSize: rf(1.4),
          color: colors.textSecondary,
          textAlign: 'center',
          fontWeight: '600',
        }}>
        {label}
      </Text>
    </View>
  );
}

function FeatureRow({ icon, text, colors }) {
  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: hp(1.5),
        gap: wp(3),
      }}>
      <MaterialIcons name={icon} size={hp(2.8)} color={colors.primary} />
      <Text style={{ flex: 1, fontSize: rf(1.7), color: colors.textPrimary, fontWeight: '500' }}>
        {text}
      </Text>
      <MaterialIcons name="check-circle" size={hp(2.2)} color={colors.primary} />
    </View>
  );
}

function ActionLink({ icon, label, onPress, noDivider, colors }) {
  return (
    <Pressable
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: hp(2),
        borderBottomWidth: noDivider ? 0 : 1,
        borderBottomColor: colors.divider,
      }}
      onPress={onPress}>
      <View
        style={{
          width: hp(6),
          height: hp(6),
          borderRadius: wp(3),
          backgroundColor: colors.iconBg,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: wp(4),
        }}>
        <MaterialIcons name={icon} size={hp(3)} color={colors.primary} />
      </View>
      <Text style={{ flex: 1, fontSize: rf(1.9), color: colors.textPrimary, fontWeight: '600' }}>
        {label}
      </Text>
      <MaterialIcons name="chevron-right" size={hp(3)} color={colors.textSecondary} />
    </Pressable>
  );
}

/* STYLES */

const getStyles = colors =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.backgroundDark },

    content: {
      paddingHorizontal: wp(5),
      paddingVertical: hp(3),
      paddingBottom: hp(5),
    },

    logoSection: {
      alignItems: 'center',
      marginBottom: hp(4),
      paddingVertical: hp(3),
    },

    logoWrap: {
      width: hp(14),
      height: hp(14),
      borderRadius: hp(7),
      backgroundColor: colors.primary,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: hp(2),
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.4,
      shadowRadius: 12,
      elevation: 8,
    },

    appName: {
      fontSize: rf(3),
      fontWeight: '800',
      color: colors.textPrimary,
      marginBottom: hp(0.6),
    },

    version: {
      fontSize: rf(1.6),
      color: colors.textSecondary,
      fontWeight: '500',
    },

    cardText: {
      color: colors.textSecondary,
      fontSize: rf(1.7),
      lineHeight: hp(3.2),
      marginBottom: hp(2),
    },

    featureGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      marginTop: hp(1),
      borderTopWidth: 1,
      borderTopColor: colors.divider,
      paddingTop: hp(2),
    },

    footer: {
      alignItems: 'center',
      paddingVertical: hp(4),
      marginTop: hp(2),
    },

    footerText: {
      fontSize: rf(1.6),
      color: colors.textSecondary,
      marginTop: hp(1),
      marginBottom: hp(0.5),
    },

    footerCopyright: {
      fontSize: rf(1.3),
      color: colors.textSecondary,
      opacity: 0.7,
    },
  });
