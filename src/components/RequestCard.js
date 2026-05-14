import React from 'react';
import { View, Text, Image, TouchableOpacity, StyleSheet } from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import moment from 'moment';
import { COLORS } from '../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../utilities/TypoGraphy';
import { ProfilePicture } from '../assets/images';

const RequestCard = ({
  profilePic,
  employeeName,
  status,
  leaveType,
  fromDate,
  toDate,
  approve_by,
  reason,
  onPress,
  isExpenses,
  amount,
  role,
  rejected_by,
    days,
}) => {
  const renderStatus = status => {
    let color, label;

    switch (status) {
      case 'P':
        color = '#E6B800';
        label = 'Pending';
        break;
      case 'A':
        color = '#28a745';
        label = 'Approved';
        break;
      case 'R':
        color = '#dc3545';
        label = 'Rejected';
        break;
      default:
        color = COLORS.subTitle;
        label = 'Unknown';
    }

    return (
      <Text style={[styless.statusText, { color, marginLeft: 'auto' }]}>
        {label}
      </Text>
    );
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styless.card}
      onPress={() => {
        if (status === 'P') {
          onPress();
        }
      }}
    >
      <View style={styless.row}>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', gap: hp(1) }}
        >
          {profilePic ? (
            <Image source={{ uri: profilePic }} style={styless.profileImage} />
          ) : (
            <Image source={ProfilePicture} style={styless.profileImage} />
          )}
          <View>
            <Text style={styless.employeeName}>{employeeName}</Text>
            <Text style={[styless.countTitle,{fontSize:12}]}>{role}</Text>
          </View>
        </View>
        <View>
          {renderStatus(status)}
          {status === 'P' && (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={onPress}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: 'auto',
                marginLeft: 'auto',
              }}
            >
              <Text style={styless.viewText}>View</Text>
              <Feather
                name={'chevrons-right'}
                size={18}
                color={COLORS.primaryColor}
              />
            </TouchableOpacity>
          )}
          {status === 'A' && (
            <View style={styless.infoBlock}>
              <Text style={styless.value}>{approve_by || 'N/A'}</Text>
            </View>
          )}
          {status === 'R' && (
            <View style={styless.infoBlock}>
              <Text style={styless.value}>{rejected_by || 'N/A'}</Text>
            </View>
          )}
        </View>
      </View>

      <View style={styless.divider} />

      <View style={styless.infoRow}>
        <View style={styless.infoBlock}>
          <Text style={styless.label}>Type</Text>
            <Text style={styless.value}>{days === '0.50' ? `${leaveType} (Half Day)` : leaveType}</Text>
        </View>

        <View style={styless.infoBlock}>
          <Text style={[styless.label, { marginBottom: hp(0.3) }]}>
            {isExpenses ? 'Claim' : 'Leave Duration'}
          </Text>
          {isExpenses ? (
            <Text style={styless.value}>
              {fromDate ? moment(fromDate).format('DD MMM YYYY') : 'N/A'}
            </Text>
          ) : (
            <Text style={styless.value}>
              {fromDate ? moment(fromDate).format('DD MMM YYYY') : 'N/A'} -{' '}
              {toDate ? moment(toDate).format('DD MMM YYYY') : 'N/A'}
            </Text>
          )}
        </View>

        {isExpenses && (
          <View style={[styless.infoBlock, {}]}>
            <Text style={styless.label}>Claim</Text>
            <Text style={styless.value}>₹{amount || 'N/A'}</Text>
          </View>
        )}
      </View>

      <View style={styless.divider} />

      <Text style={styless.value}>
        ReMarks: <Text style={styless.label}>{reason || 'N/A'}</Text>
      </Text>
    </TouchableOpacity>
  );
};
const styless = StyleSheet.create({
  constainer: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  headerContiner: {
    position: 'absolute',
    top: hp(4),
    paddingLeft: hp(1.5),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  checkInContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(0.8),
    paddingVertical: hp(2),
    paddingHorizontal: hp(2),
    marginHorizontal: hp(1.5),
    marginTop: -hp(3),
    rowGap: hp(1.5),
  },
  timeTitle: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexrowCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countTitle: {
    fontFamily: 'Poppins-Light',
    fontSize: textFonts.xs.fontSize,
    color: COLORS.subTitle,
  },
  countShow: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.md.fontSize,
    color: COLORS.black,
  },
  filterContaioner: {
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(1),
    paddingVertical: hp(1),
    paddingHorizontal: hp(2),
  },
  textTitle: {
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.textFonts,
  },
  filterScroll: {
    // marginHorizontal: hp(1.5),
    marginTop: hp(2),
  },
  floatingButton: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: hp(2),
    bottom: hp(4),
    backgroundColor: COLORS.primaryColor,
    padding: hp(2.3),
    borderRadius: hp(15),
  },
  card: {
    backgroundColor: COLORS.white,
    padding: 14,
    marginBottom: 12,
    borderRadius: hp(1),
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    // backgroundColor:'red',
  },
  infoBlock: {
    //  flex: 1,
    gap: hp(0.5),
    // justifyContent:'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    color: '#888',
    // marginBottom: 4,
  },
  value: {
    fontSize:12,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
  },
  statusText: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  viewText: {
    color: COLORS.primaryColor,
    fontSize: textFonts.xs.fontSize,
  },
  divider: {
    borderBottomWidth: 1,
    borderBottomColor: COLORS.subTitle,
    // borderStyle: 'dashed',
    marginVertical: 10,
  },
  profileImage: {
    height: 45,
    width: 45,
    borderRadius: 50,
  },
});

export default RequestCard;
