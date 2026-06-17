import axios from 'axios';
import {BaseURL, BaseURLAdmin} from '../config';
import {
  View,
  Alert,
  Linking,
  PermissionsAndroid,
  NativeModules,
  Platform,
  useRef,
  DeviceEventEmitter,
  RefreshControl
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {check, request, PERMISSIONS, RESULTS} from 'react-native-permissions';
import {COLORS} from './Colors';
import Geolocation from '@react-native-community/geolocation';
import BackgroundService from 'react-native-background-actions';
import notifee from '@notifee/react-native';
import moment from 'moment';
import Toast from 'react-native-toast-message';


const apiCall = async (url, data, token = null) => {
  // console.log(data, 'payload Data:----');
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await axios.post(`${BaseURL}${url}`, data, {
    headers,
  });
  //  console.log(response, 'response');
  return response;
};

export default apiCall;

export const apiCallAdmin = async (url, data, token = null) => {
  // console.log(token,data,'data----backendTracking ------111--11');
  const headers = {
    'Content-Type': 'application/json',
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await axios.post(`${BaseURLAdmin}${url}`, data, {
    headers,
  });
  return response;
};

export const getStatusStyle = status => {
  switch (status) {
    case 'CO':
      return {
        text: 'Completed',
        backgroundColor: '#e6ffdf',
        borderColor: '#51ce2e',
        color: '#51ce2e',
      };
    case 'IP':
      return {
        text: 'In Progress',
        backgroundColor: '#fff3cd',
        borderColor: '#856404',
        color: '#856404',
      };
    case 'NS':
      return {
        text: 'Not Started',
        backgroundColor: '#ffefef',
        borderColor: '#fe2525',
        color: '#fe2525',
      };
    case 'OH':
      return {
        text: 'On Hold',
        backgroundColor: '#f0f0f0',
        borderColor: '#999',
        color: '#000',
      };

    default:
      return {
        text: 'On Hold',
        backgroundColor: '#f0f0f0',
        borderColor: '#999',
        color: '#000',
      };
  }
};

export const requestLocationPermission = async () => {
  try {
    if (Platform.OS === 'android') {
      const fineLocation = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      const coarseLocation = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_COARSE_LOCATION,
      );

      const backgroundLocation = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_BACKGROUND_LOCATION,
      );

      const hasLocationAccess =
        fineLocation === PermissionsAndroid.RESULTS.GRANTED &&
        coarseLocation === PermissionsAndroid.RESULTS.GRANTED &&
        backgroundLocation === PermissionsAndroid.RESULTS.GRANTED;

      const deniedPermanently =
        fineLocation === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ||
        coarseLocation === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN ||
        backgroundLocation === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN;

      if (!hasLocationAccess) {
        if (deniedPermanently) {
          Alert.alert(
            'Location Permission Required',
            'Location access is permanently denied. Please enable it from Settings.',
            [
              {text: 'Cancel', style: 'cancel'},
              {text: 'Go to Settings', onPress: () => Linking.openSettings()},
            ],
          );
        } else {
          Alert.alert(
            'Permission Denied',
            'Location and background location are needed for this app to work correctly.',
          );
        }
        return false;
      }

      return true; // ✅ Permissions granted
    } else {
      const result = await request(PERMISSIONS.IOS.LOCATION_ALWAYS);
      if (result === RESULTS.GRANTED) {
        return true;
      } else {
        Alert.alert(
          'Permission Required',
          'Please enable location access in settings.',
          [
            {text: 'Go to Settings', onPress: () => Linking.openSettings()},
            {text: 'Cancel', style: 'cancel'},
          ],
        );
        return false;
      }
    }
  } catch (err) {
    console.warn('Permission error:', err);
    return false;
  }
};

export const openGmail = email => {
  if (email) {
    Linking.openURL(`mailto:${email}`);
  } else {
        Toast.show({
            type: 'error',
            text1:'Email address not available',
          });
  }
};

export const openWhatsApp = number => {
  if (number && number.length >= 10) {
    let phone = number.replace(/[^0-9]/g, '');
    Linking.openURL(`https://wa.me/${phone}`).catch(() =>
      Toast.show({
            type: 'error',
            text1: 'Unable to open WhatsApp',
          })
    );
  } else {
         Toast.show({
            type: 'error',
            text1:'Invalid phone number for WhatsApp',
          })
  }
};

export const getStatusBackgroundColor = status => {
  switch (status) {
    case 'N':
      return '#dbe1ff';
    case 'C':
      return '#F2FFFE';
    case 'Q':
      return '#EDFBFF';
    case 'L':
      return '#ffdbd7';
    case 'W':
      return '#E8FFE9';
    default:
      return 'black';
  }
};

