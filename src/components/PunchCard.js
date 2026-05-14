import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {COLORS} from '../utilities/Colors';
import moment from 'moment';
import {textFonts} from '../utilities/TypoGraphy';

const PunchCard = ({
  name,
  punchIn,
  punchOut,
  shift,
  onPunchIn,
  onPunchOut,
  status,
}) => {
  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View style={styles.profileCircle}>
          <Text style={styles.profileInitial}>{name?.charAt(0)}</Text>
        </View>
        <View style={{flex: 1, marginLeft: hp(1)}}>
          <Text style={styles.nameText}>{name}</Text>
          <Text style={styles.shiftText}>
            {status?.status === 'A' ? 'Active' : 'InActive'}
          </Text>
        </View>
      </View>

      <View style={styles.detailRow}>
        <View style={{gap: hp(0.5)}}>
          <Text style={styles.label}>Punch In</Text>
          {punchIn ? (
            <Text style={styles.timeText}>
              {moment(punchIn).format('DD MMM, hh:mm A')}
            </Text>
          ) : (
            <TouchableOpacity onPress={onPunchIn} style={styles.actionButton}>
              <Text style={styles.actionText}>Punch-In +</Text>
            </TouchableOpacity>
          )}
        </View>

        <View style={{gap: hp(0.5)}}>
          <Text style={styles.label}>Punch Out</Text>
          {punchOut ? (
            <Text style={styles.timeText}>
              {moment(punchOut).format('DD MMM, hh:mm A')}
            </Text>
          ) : punchIn ? (
            <TouchableOpacity onPress={onPunchOut} style={styles.actionButton}>
              <Text style={styles.actionText}>Punch Out</Text>
            </TouchableOpacity>
          ) : (
            <Text style={[styles.label, {color: COLORS.black}]}>
              No-PunchOut
            </Text>
          )}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: '#fff',
    borderRadius: hp(1),
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(1),
    marginBottom: hp(1),
    elevation: 2,
    marginHorizontal: hp(1.5),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(1),
  },
  profileCircle: {
    width: hp(5),
    height: hp(5),
    borderRadius: hp(5) / 2,
    backgroundColor: COLORS.lightGreenBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profileInitial: {
    fontSize: textFonts.xs.fontSize,
    fontWeight: '600',
    color: COLORS.green,
  },
  nameText: {
    fontSize: textFonts.xs.fontSize,
    fontWeight: '600',
    color: '#000',
  },
  shiftText: {
    fontSize: 12,
    color: COLORS.subTitle,
    marginTop: 2,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: hp(1),
  },
  label: {
    fontSize: textFonts.xs.fontSize,
    fontWeight: '500',
    color: COLORS.darkGray,
    marginBottom: hp(0.5),
  },
  timeText: {
    fontSize: textFonts.xs.fontSize,
    color: '#000',
    fontFamily: 'Poppins-Medium',
  },
  actionButton: {
    backgroundColor: COLORS.primaryColor,
    paddingVertical: hp(0.8),
    paddingHorizontal: hp(1.8),
    borderRadius: hp(1),
  },
  actionText: {
    color: '#fff',
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
});

export default PunchCard;
