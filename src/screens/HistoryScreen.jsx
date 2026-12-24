import React, {useCallback, useState, useContext, useMemo} from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  TextInput,
  FlatList,
  Alert,
} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {useFocusEffect} from '@react-navigation/native';
import {ThemeContext} from '../theme/ThemeContext';
import AppHeader from '../components/AppHeader';
import {ToastNotification} from '../components/ToastNotification';
import {
  getHistory,
  clearHistory,
  deleteHistoryItem,
} from '../utils/historyStorage';
import {detectQRType, getTypeLabel} from '../utils/qrTypeDetector';

import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function HistoryScreen({navigation}) {
  const {colors} = useContext(ThemeContext);

  const [history, setHistory] = useState([]);
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');

  useFocusEffect(useCallback(() => {
    loadHistoryData();
  }, []));

  const loadHistoryData = async () => {
    const data = await getHistory();
    setHistory(data);
  };

  const handleClearAll = () => {
    Alert.alert(
      'Clear All History',
      'Are you sure you want to delete all scan history? This action cannot be undone.',
      [
        {text: 'Cancel', style: 'cancel'},
        {
          text: 'Clear All',
          style: 'destructive',
          onPress: async () => {
            await clearHistory();
            setHistory([]);
            ToastNotification.success('History cleared');
          },
        },
      ],
    );
  };

  const handleDeleteItem = id => {
    Alert.alert('Delete Item', 'Remove this scan from history?', [
      {text: 'Cancel', style: 'cancel'},
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          await deleteHistoryItem(id);
          loadHistoryData();
          ToastNotification.success('Item deleted');
        },
      },
    ]);
  };

  // Saved scan actions require explicit confirmation in the result screen.
  const openHistoryAction = item => {
    navigation.navigate('Scan', {
      screen: 'ScanResult',
      params: {value: item.value, timestamp: item.createdAt, source: 'history'},
    });
  };

  const filteredHistory = useMemo(() => history.filter(item => {
    const matchText = item.value.toLowerCase().includes(search.toLowerCase());
    const matchType =
      activeFilter === 'All' ||
      (activeFilter === 'Links' && detectQRType(item.value).type === 'url') ||
      (activeFilter === 'UPI' && detectQRType(item.value).type === 'upi') ||
      (activeFilter === 'Text' && detectQRType(item.value).type === 'text');

    return matchText && matchType;
  }), [history, search, activeFilter]);

  const styles = getStyles(colors);

  return (
    <View style={styles.root}>
      <AppHeader
        title="Scan History"
        leftIcon="arrow-back"
        onLeftPress={() => navigation.navigate('Scan')}
        rightIcon="delete-sweep"
        onRightPress={handleClearAll}
      />

      {/* SEARCH BAR */}
      <View style={styles.searchWrap}>
        <MaterialIcons
          name="search"
          size={hp(2.4)}
          color={colors.textSecondary}
        />
        <TextInput
          style={styles.searchInput}
          placeholder="Search history..."
          placeholderTextColor={colors.textSecondary}
          value={search}
          onChangeText={setSearch}
        />
        {search.length > 0 && (
          <Pressable onPress={() => setSearch('')}>
            <MaterialIcons
              name="close"
              size={hp(2)}
              color={colors.textSecondary}
            />
          </Pressable>
        )}
      </View>

      {/* FILTER CHIPS */}
      <View style={styles.filterRow}>
        {['All', 'Links', 'UPI', 'Text'].map(filter => (
          <Pressable
            key={filter}
            style={[
              styles.filterChip,
              activeFilter === filter && styles.filterChipActive,
            ]}
            onPress={() => setActiveFilter(filter)}>
            <Text
              style={[
                styles.filterText,
                activeFilter === filter && styles.filterTextActive,
              ]}>
              {filter}
            </Text>
          </Pressable>
        ))}
        <View style={styles.countBadge}>
          <Text style={styles.countText}>{filteredHistory.length}</Text>
        </View>
      </View>

      {/* HISTORY LIST */}
      {filteredHistory.length === 0 ? (
        <View style={styles.emptyState}>
          <MaterialIcons
            name="history"
            size={hp(10)}
            color={colors.textSecondary}
            style={{opacity: 0.3}}
          />
          <Text style={styles.emptyTitle}>
            {search ? 'No results found' : 'No scan history'}
          </Text>
          <Text style={styles.emptySub}>
            {search
              ? 'Try a different search term'
              : 'Scanned QR codes will appear here'}
          </Text>
        </View>
      ) : (
        <FlatList
          data={filteredHistory}
          keyExtractor={item => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({item}) => (
            <HistoryItem
              item={item}
              colors={colors}
              onPress={() => openHistoryAction(item)}
              onDelete={() => handleDeleteItem(item.id)}
            />
          )}
        />
      )}
    </View>
  );
}

/* HISTORY ITEM COMPONENT */