export const getStatusColor = status => {
  switch (status) {
    case 'N':
      return 'blue';
    case 'C':
      return '#34B3B3';
    case 'Q':
      return '#3482B3';
    case 'L':
      return 'red';
    case 'W':
      return 'green';
    default:
      return 'black';
  }
};

export const filterss = [
  {label: 'ALL', value: ''},
  {label: 'Open', value: 'P'},
  {label: 'In-Progress', value: 'IP'},
  {label: 'Close-Win', value: 'CW'},
  {label: 'Close-Loss', value: 'CL'},
  {label: 'Near-By', value: 'NB'},
];

export const statusLabels = {
  CL: 'Close Lost',
  CW: 'Close Win',
  IP: 'In Progress',
  OP: 'Open',
};

export const FILTERS = [
  {label: 'Today', value: 'T', title: 'today'},
  {label: 'Overdue', value: 'O', title: 'overdue'},
  {label: 'Upcoming', value: 'U', title: 'upcoming'},
  // { label: 'More', value: 'M' },
];

export const AllFILTERS = [
  {label: 'All', value: 'AL'},
  {label: 'Not Started', value: 'NS'},
  {label: 'In-Progress', value: 'IP'},
  {label: 'Completed', value: 'CO'},
  {label: 'On Hold', value: 'OH'},
];

// export const getPunchStatus = (punch_in, punch_out, leave, holiday) => {
//   if (punch_in && punch_out) {
//     return {
//       status: 'Check-OUT',
//       color: COLORS.green,
//       backgroundColor: COLORS.lightGreenBg,
//     };
//   } else if (punch_in && !punch_out) {
//     return {
//       status: 'Check-IN',
//       color: COLORS.green,
//       backgroundColor: COLORS.lightGreenBg,
//     };
//   } else if (leave) {
//     return {
//       status: 'On-Leave',
//       color: '#ef42f5',
//       backgroundColor: '#feebff',
//     };
//   } else if (holiday && !punch_in) {
//     return {
//       status: 'On-Holiday',
//       color: '#134285',
//       backgroundColor: '#E5F0FF',
//     };
//   } else {
//     return {
//       status: 'NO PUNCH IN',
//       color: COLORS.red,
//       backgroundColor: COLORS.lightRedBg,
//     };
//   }
// };

export const getPunchStatus = (punch_in, punch_out, leave, holiday, days) => {
  if (punch_in && punch_out) {
    return {
      status: 'Check-OUT',
      color: COLORS.green,
      backgroundColor: COLORS.lightGreenBg,
    };
  }
  if (punch_in && days === '0.50') {
    return {
      status: 'Check-IN (Half Day)',
      color: COLORS.green,
      backgroundColor: COLORS.lightGreenBg,
    };
  }
  if (punch_in && !punch_out) {
    return {
      status: 'Check-IN',
      color: COLORS.green,
      backgroundColor: COLORS.lightGreenBg,
    };
  }
  if (leave && days === '0.50') {
    return {
      status: 'On-Leave (Half Day)',
      color: '#F55FCB',
      backgroundColor: '#FFE5FA',
    };
  }
  if (leave) {
    return {
      status: 'On-Leave',
      color: '#F55FCB',
      backgroundColor: '#FFE5FA',
    };
  }
  if (holiday && !punch_in) {
    return {
      status: 'On-Holiday',
      color: '#134285',
      backgroundColor: '#E5F0FF',
    };
  }
  if (days === '0.50') {
    return {
      status: 'NO PUNCH IN (Half Day)',
      color: COLORS.red,
      backgroundColor: COLORS.lightRedBg,
    };
  }
  return {
    status: 'NO PUNCH IN',
    color: COLORS.red,
    backgroundColor: COLORS.lightRedBg,
  };
};

export const formatTime = date => {
  let hours = date.getHours();
  const minutes = date.getMinutes();
  const seconds = date.getSeconds();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12 || 12;
  return `${hours.toString().padStart(2, '0')}:${minutes
    .toString()
    .padStart(2, '0')}:${seconds.toString().padStart(2, '0')} ${ampm}`;
};

export const isPastDate = (dateStr) => {
  // dateStr format in your list is "DD-MMM-YYYY" (e.g. 22-Oct-2025)
  const holidayDate = moment(dateStr, "DD-MMM-YYYY");
  return holidayDate.isBefore(moment(), "day"); // true if before today
};

let allLocationWatches = [];
let locationWatchId = null;

