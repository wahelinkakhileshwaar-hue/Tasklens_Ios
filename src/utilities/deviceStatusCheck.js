import { Alert, Linking } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import Geolocation from '@react-native-community/geolocation';
import moment from 'moment';
import AsyncStorage from '@react-native-async-storage/async-storage';
import NetInfo from '@react-native-community/netinfo';

const STORAGE_KEY = 'DEVICE_STATUS_QUEUE';

/* ---------------- MAIN FUNCTION ---------------- */
export const checkDeviceStatus = async (sendToBackend) => {
  try {
    let isBatterySaverOn = false;
    let isLocationOff = false;

    /* -------- Battery Saver (iOS) -------- */
    const powerState = await DeviceInfo.getPowerState();
    if (powerState?.lowPowerMode === true) {
      isBatterySaverOn = true;
    }

    /* -------- Location Check (iOS) -------- */
    await new Promise((resolve) => {
      Geolocation.getCurrentPosition(
        () => resolve(true),
        () => {
          isLocationOff = true;
          resolve(false);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
        }
      );
    });

    /* -------- Payload -------- */
    const timestamp = Date.now();
    const payload = {
      battery_saver: isBatterySaverOn,
      location_off: isLocationOff,
      timestamp,
      date_time: moment(timestamp).format('YYYY-MM-DD HH:mm:ss'),
    };

    console.log('📱 Device Status:', payload);

    /* -------- Internet Check -------- */
    const netState = await NetInfo.fetch();

    if (netState.isConnected) {
      // ✅ ONLINE → send stored + current
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let dataArray = stored ? JSON.parse(stored) : [];

      dataArray.push(payload);

      if (sendToBackend) {
        await sendToBackend(dataArray); // send array
      }

      await AsyncStorage.removeItem(STORAGE_KEY);
    } else {
      // ❌ OFFLINE → store locally
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      let dataArray = stored ? JSON.parse(stored) : [];

      dataArray.push(payload);

      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(dataArray));
      console.log('📦 Stored offline data:', dataArray);
    }

    /* -------- Alerts -------- */
    if (isBatterySaverOn) {
      Alert.alert(
        'Low Power Mode is ON',
        'Please turn OFF Low Power Mode to continue.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openURL('app-settings:') },
        ]
      );
      return false;
    }

    if (isLocationOff) {
      Alert.alert(
        'Location is OFF',
        'Please enable Location Services to continue.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open Settings', onPress: () => Linking.openURL('app-settings:') },
        ]
      );
      return false;
    }

    return true;
  } catch (error) {
    console.log('Device Status Error:', error);
    return false;
  }
};