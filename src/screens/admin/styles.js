import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  constiner: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  headerContiner: {
    position: 'absolute',
    top: hp(7),
    paddingLeft: hp(1.5),
    flexDirection: 'row',
    gap: hp(1),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.lg.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  subTitle: {
    color: COLORS.white,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
  monthlyRecordShowText: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  notificationContniner: {
    height: hp(4),
    width: hp(4),
    borderRadius: hp(15),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: hp(7),
    right: hp(1.5),
  },
  checkInContainer: {
    //  backgroundColor: COLORS.white,
    // borderRadius: hp(0.8),
    //  paddingVertical: hp(0.5),
    // paddingHorizontal: hp(2),
    // marginHorizontal: hp(1.5),
    // marginTop: -hp(10),
    rowGap: hp(2),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
   justifyContent: 'space-around',
  },
  rowFlexContainer: {
    // flexDirection: 'row',
    // alignItems: 'center',
    // alignContent: 'center',
    // gap: hp(1),
  },
  timeTitle: {
    // color: '#0cd0ec',
    color: 'white',
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  clockContiner: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: hp(0.5),
  },
  clockContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    // marginTop: 20,
  },
  box: {
    width: hp(6),
    height: hp(5),
    backgroundColor: '#def6ff',
    // opacity: 0.1,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(0.6),
  },
  activeBox: {
    backgroundColor: '#e4e4e4',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(0.6), // Light green
  },
  timeTexts: {
    fontSize: textFonts.sm.fontSize,
    fontWeight: 'Poppins-Bold',
    color: COLORS.black,
  },
  hrsTitle: {
    marginTop: 'auto',
    fontFamily: 'Poppins-Bold',
    color: COLORS.subTitle,
    // marginLeft: -hp(1.5),
  },
  flexCenter: {
  //  justifyContent: 'center',
    alignItems: 'center',
  },
  infoText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    textAlign: 'right',
  },
  checkInButton: {
    backgroundColor: COLORS.primaryColor,
    borderRadius: hp(0.6),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: hp(5),
    width: hp(20),
    gap: hp(1),
  },
  workingContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(0.8),
    paddingVertical: hp(2),
    paddingHorizontal: hp(2),
    // marginHorizontal: hp(1.5),
  },
  timeSubTile: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  pendingIconContainer: {
    borderRadius: hp(15),
    backgroundColor: '#def6ff',
    //  opacity:0.2,
    justifyContent: 'center',
    alignItems: 'center',
    height: hp(6),
    width: hp(6),
  },
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexrowContains: {
    backgroundColor: COLORS.white,
    paddingVertical: hp(2),
    marginHorizontal: hp(1.5),
    flex: 1,
    borderRadius: hp(0.9),
    paddingHorizontal: hp(2),
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  countShow: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.lg.fontSize,
    color: COLORS.black,
  },
  countTitle: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.sm.fontSize,
    color: COLORS.subTitle,
  },
  image: {
    height: 50,
    width: 50,
    borderRadius: hp(20),
  },
  card: {
    flex: 1,
    borderRadius: hp(1),
    justifyContent: 'center',
    alignItems: 'center',
    height: hp(6),
    width: hp(6),
  },
  title: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  container: {
    rowGap: hp(2),
  },
  searchInput: {
    backgroundColor: COLORS.white,
    // padding: 12,
    paddingHorizontal:hp(1.5),
    paddingVertical: hp(0.3),
    marginHorizontal: 10,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginTop: -hp(17),
    // marginBottom:hp(10),
  },
filterContainer: {
  backgroundColor: COLORS.white,
  justifyContent: 'center',
  alignItems: 'center',
  borderRadius: 6,
  padding: hp(1.5),
},

searchRow: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
},

