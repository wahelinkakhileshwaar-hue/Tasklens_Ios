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
// import BackgroundGeolocation from 'react-native-geolocation-service';
import Geolocation from 'react-native-geolocation-service';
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
import {
  insertLocation,
  fetchAllLocations,
  clearAllLocations,
} from '../../components/Custom/db';

const DISTANCE_THRESHOLD = 10;

const HomeScreen = () => {
  const hasSentPendingRef = useRef(false);
  const dispatch = useAppDispatch();
  const [dateTime, setDateTime] = useState(new Date());
  const [checkInTime, setCheckInTime] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const appState = useRef(AppState.currentState);
  const [checkInDate, setCheckInDate] = useState('');
  const [checkOutDate, setCheckOutDate] = useState('');
  const [isCheckInLoading, setIsCheckInLoading] = useState(false);
  const [isCheckOut, setCheckOut] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(moment.duration(0));
  const features = getFeaturesByAccountType();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const userName = useAppSelector(state => state.auth.authData?.username);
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
  const [isOnline, setIsOnline] = useState(true);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [distance, setDistance] = useState(0);
  const [isTracking, setIsTracking] = useState(false);
  const lastTrackedLocation = useRef(null);
  const lastApiCallLocation = useRef(null);
  const [accuracy, setAccuracy] = useState(null);
  const [speed, setSpeed] = useState(null);
  const [isMoving, setIsMoving] = useState(false);
  const [isIdle, setIsIdle] = useState(false);
  const lastMovementAt = useRef(null);
  const idleTimer = useRef(null);

  const hybridTimerRef = useRef(null);
  const isInAccurateModeRef = useRef(false);
  const onLocationRef = useRef(null);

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

  const getDistance = useCallback((lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) *
        Math.cos((lat2 * Math.PI) / 180) *
        Math.sin(dLon / 2) *
        Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c * 1000;
  }, []);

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
      setIsCheckInLoading(false);
    } catch (error) {
      setIsCheckInLoading(false);
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
      Toast.show({ type: 'error', text1: message });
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
      stopTracking();
      await AsyncStorage.removeItem('pendingLocations');
      await AsyncStorage.removeItem('attendanceId');
      await AsyncStorage.removeItem('attendanceDate');
      await clearAllLocations();
      setCheckOut(false);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
      Toast.show({ type: 'error', text1: message });
    } finally {
      setCheckOut(false);
    }
  };

  const { mutateAsync: backendTrackingMutate } = useMutation({
    mutationFn: ({
      latitude,
      longitude,
      distance,
      timestamp,
      atten_id,
      speed,
      accuracy,
    }) =>
      apiCall(
        '/backendTracking',
        {
          time: moment(timestamp).format('YYYY-MM-DD HH:mm:ss'),
          lat: latitude,
          long: longitude,
          distance: distance || 0,
          atten_id,
          speed,
          accuracy,
        },
        token,
      ),
    onSuccess: res => {},
    onError: async (error, variables) => {
      const message =
        error?.response?.data?.message || error?.message || 'Send failed';
    },
  });

  // const requestLocationPermissions = async () => {
  //   if (Platform.OS === 'ios') {
  //     try {
  //       const auth = await BackgroundGeolocation.requestAuthorization('always');
  //       return auth === 'authorizedAlways' || auth === 'authorizedWhenInUse';
  //     } catch (e) {
  //       console.log('Permission error:', e);
  //       return false;
  //     }
  //   }

  //   if (Platform.OS !== 'android') return true;
  //   try {
  //     const foregroundPermissions = [];
  //     foregroundPermissions.push(PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION);
  //     if (Platform.Version >= 33) {
  //       foregroundPermissions.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  //     }
  //     if (Platform.Version >= 34 && PermissionsAndroid.PERMISSIONS.FOREGROUND_SERVICE_LOCATION) {
  //       foregroundPermissions.push(PermissionsAndroid.PERMISSIONS.FOREGROUND_SERVICE_LOCATION);
  //     }
  //     const grantedForeground = await PermissionsAndroid.requestMultiple(foregroundPermissions);
  //     const fineLocationGranted = grantedForeground[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === PermissionsAndroid.RESULTS.GRANTED;
  //     if (!fineLocationGranted) return false;
  //     return true;
  //   } catch (e) {
  //     console.warn('Permission request error:', e);
  //     return false;
  //   }
  // };


  const requestLocationPermissions = async () => {
  if (Platform.OS === 'ios') {
    try {
      console.log('📍 Requesting iOS location permission...');
      
      // First request "When In Use" permission
      let auth = await Geolocation.requestAuthorization('whenInUse');
      console.log('📍 When In Use permission result:', auth);
      
      // Handle denied/restricted
      // if (auth === 'denied' || auth === 'restricted') {
      //   console.log('❌ Permission denied or restricted');
      //   Alert.alert(
      //     'Location Permission Required',
      //     'TaskLens needs location access to track attendance. Please enable it in Settings.',
      //     [
      //       { text: 'Cancel', style: 'cancel' },
      //       { 
      //         text: 'Open Settings', 
      //         onPress: () => Linking.openSettings() 
      //       }
      //     ]
      //   );
      //   return false;
      // }
      
      // If "When In Use" is granted, try to request "Always" permission
      if (auth === 'granted') {
        console.log('📍 When In Use granted, requesting Always permission...');
        
        // Small delay to ensure the first permission dialog is dismissed
        await new Promise(resolve => setTimeout(resolve, 500));
        
        auth = await Geolocation.requestAuthorization('always');
        console.log('📍 Always permission result:', auth);
      }
      
      const isAuthorized = 
        auth === 'authorizedAlways' || 
        auth === 'authorizedWhenInUse' ||
        auth === 'authorized' || auth === 'granted';
      
      console.log('📍 Final authorization:', auth, 'Authorized:', isAuthorized);
      
      if (!isAuthorized) {
        Alert.alert(
          'Location Permission Required',
          'Please enable location access in Settings to use check-in.',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Open Settings', 
              onPress: () => Linking.openSettings() 
            }
          ]
        );
      }
      
      return isAuthorized;
    } catch (e) {
      console.log('❌ iOS Permission error:', e);
      Alert.alert(
        'Permission Error',
        'Failed to request location permission. Error: ' + e.message,
        [{ text: 'OK' }]
      );
      return false;
    }
  }

  // Android permissions
  if (Platform.OS !== 'android') return true;
  
  try {
    console.log('📍 Requesting Android location permissions...');
    
    const foregroundPermissions = [
      PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
    ];
    
    if (Platform.Version >= 33) {
      foregroundPermissions.push(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
    }
    
    if (Platform.Version >= 34 && PermissionsAndroid.PERMISSIONS.FOREGROUND_SERVICE_LOCATION) {
      foregroundPermissions.push(PermissionsAndroid.PERMISSIONS.FOREGROUND_SERVICE_LOCATION);
    }
    
    const grantedForeground = await PermissionsAndroid.requestMultiple(foregroundPermissions);
    
    const fineLocationGranted = 
      grantedForeground[PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION] === 
      PermissionsAndroid.RESULTS.GRANTED;
    
    console.log('📍 Fine location granted:', fineLocationGranted);
    
    if (!fineLocationGranted) {
      Alert.alert(
        'Location Permission Required',
        'Please enable location access to use check-in.',
        [
          { text: 'Cancel', style: 'cancel' },
          { 
            text: 'Open Settings', 
            onPress: () => Linking.openSettings() 
          }
        ]
      );
      return false;
    }
    
    // Request background location for Android 10+
    if (Platform.Version >= 29) {
      const backgroundGranted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION
      );
      
      if (backgroundGranted !== PermissionsAndroid.RESULTS.GRANTED) {
        console.log('⚠️ Background location not granted, but continuing...');
      }
    }
    
    return true;
  } catch (e) {
    console.warn('❌ Android permission request error:', e);
    return false;
  }
};

  const sendLocationUpdate = useCallback(
    async (location, dist, speed, accuracy) => {
      try {
        const attendanceId = await AsyncStorage.getItem('attendanceId');
        const payload = {
          latitude: location.latitude,
          longitude: location.longitude,
          distance: dist ?? 0,
          timestamp: new Date().toISOString(),
          atten_id: attendanceId,
          speed: speed ?? 1,
          accuracy: accuracy ?? null,
        };
        await backendTrackingMutate(payload);
      } catch (error) {
        console.error('❌ API Error:', error);
      }
    },
    [backendTrackingMutate],
  );

  // ✅ UPDATED: Enhanced iOS background tracking configuration
  // const startTracking = useCallback(() => {
  //   try {
  //     const config = {
  //       desiredAccuracy: BackgroundGeolocation.HIGH_ACCURACY,
  //       stationaryRadius: 10,
  //       distanceFilter: 10,
  //       interval: 3000,
  //       fastestInterval: 2000,
  //       stopOnTerminate: false,
  //       startOnBoot: false,
  //       showsBackgroundLocationIndicator: true,
        
  //       // ✅ iOS-specific configurations for better background tracking
  //       ...(Platform.OS === 'ios' && {
  //         activityType: BackgroundGeolocation.ActivityType.AutomotiveNavigation,
  //         pausesLocationUpdatesAutomatically: false,
  //         allowsBackgroundLocationUpdates: true,
  //         showsBackgroundLocationIndicator: true,
  //       }),
        
  //       // Android-specific configurations
  //       ...(Platform.OS === 'android' && {
  //         notificationTitle: 'TaskLens Tracking',
  //         notificationText: 'App is tracking your location in background.',
  //         notificationIconColor: '#4CAF50',
  //         foregroundService: {
  //           notificationTitle: 'TaskLens Tracking',
  //           notificationText: 'Tracking your location',
  //           notificationColor: '#4CAF50',
  //         },
  //       }),
  //     };

  //     BackgroundGeolocation.start(
  //       position => {
  //         const newLocation = {
  //           latitude: position.coords.latitude,
  //           longitude: position.coords.longitude,
  //         };
  //         const speed = position.coords.speed;
  //         const accuracy = position.coords.accuracy;
          
  //         setCurrentLocation(newLocation);
  //         setAccuracy(position.coords.accuracy ?? null);
  //         setSpeed(typeof position.coords.speed === 'number' ? position.coords.speed : null);

  //         if (lastTrackedLocation.current) {
  //           const dist = getDistance(
  //             lastTrackedLocation.current.latitude,
  //             lastTrackedLocation.current.longitude,
  //             newLocation.latitude,
  //             newLocation.longitude,
  //           );
  //           setDistance(dist);
  //           const MOVEMENT_THRESHOLD = 5;

  //           if (dist >= MOVEMENT_THRESHOLD) {
  //             setIsMoving(true);
  //             setIsIdle(false);
  //             lastMovementAt.current = new Date();
  //             if (idleTimer.current) {
  //               clearTimeout(idleTimer.current);
  //               idleTimer.current = null;
  //             }
  //           } else {
  //             if (!idleTimer.current) {
  //               idleTimer.current = setTimeout(() => {
  //                 setIsIdle(true);
  //                 setIsMoving(false);
  //                 BackgroundGeolocation.getCurrentPosition(
  //                   pos => {
  //                     const wakeLocation = { 
  //                       latitude: pos.coords.latitude, 
  //                       longitude: pos.coords.longitude 
  //                     };
  //                     setCurrentLocation(wakeLocation);
  //                     setAccuracy(pos.coords.accuracy ?? null);
  //                     setSpeed(typeof pos.coords.speed === 'number' ? pos.coords.speed : null);
  //                   },
  //                   err => console.log('❌ Idle wake error:', err),
  //                   { enableHighAccuracy: true, timeout: 10000 },
  //                 );
  //                 idleTimer.current = null;
  //               }, 15 * 60 * 1000);
  //             }
  //           }

  //           if (dist >= DISTANCE_THRESHOLD) {
  //             const data = {
  //               latitude: newLocation?.latitude,
  //               longitude: newLocation?.longitude,
  //               distance: dist,
  //               timestamp: new Date().toISOString(),
  //               appState,
  //               speed,
  //               accuracy,
  //               atten_id: attedanceId,
  //             };
  //             if (isOnline) {
  //               sendLocationUpdate(newLocation, dist, speed, accuracy);
  //             } else {
  //               insertLocation(data);
  //             }
  //             lastTrackedLocation.current = newLocation;
  //           }
  //         } else {
  //           lastTrackedLocation.current = newLocation;
  //           lastApiCallLocation.current = newLocation;
  //           lastMovementAt.current = new Date();
  //         }
  //       },
  //       error => {
  //         console.log('❌ Location tracking error:', error);
  //         // Handle specific error codes
  //         if (error.code === 1) {
  //           // PERMISSION_DENIED
  //           Toast.show({ 
  //             type: 'error', 
  //             text1: 'Location permission denied',
  //             text2: 'Please enable location access in settings'
  //           });
  //         } else if (error.code === 2) {
  //           // POSITION_UNAVAILABLE
  //           Toast.show({ 
  //             type: 'error', 
  //             text1: 'Location unavailable',
  //             text2: 'Please check your GPS settings'
  //           });
  //         }
  //       },
  //       config
  //     );
  //     setIsTracking(true);
  //     console.log('✅ Background tracking started successfully');
  //   } catch (e) {
  //     console.log("Error starting tracking:", e);
  //     Toast.show({ type: 'error', text1: 'Failed to start tracking service' });
  //   }
  // }, [getDistance, sendLocationUpdate, isOnline, attedanceId]);

  const watchId = useRef(null);