function HistoryItem({item, colors, onPress, onDelete}) {
  const qrInfo = detectQRType(item.value);
  const timeAgo = getTimeAgo(item.createdAt);
  const actionIcon = getActionIcon(qrInfo.type);

  return (
    <Pressable
      style={{
        backgroundColor: colors.cardDark,
        borderRadius: wp(4),
        padding: wp(2),
        marginBottom: hp(1.5),
        flexDirection: 'row',
        alignItems: 'center',
        gap: wp(3),
        borderWidth: 1,
        borderColor: colors.divider,
      }}
      onPress={onPress}>
      {/* Icon */}
      <View
        style={{
          width: hp(6.5),
          height: hp(6.5),
          borderRadius: wp(3),
          backgroundColor: colors.iconBg,
          alignItems: 'center',
          justifyContent: 'center',
        }}>
        <MaterialIcons
          name={qrInfo.icon || 'qr-code-2'}
          size={hp(3)}
          color={colors.primary}
        />
      </View>

      {/* Content */}
      <View style={{flex: 1, gap: hp(0.4)}}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: wp(2),
          }}>
          <Text
            style={{
              fontSize: rf(1.55),
              fontWeight: '800',
              color: colors.primary,
            }}>
            {getTypeLabel(qrInfo.type)}
          </Text>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: wp(1.2),
              backgroundColor: colors.iconBg,
              paddingHorizontal: wp(2.2),
              paddingVertical: hp(0.4),
              borderRadius: wp(4),
              borderWidth: 1,
              borderColor: colors.divider,
            }}>
            <MaterialIcons
              name={actionIcon}
              size={hp(1.8)}
              color={colors.primary}
            />
            <Text
              style={{
                fontSize: rf(1.1),
                fontWeight: '700',
                color: colors.primary,
              }}>
              {qrInfo.action || 'Open'}
            </Text>
          </View>
        </View>
        <Text
          style={{
            fontSize: rf(1.6),
            color: colors.textPrimary,
            marginBottom: hp(0.4),
            fontWeight: '500',
            lineHeight: hp(2.4),
          }}
          numberOfLines={2}>
          {item.value}
        </Text>
        <Text
          style={{
            fontSize: rf(1.3),
            color: colors.textSecondary,
          }}>
          {timeAgo}
        </Text>
      </View>

      {/* Actions */}
      <View style={{gap: hp(1)}}>
        <Pressable
          style={{
            padding: wp(2),
          }}
          onPress={e => {
            e.stopPropagation();
            onDelete();
          }}>
          <MaterialIcons
            name="delete"
            size={hp(2.6)}
            color={colors.textSecondary}
          />
        </Pressable>
      </View>
    </Pressable>
  );
}

/* UTILITY FUNCTIONS */

function getTimeAgo(timestamp) {
  const now = Date.now();
  const diff = now - timestamp;

  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'Just now';
  if (minutes < 60) return `${minutes}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days === 1) return 'Yesterday';
  if (days < 7) return `${days} days ago`;
  return new Date(timestamp).toLocaleDateString();
}

function getActionIcon(type) {
  if (type === 'upi') return 'account-balance-wallet';
  if (type === 'url') return 'open-in-new';
  if (type === 'email') return 'email';
  if (type === 'phone') return 'phone';
  if (type === 'sms') return 'sms';
  if (type === 'location') return 'location-on';
  if (type === 'text') return 'content-copy';
  if (type === 'wifi') return 'wifi';
  if (type === 'contact') return 'person';
  if (type === 'calendar') return 'event';
  return 'open-in-new';
}

/* STYLES */

const getStyles = colors =>
  StyleSheet.create({
    root: {flex: 1, backgroundColor: colors.backgroundDark},

    searchWrap: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.cardDark,
      marginHorizontal: wp(4),
      marginTop: hp(1.5),
      paddingHorizontal: wp(3.5),
      paddingVertical: hp(0.2),
      borderRadius: wp(3),
      gap: wp(2),
      borderWidth: 1,
      borderColor: colors.divider,
    },

    searchInput: {
      flex: 1,
      fontSize: rf(1.5),
      color: colors.textPrimary,
      fontWeight: '500',
    },

    filterRow: {
      flexDirection: 'row',
      paddingHorizontal: wp(4),
      paddingVertical: hp(1.5),
      gap: wp(2),
      alignItems: 'center',
    },

    filterChip: {
      paddingHorizontal: wp(4),
      paddingVertical: hp(0.8),
      borderRadius: wp(5),
      backgroundColor: colors.cardDark,
      borderWidth: 1.5,
      borderColor: colors.divider,
    },

    filterChipActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },

    filterText: {
      fontSize: rf(1.3),
      fontWeight: '700',
      color: colors.textSecondary,
    },

    filterTextActive: {
      color: '#fff',
    },

    countBadge: {
      marginLeft: 'auto',
      backgroundColor: colors.iconBg,
      paddingHorizontal: wp(2.5),
      paddingVertical: hp(0.5),
      borderRadius: wp(3),
    },

    countText: {
      fontSize: rf(1.2),
      fontWeight: '700',
      color: colors.primary,
    },

    listContent: {
      paddingHorizontal: wp(4),
      paddingBottom: hp(2),
    },

    emptyState: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: wp(8),
    },

    emptyTitle: {
      fontSize: rf(1.9),
      fontWeight: '700',
      color: colors.textPrimary,
      marginTop: hp(1.5),
      marginBottom: hp(0.6),
    },

    emptySub: {
      fontSize: rf(1.4),
      color: colors.textSecondary,
      textAlign: 'center',
    },
  });
