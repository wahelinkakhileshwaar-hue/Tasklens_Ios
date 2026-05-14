import React, {useState, useEffect} from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
} from 'react-native';
import {COLORS} from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import {textFonts} from '../../../utilities/TypoGraphy';
import moment from 'moment';
import RNPickerSelect from 'react-native-picker-select';
import {NoData} from '../../../components/Custom/NoData';
import axios from 'axios';
import {BaseURL} from '../../../config';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../../../store/store';
import {useQuery} from '@tanstack/react-query';
import Loader from '../../../components/Custom/Loader';
import SelectCustomDropdown from '../../../components/Custom/SelectCustomDropdown';
import Entypo from 'react-native-vector-icons/Entypo';

const AttendanceHistory = ({route}) => {
  const navigation = useNavigation();
  const isAttendances = route?.params?.isAttendance;
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const currentYear = moment().year();
  const currentMonthIndex = moment().month();
  const [selectedYear, setSelectedYear] = useState(moment().format('YYYY'));
  const [selectedMonth, setSelectedMonth] = useState(
    (currentMonthIndex + 1).toString().padStart(2, '0'),
  );
  const [monthOptions, setMonthOptions] = useState([]);

  useEffect(() => {
    if (parseInt(selectedYear) === currentYear) {
      setSelectedMonth((currentMonthIndex + 1).toString().padStart(2, '0'));
    } else {
      setSelectedMonth('01');
    }
  }, [selectedYear, currentYear, currentMonthIndex]);

  useEffect(() => {
    const limit =
      parseInt(selectedYear) === currentYear ? currentMonthIndex + 1 : 12;
    const months = moment
      .months()
      .slice(0, limit)
      .map((month, index) => ({
        label: month,
        value: (index + 1).toString().padStart(2, '0'),
      }))
      .reverse();
    setMonthOptions(months);
  }, [selectedYear]);

  const yearOptions = Array.from({length: 5}, (_, i) => {
    const year = currentYear - i;
    return {
      label: year.toString(),
      value: year.toString(),
    };
  });
  const fetchAttendanceHistoryData = async () => {
    const response = await axios.get(
      `${BaseURL}/empattendHistory?month=${selectedMonth}&year=${selectedYear}&filter=${
        isAttendances || ''
      }`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: attendanceHistoryData,
  } = useQuery({
    queryKey: [
      'attendanceHistoryData',
      selectedMonth,
      selectedYear,
      isAttendances,
    ],
    queryFn: fetchAttendanceHistoryData,
    gcTime: 0,
    // enabled:false,
  });
  const errorHandler = useErrorHandler();

  // console.log(attendanceHistoryData?.joiningDate,'attendanceHistoryData');

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (selectedMonth || selectedYear) {
      refetch();
    }
  }, [selectedMonth, selectedYear]);

  const renderAttendanceCard = item => {

    const isPresent = item?.flag === 'P';
    const holiday = item?.flag === 'H';
    // const holiday = 'H';
    const borderColor = isPresent
      ? COLORS.green
      : holiday
      ? COLORS.yellow
      : COLORS.red;
    const bgColor = isPresent
      ? COLORS.lightGreenBg
      : holiday
      ? '#FDFFE3'
      : COLORS.lightRedBg;
    const textColor = isPresent
      ? COLORS.green
      : holiday
      ? COLORS.yellow
      : COLORS.red;
    const dayStr = item?.date
      ? moment(item.date, 'DD MMM, YYYY', true).isValid()
        ? moment(item.date, 'DD MMM, YYYY').format('DD')
        : '--'
      : '--';
    const monthStr = item?.date
      ? moment(item?.date, 'MMM').format('MMM')
      : '--';
    const checkInStr = item?.punch_in
      ? moment(item.punch_in, 'hh:mm:ss A').format('hh:mm A')
      : '--:--';
    const checkOutStr = item?.punch_out
      ? moment(item.punch_out, 'hh:mm:ss A').format('hh:mm A')
      : '--:--';

    let totalWorkingHours = '--:--';
    if (item?.punch_in && item?.punch_out) {
      const checkIn = moment(item.punch_in, 'hh:mm:ss A');
      const checkOut = moment(item.punch_out, 'hh:mm:ss A');
      const duration = moment.duration(checkOut.diff(checkIn));
      const hours = Math.floor(duration.asHours());
      const minutes = duration.minutes();
      totalWorkingHours = `${hours.toString().padStart(2, '0')}:${minutes
        .toString()
        .padStart(2, '0')}`;
    }

    return (
      <View
        key={item?.date}
        style={[
          styles.card,
          {
            flexDirection: 'row',
            alignItems: 'center',
            // paddingHorizontal: hp(1),
            paddingVertical: hp(1),
          },
        ]}>
        {/* Date */}
        <View
          style={[
            styles.dateBox,
            {
              // flex: 0.4,
              alignItems: 'center', // for holidays
              borderColor,
              backgroundColor: bgColor,
              paddingVertical: hp(0.5),
              borderRadius: hp(0.9),
              width: hp(5),
            },
          ]}>
          <Text
            style={[
              styles.dateBoxText,
              {
                color: textColor,
                fontWeight: 'bold',
                fontSize: textFonts.md.fontSize,
              },
            ]}>
            {dayStr}
          </Text>
          <Text style={{color: textColor, fontSize: 11, marginTop: -2}}>
            {monthStr}
          </Text>
        </View>

        {holiday && checkInStr === '--:--' ? (
          <View style={{flex: 1, marginLeft: hp(1)}}>
            <Text
              style={{
                color: COLORS.yellow,
                fontFamily: 'Poppins-Medium',
                fontSize: textFonts.xs.fontSize,
              }}>
              {item?.status}
            </Text>
          </View>
        ) : (
          <>
            {/* Check-In */}
            <Text
              style={[
                styles.value,
                {
                  flex: 1,
                  textAlign: 'center',
                  color: checkInStr === '--:--' ? '#CFCFCF' : COLORS.black,
                },
              ]}>
              {checkInStr}
            </Text>

            {/* Check-Out */}
            <Text
              style={[
                styles.value,
                {
                  flex: 1,
                  textAlign: 'center',
                  color: checkOutStr === '--:--' ? '#CFCFCF' : COLORS.black,
                },
              ]}>
              {checkOutStr}
            </Text>

            {/* Working Hours */}
            <Text
              style={[
                styles.value,
                {
                  flex: 1,
                  textAlign: 'center',
                  color:
                    totalWorkingHours === '--:--' ? '#CFCFCF' : COLORS.black,
                },
              ]}>
              {totalWorkingHours}
            </Text>
          </>
        )}

        {isPresent && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              // navigation.navigate('LocationTracking', {
              //   selectedDate: item?.date,
              // });
              navigation.navigate('CustomerLocationTrack', {
                joiningDate: attendanceHistoryData?.joiningDate,
                presentDate:item?.date,
              });
            }}
            style={{
              padding: hp(1),
              borderRadius: hp(50),
              backgroundColor: '#F2FDFF',
            }}>
            <Entypo name="location" size={14} color={COLORS.primaryColor} />
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Attendance History'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View
        style={{
          position: 'absolute',
          top: hp(7),
          right: 6,
        }}>
        <SelectCustomDropdown
          data={yearOptions || []}
          selectedValue={selectedYear}
          onSelect={value => {
            setSelectedYear(value?.value);
          }}
          placeholder="Select Month Type"
          isYear={true}
        />
      </View>

      <View style={{marginTop: 12, marginBottom: 12}}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{paddingHorizontal: 10}}>
          {monthOptions.map(month => (
            <TouchableOpacity
              key={month.value}
              onPress={() => setSelectedMonth(month.value)}
              style={{
                paddingVertical: 8,
                paddingHorizontal: 16,
                marginRight: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
                backgroundColor:
                  selectedMonth === month.value ? COLORS.primaryColor : 'white',
              }}>
              <Text
                style={{
                  color:
                    selectedMonth === month.value
                      ? 'white'
                      : COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                }}>
                {month.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {isPending && <Loader isLoading={isPending} />}

      {!isPending && attendanceHistoryData?.dataList?.length >= 0 && (
        <View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: '#EDEDED',
              paddingVertical: hp(1.5),
            }}>
            <Text style={[styles.headerStyle, {flex: 0.5}]}>Date</Text>
            <Text style={styles.headerStyle}>Check-In</Text>
            <Text style={styles.headerStyle}>Check-Out</Text>
            <Text style={styles.headerStyle}>Working-Hr's</Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingBottom: hp(28),
              // paddingTop: hp(1),
            }}>
            {attendanceHistoryData?.dataList.length > 0 &&
              attendanceHistoryData?.dataList.map(renderAttendanceCard)}
          </ScrollView>
        </View>
      )}

      {!isPending && attendanceHistoryData?.dataList?.length === 0 && (
        <View style={{}}>
          <NoData title={'No Data Here'} subTitle={'No Attendance Histroy'} />
        </View>
      )}
    </View>
  );
};

