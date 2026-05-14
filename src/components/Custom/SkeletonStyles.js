import React from 'react';
import {StyleSheet} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
export const styles = StyleSheet.create({
  container: {paddingBottom: 15, paddingTop: 30},
  headerRow: {flexDirection: 'row', alignItems: 'center', marginBottom: 20},
  avatar: {width: 50, height: 50, borderRadius: 25},
  profileText: {flex: 1},
  name: {width: 150, height: 20, borderRadius: 4, marginBottom: 10},
  role: {width: 120, height: 20, borderRadius: 4},
  bellIcon: {width: 35, height: 35, borderRadius: 50},

  card: {
    borderRadius: 10,
    padding: 10,
    marginBottom: 20,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
  },
  dateRow: {width: '90%', height: 50, borderRadius: 4, marginBottom: 10},
  timer: {
    width: '65%',
    height: 14,
    borderRadius: 4,
    marginBottom: 10,
    // marginTop: hp(0.5),
  },
  buttonRow: {flexDirection: 'row', justifyContent: 'space-between'},
  button: {
    width: '55%',
    height: 40,
    borderRadius: 6,
    marginTop: hp(1),
    marginBottom: hp(1.5),
  },

  workingHours: {
    width: '100%',
    height: 90,
    borderRadius: 10,
    marginBottom: 20,
  },

  activityCard: {
    width: '100%',
    height: 70,
    borderRadius: 10,
    marginBottom: 15,
  },

  container: {
    // padding: 16,
    // backgroundColor: '#fff',
    marginHorizontal: hp(1.5),
  },
  filterRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  tab: {
    width: 80,
    height: 30,
    borderRadius: 10,
  },
  card: {
    marginBottom: 5,
    // padding: 16,
    borderRadius: 10,
    paddingTop: hp(2),
    backgroundColor: COLORS.white,
  },
  title: {
    width: '60%',
    height: 30,
    marginBottom: 10,
  },
  subText: {
    width: '80%',
    height: 15,
    marginBottom: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  labelSmall: {
    width: '30%',
    height: 14,
  },
  statusTag: {
    width: 100,
    height: 14,
    borderRadius: 10,
  },
});
