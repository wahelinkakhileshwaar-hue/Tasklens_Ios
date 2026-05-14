import {View, Text, TouchableOpacity, Image} from 'react-native';
import {getStatusBorderColor} from '../utilities/Helpers';
import {useNavigation} from '@react-navigation/native';
import {styles} from '../screens/admin/AllStyles/styles';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {COLORS} from '../utilities/Colors';
import Feather from 'react-native-vector-icons/Feather';
import {ProfilePicture} from '../assets/images';
import {getPunchStatus} from '../utilities/Helpers';
import moment from 'moment';
import {textFonts} from '../utilities/TypoGraphy';

export const EmployeeCard = ({item, dateShow, isMonthly,index}) => {
  const {status, color, backgroundColor} = getPunchStatus(
    item.punch_in,
    item.punch_out,
    item.leave_name,
    item.Holiday,
      item.days
  );
  const navigation = useNavigation();
  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={() => {
        if (item.status === 'A') {
          if (isMonthly) {
            navigation.navigate('EmployeeAttedanceDetails', {item});
          } else {
            navigation.navigate('EditAttendanceEmployee', {item, dateShow});
          }
        }
      }}
      style={[styles.cardContainer]}>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: hp(1),
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: hp(1.5),
            flex: 1,
          }}>
          <View>
            {item.profile_picture ? (
              <Image
                source={{uri: item.profile_picture}}
                style={styles.profileImage}
              />
            ) : (
              <View style={styles.profilePlaceholder}>
                <Text style={styles.initialText}>
                  {item.emp_name.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            {!isMonthly && (
              <View
                style={{
                  backgroundColor: color,
                  height: hp(1.5),
                  width: hp(1.5),
                  borderRadius: hp(5),
                  marginLeft: 'auto',
                  marginTop: -9.5,
                }}
              />
            )}
          </View>
          <View style={{paddingRight: hp(2)}}>
            <Text
              style={[
                styles.nameText,
                {
                  fontSize: textFonts.xs.fontSize,
                },
              ]}>
              {item.emp_name || 'N/A'}
            </Text>
            {/* <Text style={styles.departmentText}>
              {item.status === 'A' ? 'Active' : 'InActive'}
            </Text> */}
          </View>
        </View>
        {isMonthly ? (
          <TouchableOpacity
            style={{
              backgroundColor: COLORS.primaryColor,
              paddingVertical: hp(0.6),
              paddingHorizontal: hp(1.5),
              borderRadius: hp(2),
            }}
            onPress={()=>{
               navigation.navigate('EmployeeAttedanceDetails', {item});
            }}
            >
            <Text
              style={{color: COLORS.white, fontSize: 12,fontFamily:"Poppins-Medium"}}>
              View
            </Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={{
              backgroundColor: backgroundColor,
              paddingHorizontal: 5,
              paddingVertical: 3,
              borderRadius: hp(1),
            }}
            activeOpacity={0.9}
            onPress={() => {
              if (item.status === 'A') {
                navigation.navigate('EditAttendanceEmployee', {item, dateShow});
              }
            }}>
            <Text
              style={[
                styles.statusText,
                {
                  marginBottom: 'auto',
                  color: color,
                  fontSize: 12,
                  marginLeft: 'auto',
                  fontFamily: 'Poppins-SemiBold',
                },
              ]}>
              {status}
            </Text>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                if (item.status === 'A') {
                  navigation.navigate('EditAttendanceEmployee', {
                    item,
                    dateShow,
                  });
                }
              }}
              style={{flexDirection: 'row', alignItems: 'center'}}>
              {/* <Text
              style={[
                styles.statusText,
                {
                  color: COLORS.primaryColor,
                  fontSize: 12,
                  marginLeft: 'auto',
                  fontFamily: 'Poppins-SemiBold',
                },
              ]}>
              View Details
            </Text>
            <Feather
              name="chevrons-right"
              size={18}
              color={COLORS.primaryColor}
            /> */}
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      </View>
      {/* <Text
        style={[
          styles.shiftText,
          {color: 'black', fontFamily: 'Poppins-Medium'},
        ]}>
        {item.punch_in
          ? moment(item.punch_in).format('hh:mm A')
          : 'No Check-In'}{' '}
        --{' '}
        {item.punch_out
          ? moment(item.punch_out).format('hh:mm A')
          : 'No Check-Out'}
      </Text> */}
    </TouchableOpacity>
  );
};
