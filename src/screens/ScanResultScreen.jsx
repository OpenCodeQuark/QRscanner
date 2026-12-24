import React, { useEffect, useContext, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Linking,
  Share,
  Alert,
  NativeModules,
  Platform,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { ThemeContext } from '../theme/ThemeContext';
import { useNavigation, useRoute } from '@react-navigation/native';
import Clipboard from '@react-native-clipboard/clipboard';
import { saveScan } from '../utils/historyStorage';
import { detectQRType, getTypeLabel } from '../utils/qrTypeDetector';
import { normalizeUpiUri, getUpiSummary } from '../utils/upi';
import AppHeader from '../components/AppHeader';
import { ToastNotification } from '../components/ToastNotification';

import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function ScanResultScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { colors } = useContext(ThemeContext);

  const {value, source, timestamp} = route.params || {};
  const qrInfo = useMemo(() => value ? detectQRType(value) : null, [value]);
  const upiSummary = useMemo(() => getUpiSummary(value), [value]);

  useEffect(() => {
    if (value) {
      if (source !== 'history') {
        saveScan(value).catch(() => ToastNotification.error('Unable to save history'));
      }
    }
  }, [value, source, timestamp]);

  const shareLink = async () => {
    if (!value) return;
    try {
      await Share.share({message: value, title: 'Scanned QR Code'});
    } catch (_) {
      console.error('Share failed');
      ToastNotification.error('Unable to share');
    }
  };

  const normalizeUrl = url => {
    if (!url) return null;
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      if (!/^(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:[/:?#][^\s]*)?$/i.test(trimmed)) return null;
      return `https://${trimmed}`;
    }
    return /^https?:\/\/[^\s/?#]+[^\s]*$/i.test(trimmed) ? trimmed : null;
  };

  const openLink = async rawUrl => {
    const url = normalizeUrl(rawUrl);
    if (!url || !/^https?:\/\//i.test(url)) {
      ToastNotification.error('Unsupported link');
      return;
    }
    try {
      await Linking.openURL(url);
    } catch (_) {
      console.error('Open URL failed');
      ToastNotification.error('Unable to open link');
    }
  };

  const openUpiApp = async () => {
    const uri = normalizeUpiUri(value);
    if (!uri) {
      Alert.alert('Invalid UPI code', 'This QR code does not contain a valid UPI payment address.');
      return;
    }
    try {
      // Always use Android's OS chooser, even when a default UPI app exists.
      // Other platforms use their own URL handoff behavior.
      if (Platform.OS === 'android') {
        await NativeModules.UpiLauncher.openChooser(uri);
      } else {
        await Linking.openURL(uri);
      }
    } catch (error) {
      if (Platform.OS !== 'android' || error?.code === 'NO_UPI_APP') {
        Alert.alert('No supported UPI app', 'Install a UPI payment app or copy the payment details.');
      } else {
        Alert.alert('Unable to open UPI apps', 'Try again or copy the payment details.');
      }
    }
  };

  const copyToClipboard = () => {
    if (!value) return;
    Clipboard.setString(value);
    ToastNotification.success('Copied to clipboard');
  };

  const styles = getStyles(colors);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Result"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.popToTop()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* RESULT CARD */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.typeIconWrap}>
              <MaterialIcons
                name={qrInfo?.icon || 'qr-code-2'}
                size={hp(2.4)}
                color={colors.primary}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardHeaderText}>
                {qrInfo ? getTypeLabel(qrInfo.type) : 'QR CODE'}
              </Text>
              <Text style={styles.cardSubtext}>
                Scanned at {new Date(timestamp || Date.now()).toLocaleTimeString()}
              </Text>
            </View>
          </View>

          <View style={styles.valueBox}>
              <Text style={styles.valueText} selectable>
                {value || 'No scan data'}
              </Text>
          </View>
        </View>

        {qrInfo?.type === 'upi' && (
          <View style={styles.card}>
            <Text style={styles.upiTitle}>Review payment details</Text>
            {upiSummary ? (
              <>
                {!!upiSummary.payeeName && (
                  <View style={styles.upiRow}>
                    <Text style={styles.upiLabel}>Payee</Text>
                    <Text style={styles.upiValue} selectable>{upiSummary.payeeName}</Text>
                  </View>
                )}
                <View style={styles.upiRow}>
                  <Text style={styles.upiLabel}>UPI ID</Text>
                  <Text style={styles.upiValue} selectable>{upiSummary.upiId}</Text>
                </View>
                <View style={styles.upiRow}>
                  <Text style={styles.upiLabel}>Requested amount</Text>
                  <Text style={styles.upiValue} selectable>
                    {upiSummary.amount
                      ? `${upiSummary.currency} ${upiSummary.amount}`
                      : 'Enter amount in your UPI app'}
                  </Text>
                </View>
                <Text style={styles.upiCaption}>
                  Details are from the QR code. Verify the recipient and amount in your UPI app before paying.
                </Text>
              </>
            ) : (
              <Text style={styles.upiCaption}>This QR code does not contain a valid UPI payment address.</Text>
            )}
          </View>
        )}

        {/* SMART ACTION BUTTONS */}
        {qrInfo?.type === 'upi' && upiSummary && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open in UPI app"
            style={styles.primaryBtn}
            onPress={openUpiApp}>
            <MaterialIcons name="account-balance-wallet" size={hp(2.4)} color={colors.onPrimary} />
            <Text style={styles.primaryBtnText}>Open in UPI App</Text>
          </Pressable>
        )}
        {qrInfo?.type === 'url' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => openLink(value)}>
            <MaterialIcons name="open-in-new" size={hp(2.4)} color={colors.onPrimary} />
            <Text style={styles.primaryBtnText}>Open in Browser</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'email' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => Linking.openURL(`mailto:${qrInfo.data.email}`)
              .catch(() => ToastNotification.error('No email app available'))}>
            <MaterialIcons name="email" size={hp(2.4)} color={colors.onPrimary} />
            <Text style={styles.primaryBtnText}>Send Email</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'phone' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => Linking.openURL(`tel:${qrInfo.data.phone}`)
              .catch(() => ToastNotification.error('No calling app available'))}>
            <MaterialIcons name="phone" size={hp(2.4)} color={colors.onPrimary} />
            <Text style={styles.primaryBtnText}>Call Number</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'sms' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              Linking.openURL(
                `sms:${qrInfo.data.phone}${qrInfo.data.body ? `?body=${encodeURIComponent(qrInfo.data.body)}` : ''}`,
              ).catch(() => ToastNotification.error('Unable to open action'))
            }>
            <MaterialIcons name="sms" size={hp(2.4)} color={colors.onPrimary} />
            <Text style={styles.primaryBtnText}>Send Message</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'location' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              Linking.openURL(
                `https://www.google.com/maps?q=${qrInfo.data.latitude},${qrInfo.data.longitude}`,
              )
            }>
            <MaterialIcons name="location-on" size={hp(2.4)} color={colors.onPrimary} />
            <Text style={styles.primaryBtnText}>Open in Maps</Text>
          </Pressable>
        )}

        {/* SECONDARY ACTIONS */}
        <View style={styles.secondaryRow}>
          <Pressable style={styles.secondaryBtn} onPress={copyToClipboard}>
            <MaterialIcons name="content-copy" size={hp(2.2)} color={colors.primary} />
            <Text style={styles.secondaryText}>Copy</Text>
          </Pressable>

          <Pressable style={styles.secondaryBtn} onPress={shareLink}>
            <MaterialIcons name="share" size={hp(2.2)} color={colors.primary} />
            <Text style={styles.secondaryText}>Share</Text>
          </Pressable>
        </View>

        {/* SCAN AGAIN */}
        <Pressable
          style={styles.scanAgainBtn}
          onPress={() => navigation.popToTop()}>
          <MaterialIcons
            name="qr-code-scanner"
            size={hp(2.4)}
            color={colors.textSecondary}
          />
          <Text style={styles.scanAgainText}>Scan again</Text>
        </Pressable>

        <View style={{ height: hp(3) }} />
      </ScrollView>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const getStyles = colors =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.backgroundDark },
    upiTitle: {
      color: colors.textPrimary,
      fontSize: 18,
      fontWeight: '700',
      marginBottom: 12,
    },
    upiRow: {
      paddingVertical: 8,
      gap: 4,
    },
    upiLabel: {
      color: colors.textSecondary,
      fontSize: 13,
    },
    upiValue: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '500',
    },
    upiCaption: {
      color: colors.textSecondary,
      fontSize: 13,
      lineHeight: 19,
      marginTop: 12,
    },

    content: {
      paddingHorizontal: wp(4),
      paddingTop: hp(3),
      paddingBottom: hp(2),
    },

    successBox: {
      alignItems: 'center',
      marginBottom: hp(3),
    },

    successIconWrap: {
      marginBottom: hp(1.5),
    },

    successTitle: {
      color: colors.textPrimary,
      fontSize: rf(2.1),
      fontWeight: '700',
      marginBottom: hp(0.5),
    },

    successSub: {
      color: colors.textSecondary,
      fontSize: rf(1.6),
      fontWeight: '500',
    },

    card: {
      backgroundColor: colors.cardDark,
      borderRadius: wp(4),
      padding: wp(4),
      marginBottom: hp(2.5),
      borderWidth: 1,
      borderColor: colors.divider,
    },

    cardHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: hp(1.5),
      gap: wp(2.5),
    },

    typeIconWrap: {
      width: hp(5),
      height: hp(5),
      borderRadius: hp(2.5),
      backgroundColor: colors.iconBg,
      alignItems: 'center',
      justifyContent: 'center',
    },

    cardHeaderText: {
      fontSize: rf(1.4),
      fontWeight: '800',
      color: colors.primary,
      letterSpacing: 0.5,
    },

    cardSubtext: {
      fontSize: rf(1.3),
      color: colors.textSecondary,
      marginTop: hp(0.3),
    },

    valueBox: {
      backgroundColor: colors.backgroundDark,
      borderRadius: wp(3),
      padding: wp(3.5),
      borderWidth: 1,
      borderColor: colors.divider,
    },

    valueText: {
      color: colors.textPrimary,
      fontSize: 16,
      fontWeight: '500',
      lineHeight: 24,
    },

    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: 52,
      paddingVertical: 12,
      borderRadius: wp(3),
      backgroundColor: colors.primary,
      marginBottom: hp(2),
      gap: wp(2),
      shadowColor: colors.primary,
      shadowOffset: { width: 0, height: 3 },
      shadowOpacity: 0.25,
      shadowRadius: 6,
      elevation: 3,
    },

    primaryBtnText: {
      color: colors.onPrimary,
      fontSize: rf(1.6),
      fontWeight: '700',
    },

    secondaryRow: {
      flexDirection: 'row',
      gap: wp(2.5),
      marginBottom: hp(2.5),
    },

    secondaryBtn: {
      flex: 1,
      minHeight: 48,
      paddingVertical: 12,
      borderRadius: wp(3),
      borderWidth: 1.5,
      borderColor: colors.primary,
      backgroundColor: 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      gap: wp(1.5),
    },

    secondaryText: {
      fontWeight: '700',
      fontSize: rf(1.5),
      color: colors.primary,
    },

    scanAgainBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: wp(2),
      paddingVertical: hp(1.5),
    },

    scanAgainText: {
      color: colors.textSecondary,
      fontSize: rf(1.6),
      fontWeight: '600',
    },
  });
