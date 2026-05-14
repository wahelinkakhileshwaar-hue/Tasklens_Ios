import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {StyleSheet} from 'react-native';

export const styles = StyleSheet.create({
  constiner: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  headerContiner: {
    position: 'absolute',
    top: hp(4),
    paddingLeft: hp(1.5),
    flexDirection: 'row',
    gap: hp(1),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  subTitle: {
    color: COLORS.white,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
  notificationContniner: {
    height: hp(4),
    width: hp(4),
    borderRadius: hp(15),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: hp(4),
    right: hp(1.5),
  },
  checkInContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(2),
    paddingVertical: hp(2),
    paddingHorizontal: hp(2),
    marginHorizontal: hp(1),
   marginTop: -hp(16),
    rowGap: hp(2),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowFlexContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    alignContent: 'center',
    gap: hp(1),
  },
  timeTitle: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  clockContiner: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: hp(0.5),
  },
  clockContainer: {
    flexDirection: 'row',
    alignItems:'center',
    justifyContent:'center',
    marginTop: hp(1),
    // justifyContent: 'space-around',
    // marginTop: 20,
  },
  box: {
    // width: hp(6),
    // height: hp(5),
    // backgroundColor: '#def6ff',
    // opacity: 0.1,
    justifyContent: 'center',
    alignItems: 'center',
    // borderRadius: hp(0.6),
  },
  activeBox: {
    // backgroundColor: '#e4e4e4',
    justifyContent: 'center',
    alignItems: 'center',
    // borderRadius: hp(0.6), // Light green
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
    justifyContent: 'center',
    alignItems: 'center',
    // marginTop:hp(1),
  },
  infoText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    textAlign: 'right',
  },
  checkInButton: {
    backgroundColor: COLORS.primaryColor,
    borderRadius: hp(50),
     flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: hp(4.5),
    width: hp(17),
    gap: hp(1),
  },
  workingContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(0.8),
    paddingVertical: hp(1),
    paddingHorizontal: hp(1),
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
    paddingHorizontal: hp(1.5),
    rowGap: hp(1),
    paddingBottom:hp(0.5),
  },

  cardRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: hp(1),
  },

  cardContainer: {
    flex: 1,
    marginHorizontal: 5,
    backgroundColor: '#F9F9F9',
    borderRadius: 8,
    borderTopWidth: 4,
    paddingHorizontal: hp(1),
    paddingVertical: hp(0.5),
    justifyContent: 'space-between',
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },

  cardTitle: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
  },

  cardCount: {
    fontFamily: 'Poppins-Bold',
    fontSize: textFonts.md.fontSize,
    textAlign: 'right',
    marginTop: 'auto',
  },
});