searchPlaceholderText: {
  color: COLORS.subTitle,
  fontSize: hp(1.8),
  flex: 1,
},


  addContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: hp(1.5),
  },
  containers: {
    flexDirection: 'row',
    alignItems: 'center',
    // paddingHorizontal: hp(1),
    marginBottom: 'auto',
  },
  avatarWrapper: {
    borderWidth: 2,
    borderColor: '#fff',
    borderRadius: hp(5) / 2,
  },
  avatar: {
    width: hp(3),
    height: hp(3),
    borderRadius: hp(5) / 2,
  },

  //   card: {
  //   backgroundColor: '#fff',
  //   padding: hp(1.5),
  //   borderRadius: hp(1),
  //   margin: hp(1),
  //   elevation: 2,
  // },
  // row: {
  //   flexDirection: 'row',
  //   alignItems: 'center',
  // },
  profileImage: {
    width: hp(5.5),
    height: hp(5.5),
    borderRadius: hp(3),
    backgroundColor: '#ddd',
  },
  // name: {
  //   fontSize: 14,
  //   fontWeight: '600',
  //   color: COLORS.black,
  // },
  // leaveType: {
  //   fontSize: 12,
  //   color: COLORS.primaryColor,
  // },
  // date: {
  //   fontSize: 11,
  //   color: COLORS.subTitle,
  //   marginTop: 2,
  // },
  viewBtn: {
    padding: hp(0.5),
    backgroundColor: '#f2fbff',
    borderRadius: hp(1),
  },
  // reason: {
  //   fontSize: 12,
  //   color: COLORS.darkGray,
  //   marginVertical: hp(1),
  // },
  // actionRow: {
  //   flexDirection: 'row',
  //   justifyContent: 'flex-end',
  //   gap: hp(1),
  // },
  // rejectBtn: {
  //   paddingVertical: hp(0.6),
  //   paddingHorizontal: hp(1.8),
  //   backgroundColor: '#ffeaea',
  //   borderRadius: hp(1),
  // },
  // rejectText: {
  //   color: '#ff3d3d',
  //   fontSize: 12,
  //   fontWeight: '600',
  // },
  // approveBtn: {
  //   paddingVertical: hp(0.6),
  //   paddingHorizontal: hp(1.8),
  //   backgroundColor: '#e6fbe6',
  //   borderRadius: hp(1),
  // },
  // approveText: {
  //   color: '#22c55e',
  //   fontSize: 12,
  //   fontWeight: '600',
  // },

  //   containers: {
  //   padding: hp(2),
  // },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.2),
    marginHorizontal: hp(1.5),
    gap: hp(2),
  },
  percentageText: {
    fontSize: hp(2.4),
    fontWeight: 'bold',
    color: '#000',
  },
  statusContainer: {
    flex: 1,
    // justifyContent: 'center',
    gap: hp(0.5),
    // alignItems:'center',
    // backgroundColor:'red',
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
  statusDot: {
    width: wp(4),
    height: wp(4),
    borderRadius: wp(20),
  },
  statusLabel: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.black,

    fontFamily: 'Poppins-SemiBold',
    // color: '#000',
  },

   progressBar: {height: 6, backgroundColor: '#E0E0E0', borderRadius: 4},
  progressFill: {height: 6, backgroundColor: '#4CAF50', borderRadius: 4},
  chartTitle: {fontSize: 15, fontWeight: '600', marginBottom: 10},
  value: {fontSize: 20, fontWeight: '800', marginBottom: 6},
  label: {
    fontSize: 12,
    color: '#444',
    textAlign: 'center',
    marginBottom: 10,
    fontFamily: 'Poppins-Medium',
  },

  progressBackground: {
    height: 6,
    backgroundColor: '#e6e6e6',
    borderRadius: 4,
    overflow: 'hidden',
  },

  icons: {flexDirection: 'row', alignItems: 'center'},

  progressCard: {
    borderRadius: 12,
    padding: 12,
    marginVertical: 16,
    marginHorizontal: 10,
  },
  progressRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  plantrailContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFEC4',
    borderRadius: 8,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginHorizontal: hp(1.5),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 2,
    shadowOffset: {width: 0, height: 1},
  },
});
