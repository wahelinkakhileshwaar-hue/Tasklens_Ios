import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  Modal,
  ScrollView,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { COLORS } from '../../utilities/Colors';
import moment from 'moment';
import { textFonts } from '../../utilities/TypoGraphy';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { attendanceOptions } from '../../utilities/DummyData';
import { useQuery } from '@tanstack/react-query';
import useErrorHandler from '../../hooks/useErrorHandler';
import axios from 'axios';
import { BaseURLAdmin } from '../../config';
import { useAppSelector } from '../../store/store';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Button from '../../components/Custom/Button';
import { shiftOptions } from '../../utilities/DummyData';
import FilterPunchModal from '../../components/Custom/FilterPunchModel';
import PunchCard from '../../components/PunchCard';
import { apiCallAdmin } from '../../utilities/Helpers';
import { useMutation } from '@tanstack/react-query';
import Loader from '../../components/Custom/Loader';
import { NoData } from '../../components/Custom/NoData';
import LiveLocationMap from '../../components/LiveLocationMap';
import { dummyPath } from '../../utilities/DummyData';
import DateTimePicker from '@react-native-community/datetimepicker';
import { BaseURL } from '../../config';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';

const EditAttendanceEmployee = ({ route }) => {
  const userInfo = route?.params?.item;
  const navigation = useNavigation();
  const [selectedStatus, setSelectedStatus] = useState('0');
   const [isHalfDay, setIsHalfDay] = useState(false);
  const [selectedLeaveStatus, setSelectedLeaveStatus] = useState(null);
  const dateShow = route?.params?.dateShow;
  const formatedDateShow = moment(dateShow).format('DD MMM YYYY');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const isFocused = useIsFocused();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [dateTimePicker, setDateTimePicker] = useState(null);
  const locationDate = dateTimePicker
    ? moment(dateTimePicker).format('YYYY-MM-DD')
    : '';

  const fetchEmployeeInfoData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/empInfo?Id=${userInfo?.id}&date=${
        locationDate ? locationDate : dateShow
      }`,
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
    data: leaveTypeData,
  } = useQuery({
    queryKey: ['leaveTypeData', dateTimePicker],
    queryFn: fetchEmployeeInfoData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);
  const checkInTime = leaveTypeData?.empstatus[0]?.punch_in;

  const fetchTrackDetailData = async () => {
    const response = await axios.get(
      `${BaseURL}/trackDetail?id=${userInfo?.id}&date=${
        locationDate ? locationDate : dateShow
      }`,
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
    isPending: isTrackPending,
    isRefetching: isTrackRefetching,
    isError: isTrackError,
    error: trackError,
    refetch: trackRefetch,
    data: TrackData,
  } = useQuery({
    queryKey: ['TrackData', dateTimePicker],
    queryFn: fetchTrackDetailData,
    gcTime: 0,
  });

    const fetchTrackMapData = async () => {
    const response = await axios.get(
      `${BaseURL}/trackMap?id=${userInfo?.id}&date=${
        locationDate ? locationDate : dateShow
      }`,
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
    queryKey: ['TrackMap', dateTimePicker],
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

  const { isPending: isCheckInStatus, mutate: checkInMutate } = useMutation({
    mutationFn: ({ shift, time, latitude, longitude }) =>
      apiCallAdmin(
        '/checkin',
        {
          Id: userInfo?.id,
          date: locationDate ? locationDate : dateShow,
          shift: shift,
          time: moment(time).format('HH:mm:ss'),
          latitude,
          longitude,
        },
        token,
      ),
    onSuccess: res => {
      setIsModalOpen(false);
      refetch();
      trackRefetch();
      trackRefetchMap();
      setSelectedLeaveStatus(null);
       setIsHalfDay(false);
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
      setIsModalOpen(false);
    },
  });

  const { isPending: isCheckOutStatus, mutate: checkOutMutate } = useMutation({
    mutationFn: ({ shift, time, latitude, longitude }) =>
      apiCallAdmin(
        '/checkout',
        {
          Id: userInfo?.id,
          date: locationDate ? locationDate : dateShow,
          shift: shift,
          time: moment(time).format('HH:mm:ss'),
          latitude,
          longitude,
        },
        token,
      ),
    onSuccess: res => {
      setIsModalOpen(false);
      refetch();
      trackRefetch();
      trackRefetchMap();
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
      setIsModalOpen(false);
    },
  });

  const { isPending: isLeaveStatus, mutate: leaveStatusMutate } = useMutation({
    mutationFn: ({ leaveId ,halfDay}) =>
      apiCallAdmin(
        '/leave',
        {
          Id: userInfo?.id,
          leave_id: leaveId || '',
              halfDay,
        },
        token,
      ),
    onSuccess: res => {
      refetch();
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

  useEffect(() => {
    if (leaveTypeData?.empstatus?.[0]?.leave_id && !selectedLeaveStatus) {
      setSelectedLeaveStatus(leaveTypeData?.empstatus?.[0]?.leave_id);
    }
  }, [leaveTypeData]);

  const actualDay = leaveTypeData?.empstatus?.[0]?.Days.toString();
  const holiday = leaveTypeData?.empstatus?.[0]?.holiday || null;

  useEffect(() => {
    if (actualDay === '1') {
      setSelectedStatus('1');
    } else if (actualDay === '0') {
      setSelectedStatus('0');
    } else if (actualDay === '0.5') {
      setIsHalfDay(true);
    }else {
      setSelectedStatus('');
    }
  }, [actualDay]);

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      setDateTimePicker(selectedDate);
    }
    setShowDatePicker(false);
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Edit Attendance'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          setShowDatePicker(true);
        }}
        style={styles.dateContainer}
      >
        <FontAwesome5 name="calendar-alt" size={20} color={COLORS.green} />
        <Text style={styles.title}>
          {dateTimePicker && moment(dateTimePicker).isValid()
            ? moment(dateTimePicker).format('DD MMM YYYY')
            : formatedDateShow}
        </Text>
      </TouchableOpacity>

      {!isPending && leaveTypeData?.length === 0 ? (
        <View style={{ marginTop: hp(2) }}>
          <NoData
            title={'No Employee Found'}
            subTitle={'Here no Employee History'}
          />
        </View>
      ) : null}

      {isPending ? (
        <Loader isLoading={isPending} />
      ) : (
        <View>
          {holiday ? (
            <TouchableOpacity
              activeOpacity={0.9}
              disabled={true}
              style={[
                {
                  backgroundColor: '#134285',
                  borderColor: '#134285',
                  marginHorizontal: hp(1.5),
                  justifyContent: 'center',
                  alignItems: 'center',
                  paddingVertical: hp(1),
                  borderRadius: hp(3),
                  marginVertical: hp(1),
                },
              ]}
            >
              <Text
                style={[
                  styles.buttonText,
                  {
                    color: COLORS.white,
                  },
                ]}
              >
                Holiday
              </Text>
            </TouchableOpacity>
          ) : (
            <View
              style={[styles.buttonContainer, { paddingHorizontal: hp(1.5) }]}
            >
              <TouchableOpacity
                activeOpacity={0.9}
                disabled={true}
                style={[
                  styles.button,
                  {
                    backgroundColor: checkInTime ? COLORS.green : COLORS.white,
                    borderColor: COLORS.green,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color: checkInTime ? COLORS.white : COLORS.green,
                    },
                  ]}
                >
                  Present
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                disabled={true}
                style={[
                  styles.button,
                  {
                    backgroundColor:
                      selectedStatus === '0' ? COLORS.red : COLORS.white,
                    borderColor: COLORS.red,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color: selectedStatus === '0' ? COLORS.white : COLORS.red,
                    },
                  ]}
                >
                  Absent
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                disabled={true}
                style={[
                  styles.button,
                  {
                    backgroundColor:
                      selectedStatus === '' ? COLORS.yellow : COLORS.white,
                    borderColor: COLORS.yellow,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color:
                        selectedStatus === '' ? COLORS.white : COLORS.yellow,
                    },
                  ]}
                >
                  Leave
                </Text>
              </TouchableOpacity>

  <TouchableOpacity
                activeOpacity={0.9}
                disabled={selectedLeaveStatus ? false : true}
                onPress={() => {
                  setIsHalfDay(true);
                  leaveStatusMutate({
                    leaveId: selectedLeaveStatus,
                    halfDay: true,
                  });
                }}
                // disabled={true}
                style={[
                  styles.button,
                  {
                    backgroundColor:
                      isHalfDay === true ? '#FF5273' : COLORS.white,
                    borderColor: '#FF5273',
                  },
                ]}>
                <Text
                  style={[
                    styles.buttonText,
                    {
                      color: isHalfDay === true ? COLORS.white : '#FF5273',
                    },
                  ]}>
                  Half Day
                </Text>
              </TouchableOpacity>

            </View>
          )}

          <View style={{ paddingHorizontal: hp(1.5) }}>
            <Text
              style={[styles.dateShow, { fontSize: textFonts.sm.fontSize }]}
            >
              All Leaves
            </Text>
            <View style={styles.buttonContainer}>
              {leaveTypeData?.LeaveList?.map(item => {
                const isSelected =
                  selectedLeaveStatus?.toString() === item.id?.toString();
                return (
                  <TouchableOpacity
                    disabled={
                      holiday || // ✅ if holiday
                      // userInfo?.Holiday
                      leaveTypeData?.empstatus[0]?.punch_in ||
                      leaveTypeData?.empstatus[0]?.punch_out
                        ? true
                        : false
                    }
                    key={item?.id}
                    onPress={() => {
                      setSelectedLeaveStatus(item.id);
                      setSelectedStatus('');
                      leaveStatusMutate({ leaveId: item?.id ,halfDay: false});
                    }}
                    style={[
                      styles.leaveButton,
                      {
                        backgroundColor: isSelected
                          ? COLORS.yellow
                          : COLORS.lightGray,
                        borderColor: isSelected
                          ? COLORS.yellow
                          : COLORS.darkGray,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.leaveButtonText,
                        { color: isSelected ? COLORS.white : COLORS.darkGray },
                      ]}
                    >
                      {item.leave_typ}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>

          <PunchCard
            name={leaveTypeData?.empstatus[0]?.emp_name || 'N/A'}
            shift={leaveTypeData?.empstatus[0]?.shiftName || 'N/A'}
            punchIn={leaveTypeData?.empstatus[0]?.punch_in}
            punchOut={leaveTypeData?.empstatus[0]?.punch_out}
            status={userInfo}
            onPunchIn={() => {
              setIsModalOpen(true);
            }}
            onPunchOut={() => {
              setIsModalOpen(true);
            }}
          />
          <LiveLocationMap pathData={convertedPathData} isEmpInfo={true} />
        </View>
      )}

      {isModalOpen && (
        <FilterPunchModal
          data={leaveTypeData?.shiftList}
          visible={isModalOpen}
          checkInTime={checkInTime}
          onClose={() => setIsModalOpen(false)}
          onPress={({ shift, time, latitude, longitude }) => {
            if (!shift || !time) return;
            setSelectedFilter({ shift, time });
            if (
              leaveTypeData?.empstatus[0]?.punch_in === null &&
              leaveTypeData?.empstatus[0]?.punch_out === null
            ) {
              checkInMutate({ shift, time, latitude, longitude });
            } else {
              checkOutMutate({ shift, time, latitude, longitude });
            }
          }}
          onSelect={({ shift, time, latitude, longitude }) => {
            setSelectedFilter({ shift, time });
          }}
          isPending={
            leaveTypeData?.empstatus[0]?.punch_in === null
              ? isCheckInStatus
              : isCheckOutStatus
          }
        />
      )}

      {showDatePicker && (
        <DateTimePickerModal
          mode={'date'}
          visible={showDatePicker}
          onClose={() => setShowDatePicker(false)}
          selectedDate={dateTimePicker || new Date()}
          onChange={handleDateChange}
          maximumDate={new Date()}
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
  dateShow: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  dateContainer: {
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(2),
    backgroundColor: COLORS.lightGreenBg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1.5),
  },
  // buttonContainer: {
  //   flexDirection: 'row',
  //   justifyContent: 'space-between',
  //   margin: hp(2),
  //   gap: hp(2),
  // },
  button: {
    flex: 1,
    paddingVertical: hp(0.5),
    borderWidth: 1,
    borderRadius: hp(20),
    alignItems: 'center',
  },
  buttonText: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  leaveButton: {
    paddingVertical: hp(0.5),
    paddingHorizontal: hp(2),
    borderWidth: 1.2,
    borderRadius: hp(2),
    marginBottom: hp(1),
  },
  leaveButtonText: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  buttonContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: hp(1.5),
    marginVertical: hp(2),
    // marginHorizontal:hp(1.5)
  },
});
export default EditAttendanceEmployee;
