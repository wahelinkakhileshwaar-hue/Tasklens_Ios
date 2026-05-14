import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  ScrollView,
  FlatList,
  Platform,
  PermissionsAndroid,
  ActivityIndicator,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import AntDesign from 'react-native-vector-icons/AntDesign';
import moment from 'moment';
import MonthPicker from 'react-native-month-year-picker';
import { cardData } from '../../utilities/DummyData';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import useErrorHandler from '../../hooks/useErrorHandler';
import { useQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../config';
import axios from 'axios';
import { useAppSelector } from '../../store/store';
import Loader from '../../components/Custom/Loader';
import RNFS, { stat } from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import ChatNotes from '../../components/ChatNotes';
import LiveLocationMap from '../../components/LiveLocationMap';
import { dummyPath } from '../../utilities/DummyData';
import { useMutation } from '@tanstack/react-query';
import { apiCallAdmin } from '../../utilities/Helpers';
import DateTimePicker from '@react-native-community/datetimepicker';
import LeadLocationTrack from '../../components/LeadLocationTrack';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import { BaseURL } from '../../config';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';

const EmployeeAttedanceDetails = ({ route }) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const userDetails = route?.params?.item;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [activeTab, setActiveTab] = useState('Attedance');
  const [modalVisibles, setModalVisibles] = useState(false);
  const [date, setDate] = useState(new Date());
  const [liveLocationDate, setLiveLocationDate] = useState({
    selectedDate: new Date(),
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const formatDate = moment(liveLocationDate?.selectedDate).format(
    'YYYY-MM-DD',
  );
  const [view, setView] = useState('Calendar');
  const [show, setShow] = useState(false);
  const showPicker = useCallback(value => setShow(value), []);
  const onValueChange = useCallback(
    (event, newDate) => {
      const selectedDate = newDate || date;
      showPicker(false);
      setDate(selectedDate);
    },
    [date, showPicker],
  );

  const handleDateChange = (event, selectedDate) => {
    if (event?.type === 'set' && selectedDate) {
      setLiveLocationDate(prev => ({
        ...prev,
        selectedDate: selectedDate,
      }));
    }
    setShowDatePicker(false);
  };

  const fetchAttedanceData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/empDetail?month=${moment(date).format(
        'MM',
      )}&year=${moment(date).format('YYYY')}&id=${userDetails?.id}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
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
    data: attendanceData,
  } = useQuery({
    queryKey: ['attendanceData'],
    queryFn: fetchAttedanceData,
    gcTime: 0,
  });
  const empDetails = attendanceData?.monthlyData;
  const rawAttendanceList = empDetails?.List ?? {};
  const attendanceMap = Object.keys(rawAttendanceList).reduce((acc, date) => {
    acc[date] = rawAttendanceList[date].status;
    return acc;
  }, {});
  const dateOfJoin = empDetails?.doj
    ? moment(empDetails.doj, 'YYYY-MM-DD').toDate()
    : new Date();
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);
  useEffect(() => {
    if (date || isFocused) {
      refetch();
    }
  }, [date, isFocused]);

  const fetchLatLongData = async () => {
    const response = await axios.get(
      `${BaseURL}/trackDetail?id=${userDetails?.id}&date=${formatDate}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return response.data;
  };
  const {
    isPending: isPendingLatLong,
    isRefetching: isRefetchingLatLong,
    isError: isErrorLAtLong,
    error: isErrorLatLong,
    refetch: isRefetchLatLong,
    data: LatLongData,
  } = useQuery({
    queryKey: ['LatLongData', formatDate],
    queryFn: fetchLatLongData,
    gcTime: 0,
  });

  const fetchTrackMapData = async () => {
    const response = await axios.get(
      `${BaseURL}/trackMap?id=${userDetails?.id}&date=${formatDate}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return response.data;
  };
  const {
    isPending: isTrackMapPending,
    isRefetching: isTrackMapRefetching,
    isError: isTrackMapError,
    error: trackMapError,
    refetch: trackRefetchMap,
    data: TrackMap,
  } = useQuery({
    queryKey: ['TrackMap', formatDate],
    queryFn: fetchTrackMapData,
    gcTime: 0,
  });

  const convertedPathData = (TrackMap?.TrackDetails || [])
    .filter(
      coord =>
        coord?.lat &&
        coord?.lng &&
        !isNaN(parseFloat(coord.lat)) &&
        !isNaN(parseFloat(coord.lng)),
    )
    .map(coord => ({
      latitude: parseFloat(coord.lat),
      longitude: parseFloat(coord.lng),
      datetime: coord.date_tm,
      type: coord.type,
      subType: coord.sub_type,
      name: coord.name,
    }));

  const userStatus = attendanceData?.monthlyData?.accountStatus;
  const { isPending: isAllMarkPresent, mutate: allMarkPresentMutate } =
    useMutation({
      mutationFn: ({}) =>
        apiCallAdmin(
          '/markPresent',
          {
            id: userDetails?.id,
            month: moment(date).format('MM'),
            year: moment(date).format('YYYY'),
          },
          token,
        ),
      onSuccess: res => {
        refetch();
        setModalVisibles(false);
      },
      onError: error => {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong';
        Toast.show({
          type: 'error',
          text1: `${message}`,
        });
      },
    });

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android' && Platform.Version < 30) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

   const downloadAndOpenPDF = async (pdfUrl, fileName = 'report.pdf') => {
      try {
        if (!pdfUrl) {
          Toast.show({
            type: 'error',
            text1: 'PDF URL is missing.',
          });
          return;
        }
        const encodedUrl = encodeURI(pdfUrl.trim());
        const path =
          Platform.OS === 'ios'
            ? `${RNFS.DocumentDirectoryPath}/${fileName}`
            : Platform.Version >= 30
            ? `${RNFS.DocumentDirectoryPath}/${fileName}`
            : `${RNFS.DownloadDirectoryPath}/${fileName}`;
  
        const result = await RNFS.downloadFile({
          fromUrl: encodedUrl,
          toFile: path,
        }).promise;
  
        if (result.statusCode === 200) {
          Toast.show({
            type: 'success',
            text1: 'Downloaded Successfully',
          });
  
          await FileViewer.open(path, {
            showOpenWithDialog: true,
          });
        } else {
          Toast.show({
            type: 'error',
            text1: 'Download failed.',
          });
        }
      } catch (error) {
        console.log('PDF download error:', error);
  
        Toast.show({
          type: 'error',
          text1: 'Failed to download PDF.',
        });
      }
    };

  const renderAttendanceGrid = () => {
    const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const monthStart = moment(date).startOf('month');
    const monthEnd = moment(date).endOf('month');
    const today = moment();
    const dates = [];
    const startDayIndex = monthStart.isoWeekday();
    for (let i = 1; i < startDayIndex; i++) {
      dates.push(null);
    }
    for (
      let m = monthStart.clone();
      m.isSameOrBefore(monthEnd);
      m.add(1, 'day')
    ) {
      dates.push(m.clone());
    }
    return (
      <View style={{ paddingHorizontal: hp(1), paddingVertical: hp(2) }}>
        <View style={{ flexDirection: 'row' }}>
          {weekDays.map((day, index) => (
            <View
              key={index}
              style={{
                width: '14.28%',
                alignItems: 'center',
                paddingVertical: hp(0.8),
              }}
            >
              <Text
                style={{
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-SemiBold',
                  color: COLORS.subTitle,
                }}
              >
                {day}
              </Text>
            </View>
          ))}
        </View>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
          {dates.map((day, index) => {
            if (!day) {
              return (
                <View
                  key={`empty-${index}`}
                  style={{
                    width: '14.28%',
                    aspectRatio: 1,
                  }}
                />
              );
            }
            const isFuture = day.isAfter(today, 'day');
            const dayKey = day.format('YYYY-MM-DD');
            const isBeforeDOJ = day.isBefore(moment(empDetails?.doj), 'day');
            const status = attendanceMap[dayKey];
            let bgColor = '#f2f2f2';

            // if (isFuture) {
            //   bgColor = '#989898';
            // } else if (status === 'present') {
            //   bgColor = '#5fea58';
            // } else if (status === 'absent') {
            //   bgColor = '#f44739';
            // } else if (status !== 'absent' && status !== 'present') {  // change for holiday
            //   bgColor = '#367AD1';
            // }

            if (isBeforeDOJ) {
              bgColor = '#f2f2f2';
            } else if (isFuture) {
              bgColor = '#989898';
            } else if (status === 'present') {
              bgColor = '#5fea58';
            } else if (status === 'absent') {
              bgColor = '#f44739';
            } else if (status === 'leave') {
              bgColor = '#FFBFE9';
            } else if (status === 'Half Present') {
              bgColor = '#FAFFE0';
            }else if (status === 'Half Absent') {
              bgColor = '#FAFFE0';
            }else if (status === 'Holiday') {
              bgColor = '#5651ad';
            } else if (status === 'week off') {
              bgColor = '#cfd1d0';
            } else if (status !== 'absent' && status !== 'present') {
              bgColor = '#e6e215';
            }

            const isTodayOrFuture = day.isAfter(moment(), 'day');
            // const isSunday = day.isoWeekday() === 7;
            const isDisabled = isBeforeDOJ || isTodayOrFuture;
            return (
              <TouchableOpacity
                key={dayKey}
                disabled={isDisabled || userStatus === 'I'}
                onPress={() => {
                  // if (isDisabled) return;
                  const selectedDate = day.format('YYYY-MM-DD');
                  navigation.navigate('EditAttendanceEmployee', {
                    item: userDetails,
                    dateShow: selectedDate,
                  });
                }}
                activeOpacity={isFuture ? 1 : 0.7}
                style={{
                  width: '14.28%',
                  aspectRatio: 1,
                  marginBottom: hp(1),
                  alignItems: 'center',
                  justifyContent: 'center',
                  backgroundColor: bgColor,
                  borderWidth: 0,
                  borderColor: COLORS.white,
                  paddingVertical: hp(1.5),
                  opacity: isFuture ? 0.5 : 1,
                }}
              >
                <Text
                  style={{
                    color: isFuture ? '#000' : COLORS.black,
                    fontSize: textFonts.sm.fontSize,
                    fontFamily: 'Poppins-SemiBold',
                  }}
                >
                  {day.date()}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>
    );
  };

  const renderAttendanceListView = () => {
    const monthStart = moment(date).startOf('month');
    const monthEnd = moment(date).endOf('month');
    const today = moment();
    const todayKey = today.format('YYYY-MM-DD');
    const selectedMonthKey = moment(date).format('YYYY-MM');
    const currentMonthKey = today.format('YYYY-MM');
    const days = [];
    for (
      let m = monthStart.clone();
      m.isSameOrBefore(monthEnd);
      m.add(1, 'day')
    ) {
      if (selectedMonthKey === currentMonthKey && m.isAfter(today, 'day')) {
        continue;
      }
      if (m.isAfter(today, 'day') && selectedMonthKey > currentMonthKey) {
        continue;
      }
      days.push(m.clone());
    }
    const sortedDays = days.sort((a, b) => b.diff(a));
    return (
      <View style={{ paddingHorizontal: hp(1), paddingVertical: hp(1) }}>
        {sortedDays.map((day, index) => {
          const dayKey = day.format('YYYY-MM-DD');
          const isToday = dayKey === todayKey;
          const attendance = empDetails?.List[dayKey];
          const status = attendance?.status || '-';
          const firstIn = attendance?.firstIn || '-';
          const lastOut = attendance?.lastOut || '-';
          const statusText =
            status === '-'
              ? 'No Data'
              : status.charAt(0).toUpperCase() + status.slice(1);
          const statusColor =
            status === 'present'
              ? COLORS.lightGreenBg
              : status === 'absent'
              ? COLORS.lightRedBg
              : status === 'leave'
              ? '#FFEDFA'
              : status === 'Half Present'
              ? '#fdfff0'
              : status === 'week off'
              ? '#f2f2f2'
              : status === 'Holiday'
              ? '#5651ad'
              : status === 'Half Absent'
              ? '#fff9e0'
              : '#E0E6FF';

          const textStatusColor =
            status === 'present'
              ? COLORS.green
              : status === 'absent'
              ? COLORS.errorTextColor
              : status === 'leave'
              ? '#F55FCB'
              : status === 'Half Present'
              ? '#c4d95b'
              : status === 'week off'
              ? '#c9c9c9'
              : status === 'Holiday'
              ? '#7d5bd9'
              : status === 'Half Absent'
              ? '#e5c441'
              : 'blue';

          const isBeforeDOJ = day.isBefore(moment(empDetails?.doj), 'day');
          const isTodayOrFuture = day.isAfter(moment(), 'day');
          const isDisabled = isBeforeDOJ || isTodayOrFuture;
          return (
            <TouchableOpacity
              disabled={isDisabled || userStatus === 'I'}
              onPress={() => {
                if (isDisabled) return;
                const selectedDate = day.format('YYYY-MM-DD');
                navigation.navigate('EditAttendanceEmployee', {
                  item: userDetails,
                  dateShow: selectedDate,
                });
              }}
              key={dayKey}
              style={{
                paddingVertical: hp(1.5),
                paddingHorizontal: hp(0.5),
                backgroundColor: isToday ? '#f9fcff' : 'transparent',
                borderBottomWidth: 0.5,
                borderColor: '#f3f3f3',
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <Text
                style={{
                  flex: 1,
                  fontSize: textFonts.sm.fontSize,
                  fontFamily: 'Poppins-SemiBold',
                  color: COLORS.black,
                }}
              >
                {day.format('D')}
                {'\n'}
                <Text
                  style={{
                    color: COLORS.subTitle,
                    fontSize: textFonts.xs.fontSize,
                    fontFamily: 'Poppins-Medium',
                  }}
                >
                  {day.format('MMM')}
                </Text>
              </Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Regular',
                  color: COLORS.subTitle,
                }}
              >
                {firstIn}
              </Text>
              <Text
                style={{
                  flex: 1,
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Regular',
                  color: COLORS.subTitle,
                }}
              >
                {lastOut}
              </Text>
              <Text
                style={{
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Medium',
                  color: status === '-' ? 'transparent' : textStatusColor,
                  textAlign: 'right',
                  backgroundColor: status === '-' ? 'transparent' : statusColor,
                  paddingHorizontal: hp(1.5),
                  paddingVertical: hp(0.2),
                  borderRadius: 50,
                }}
              >
                {statusText}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`${userDetails?.emp_name}`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <TouchableOpacity
        style={{
          gap: hp(0.3),
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          borderRadius: hp(5),
          paddingVertical: hp(1.5),
          paddingHorizontal: hp(2),
          position: 'absolute',
          top: hp(7),
          right: 1,
        }}
        activeOpacity={0.9}
        onPress={() => {
          navigation.navigate('EmployeeProfileDetails', {
            item: userDetails,
            status: userStatus,
          });
        }}
      >
        <Feather name="edit-3" size={14} color={COLORS.white} />
        <Text
          style={{
            fontFamily: 'Poppins-SemiBold',
            fontSize: textFonts.xs.fontSize,
            color: COLORS.white,
          }}
        >
          Edit
        </Text>
      </TouchableOpacity>

      {isPending && !empDetails ? (
        <Loader isLoading={isPending} />
      ) : (
        <>
          <View style={styles.tabContainer}>
            <TouchableOpacity
              activeOpacity={0.9}
              style={[
                styles.tabItem,
                activeTab === 'Attedance' && styles.activeTabItem,
              ]}
              onPress={() => setActiveTab('Attedance')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'Attedance' && styles.activeTabText,
                ]}
              >
                Attedance
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              style={[
                styles.tabItem,
                activeTab === 'LeadsTrack' && styles.activeTabItem,
              ]}
              onPress={() => {
                setActiveTab('LeadsTrack');
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'LeadsTrack' && styles.activeTabText,
                ]}
              >
                Track
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.9}
              style={[
                styles.tabItem,
                activeTab === 'Notes' && styles.activeTabItem,
              ]}
              onPress={() => {
                setActiveTab('Notes');
              }}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'Notes' && styles.activeTabText,
                ]}
              >
                Notes
              </Text>
            </TouchableOpacity>
          </View>
          {show && (
            <MonthPicker
              onChange={onValueChange}
              value={date}
              minimumDate={new Date(2020, 1)}
              maximumDate={new Date()}
            />
          )}
          {userStatus === 'I' && (
            <View
              style={[
                styles.attedanceDateContainer,
                { backgroundColor: COLORS.lightRedBg, paddingVertical: hp(1) },
              ]}
            >
              <Text
                style={{
                  fontSize: 14,
                  color: '#d32f2f',
                  textAlign: 'center',
                  fontFamily: 'Poppins-Medium',
                }}
              >
                This user account is inactive and cannot be accessed.
              </Text>
            </View>
          )}
          {activeTab === 'Attedance' && (
            <View>
              {userStatus === 'A' && (
                <View style={styles.attedanceDateContainer}>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 5,
                    }}
                  >
                    <Feather name="info" size={22} color={COLORS.yellow} />
                    <Text style={styles.attedanceText}>Attedance For</Text>
                  </View>
                  {view === 'LiveLocation' ? (
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setShowDatePicker(true);
                      }}
                      style={styles.dateTimePicker}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text
                        style={[
                          styles.title,
                          { fontFamily: 'Poppins-Medium', fontSize: 12 },
                        ]}
                      >
                        {formatDate}
                      </Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      onPress={() => showPicker(true)}
                      style={styles.dateTimePicker}
                    >
                      <FontAwesome5
                        name={'calendar-alt'}
                        size={12}
                        color={COLORS.black}
                      />
                      <Text
                        style={{
                          color: COLORS.black,
                          fontSize: textFonts.xs.fontSize,
                          fontFamily: 'Poppins-MEdium',
                        }}
                      >
                        {moment(date).format('MMM-YYYY')}
                      </Text>
                      <Entypo
                        name={'chevron-down'}
                        size={18}
                        color={COLORS.black}
                      />
                    </TouchableOpacity>
                  )}
                </View>
              )}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  paddingVertical: hp(1.5),
                }}
              >
                <TouchableOpacity
                  disabled={userStatus === 'I'}
                  activeOpacity={0.9}
                  onPress={() => {
                    setView('Calendar');
                    setModalVisibles(true);
                  }}
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: hp(1),
                    flex: 1,
                  }}
                >
                  <Feather name={'user-check'} size={20} color={'#339dbf'} />
                  <Text style={styles.tabTitle}>Mark All Present</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={userStatus === 'I'}
                  activeOpacity={0.9}
                  onPress={() => {
                    setView('LiveLocation');
                  }}
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: hp(1),
                    flex: 1,
                  }}
                >
                  <MaterialIcons
                    name={'my-location'}
                    size={20}
                    color={'#339dbf'}
                  />
                  <Text style={styles.tabTitle}>Live Location</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  disabled={userStatus === 'I'}
                  onPress={() => {
                    setView(prev =>
                      prev === 'Calendar' ? 'List' : 'Calendar',
                    );
                  }}
                  style={{
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: hp(1),
                    flex: 1,
                  }}
                >
                  <Feather
                    name={view === 'Calendar' ? 'list' : 'calendar'}
                    size={20}
                    color={'#339dbf'}
                  />
                  <Text style={[styles.tabTitle, { color: '#339dbf' }]}>
                    {view === 'Calendar' ? 'List View' : 'Calendar View'}
                  </Text>
                </TouchableOpacity>
              </View>
              <View style={styles.dashline} />
              <View>
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{
                    paddingVertical: hp(1.5),
                    paddingHorizontal: hp(1.5),
                  }}
                >
                  <View
                    style={{
                      gap: hp(1),
                      backgroundColor: COLORS.lightGreenBg,
                      paddingHorizontal: hp(1),
                      paddingVertical: hp(1),
                      borderLeftWidth: 2,
                      borderLeftColor: COLORS.green,
                    }}
                  >
                    <Text style={styles.subTitle}>{'Present'}</Text>
                    <Text style={styles.title}>{empDetails?.present}</Text>
                  </View>
                  <View
                    style={{
                      gap: hp(1),
                      backgroundColor: COLORS.lightRedBg,
                      paddingHorizontal: hp(1),
                      paddingVertical: hp(1),
                      borderLeftWidth: 2,
                      borderLeftColor: COLORS.errorTextColor,
                    }}
                  >
                    <Text style={styles.subTitle}>{'Absent'}</Text>
                    <Text style={styles.title}>{empDetails?.absent}</Text>
                  </View>
                  <View
                    style={{
                      gap: hp(1),
                      backgroundColor: '#fdffed',
                      paddingHorizontal: hp(1),
                      paddingVertical: hp(1),
                      borderLeftWidth: 2,
                      borderLeftColor: COLORS.yellow,
                    }}
                  >
                    <Text style={styles.subTitle}>{'Half Day'}</Text>
                    <Text style={styles.title}>{empDetails?.halfDay}</Text>
                  </View>
                  <View
                    style={{
                      gap: hp(1),
                      backgroundColor: '#fbedff',
                      paddingHorizontal: hp(1),
                      paddingVertical: hp(1),
                      borderLeftWidth: 2,
                      borderLeftColor: '#d557fb',
                    }}
                  >
                    <Text style={styles.subTitle}>{'Paid Leave'}</Text>
                    <Text style={styles.title}>{empDetails?.paidLeave}</Text>
                  </View>
                  <View
                    style={{
                      gap: hp(1),
                      backgroundColor: '#f3f3f3',
                      paddingHorizontal: hp(1),
                      paddingVertical: hp(1),
                      borderLeftWidth: 2,
                      borderLeftColor: '#c3c3c3',
                    }}
                  >
                    <Text style={styles.subTitle}>{'Week Off'}</Text>
                    <Text style={styles.title}>{empDetails?.weekOf}</Text>
                  </View>
                   <View
                    style={{
                      gap: hp(1),
                      backgroundColor: '#eae0ff',
                      paddingHorizontal: hp(1),
                      paddingVertical: hp(1),
                      borderLeftWidth: 2,
                      borderLeftColor: '#7d5bd9',
                    }}
                  >
                    <Text style={styles.subTitle}>{'Holiday'}</Text>
                    <Text style={styles.title}>{empDetails?.holiday || 0}</Text>
                  </View>
                </ScrollView>
              </View>
              <View style={styles.dashline} />
              <ScrollView showsVerticalScrollIndicator={false}>
                {view === 'Calendar' && renderAttendanceGrid()}
              </ScrollView>

              {view === 'List' && (
                <>
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'space-between',
                      borderBottomWidth: 1,
                      borderColor: '#ccc',
                      paddingBottom: hp(1),
                      marginVertical: hp(1.5),
                      marginHorizontal: hp(1.5),
                    }}
                  >
                    <Text
                      style={{
                        flex: 1,
                        fontSize: textFonts.sm.fontSize,
                        fontFamily: 'Poppins-SemiBold',
                        color: COLORS.black,
                      }}
                    >
                      Date
                    </Text>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: textFonts.sm.fontSize,
                        fontFamily: 'Poppins-SemiBold',
                        color: COLORS.black,
                      }}
                    >
                      First In
                    </Text>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: textFonts.sm.fontSize,
                        fontFamily: 'Poppins-SemiBold',
                        color: COLORS.black,
                      }}
                    >
                      Last Out
                    </Text>
                    <Text
                      style={{
                        flex: 1,
                        fontSize: textFonts.sm.fontSize,
                        fontFamily: 'Poppins-SemiBold',
                        color: COLORS.black,
                        textAlign: 'right',
                      }}
                    >
                      Status
                    </Text>
                  </View>
                  <ScrollView
                    showsVerticalScrollIndicator={false}
                    contentContainerStyle={{ paddingBottom: hp(62) }}
                  >
                    {renderAttendanceListView()}
                  </ScrollView>
                </>
              )}

              {view === 'LiveLocation' ? (
                <LiveLocationMap pathData={convertedPathData} />
              ) : (
                <Text
                  style={{
                    color: 'black',
                    fontSize: 16,
                    textAlign: 'center',
                    marginTop: hp(4),
                  }}
                >
                  Live location is currently unavailable {'\n'} due to an issue.
                </Text>
              )}

              {showDatePicker && (
                <DateTimePickerModal
                  visible={showDatePicker}
                  onClose={() => setShowDatePicker(false)}
                  selectedDate={liveLocationDate.selectedDate || new Date()}
                  onChange={handleDateChange}
                  maximumDate={new Date()}
                  minimumDate={dateOfJoin}
                />
              )}
            </View>
          )}
          {activeTab === 'Attedance' &&
          (view === 'Calendar' || view === 'List') && (
              <View
                style={{
                  backgroundColor: 'white',
                  paddingVertical: hp(1.5),
                  position: 'absolute',
                  right: 0,
                  left: 0,
                  bottom: 0,
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.8}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                    borderRadius: hp(3),
                    justifyContent: 'center',
                    alignItems: 'center',
                    marginHorizontal: hp(1),
                    paddingVertical: hp(1.5),
                    backgroundColor: COLORS.primaryColor,
                    opacity: userStatus === 'I' && 0.7,
                    marginBottom: hp(2),
                  }}
                  disabled={userStatus === 'I'}
                  onPress={() => {
                    downloadAndOpenPDF(
                      empDetails?.pdf_url,
                      'employee_attendance.pdf',
                    );
                  }}
                >
                  <Feather name={'download'} size={20} color={'white'} />
                  <Text
                    style={[
                      styles.tabTitle,
                      { fontFamily: 'Poppins-SemiBold', color: COLORS.white },
                    ]}
                  >
                    Download Report
                  </Text>
                </TouchableOpacity>
              </View>
          )}
          {activeTab === 'Notes' && (
            <ChatNotes userDetails={userDetails} userStatus={userStatus} />
          )}
          {activeTab === 'LeadsTrack' && (
            <LeadLocationTrack
              dateOfJoin={dateOfJoin}
              EmpId={userDetails?.id}
            />
          )}
        </>
      )}

      {modalVisibles && (
        <ConfirmationModal
          visible={modalVisibles}
          title="Confirm All Present"
          subtitle="Are you sure you want to mark all present?"
          confirmText="All Present"
          cancelText="Cancel"
          onConfirm={() => {
            allMarkPresentMutate({});
          }}
          onCancel={() => {
            setModalVisibles(false);
          }}
          isLoading={isAllMarkPresent}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5feff',
  },
  tabItem: {
    flex: 1,
    paddingTop: hp(2),
    paddingBottom: hp(1.8),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabItem: {
    borderBottomColor: '#17b2ce',
  },
  tabText: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
  },
  activeTabText: {
    color: '#17b2ce',
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  attedanceDateContainer: {
    backgroundColor: '#fffeed',
    paddingHorizontal: hp(2),
    paddingVertical: hp(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: hp(1.5),
  },
  attedanceText: {
    color: COLORS.yellow,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.sm.fontSize,
  },
  tabTitle: {
    color: '#339dbf',
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  dashline: {
    height: 1,
    backgroundColor: '#f1f1f1',
    marginHorizontal: hp(1),
  },
  title: {
    color: COLORS.black,
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.sm.fontSize,
  },
  subTitle: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  dateTimePicker: {
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: hp(20),
    paddingHorizontal: hp(2.5),
    paddingVertical: hp(1),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
});
export default EmployeeAttedanceDetails;
