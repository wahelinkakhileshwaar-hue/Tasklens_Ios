import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  View,
  ScrollView,
  Image,
  Text,
  TouchableOpacity,
  PermissionsAndroid,
  ActivityIndicator,
  Platform,
  RefreshControl,
  FlatList,
  AppState,
  Linking,
  Alert,
  StatusBar,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import useErrorHandler from '../../hooks/useErrorHandler';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import Ionicons from 'react-native-vector-icons/Ionicons';
import moment from 'moment';
import Feather from 'react-native-vector-icons/Feather';
import { styles } from './QuickAction/styles';
import { uiStyles } from './QuickAction/styles';
import Entypo from 'react-native-vector-icons/Entypo';
import { BaseURL } from '../../config';
import HomeSkeletonLoading from '../../components/Custom/SkeletonLoading';
import {
  useIsFocused,
  useNavigation,
  useFocusEffect,
} from '@react-navigation/native';
import { useAppDispatch, useAppSelector } from '../../store/store';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import useCurrentLocation from '../../hooks/useCurrentLocation';
import QuickActionCount from '../../components/QuickActionCard';
import { AuthenticationRequestPermission } from '../../components/Custom/AuthenticationRequestPermission';
import LinearGradient from 'react-native-linear-gradient';
import { ProgressCircle } from 'react-native-svg-charts';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Icons from 'react-native-vector-icons/MaterialCommunityIcons';
import TimeSpent from '../../components/Custom/TimeSpent';
import { getFeaturesByAccountType } from '../../utilities/DummyData';
import Toast from 'react-native-toast-message';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { setAuthData } from '../../store/auth/authSlice';
import UpdateModalController from '../../components/Custom/UpdateModalController';
import BackgroundFetch from 'react-native-background-fetch';
import { checkDeviceStatus } from '../../utilities/deviceStatusCheck';
import DeviceInfo from 'react-native-device-info';
import {
  startTracking,
  stopTracking,
  getPendingLocations,
  markLocationsSynced,
  clearAll,
} from '../../native/useNativeLocation';
import SocketService from '../../components/socketService';
import { formatNumberCount } from '../../utilities/Helpers';

