import React, { useContext } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { ThemeContext } from '../theme/ThemeContext';
import AppHeader from '../components/AppHeader';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function PrivacyPolicyScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const styles = getStyles(colors);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Privacy Policy"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        <Text style={styles.updated}>Last updated: December 24, 2026</Text>

        <Section title="Overview">
          <Text style={styles.text}>
            ScanivoQR ("we", "our", or "the app") is committed to protecting your privacy.
            This Privacy Policy explains how we handle your information when you use our QR code scanner application.
          </Text>
        </Section>

        <Section title="Information We Collect">
          <Text style={styles.subtitle}>Camera Access</Text>
          <Text style={styles.text}>
            • We access your device's camera solely to scan QR codes and barcodes{'\n'}
            • No photos or videos are captured, stored, or transmitted{'\n'}
            • Camera access is only active when you're actively using the scanner{'\n'}
            • On Android, you can select a QR image using the system picker; only the selected image is decoded on-device. The app does not upload or retain that image.
          </Text>

          <Text style={styles.subtitle}>Scan History</Text>
          <Text style={styles.text}>
            • Scanned QR code content is stored locally on your device{'\n'}
            • History stays on-device unless you explicitly copy, share or open it{'\n'}
            • You can delete your history at any time from the History tab
          </Text>

          <Text style={styles.subtitle}>App Settings</Text>
          <Text style={styles.text}>
            • Your preferences (theme, sound, vibration) are saved locally{'\n'}
            • Settings are not transmitted to an app-operated server
          </Text>
        </Section>

        <Section title="How We Use Information">
          <Text style={styles.text}>
            All data collected by this app is stored locally on your device and used solely to:
            {'\n\n'}
            • Provide QR code scanning functionality{'\n'}
            • Maintain your scan history for your convenience{'\n'}
            • Remember your app preferences{'\n'}
            • Improve your user experience
          </Text>
        </Section>

        <Section title="Data Storage & Security">
          <Text style={styles.text}>
            • Scan history and preferences are stored locally in application storage{'\n'}
            • The app does not upload QR history to its own servers{'\n'}
            • We do not operate a cloud sync service; device backups depend on OS settings{'\n'}
            • You can clear scan history within the app; uninstalling normally removes app data
          </Text>
        </Section>

        <Section title="Third-Party Services">
          <Text style={styles.text}>
            This app does not use any third-party analytics, tracking, or advertising services.
            When you scan a QR code containing a URL and choose to open it, you will be directed
            to your device's default web browser, which is outside the scope of this app and
            governed by your browser's privacy policy.
          </Text>
        </Section>

        <Section title="Permissions Required">
          <Text style={styles.text}>
            • Camera: Required to scan QR codes and barcodes{'\n'}
            
            • External applications: Opened only when you explicitly select a scan action
          </Text>
        </Section>

        <Section title="Children's Privacy">
          <Text style={styles.text}>
            This app does not knowingly collect any personal information from children under 13.
            The app is suitable for all ages as it only performs basic QR code scanning functionality.
          </Text>
        </Section>

        <Section title="Your Rights">
          <Text style={styles.text}>
            You have complete control over your data:{'\n\n'}
            • Delete your scan history: Use the "Clear All" button in History{'\n'}
            • Revoke camera permission: Through your device settings{'\n'}
            • Uninstall the app: Removes all locally stored data
          </Text>
        </Section>

        <Section title="Changes to This Policy">
          <Text style={styles.text}>
            We may update this Privacy Policy from time to time. Changes will be reflected in
            the app with an updated "Last updated" date. Continued use of the app after changes
            constitutes acceptance of the updated policy.
          </Text>
        </Section>

        <Section title="Contact Us">
          <Text style={styles.text}>
            If you have questions about this Privacy Policy, please contact us:{'\n\n'}
            Website: https://OpenCodeQuark.org{'\n'}
            Repository: https://github.com/OpenCodeQuark/ScanivoQR
          </Text>
        </Section>

        <View style={{ height: hp(4) }} />
      </ScrollView>
    </View>
  );
}

function Section({ title, children }) {
  return (
    <View style={{ marginBottom: hp(3) }}>
      <Text style={{
        fontSize: rf(2),
        fontWeight: '700',
        color: '#5925f4',
        marginBottom: hp(1.5),
      }}>
        {title}
      </Text>
      {children}
    </View>
  );
}

const getStyles = colors => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.backgroundDark },
  content: {
    paddingHorizontal: wp(6),
    paddingVertical: hp(3),
  },
  updated: {
    fontSize: rf(1.4),
    color: colors.textSecondary,
    marginBottom: hp(3),
    fontStyle: 'italic',
  },
  text: {
    fontSize: rf(1.6),
    color: colors.textSecondary,
    lineHeight: hp(3),
    marginBottom: hp(1.5),
  },
  subtitle: {
    fontSize: rf(1.8),
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: hp(2),
    marginBottom: hp(1),
  },
});