const startTracking = useCallback(() => {
  if (watchId.current !== null) return;

  // 🔁 Stable callback (NO arguments.callee)
  onLocationRef.current = position => {
    const { latitude, longitude, speed, accuracy } = position.coords;

    console.log('📍 Location callback fired');

    const newLocation = { latitude, longitude };
    setCurrentLocation(newLocation);
    setSpeed(speed ?? null);
    setAccuracy(accuracy ?? null);

    if (lastTrackedLocation.current) {
      const dist = getDistance(
        lastTrackedLocation.current.latitude,
        lastTrackedLocation.current.longitude,
        latitude,
        longitude
      );

      // 🔁 HYBRID SWITCH (immediate on wake)
      if (Platform.OS === 'ios' && dist > 600 && !isInAccurateModeRef.current) {
        console.log('🔥 Switching to accurate mode');

        isInAccurateModeRef.current = true;

        Geolocation.clearWatch(watchId.current);

        watchId.current = Geolocation.watchPosition(
          pos => onLocationRef.current(pos),
          error => console.log('❌ Accurate watch error:', error),
          {
            enableHighAccuracy: true,
            useSignificantChanges: false,
            distanceFilter: 300,
          }
        );

        // 🔑 Force immediate GPS fix (very important)
        Geolocation.getCurrentPosition(
          pos => onLocationRef.current(pos),
          err => console.log('⚠️ Force GPS failed:', err),
          { enableHighAccuracy: true, timeout: 15000 }
        );

        hybridTimerRef.current = setTimeout(() => {
          console.log('🟡 Switching back to low power mode');

          Geolocation.clearWatch(watchId.current);

          watchId.current = Geolocation.watchPosition(
            pos => onLocationRef.current(pos),
            error => console.log('❌ Low power watch error:', error),
            {
              enableHighAccuracy: false,
              useSignificantChanges: true,
            }
          );

          isInAccurateModeRef.current = false;
        }, 3 * 60 * 1000);
      }

      if (dist >= DISTANCE_THRESHOLD) {
        if (isOnline) {
          sendLocationUpdate(newLocation, dist, speed, accuracy);
        } else {
          insertLocation({
            latitude,
            longitude,
            distance: dist,
            timestamp: new Date().toISOString(),
            speed,
            accuracy,
            atten_id: attedanceId,
          });
        }

        lastTrackedLocation.current = newLocation;
      }
    } else {
      lastTrackedLocation.current = newLocation;
    }
  };

  // 🔵 INITIAL SIGNIFICANT-CHANGE WATCH
  watchId.current = Geolocation.watchPosition(
    pos => onLocationRef.current(pos),
    error => console.log('❌ Location error:', error),
    {
      enableHighAccuracy: false,
      useSignificantChanges: true,
      distanceFilter: 100,
      showsBackgroundLocationIndicator: true,
    }
  );

  setIsTracking(true);
  console.log('✅ Location tracking started');
}, [getDistance, sendLocationUpdate, isOnline, attedanceId]);

  // const stopTracking = useCallback(() => {
  //   try {
  //     BackgroundGeolocation.stop();
  //     setIsTracking(false);
  //     console.log('✅ Background tracking stopped');
      
  //     // Clear timers
  //     if (idleTimer.current) {
  //       clearTimeout(idleTimer.current);
  //       idleTimer.current = null;
  //     }
      
  //     // Reset tracking state
  //     lastTrackedLocation.current = null;
  //     lastApiCallLocation.current = null;
  //     setIsMoving(false);
  //     setIsIdle(false);
  //   } catch (e) {
  //     console.log("Error stopping tracking:", e);
  //   }
  // }, []);

  // const initService = async (ischeckIn = false) => {
  //   setIsCheckInLoading(true);
  //   const netState = await NetInfo.fetch();
  //   if (!netState.isConnected) {
  //     setIsCheckInLoading(false);
  //     Toast.show({ type: 'error', text1: 'Internet is not available.' });
  //     return;
  //   }
  //   const granted = await requestLocationPermissions();
  //   if (granted) {
  //     const currentCoords = await getLocation(setIsCheckInLoading);
  //     const timestamp = new Date().toISOString();
  //     if (currentCoords) {
  //       await checkInMutate({
  //         attet_dt: timestamp 
  //           ? moment(timestamp).format('YYYY-MM-DD HH:mm:ss') 
  //           : moment(dateTime).format('YYYY-MM-DD HH:mm:ss'),
  //         latitude: currentCoords?.latitude,
  //         longitude: currentCoords?.longitude,
  //       });
  //     }
  //   } else {
  //     setIsCheckInLoading(false);
  //     Toast.show({ type: 'error', text1: 'Location permission is required.' });
  //   }
  // };

  // const handleCheckIn = async () => {
  //   const alertMessage = 'TaskLens collects location data to mark attendance, track field activities, and ensure accurate reporting — even when the app is closed or not in use. Tracking starts only after you Check-In and stops automatically after Check-Out.';
  //   const proceed = await AuthenticationRequestPermission(alertMessage);
  //   if (!proceed) return;
  //   const granted = await requestLocationPermissions();
  //   if (!granted) {
  //     Toast.show({ type: 'error', text1: 'Location permission is required.' });
  //     Linking.openSettings().catch(() => {
  //       Toast.show({ type: 'error', text1: 'Unable to open settings' });
  //     });
  //     return;
  //   }
  //   await initService(true);
  // };


  const stopTracking = useCallback(() => {
  if (watchId.current !== null) {
    Geolocation.clearWatch(watchId.current);
    watchId.current = null;
  }

  lastTrackedLocation.current = null;
  lastApiCallLocation.current = null;

  setIsTracking(false);
  setIsMoving(false);
  setIsIdle(false);

  if (hybridTimerRef.current) {
  clearTimeout(hybridTimerRef.current);
  hybridTimerRef.current = null;
}

  console.log('🛑 Location tracking stopped');
}, []);




  const initService = async (ischeckIn = false) => {
  console.log('🔵 initService called, ischeckIn:', ischeckIn);
  setIsCheckInLoading(true);
  
  try {
    const netState = await NetInfo.fetch();
    console.log('🌐 Network state:', netState.isConnected);
    
    if (!netState.isConnected) {
      setIsCheckInLoading(false);
      Toast.show({ type: 'error', text1: 'Internet is not available.' });
      return;
    }
    
    console.log('📍 Getting current location...');
    const currentCoords = await getLocation(setIsCheckInLoading);
    console.log('📍 Current coords:', currentCoords);
    
    if (!currentCoords) {
      console.log('❌ Failed to get coordinates');
      setIsCheckInLoading(false);
      Toast.show({ 
        type: 'error', 
        text1: 'Location unavailable', 
        text2: 'Please ensure GPS is enabled and try again' 
      });
      return;
    }
    
    const timestamp = new Date().toISOString();
    console.log('✅ Calling checkInMutate with coords:', currentCoords);
    
    await checkInMutate({
      attet_dt: moment(timestamp).format('YYYY-MM-DD HH:mm:ss'),
      latitude: currentCoords.latitude,
      longitude: currentCoords.longitude,
    });
    
    console.log('✅ Check-in completed successfully');
  } catch (error) {
    console.log('❌ Error in initService:', error);
    setIsCheckInLoading(false);
    Toast.show({ 
      type: 'error', 
      text1: 'Check-in failed', 
      text2: error.message || 'Please try again' 
    });
  }
};


  const handleCheckIn = async () => {
    alert("OK")
  try {
    console.log('🔵 Starting check-in process...');
    
    // Show permission explanation dialog
    const alertMessage = 
      'TaskLens collects location data to mark attendance, track field activities, ' +
      'and ensure accurate reporting — even when the app is closed or not in use. ' +
      'Tracking starts only after you Check-In and stops automatically after Check-Out.';
    
    const proceed = await AuthenticationRequestPermission(alertMessage);
    
    if (!proceed) {
      console.log('❌ User cancelled permission explanation');
      return;
    }
    
    console.log('✅ User accepted permission explanation, requesting location access...');
    
    // Request location permissions
    const granted = await requestLocationPermissions();
    
    console.log('📍 Permission granted:', granted);
    
    if (!granted) {
      console.log('❌ Location permission was denied');
      return;
    }
    
    console.log('✅ Permissions granted, proceeding with check-in...');
    
    // Proceed with check-in
    await initService(true);
    
  } catch (error) {
    console.log('❌ Error in handleCheckIn:', error);
    Toast.show({ 
      type: 'error', 
      text1: 'Check-in failed', 
      text2: error.message || 'Please try again' 
    });
  }
};



  const sendPendingLocation = async () => {
    if (hasSentPendingRef.current) return;
    hasSentPendingRef.current = true;
    const attedance_Id = await AsyncStorage.getItem('attendanceId');
    const list = await fetchAllLocations(1000);
    if (list.length === 0) {
      hasSentPendingRef.current = false;
      return;
    }
    
    console.log(`📤 Sending ${list.length} pending locations...`);
    
    for (const item of list) {
      if (item.distance === 0) continue;
      try {
        await backendTrackingMutate({
          latitude: item.latitude,
          longitude: item.longitude,
          distance: item.distance,
          timestamp: item.timestamp,
          atten_id: item.atten_id || attedance_Id,
          speed: item.speed,
          accuracy: item.accuracy,
        });
      } catch (e) {
        console.log('❌ Error sending pending location:', e);
        hasSentPendingRef.current = false;
        return;
      }
    }
    await clearAllLocations();
    console.log('✅ All pending locations sent successfully');
    hasSentPendingRef.current = false;
  };

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener(state => {
      const online = Boolean(state.isConnected);
      setIsOnline(online);
      if (online) {
        console.log('🌐 Internet connected, sending pending locations...');
        sendPendingLocation();
      } else {
        console.log('📴 Internet disconnected');
        hasSentPendingRef.current = false;
      }
    });
    return () => unsubscribe();
  }, []);

  const renderItem = ({ item }) => {
    return <QuickActionCount item={item} />;
  };

  useFocusEffect(
    useCallback(() => {
      const handleTrackingOnFocus = async () => {
        if (
          dashboardData?.attendance?.punch_in &&
          !dashboardData?.attendance?.punch_out &&
          isFocused
        ) {
          const granted = await requestLocationPermissions();
          if (granted) {
            startTracking();
          } else {
            Toast.show({
              type: 'error',
              text1: 'Location permission denied',
              text2: 'Unable to start tracking. Please allow location access.',
            });
            stopTracking();
          }
        } else {
          stopTracking();
        }
      };

      handleTrackingOnFocus();
    }, [dashboardData, isFocused, token, startTracking, stopTracking]),
  );

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const getCurrentCheckOutLocation = async () => {
    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      setCheckOut(false);
      Toast.show({ type: 'error', text1: 'Internet is not available.' });
      return;
    }
    const granted = await requestLocationPermissions();
    if (!granted) {
      Toast.show({ type: 'error', text1: 'Location permission is required.' });
      Linking.openSettings().catch(() => {
        Toast.show({ type: 'error', text1: 'Unable to open settings' });
      });
      return;
    }
    try {
      setCheckOut(true);
      return await new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
  position => {
    const { latitude, longitude } = position.coords;
    const timestamp = new Date().toISOString();

    checkOutMutate({
      attet_dt: moment(timestamp).format('YYYY-MM-DD HH:mm:ss'),
      latitude,
      longitude,
    });
  },
  error => {
    console.log(error);
  },
  { enableHighAccuracy: true, timeout: 40000, maximumAge: 0 }
);

        // BackgroundGeolocation.getCurrentPosition(
        //   position => {
        //     const { latitude, longitude } = position.coords;
        //     const location = { latitude, longitude };
        //     const timestamp = new Date().toISOString();
        //     checkOutMutate({
        //       attet_dt: timestamp 
        //         ? moment(timestamp).format('YYYY-MM-DD HH:mm:ss') 
        //         : moment(currentTime).format('YYYY-MM-DD HH:mm:ss'),
        //       latitude: location?.latitude,
        //       longitude: location?.longitude,
        //     });
        //     resolve(location);
        //   },
        //   error => {
        //     if (error.code === 2) {
        //       Alert.alert(
        //         'Enable Location Services', 
        //         'Location services are disabled. Please enable GPS to proceed.', 
        //         [
        //           { text: 'Cancel', style: 'cancel' },
        //           { text: 'Enable', onPress: () => Linking.openSettings() },
        //         ]
        //       );
        //       setCheckOut(false);
        //     } else {
        //       Toast.show({ 
        //         type: 'error', 
        //         text1: 'Location unavailable. Please check your internet connection or GPS.' 
        //       });
        //       setCheckOut(false);
        //     }
        //     reject(error);
        //   },
        //   { enableHighAccuracy: true, timeout: 40000, maximumAge: 0 },
        // );
      });
    } catch (error) {
      console.log('Error getting checkout location:', error);
      return null;
    }
  };

  useEffect(() => {
    const subscription = AppState.addEventListener('change', nextAppState => {
      appState.current = nextAppState;
      console.log('App state changed to:', nextAppState);
    });
    return () => {
      subscription.remove();
      if (isTracking) {
        stopTracking();
      }
    };
  }, [isTracking, stopTracking]);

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
            {isFocused && <StatusBar barStyle="light-content" backgroundColor="#3a7bd5" />}
            <LinearGradient
              colors={['#3a7bd5', '#3a3ed5']}
              style={{ 
                borderBottomLeftRadius: 10, 
                borderBottomRightRadius: 10, 
                paddingBottom: hp(5), 
                height: hp(20) 
              }}
            >
              <View style={[
                styles.userRow, 
                { justifyContent: 'space-between', marginTop: hp(8) }
              ]}>
                <TouchableOpacity 
                  activeOpacity={0.9} 
                  onPress={() => navigation.navigate('TabNavigation', { screen: 'Profile' })} 
                  style={{ 
                    flexDirection: 'row', 
                    alignItems: 'center', 
                    gap: 10, 
                    marginHorizontal: 10 
                  }}
                >
                  {profile_picture ? (
                    <Image source={{ uri: profile_picture }} style={styles.image} />
                  ) : (
                    <View style={styles.avatar}>
                      <Text style={styles.avatarText}>
                        {userName ? userName.charAt(0) : 'N'}
                      </Text>
                    </View>
                  )}
                  <View>
                    <Text style={[styles.userName, { fontSize: 18, fontWeight: 900 }]}>
                      {userName || 'N/A'}
                    </Text>
                    <Text style={[styles.userRole, { fontSize: 14, fontWeight: 900 }]}>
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
                  onPress={() => navigation.navigate('Notification')} 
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
                    <Text style={styles.titles}>Check-In</Text>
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
                  <Icons name="clock" size={18} color="#fff" style={{ marginRight: 10 }} />
                  <View>
                    <Text style={uiStyles.label}>In Time</Text>
                    <Text style={uiStyles.value}>{puncnInTime}</Text>
                  </View>
                </LinearGradient>

                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => navigation.navigate('CustomerLocationTrack', { 
                    joiningDate: dashboardData?.joiningDate 
                  })}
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
                    <View style={{}}>
                      <Text style={uiStyles.label}>Out Time</Text>
                      <Text style={uiStyles.value}>{puncnOutTime}</Text>
                    </View>
                    <Icons name="clock" size={18} color="#fff" style={{ marginLeft: 10 }} />
                  </LinearGradient>
                ) : (
                  <TouchableOpacity onPress={() => getCurrentCheckOutLocation()}>
                    <LinearGradient 
                      colors={['#FF3A44', '#8E0E00']} 
                      style={uiStyles.punchOutBtn}
                    >
                      {isCheckOut ? (
                        <ActivityIndicator size={'small'} color={COLORS.white} />
                      ) : (
                        <Text style={[styles.titles, { color: COLORS.white }]}>
                          Check-Out
                        </Text>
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
                    <Text style={uiStyles.customerTitle}>Contact/Lead Check in</Text>
                    <TouchableOpacity 
                      onPress={() => navigation.navigate('CustomerLeadCheckIn', { 
                        isCheckIn: false 
                      })}
                    >
                      <LinearGradient 
                        colors={['#4f46e5', '#3b82f6']} 
                        style={[uiStyles.actionBtn, { 
                          height: hp(4.5), 
                          width: hp(12), 
                          marginTop: 0 
                        }]}
                      >
                        <Text style={styles.titles}>Check-In</Text>
                      </LinearGradient>
                    </TouchableOpacity>
                  </View>
                )}
                {customerRecord && (
                  <View style={[uiStyles.customerCheckInContainer, { 
                    flexDirection: '', 
                    alignItems: '' 
                  }]}>
                    <View style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      gap: hp(1) 
                    }}>
                      <View style={uiStyles.customerUserContainer}>
                        <FontAwesome name={'user'} size={18} color={'#32A132'} />
                      </View>
                      <View>
                        <Text style={uiStyles.customerTitle}>
                          {customerRecord?.type === 'L' 
                            ? customerRecord?.lead_name  || 'N/A'
                            : customerRecord?.contact_name || 'N/A'}
                        </Text>
                        <TimeSpent punchIn={customerRecord?.punch_in} />
                      </View>
                    </View>

                    <TouchableOpacity 
                      style={{ marginLeft: 'auto' }} 
                      onPress={() => navigation.navigate('CustomerLeadCheckIn', { 
                        isCheckIn: true, 
                        customerRecord 
                      })}
                    >
                      <LinearGradient 
                        colors={['#FF3A44', '#8E0E00']} 
                        style={[uiStyles.actionBtn, { 
                          height: hp(4.5), 
                          width: hp(14), 
                          marginTop: 0, 
                          paddingHorizontal: hp(1) 
                        }]}
                      >
                        <Text style={[styles.titles, { fontSize: 12 }]}>Check-Out</Text>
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
                onPress={() => navigation.navigate('ViewAction', { status: 'TD' })} 
                activeOpacity={0.9} 
                style={uiStyles.monthlyAttedance}
              >
                <Text style={[styles.value, { color: '#4f6bfe', textAlign: 'center' }]}>
                  {totalDueLeadActions}
                </Text>
                <Text style={styles.label}>{'Due Actions'}</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                disabled={RoleType?.Leads === false} 
                onPress={() => navigation.navigate('ViewLeads', { key: 'W' })} 
                activeOpacity={0.9} 
                style={uiStyles.monthlyLeads}
              >
                <Text style={[styles.value, { color: '#7d2ae8', textAlign: 'center' }]}>
                  {`${leadWinLost?.win_leads ?? 0}/${leadWinLost?.total_leads ?? 0}`}
                </Text>
                <Text style={styles.label}>{'Leads Win'}</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                disabled={RoleType?.Tasks === false} 
                onPress={() => navigation.navigate('ViewLeads', { key: 'L' })} 
                activeOpacity={0.9} 
                style={uiStyles.monthlyTask}
              >
                <Text style={[styles.value, { color: '#27AD23', textAlign: 'center' }]}>
                  {`${leadWinLost?.lost_leads ?? 0}/${leadWinLost?.total_leads ?? 0}`}
                </Text>
                <Text style={styles.label}>Leads Lost</Text>
              </TouchableOpacity>
            </View>

            <View style={uiStyles.taskTitle}>
              <Text style={styles.sectionTitle}>Task Overview</Text>
            </View>
            <View style={uiStyles.monthlyAttedanceContainer}>
              <TouchableOpacity 
                disabled={RoleType?.Tasks === false} 
                onPress={() => navigation.navigate('Tasks', { UpcomingCount: 'Td' })} 
                activeOpacity={0.9} 
                style={uiStyles.taskToday}
              >
                <Text style={[styles.value, { color: '#4f6bfe' }]}>
                  {dashboardData?.tasksoverview?.Today_due}
                </Text>
                <Text style={[styles.label, { textAlign: 'left' }]}>{'Today Due'}</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                disabled={RoleType?.Tasks === false} 
                onPress={() => navigation.navigate('Tasks', { UpcomingCount: 'Tm' })} 
                activeOpacity={0.9} 
                style={uiStyles.taskOnHold}
              >
                <Text style={[styles.value, { color: '#C7C70A' }]}>
                  {dashboardData?.tasksoverview?.On_Hold}
                </Text>
                <Text style={[styles.label, { textAlign: 'left', fontSize: 11 }]}>
                  {'Tomorrow'}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                disabled={RoleType?.Tasks === false} 
                onPress={() => navigation.navigate('Tasks', { UpcomingCount: 'Up' })} 
                activeOpacity={0.9} 
                style={uiStyles.taskOverDue}
              >
                <Text style={[styles.value, { color: '#ff3d7f' }]}>
                  {dashboardData?.tasksoverview?.Upcoming || 0}
                </Text>
                <Text style={[styles.label, { textAlign: 'left', fontSize: 11 }]}>
                  {'Upcoming'}
                </Text>
              </TouchableOpacity>
            </View>

            {AccountType === 'T' && (
              <>
                <TouchableOpacity 
                  activeOpacity={0.9} 
                  onPress={() => navigation.navigate('EmployeeVisitTracks')} 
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
                    marginTop: hp(1.5) 
                  }}
                >
                  <View style={{ 
                    height: hp(6), 
                    width: hp(6), 
                    backgroundColor: '#E0EBFF', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    borderRadius: hp(1.5) 
                  }}>
                    <MaterialIcons 
                      name="spatial-tracking" 
                      size={20} 
                      color={'#1A62D6'} 
                    />
                  </View>
                  <View>
                    <View style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      marginTop: hp(1) 
                    }}>
                      <Text style={[styles.titles, { 
                        color: COLORS.black, 
                        fontSize: 14 
                      }]}>
                        All Visit Track
                      </Text>
                      <Entypo 
                        name={'chevron-right'} 
                        size={14} 
                        color={COLORS.black} 
                      />
                    </View>
                    <Text style={[styles.titles, { 
                      color: COLORS.subTitle, 
                      fontSize: 10 
                    }]}>
                      Track all employee visits, and field activities{'\n'}in real time.
                    </Text>
                  </View>
                </TouchableOpacity>
                <TouchableOpacity 
                  activeOpacity={0.9} 
                  onPress={() => navigation.navigate('PendingRequestList')} 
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
                    marginTop: hp(1.5) 
                  }}
                >
                  <View style={{ 
                    height: hp(6), 
                    width: hp(6), 
                    backgroundColor: '#FFEDED', 
                    justifyContent: 'center', 
                    alignItems: 'center', 
                    borderRadius: hp(1.5) 
                  }}>
                    <MaterialIcons name="approval" size={20} color={'#E80707'} />
                  </View>
                  <View>
                    <View style={{ 
                      flexDirection: 'row', 
                      alignItems: 'center', 
                      marginTop: hp(1) 
                    }}>
                      <Text style={[styles.titles, { 
                        color: COLORS.black, 
                        fontSize: 14 
                      }]}>
                        Team Approvals
                      </Text>
                      <Entypo 
                        name={'chevron-right'} 
                        size={14} 
                        color={COLORS.black} 
                      />
                    </View>
                    <Text style={[styles.titles, { 
                      color: COLORS.subTitle, 
                      fontSize: 10 
                    }]}>
                      Handle pending leave and expense requests{'\n'}from employees.
                    </Text>
                  </View>
                </TouchableOpacity>
              </>
            )}

            <Text style={[styles.sectionTitle, { 
              marginHorizontal: hp(1.5), 
              marginTop: hp(1) 
            }]}>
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
                  marginVertical: hp(0.5) 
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
              onPress={() => navigation.navigate('SearchList')} 
              activeOpacity={0.9} 
              style={[styles.flexrowContainer, { 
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
                flexDirection: 'row' 
              }]}
            >
              <Feather name="plus" size={14} color={COLORS.white} />
              <Text style={{ 
                fontFamily: 'Poppins-SemiBold', 
                fontSize: textFonts.xs.fontSize, 
                color: COLORS.white 
              }}>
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