export default AttendanceHistory;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  filterContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: hp(1),
    marginTop: hp(1),
    gap: hp(1.5),
  },
  pickerWrapper: {
    flex: 1,
  },
  filterLabel: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
    marginBottom: hp(0.5),
  },
  pickerText: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Bold',
    color: COLORS.black,
    backgroundColor: COLORS.white,
    borderRadius: hp(0.4),
  },
  card: {
    backgroundColor: COLORS.white,
    marginHorizontal: hp(1.5),
    // padding: hp(1),
    paddingVertical: hp(1.5),
    // paddingBottom:hp(10),
    borderRadius: hp(0.6),
    // marginVertical: hp(0.5),
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    borderBottomWidth: 0.5,
    borderBottomColor: '#E3E3E3',
    // elevation: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  dateText: {
    fontSize: textFonts.md.fontSize,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.primaryTextColor,
    marginBottom: hp(1),
  },
  row: {
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: hp(0.3),
  },
  label: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Regular',
    color: '#2f2f2f',
  },
  value: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.primaryTextColor,
  },
  noDataText: {
    textAlign: 'center',
    fontSize: textFonts.md.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.secondaryTextColor,
    marginTop: hp(3),
  },
  dateBoxText: {
    fontSize: textFonts.xs.fontSize,
    // fontFamily: 'Poppins-Medium',
  },
  absentText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  headerStyle: {
    flex: 1,
    textAlign: 'center',
    color: COLORS.black,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
  },
});