export const forceStopAllLocationServices = async () => {
  try {
    try {
      if (BackgroundService && typeof BackgroundService.stop === 'function') {
        await BackgroundService.stop();
      }
    } catch (e) {}
    try {
      if (locationWatchId !== null) {
        Geolocation.clearWatch(locationWatchId);
        locationWatchId = null;
      }
    } catch (e) {}
    try {
      if (Array.isArray(allLocationWatches) && allLocationWatches.length) {
        allLocationWatches.forEach(id => {
          try {
            Geolocation.clearWatch(id);
          } catch (err) {}
        });
        allLocationWatches = [];
      }
    } catch (e) {}
    try {
      DeviceEventEmitter.emit('STOP_LOCATION_UPDATES');
    } catch (e) {}
    try {
      if (notifee && typeof notifee.cancelAllNotifications === 'function') {
        await notifee.cancelAllNotifications();
      }
      if (notifee && typeof notifee.stopForegroundService === 'function') {
        await notifee.stopForegroundService();
      }
    } catch (e) {}
    await new Promise(res => setTimeout(res, 800));
  } catch (err) {
    console.error('forceStopAllLocationServices error:', err);
  }
};

export const requestCameraPermission = async () => {
  if (Platform.OS === 'ios') {
    const result = await request(PERMISSIONS.IOS.CAMERA);
    return result === RESULTS.GRANTED;
  }
  return true;
};

export const isUpdateRequired = (current, latest) => {
  const c = current.split('.').map(Number);
  const l = latest.split('.').map(Number);

  for (let i = 0; i < Math.max(c.length, l.length); i++) {
    const a = c[i] || 0;
    const b = l[i] || 0;
    if (a < b) return true;
    if (a > b) return false;
  }
  return false;
};

export const openAppStoreIOS = () => {
  const IOS_APP_ID = '6754060794'; // 🔴 replace with your real App Store ID

  Linking.openURL(`itms-apps://apps.apple.com/app/id${IOS_APP_ID}`).catch(() => {
    Linking.openURL(`https://apps.apple.com/app/id${IOS_APP_ID}`);
  });
};

export const checkIOSLocationPermission = async () => {
  if (Platform.OS !== 'ios') return { whenInUse: true, always: true };

  const whenInUse = await check(
    PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
  );
  const always = await check(
    PERMISSIONS.IOS.LOCATION_ALWAYS
  );

  return {
    whenInUse,
    always,
  };
};

export const requestIOSLocationPermission = async () => {
  if (Platform.OS !== 'ios') return true;

  let whenInUse = await check(
    PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
  );

  if (whenInUse === RESULTS.DENIED) {
    whenInUse = await request(
      PERMISSIONS.IOS.LOCATION_WHEN_IN_USE
    );
  }

  if (whenInUse !== RESULTS.GRANTED) {
    return false;
  }

  let always = await check(
    PERMISSIONS.IOS.LOCATION_ALWAYS
  );

  if (always === RESULTS.DENIED) {
    always = await request(
      PERMISSIONS.IOS.LOCATION_ALWAYS
    );
  }

  // ⚠️ IMPORTANT:
  // If user selects "While Using", DO NOT fail
  return true;
};


export const handleBlockedLocationPermission = () => {
  Alert.alert(
    'Enable Location Permission',
    'Please enable location access from Settings to continue.',
    [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Open Settings', onPress: openSettings },
    ]
  );
};

export const openStore = () => {
  const PACKAGE_NAME = 'com.tasklens'; // your app id

  const url =
    Platform.OS === 'android'
      ? `market://details?id=${PACKAGE_NAME}`
      : `https://apps.apple.com/app/idYOUR_APP_ID`;

  Linking.openURL(url).catch(() => {
    // fallback for Play Store not installed
    Linking.openURL(
      `https://play.google.com/store/apps/details?id=${PACKAGE_NAME}`,
    );
  });
};

export const openWebsite = async (url) => {
  if (!url) {
    Alert.alert('Error', 'Website URL not available');
    return;
  }
  const formattedUrl = url.startsWith('http')
    ? url
    : `https://${url}`;
  const supported = await Linking.canOpenURL(formattedUrl);
  if (supported) {
    await Linking.openURL(formattedUrl);
  } else {
    Alert.alert('Error', 'Cannot open this URL');
  }
};

export const formatNumber = (num) => {
  if(num === 10000000) return (num / 10000000).toFixed(1) + 'Cr';
  if(num === 100000) return (num / 100000).toFixed(1) + 'L';
  if(num === 1000) return (num / 1000).toFixed(1) + 'K';
  return num;
};

export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 1500; // Earth radius in KM
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // Distance in KM
};

