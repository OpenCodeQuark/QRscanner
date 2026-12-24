import React, { useEffect, useState, useContext, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Linking,
  Share,
  Alert,
  Modal,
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
  const [upiSheetVisible, setUpiSheetVisible] = useState(false);

  useEffect(() => {
    if (value) {
      if (source !== 'history') {
        saveScan(value);
      }
    }
  }, [value, source]);

  const shareLink = async () => {
    if (!value) return;
    try {
      await Share.share({message: value, title: 'Scanned QR Code'});
    } catch (error) {
      console.error('Share failed:', error);
      ToastNotification.error('Unable to share');
    }
  };

  const normalizeUrl = url => {
    if (!url) return null;
    const trimmed = url.trim();
    if (!/^https?:\/\//i.test(trimmed)) {
      return `https://${trimmed}`;
    }
    return trimmed;
  };

  const openLink = async rawUrl => {
    const url = normalizeUrl(rawUrl);
    if (!url || !/^https?:\/\//i.test(url)) {
      ToastNotification.error('Unsupported link');
      return;
    }
    try {
      await Linking.openURL(url);
    } catch (err) {
      console.error('Open URL failed:', err);
      ToastNotification.error('Unable to open link');
    }
  };

  const openUpiApp = async () => {
    const uri = normalizeUpiUri(value);
    setUpiSheetVisible(false);
    if (!uri) {
      Alert.alert('Invalid UPI code', 'This QR code does not contain a valid UPI payment address.');
      return;
    }
    try {
      // Android resolves the user's default app or shows an app chooser.
      // Payment is only initiated after an explicit tap.
      await Linking.openURL(uri);
    } catch (_) {
      Alert.alert('No supported UPI app', 'Install a UPI payment app or copy the payment details.');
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
        title="Scan Result"
        onLeftPress={() => navigation.popToTop()}
      />

      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}>
        {/* SUCCESS STATE */}
        <View style={styles.successBox}>
          <View style={styles.successIconWrap}>
            <MaterialIcons
              name="check-circle"
              size={hp(6)}
              color={colors.primary}
            />
          </View>

          <Text style={styles.successTitle}>Scan Successful</Text>
          <Text style={styles.successSub}>
            {qrInfo ? getTypeLabel(qrInfo.type) : 'QR Code detected'}
          </Text>
        </View>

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
                {qrInfo ? getTypeLabel(qrInfo.type).toUpperCase() : 'QR CODE'}
              </Text>
              <Text style={styles.cardSubtext}>
                Scanned at {new Date(timestamp || Date.now()).toLocaleTimeString()}
              </Text>
            </View>
          </View>

          <View style={styles.valueBox}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingRight: wp(4) }}>
              <Text style={styles.valueText} selectable>
                {value || 'N/A'}
              </Text>
            </ScrollView>
          </View>
        </View>

        {/* SMART ACTION BUTTONS */}
        {qrInfo?.type === 'upi' && (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Open in UPI app"
            style={styles.primaryBtn}
            onPress={() => setUpiSheetVisible(true)}>
            <MaterialIcons name="account-balance-wallet" size={hp(2.4)} color="#fff" />
            <Text style={styles.primaryBtnText}>Open in UPI App</Text>
          </Pressable>
        )}
        {qrInfo?.type === 'url' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => openLink(value)}>
            <MaterialIcons name="open-in-new" size={hp(2.4)} color="#fff" />
            <Text style={styles.primaryBtnText}>Open in Browser</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'email' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => Linking.openURL(`mailto:${qrInfo.data.email}`)
              .catch(() => ToastNotification.error('No email app available'))}>
            <MaterialIcons name="email" size={hp(2.4)} color="#fff" />
            <Text style={styles.primaryBtnText}>Send Email</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'phone' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() => Linking.openURL(`tel:${qrInfo.data.phone}`)
              .catch(() => ToastNotification.error('No calling app available'))}>
            <MaterialIcons name="phone" size={hp(2.4)} color="#fff" />
            <Text style={styles.primaryBtnText}>Call Number</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'sms' && (
          <Pressable
            style={styles.primaryBtn}
            onPress={() =>
              Linking.openURL(
                `sms:${qrInfo.data.phone}${qrInfo.data.body ? `?body=${qrInfo.data.body}` : ''}`,
              )
            }>
            <MaterialIcons name="sms" size={hp(2.4)} color="#fff" />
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
            <MaterialIcons name="location-on" size={hp(2.4)} color="#fff" />
            <Text style={styles.primaryBtnText}>Open in Maps</Text>
          </Pressable>
        )}

        {qrInfo?.type === 'text' && (
          <Pressable style={styles.primaryBtn} onPress={copyToClipboard}>
            <MaterialIcons name="content-copy" size={hp(2.4)} color="#fff" />
            <Text style={styles.primaryBtnText}>Copy to Clipboard</Text>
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
          <Text style={styles.scanAgainText}>Scan Another Code</Text>
        </Pressable>

        <View style={{ height: hp(3) }} />
      </ScrollView>
      <Modal
        visible={upiSheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setUpiSheetVisible(false)}>
        <View style={styles.sheetBackdrop}>
          <Pressable
            style={StyleSheet.absoluteFillObject}
            onPress={() => setUpiSheetVisible(false)}
            accessibilityLabel="Close UPI options"
          />
          <View style={styles.sheetContent}>
            <View style={styles.sheetHandle} />
            <Text style={styles.sheetTitle}>Open with UPI app</Text>
            <Text style={styles.sheetCaption}>
              Review the details, then verify the payee and amount in your UPI app.
            </Text>
            {upiSummary && (
              <View style={styles.upiDetails}>
                {!!upiSummary.payeeName && (
                  <Text style={styles.upiDetailText} selectable>
                    Payee: {upiSummary.payeeName}
                  </Text>
                )}
                <Text style={styles.upiDetailText} selectable>
                  UPI ID: {upiSummary.upiId}
                </Text>
                {!!upiSummary.amount && (
                  <Text style={styles.upiDetailText}>
                    Requested amount: {upiSummary.currency} {upiSummary.amount}
                  </Text>
                )}
              </View>
            )}
            <Pressable
              accessibilityRole="button"
              style={styles.primaryBtn}
              onPress={openUpiApp}>
              <MaterialIcons name="account-balance-wallet" size={hp(2.4)} color="#fff" />
              <Text style={styles.primaryBtnText}>Choose UPI App</Text>
            </Pressable>
            <Pressable
              style={styles.scanAgainBtn}
              onPress={() => setUpiSheetVisible(false)}>
              <Text style={styles.scanAgainText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const getStyles = colors =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.backgroundDark },
    sheetBackdrop: {
      flex: 1,
      justifyContent: 'flex-end',
      backgroundColor: 'rgba(0,0,0,0.58)',
    },
    sheetContent: {
      backgroundColor: colors.cardDark,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
      paddingHorizontal: 24,
      paddingTop: 12,
      paddingBottom: 30,
    },
    upiDetails: {
      borderRadius: 12,
      backgroundColor: colors.backgroundDark,
      padding: 14,
      marginBottom: 18,
      gap: 8,
    },
    upiDetailText: {
      color: colors.textPrimary,
      fontSize: 14,
      lineHeight: 20,
    },
    sheetHandle: {
      alignSelf: 'center',
      width: 40,
      height: 4,
      borderRadius: 4,
      backgroundColor: colors.textSecondary,
      marginBottom: 24,
    },
    sheetTitle: {
      color: colors.textPrimary,
      fontSize: 20,
      fontWeight: '700',
      marginBottom: 8,
    },
    sheetCaption: {
      color: colors.textSecondary,
      fontSize: 14,
      lineHeight: 21,
      marginBottom: 22,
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
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.08,
      shadowRadius: 6,
      elevation: 2,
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
      fontSize: rf(1.6),
      fontWeight: '500',
      lineHeight: hp(2.8),
    },

    primaryBtn: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      height: hp(6),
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
      color: '#fff',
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
      height: hp(5.5),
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
