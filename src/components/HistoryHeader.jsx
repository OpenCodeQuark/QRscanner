import React, {useContext} from 'react';
import {View, Text, StyleSheet, Pressable, SafeAreaView} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {ThemeContext} from '../theme/ThemeContext';

import {
  responsiveHeight as hp,
  responsiveWidth as wp,
  responsiveFontSize as rf,
} from 'react-native-responsive-dimensions';

export default function HistoryHeader({onClear}) {
  const {colors} = useContext(ThemeContext);

  return (
    <SafeAreaView style={{backgroundColor: colors.backgroundDark}}>
      <View style={[styles.header, {borderBottomColor: colors.divider}]}>
        {/* LEFT */}
        <View style={styles.left}>
          <MaterialIcons
            name="qr-code-scanner"
            size={hp(3)}
            color={colors.primary}
          />
          <Text style={[styles.title, {color: colors.textPrimary}]}>
            History
          </Text>
        </View>

        {/* RIGHT */}
        <Pressable onPress={onClear}>
          <Text style={[styles.clear, {color: colors.primary}]}>Clear All</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: wp(4),
    paddingVertical: hp(1.5),
    borderBottomWidth: 1,
  },
  left: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: wp(2),
  },
  title: {
    fontSize: rf(2.2),
    fontWeight: '700',
  },
  clear: {
    fontWeight: '600',
    fontSize: rf(1.8),
  },
});