const HomeScreen = () => {
  const dispatch = useAppDispatch();
  const [dateTime, setDateTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [isCheckInLoading, setIsCheckInLoading] = useState(false);
  const [isCheckOut, setCheckOut] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(moment.duration(0));
  const features = getFeaturesByAccountType();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const userName = useAppSelector(state => state.auth.authData?.username);
  const userId = useAppSelector(state => state.auth.authData?.userId);
  const userDepartment = useAppSelector(state => state.auth.authData?.dep_name);
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const RoleType = useAppSelector(state => state.auth.authData?.permissions);
  const [refreshing, setRefreshing] = useState(false);
  const profile_picture = useAppSelector(
    state => state.auth.authData?.profile_picture,
  );
  const { coords, getLocation } = useCurrentLocation();
  const [attedanceId, setAttedanceId] = useState('');
  const shiftDuration = 8 * 60 * 60;
  const elapsedSeconds = elapsedTime.asSeconds();
  const progress = Math.min(elapsedSeconds / shiftDuration, 1);
  const percentage = Math.min(
    (elapsedSeconds / shiftDuration) * 100,
    100,
  ).toFixed(0);
  const [locations, setLocations] = useState([]);

  const requestLocationPermissions = async () => {
    if (Platform.OS !== 'android') return true;
    try {
      const foregroundPermissions = [];
      foregroundPermissions.push(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      if (Platform.Version >= 33) {
        foregroundPermissions.push(
          PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        );
      }
      if (
        Platform.Version >= 34 &&
        PermissionsAndroid.PERMISSIONS.FOREGROUND_SERVICE_LOCATION
      ) {
        foregroundPermissions.push(
          PermissionsAndroid.PERMISSIONS.FOREGROUND_SERVICE_LOCATION,
        );
      }
      const grantedForeground = await PermissionsAndroid.requestMultiple(
        foregroundPermissions,
      );
      const fineLocationGranted =
        grantedForeground[
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
        ] === PermissionsAndroid.RESULTS.GRANTED;
      if (!fineLocationGranted) {
        return false;
      }
      // ✅ Request background location in a second step (required for Android 11+)
      if (Platform.Version >= 29) {
        const grantedBackground = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
        );
        if (grantedBackground !== PermissionsAndroid.RESULTS.GRANTED) {
          console.warn('Background location not granted');
          return false;
        }
      }
      return true;
    } catch (e) {
      console.warn('Permission request error:', e);
      return false;
    }
  };

  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchDashboardData = async () => {
    const response = await axios.get(`${BaseURL}/Home`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: token ? `Bearer ${token}` : '',
      },
    });
    const authResponse = response?.data?.user;
    dispatch(setAuthData(authResponse));
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: dashboardData,
  } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: fetchDashboardData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();

  const chunkArray = (array, size) => {
    const chunks = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  };

  const syncPendingLocations = async attendanceIdParam => {
    try {
      const currentAttendanceId = attendanceIdParam || attedanceId;
      if (!currentAttendanceId) {
        return;
      }
      if (Platform.OS === 'ios') {
        const rows = await getPendingLocations();
        if (!rows || rows.length === 0) {
          return;
        }
        setLocations(rows);
        const chunks = chunkArray(rows, 25);
        for (const chunk of chunks) {
          await backendTrackingMutate({
            locations: chunk,
            atten_id: currentAttendanceId,
          });
        }
      }
    } catch (error) {}
  };

  useEffect(() => {
    if (
      dashboardData?.attendance?.punch_in ||
      dashboardData?.attendance?.punch_outs
    ) {
      setCheckInDate(dashboardData?.attendance?.punch_in);
      setCheckOutDate(dashboardData?.attendance?.punch_out);
    } else {
      setCheckInDate('');
      setCheckOutDate('');
    }
  }, [dashboardData?.attendance]);

  useEffect(() => {
    const saveAttendance = async () => {
      if (dashboardData?.attendance?.attend_id) {
        setAttedanceId(dashboardData?.attendance?.attend_id);
        await AsyncStorage.setItem(
          'attendanceId',
          String(dashboardData?.attendance?.attend_id),
        );
      }
    };
    saveAttendance();
  }, [dashboardData?.attendance?.attend_id]);

  useEffect(() => {
    let timer = null;
    if (checkInTime) {
      if (dashboardData?.attendance?.punch_out) {
        const outTime = moment(dashboardData.attendance.punch_out);
        const duration = moment.duration(outTime.diff(checkInTime));
        setElapsedTime(duration);
      } else {
        timer = setInterval(() => {
          const now = moment();
          const duration = moment.duration(now.diff(checkInTime));
          setElapsedTime(duration);
        }, 1000);
      }
    } else {
      setElapsedTime(moment.duration(0));
    }
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [checkInTime, dashboardData?.attendance?.punch_out]);

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (dashboardData?.attendance?.punch_in) {
      const startTime = moment(dashboardData.attendance.punch_in);
      setCheckInTime(startTime);
    } else {
      setCheckInTime(null);
      setElapsedTime(moment.duration(0));
    }
  }, [dashboardData?.attendance?.punch_in]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  useFocusEffect(
    useCallback(() => {
      const isTracking =
        dashboardData?.attendance?.punch_in &&
        !dashboardData?.attendance?.punch_out;
      if (isTracking) {
        startTracking();
        BackgroundFetch.start();
        syncPendingLocations(dashboardData?.attendance?.attend_id);
      } else {
        stopTracking();
        BackgroundFetch.stop();
      }
    }, [
      dashboardData?.attendance?.punch_in,
      dashboardData?.attendance?.punch_out,
    ]),
  );

  useEffect(() => {
    const sub = AppState.addEventListener('change', async state => {
      if (state === 'active') {
        await syncPendingLocations();
      }
    });
    return () => sub.remove();
  }, [attedanceId]);

  useEffect(() => {
    const sub = AppState.addEventListener('change', async state => {
      if (
        state === 'active' &&
        isFocused &&
        dashboardData?.attendance?.punch_in &&
        !dashboardData?.attendance?.punch_out
      ) {
        checkDeviceStatus(sendToBackend);
      }
    });
    return () => sub.remove();
  }, [
    dashboardData?.attendance?.punch_out,
    isFocused,
    dashboardData?.attendance?.punch_in,
  ]);

  const initializeBackgroundFetch = async () => {
    await BackgroundFetch.configure(
      {
        minimumInterval: 15,
        stopOnTerminate: false,
        startOnBoot: true,
        enableHeadless: true,
      },
      async taskId => {
        try {
          await syncPendingLocations();
          checkDeviceStatus(sendToBackend);
        } catch (e) {}
        BackgroundFetch.finish(taskId);
      },
      error => {},
    );
  };

  useEffect(() => {
    initializeBackgroundFetch();
  }, []);

  const puncnInTime = checkInDate
    ? moment(checkInDate).format('hh:mm A')
    : '00:00';
  const puncnOutTime = checkOutDate
    ? moment(checkOutDate).format('hh:mm A')
    : '00:00';
  const customerRecord = dashboardData?.customerRecord;
  const totalDueLeadActions = Array.isArray(dashboardData?.totalDueLeadActions)
    ? dashboardData.totalDueLeadActions[0]?.totalDueLeadActions
    : 0;
  const leadWinLost = dashboardData?.leadWinLost?.[0] ?? {};

  const checkInMutate = async ({ attet_dt, latitude, longitude }) => {
    setIsCheckInLoading(true);
    try {
      const res = await apiCall(
        '/checkin',
        {
          attet_dt,
          checkin_lat: latitude,
          checkin_lng: longitude,
        },
        token,
      );
      await AsyncStorage.removeItem('pendingLocations');
      await AsyncStorage.setItem(
        'attendanceId',
        res?.data?.insertedId?.toString(),
      );
      setCheckInDate(res?.data?.checkIn);
      await refetch();
      startTracking();
      await BackgroundFetch.start();
      setIsCheckInLoading(false);
    } catch (error) {
      setIsCheckInLoading(false);
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
      Toast.show({
        type: 'error',
        text1: message,
      });
    } finally {
      setIsCheckInLoading(false);
    }
  };

  const checkOutMutate = async ({ attet_dt, latitude, longitude }) => {
    setCheckOut(true);
    try {
      const res = await apiCall(
        '/checkout',
        {
          attet_dt,
          checkout_lat: latitude,
          checkout_lng: longitude,
        },
        token,
      );
      setCheckOutDate(res?.data?.checkOut);
      await refetch();
      await BackgroundFetch.stop();
      stopTracking();
      await AsyncStorage.removeItem('pendingLocations');
      await AsyncStorage.removeItem('attendanceId');
      await AsyncStorage.removeItem('attendanceDate');
      await clearAll();
      setCheckOut(false);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
      Toast.show({
        type: 'error',
        text1: message,
      });
    } finally {
      setCheckOut(false);
    }
  };

  const { mutateAsync: backendTrackingMutate } = useMutation({
    mutationFn: async ({ locations, atten_id }) => {
      const deviceId = await DeviceInfo.getUniqueId();
      const brand = DeviceInfo.getBrand();
      const model = DeviceInfo.getModel();
      const attendanceIdUser = await AsyncStorage.getItem('attendanceId');
      const mappedLocations = locations.map(item => ({
        time: item.time,
        lat: item.lat,
        long: item.lng,
        distance: item.distance || 0,
        speed: item.speed,
        accuracy: item.accuracy,
        atten_id: atten_id || attendanceIdUser,
        id: item.id,
        deviceId: deviceId,
        AppVersion: DeviceInfo.getVersion(),
        deviceBrand: brand,
        deviceModal: model,
      }));

      return apiCall(
        '/iosTracking',
        {
          locations: mappedLocations,
        },
        token,
      );
    },

    onSuccess: res => {
      if (res?.data?.ids?.length) {
        markLocationsSynced(res?.data?.ids);
      } else {
        console.warn('⚠️ iosTracking success but NO ids returned');
      }
    },
    onError: error => {
      const message =
        error?.response?.data?.message || error?.message || 'Bulk send failed';
      console.error(message);
    },
  });

  const initService = async (ischeckIn = false) => {
    setIsCheckInLoading(true);
    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      setIsCheckInLoading(false);
      Toast.show({
        type: 'error',
        text1: 'Internet is not available.',
      });
      return;
    }
    const granted = await requestLocationPermissions();
    if (granted) {
      const currentCoords = await getLocation(setIsCheckInLoading);
      const timestamp = new Date().toISOString();
      if (currentCoords) {
        await checkInMutate({
          attet_dt: timestamp
            ? moment(timestamp).format('YYYY-MM-DD HH:mm:ss')
            : moment(dateTime).format('YYYY-MM-DD HH:mm:ss'),
          latitude: currentCoords?.latitude,
          longitude: currentCoords?.longitude,
        });
      } else {
      }
    } else {
    }
  };

  const handleCheckIn = async () => {
    const alertMessage =
      'TaskLens collects location data to mark attendance, track field activities, and ensure accurate reporting — even when the app is closed or not in use. Tracking starts only after you Check-In and stops automatically after Check-Out. Important: Do not force-close or swipe away the app from the recent apps screen while checked in, as location tracking may stop. ';
    const proceed = await AuthenticationRequestPermission(alertMessage);
    if (!proceed) return;
    const granted = await requestLocationPermissions();
    if (!granted) {
      Toast.show({
        type: 'error',
        text1: 'Location permission is required.',
      });
      Linking.openSettings().catch(() => {
        Toast.show({
          type: 'error',
          text1: 'Unable to open settings',
        });
      });
      return;
    }
    await initService(true);
  };

  const renderItem = ({ item }) => {
    return <QuickActionCount item={item} />;
  };

  const getCurrentCheckOutLocation = async () => {
    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      setCheckOut(false);
      Toast.show({
        type: 'error',
        text1: 'Internet is not available.',
      });
      return;
    }
    const granted = await requestLocationPermissions();
    if (!granted) {
      Toast.show({
        type: 'error',
        text1: 'Location permission is required.',
      });
      Linking.openSettings().catch(() => {
        Toast.show({
          type: 'error',
          text1: 'Unable to open settings',
        });
      });
      return;
    }
    try {
      setCheckOut(true);
      return await new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          position => {
            const { latitude, longitude } = position.coords;
            const location = { latitude, longitude };
            const timestamp = new Date().toISOString();
            checkOutMutate({
              attet_dt: timestamp
                ? moment(timestamp).format('YYYY-MM-DD HH:mm:ss')
                : moment(currentTime).format('YYYY-MM-DD HH:mm:ss'),
              latitude: location?.latitude,
              longitude: location?.longitude,
            });
          },
          error => {
            if (error.code === 2) {
              Alert.alert(
                'Enable Location Services',
                'Location services are disabled. Please enable GPS to proceed.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Enable', onPress: () => Linking.openSettings() },
                ],
              );
              setCheckOut(false);
            } else {
              Toast.show({
                type: 'error',
                text1:
                  'Location unavailable. Please check your internet connection or GPS.',
              });
              setCheckOut(false);
            }
            reject(error);
          },
          { enableHighAccuracy: true, timeout: 40000, maximumAge: 0 },
        );
      });
    } catch (error) {
      return null;
    }
  };

  const sendToBackend = async dataArray => {
    try {
      const batteryLevel = await DeviceInfo.getBatteryLevel();
      const batteryPercent = Math.round(batteryLevel * 100);
      const payloadArray = Array.isArray(dataArray) ? dataArray : [dataArray];

      const formattedData = payloadArray.map(item => ({
        battery_saver: item.battery_saver,
        location_off: item.location_off,
        battery_percentage: batteryPercent,
        date_time: item.date_time,
        timestamp: item.timestamp,
      }));
      const res = await apiCall(
        '/update-settings',
        {
          device_status: formattedData, // ✅ send as array
        },
        token,
      );
      if (res?.data?.success) {
      }
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
    }
  };

  useEffect(() => {
    SocketService.connect(userId);
    SocketService.emit('app_status', {
      status: 'online',
    });
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        SocketService.emit('app_status', {
          status: 'active',
        });
      } else if (nextState === 'background') {
        SocketService.emit('app_status', {
          status: 'background',
        });
      } else if (nextState === 'inactive') {
        SocketService.emit('app_status', {
          status: 'inactive',
        });
      }
    });
    return () => {
      SocketService.emit('app_status', {
        status: 'offline',
      });
      subscription.remove();
      SocketService.disconnect();
    };
  }, [userId]);

  return (
    <View style={styles.container}>
      {isPending && !dashboardData && <HomeSkeletonLoading />}
      {!isPending && dashboardData && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ rowGap: hp(0.5), paddingBottom: hp(2) }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primaryColor]}
            />
          }
        >
          <>
            {isFocused && (
              <StatusBar barStyle="light-content" backgroundColor="#3a7bd5" />
            )}
            <LinearGradient
              colors={['#3a7bd5', '#3a3ed5']}
              style={{
                borderBottomLeftRadius: 10,
                borderBottomRightRadius: 10,
                paddingBottom: hp(5),
                height: hp(23),
              }}
            >
              <View
                style={[
                  styles.userRow,
                  { justifyContent: 'space-between', marginTop: hp(8) },
                ]}
              >
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => {
                    navigation.navigate('TabNavigation', {
                      screen: 'Profile',
                    });
                  }}
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 10,
                    marginHorizontal: 10,
                  }}
                >
                  {profile_picture ? (
                    <Image
                      source={{ uri: profile_picture }}
                      style={styles.image}
                    />
                  ) : (
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {userName ? userName.charAt(0) : 'N'}
                      </Text>
                    </View>
                  )}
                  <View>
                    <Text
                      style={[
                        styles.userName,
                        { fontSize: 18, fontWeight: 900 },
                      ]}
                    >
                      {userName || 'N/A'}
                    </Text>
                    <Text
                      style={[
                        styles.userRole,
                        { fontSize: 14, fontWeight: 900 },
                      ]}
                    >
                      {`${userDepartment}`}{' '}
                      <Text style={{ fontSize: 12, fontWeight: 600 }}>
                        {AccountType === 'E' && '(Employee)'}
                        {AccountType === 'T' && '(Team Leader)'}
                        {AccountType === 'A' && '(Admin)'}
                        {AccountType === 'H' && '(HR)'}
                      </Text>
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => {
                    navigation.navigate('Notification');
                  }}
                  style={styles.icons}
                >
                  <Ionicons
                    name="notifications"
                    size={20}
                    color="#fff"
                    style={{ marginRight: 10 }}
                  />
                </TouchableOpacity>
              </View>
            </LinearGradient>

            {checkInDate === '' && checkOutDate === '' && (
              <TouchableOpacity
                activeOpacity={0.9}
                style={uiStyles.checkInButton}
                onPress={handleCheckIn}
              >
                <LinearGradient
                  colors={['#00C853', '#009688']}
                  style={uiStyles.checkIngradient}
                >
                  {isCheckInLoading ? (
                    <ActivityIndicator size={'small'} color={COLORS.white} />
                  ) : (
                    <>
                      <Text style={styles.titles}>Check-In</Text>
                    </>
                  )}
                </LinearGradient>
              </TouchableOpacity>
            )}

            {checkInDate && (
              <View style={uiStyles.Timecontainer}>
                <LinearGradient
                  colors={['#00C853', '#009688']}
                  style={uiStyles.inTimeBox}
                >
                  <Icons
                    name="clock"
                    size={18}
                    color="#fff"
                    style={{ marginRight: 10 }}
                  />
                  <View>
                    <Text style={uiStyles.label}>In Time</Text>
                    <Text style={uiStyles.value}>{puncnInTime}</Text>
                  </View>
                </LinearGradient>

                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => {
                    navigation.navigate('CustomerLocationTrack', {
                      joiningDate: dashboardData?.joiningDate,
                    });
                  }}
                  style={uiStyles.durationBox}
                >
                  <View style={styles.progressCircle}>
                    <ProgressCircle
                      style={{ height: 48, width: 48 }}
                      progress={progress}
                      progressColor={'#2863B8'}
                      backgroundColor={'#fff'}
                      strokeWidth={8}
                    />
                    <Text style={styles.progressText}>{percentage}%</Text>
                  </View>
                </TouchableOpacity>

                {checkInDate && checkOutDate ? (
                  <LinearGradient
                    colors={['#FF3A44', '#8E0E00']}
                    style={uiStyles.punchOutTime}
                  >
                    <View>
                      <Text style={uiStyles.label}>Out Time</Text>
                      <Text style={uiStyles.value}>{puncnOutTime}</Text>
                    </View>
                    <Icons
                      name="clock"
                      size={18}
                      color="#fff"
                      style={{ marginLeft: 10 }}
                    />
                  </LinearGradient>
                ) : (
                  <TouchableOpacity
                    onPress={() => {
                      getCurrentCheckOutLocation();
                    }}
                  >
                    <LinearGradient
                      colors={['#FF3A44', '#8E0E00']}
                      style={uiStyles.punchOutBtn}
                    >
                      {isCheckOut ? (
                        <ActivityIndicator
                          size={'small'}
                          color={COLORS.white}
                        />
                      ) : (
                        <>
                          <Text
                            style={[
                              styles.titles,
                              {
                                color: COLORS.white,
                              },
                            ]}
                          >
                            Check-Out
                          </Text>
                        </>
                      )}
                    </LinearGradient>
                  </TouchableOpacity>
                )}
              </View>
            )}

            {checkInDate && !checkOutDate && (
              <>
                {!customerRecord && (
                  <View style={uiStyles.customerCheckInContainer}>
                    <Text style={uiStyles.customerTitle}>
                      Contact/Lead Check in
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        navigation.navigate('CustomerLeadCheckIn', {
                          isCheckIn: false,
                        });
                      }}
                    >
                      <LinearGradient
                        colors={['#4f46e5', '#3b82f6']}
                        style={[
                          uiStyles.actionBtn,
                          { height: hp(4.5), width: hp(12), marginTop: 0 },
                        ]}
                      >
                        <Text style={styles.titles}>Check-In</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}
                {customerRecord && (
                  <View
                    style={[
                      uiStyles.customerCheckInContainer,
                      { flexDirection: '', alignItems: '' },
                    ]}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: hp(1),
                      }}
                    >
                      <View style={uiStyles.customerUserContainer}>
                        <FontAwesome
                          name={'user'}
                          size={18}
                          color={'#32A132'}
                        />
                      </View>
                      <View>
                        <Text style={uiStyles.customerTitle}>
                          {customerRecord?.type === 'L'
                            ? customerRecord?.lead_name || 'N/A'
                            : customerRecord?.contact_name || 'N/A'}
                        </Text>
                        <TimeSpent punchIn={customerRecord?.punch_in} />
                      </View>
                    </View>

                    <TouchableOpacity
                      style={{ marginLeft: 'auto' }}
                      onPress={() => {
                        navigation.navigate('CustomerLeadCheckIn', {
                          isCheckIn: true,
                          customerRecord,
                        });
                      }}
                    >
                      <LinearGradient
                        colors={['#FF3A44', '#8E0E00']}
                        style={[
                          uiStyles.actionBtn,
                          {
                            height: hp(4.5),
                            width: hp(14),
                            marginTop: 0,
                          },
                        ]}
                      >
                        <Text style={[styles.titles, { fontSize: 12 }]}>
                          Check-Out
                        </Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}
              </>
            )}

            <View style={uiStyles.monthlyTitle}>
              <Text style={styles.sectionTitle}>CRM Overview</Text>
            </View>

            <View style={uiStyles.monthlyAttedanceContainer}>
              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('ViewAction', { status: '' });
                }}
                activeOpacity={0.9}
                style={uiStyles.monthlyAttedance}
              >
                <Text
                  style={[
                    styles.value,
                    { color: '#4f6bfe' },
                    { textAlign: 'center' },
                  ]}
                >
                  {formatNumberCount(totalDueLeadActions)}
                </Text>
                <Text style={styles.label}>{'Due Actions'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={RoleType?.Leads === false}
                onPress={() => {
                  navigation.navigate('ViewLeads', { key: 'W' });
                }}
                activeOpacity={0.9}
                style={uiStyles.monthlyLeads}
              >
                <Text
                  style={[
                    styles.value,
                    { color: '#7d2ae8', textAlign: 'center' },
                  ]}
                >
                  {`${formatNumberCount(
                    leadWinLost?.win_leads ?? 0,
                  )}/${formatNumberCount(leadWinLost?.total_leads ?? 0)}`}
                </Text>
                <Text style={styles.label}>{'Leads Win'}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={RoleType?.Tasks === false}
                onPress={() => {
                  navigation.navigate('ViewLeads', { key: 'L' });
                }}
                activeOpacity={0.9}
                style={uiStyles.monthlyTask}
              >
                <Text
                  style={[styles.value, { color: 'red', textAlign: 'center' }]}
                >
                  {`${formatNumberCount(
                    leadWinLost?.lost_leads ?? 0,
                  )}/${formatNumberCount(leadWinLost?.total_leads ?? 0)}`}
                </Text>
                <Text style={[styles.label]}>{'Leads Lost'}</Text>
              </TouchableOpacity>
            </View>

            <View style={uiStyles.taskTitle}>
              <Text style={styles.sectionTitle}>Task Overview</Text>
            </View>
            <View style={uiStyles.monthlyAttedanceContainer}>
              <TouchableOpacity
                disabled={RoleType?.Tasks === false}
                onPress={() => {
                  navigation.navigate('Tasks', { UpcomingCount: 'Td' });
                }}
                activeOpacity={0.9}
                style={uiStyles.taskToday}
              >
                <Text style={[styles.value, { color: '#4f6bfe' }]}>
                  {dashboardData?.tasksoverview?.Today_due}
                </Text>
                <Text style={[styles.label, { textAlign: 'left' }]}>
                  {'Today Due'}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                disabled={RoleType?.Tasks === false}
                onPress={() => {
                  navigation.navigate('Tasks', { UpcomingCount: 'Tm' });
                }}
                activeOpacity={0.9}
                style={uiStyles.taskOnHold}
              >
                <Text style={[styles.value, { color: '#C7C70A' }]}>
                  {dashboardData?.tasksoverview?.On_Hold}
                </Text>
                <Text
                  style={[styles.label, { textAlign: 'left', fontSize: 11 }]}
                >
                  {'Tomorrow'}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={RoleType?.Tasks === false}
                onPress={() => {
                  navigation.navigate('Tasks', { UpcomingCount: 'Up' });
                }}
                activeOpacity={0.9}
                style={uiStyles.taskOverDue}
              >
                <Text style={[styles.value, { color: '#ff3d7f' }]}>
                  {dashboardData?.tasksoverview?.Upcoming || 0}
                </Text>
                <Text
                  style={[styles.label, { textAlign: 'left', fontSize: 11 }]}
                >
                  {'Upcoming'}
                </Text>
              </TouchableOpacity>
            </View>

            {AccountType === 'T' && (
              <>
                <View
                  style={{ marginHorizontal: hp(1.5), marginVertical: hp(1) }}
                >
                  <Text style={styles.sectionTitle}>Team Overview</Text>
                </View>
                <View
                  style={{
                    flexDirection: 'row',
                    gap: hp(1),
                    marginHorizontal: hp(1.5),
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.navigate('EmployeeVisitTracks');
                    }}
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: hp(1.5),
                      paddingVertical: hp(1.5),
                      paddingHorizontal: hp(1.5),
                      shadowColor: '#000',
                      shadowOpacity: 0.05,
                      shadowOffset: { width: 0, height: 2 },
                      shadowRadius: 4,
                      elevation: 2,
                      flex: 1,
                      gap: hp(1),
                    }}
                  >
                    <View
                      style={{
                        height: hp(4.5),
                        width: hp(4.5),
                        backgroundColor: '#E0EBFF',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: hp(1.5),
                      }}
                    >
                      <MaterialIcons
                        name="spatial-tracking"
                        size={20}
                        color={'#1A62D6'}
                      />
                    </View>
                    <View>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                        }}
                      >
                        <Text
                          style={[
                            styles.titles,
                            {
                              color: COLORS.black,
                              fontSize: 11,
                              fontFamily: 'Poppins-Medium',
                            },
                          ]}
                        >
                          All Visit Track
                        </Text>
                        <Entypo
                          name={'chevron-right'}
                          size={14}
                          color={COLORS.black}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.navigate('PendingRequestList');
                    }}
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: hp(1.5),
                      paddingVertical: hp(1.5),
                      paddingHorizontal: hp(1.5),
                      shadowColor: '#000',
                      shadowOpacity: 0.05,
                      shadowOffset: { width: 0, height: 2 },
                      shadowRadius: 4,
                      elevation: 2,
                      flex: 1,
                      gap: hp(1),
                    }}
                  >
                    <View
                      style={{
                        height: hp(4.5),
                        width: hp(4.5),
                        backgroundColor: '#FFEDED',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: hp(1.5),
                      }}
                    >
                      <MaterialIcons
                        name="approval"
                        size={20}
                        color={'#E80707'}
                      />
                    </View>
                    <View>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                        }}
                      >
                        <Text
                          style={[
                            styles.titles,
                            {
                              color: COLORS.black,
                              fontSize: 11,
                              fontFamily: 'Poppins-Medium',
                            },
                          ]}
                        >
                          Team Approvals
                        </Text>
                        <Entypo
                          name={'chevron-right'}
                          size={14}
                          color={COLORS.black}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.navigate('ViewOrderList');
                    }}
                    style={{
                      backgroundColor: COLORS.white,
                      borderRadius: hp(1.5),
                      paddingVertical: hp(1.5),
                      paddingHorizontal: hp(1.5),
                      shadowColor: '#000',
                      shadowOpacity: 0.05,
                      shadowOffset: { width: 0, height: 2 },
                      shadowRadius: 4,
                      elevation: 2,
                      flex: 1,
                      gap: hp(1),
                    }}
                  >
                    <View
                      style={{
                        height: hp(4.5),
                        width: hp(4.5),
                        backgroundColor: '#EBF5FF',
                        justifyContent: 'center',
                        alignItems: 'center',
                        borderRadius: hp(1.5),
                      }}
                    >
                      <FontAwesome
                        name="building"
                        size={20}
                        color={'#315F8F'}
                      />
                    </View>
                    <View>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                        }}
                      >
                        <Text
                          style={[
                            styles.titles,
                            {
                              color: COLORS.black,
                              fontSize: 11,
                              fontFamily: 'Poppins-Medium',
                            },
                          ]}
                        >
                          Add Orders
                        </Text>
                        <Entypo
                          name={'chevron-right'}
                          size={14}
                          color={COLORS.black}
                        />
                      </View>
                    </View>
                  </TouchableOpacity>
                </View>
              </>
            )}
            {AccountType === 'E' && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('ViewOrderList');
                }}
                style={{
                  backgroundColor: COLORS.white,
                  borderRadius: hp(1.5),
                  paddingVertical: hp(1.5),
                  paddingHorizontal: hp(1.5),
                  shadowColor: '#000',
                  shadowOpacity: 0.05,
                  shadowOffset: { width: 0, height: 2 },
                  shadowRadius: 4,
                  elevation: 2,
                  marginHorizontal: hp(1.5),
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(1),
                  marginTop: hp(1.5),
                }}
              >
                <View
                  style={{
                    height: hp(6),
                    width: hp(6),
                    backgroundColor: '#EBF5FF',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(1.5),
                  }}
                >
                  <FontAwesome name="building" size={20} color={'#315F8F'} />
                </View>
                <View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      marginTop: hp(1),
                    }}
                  >
                    <Text
                      style={[
                        styles.titles,
                        {
                          color: COLORS.black,
                          fontSize: 11,
                          fontFamily: 'Poppins-Medium',
                        },
                      ]}
                    >
                      Add Orders
                    </Text>
                    <Entypo
                      name={'chevron-right'}
                      size={14}
                      color={COLORS.black}
                    />
                  </View>
                  <Text
                    style={[
                      styles.titles,
                      { color: COLORS.subTitle, fontSize: 10 },
                    ]}
                  >
                    Create and manage company orders for{'\n'}employees or
                    vendors.
                  </Text>
                </View>
              </TouchableOpacity>
            )}
            <Text
              style={[
                styles.sectionTitle,
                { marginHorizontal: hp(1.5), marginTop: hp(1) },
              ]}
            >
              Quick Action
            </Text>
            <View style={{ marginHorizontal: hp(1.5) }}>
              <FlatList
                data={features}
                scrollEnabled={false}
                numColumns={2}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={styles.container}
                columnWrapperStyle={{
                  justifyContent: 'space-between',
                  gap: hp(1),
                  marginVertical: hp(0.5),
                }}
              />
            </View>
          </>
        </ScrollView>
      )}
      {!isPending && dashboardData && (
        <>
          {AccountType === 'T' && (
            <TouchableOpacity
              onPress={() => {
                navigation.navigate('SearchList');
              }}
              activeOpacity={0.9}
              style={[
                styles.flexrowContainer,
                {
                  gap: hp(0.3),
                  backgroundColor: COLORS.primaryColor,
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: hp(5),
                  paddingVertical: hp(1.5),
                  paddingHorizontal: hp(2),
                  position: 'absolute',
                  bottom: 15,
                  right: 10,
                  flexDirection: 'row',
                },
              ]}
            >
              <Feather name="plus" size={14} color={COLORS.white} />
              <Text
                style={{
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                  color: COLORS.white,
                }}
              >
                My Team
              </Text>
            </TouchableOpacity>
          )}
        </>
      )}
      <UpdateModalController dashboardData={dashboardData} />
    </View>
  );
};
export default HomeScreen;
