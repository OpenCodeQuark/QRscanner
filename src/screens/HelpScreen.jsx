import React, { useContext } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ThemeContext } from '../theme/ThemeContext';
import AppHeader from '../components/AppHeader';
import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function HelpScreen({ navigation }) {
  const { colors } = useContext(ThemeContext);
  const styles = getStyles(colors);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Help & Support"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.goBack()}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}>
        {/* HOW TO USE */}
        <Section title="How to Use Scanner" colors={colors}>
          <HelpItem
            icon="qr-code-scanner"
            title="Scan QR Codes"
            description="Open the app and point your camera at any QR code. The app will automatically detect and scan it."
            colors={colors}
          />
          <HelpItem
            icon="flash-on"
            title="Use Flashlight"
            description="Tap the flashlight button at the bottom of the scanner screen for better scanning in low light."
            colors={colors}
          />
          <HelpItem
            icon="history"
            title="View History"
            description="All scanned QR codes are saved in the History tab. Tap any item to view or open it again."
            colors={colors}
          />
          <HelpItem
            icon="settings"
            title="Customize Settings"
            description="Go to Settings to manage sound, vibration, and theme preferences."
            colors={colors}
          />
        </Section>

        {/* SUPPORTED TYPES */}
        <Section title="Supported QR Types" colors={colors}>
          <TypeItem icon="account-balance-wallet" label="UPI Payment QR" colors={colors} />
          <TypeItem icon="link" label="Website URLs" colors={colors} />
          <TypeItem icon="email" label="Email Addresses" colors={colors} />
          <TypeItem icon="phone" label="Phone Numbers" colors={colors} />
          <TypeItem icon="sms" label="SMS Messages" colors={colors} />
          <TypeItem icon="wifi" label="Wi-Fi Networks" colors={colors} />
          <TypeItem icon="person" label="Contact Cards (vCard)" colors={colors} />
          <TypeItem icon="location-on" label="GPS Locations" colors={colors} />
          <TypeItem icon="event" label="Calendar Events" colors={colors} />
          <TypeItem icon="notes" label="Plain Text" colors={colors} />
        </Section>

        {/* TROUBLESHOOTING */}
        <Section title="Troubleshooting" colors={colors}>
          <Text style={styles.issueTitle}>Camera not working?</Text>
          <Text style={styles.issueDesc}>
            • Make sure you've granted camera permissions in your device settings{'\n'}
            • Try closing and reopening the app{'\n'}
            • Check if other apps can access the camera
          </Text>

          <Text style={styles.issueTitle}>QR code not scanning?</Text>
          <Text style={styles.issueDesc}>
            • Ensure the QR code is well-lit and in focus{'\n'}
            • Hold your device steady{'\n'}
            • Clean your camera lens{'\n'}
            • Try using the flashlight feature
          </Text>

          <Text style={styles.issueTitle}>App running slow?</Text>
          <Text style={styles.issueDesc}>
            • Clear your scan history from the History tab{'\n'}
            • Close other running apps{'\n'}
            • Restart your device
          </Text>
        </Section>

        {/* Official project destinations only. */}
        <Section title="Official Resources" colors={colors}>
          <Text style={styles.contactText}>
            Website: https://OpenCodeQuark.org{'\n'}
            Repository and issue tracker:{'\n'}
            https://github.com/OpenCodeQuark/ScanivoQR
          </Text>
        </Section>

        <View style={{ height: hp(4) }} />
      </ScrollView>
    </View>
  );
}

function Section({ title, children, colors }) {
  return (
    <View style={{ marginBottom: hp(3) }}>
      <Text style={{
        color: colors.primary,
        fontSize: rf(1.3),
        fontWeight: '700',
        textTransform: 'uppercase',
        marginBottom: hp(1.5),
        letterSpacing: 1,
      }}>
        {title}
      </Text>
      <View style={{
        backgroundColor: colors.cardDark,
        borderRadius: wp(4),
        padding: wp(4),
      }}>
        {children}
      </View>
    </View>
  );
}

function HelpItem({ icon, title, description, colors }) {
  return (
    <View style={{ marginBottom: hp(2.5) }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: hp(0.8) }}>
        <View style={{
          width: hp(4.5),
          height: hp(4.5),
          borderRadius: wp(2),
          backgroundColor: colors.iconBg,
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: wp(3),
        }}>
          <MaterialIcons name={icon} size={hp(2.4)} color={colors.primary} />
        </View>
        <Text style={{ fontSize: rf(1.9), fontWeight: '600', color: colors.textPrimary, flex: 1 }}>
          {title}
        </Text>
      </View>
      <Text style={{ fontSize: rf(1.6), color: colors.textSecondary, lineHeight: hp(2.8), marginLeft: hp(6) }}>
        {description}
      </Text>
    </View>
  );
}

function TypeItem({ icon, label, colors }) {
  return (
    <View style={{
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: hp(1),
      gap: wp(3),
    }}>
      <MaterialIcons name={icon} size={hp(2.2)} color={colors.primary} />
      <Text style={{ fontSize: rf(1.7), color: colors.textPrimary }}>{label}</Text>
    </View>
  );
}

const getStyles = colors => StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.backgroundDark },
  content: {
    paddingHorizontal: wp(6),
    paddingVertical: hp(3),
  },
  issueTitle: {
    fontSize: rf(1.8),
    fontWeight: '600',
    color: colors.textPrimary,
    marginTop: hp(2),
    marginBottom: hp(0.8),
  },
  issueDesc: {
    fontSize: rf(1.5),
    color: colors.textSecondary,
    lineHeight: hp(2.8),
  },
  contactText: {
    fontSize: rf(1.6),
    color: colors.textSecondary,
    lineHeight: hp(3),
  },
});
