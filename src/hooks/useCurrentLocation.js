import { useState } from 'react';
import {Linking, Platform } from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import { isLocationEnabled } from 'react-native-android-location-enabler';
import { promptForEnableLocationIfNeeded } from 'react-native-android-location-enabler';
import Toast from 'react-native-toast-message';

const useCurrentLocation = () => {
  const [coords, setCoords] = useState(null);

  const getLocation = async setIsCheckInLoading => {
    return new Promise((resolve, reject) => {
      Geolocation.getCurrentPosition(
        position => {
          setCoords(position.coords);
          resolve(position.coords);
        },
        async error => {
          console.error('Location error: ', error);
          setIsCheckInLoading(false);
          switch (error.code) {
            case 1:
              Toast.show({
                type: 'error',
                text1:
                  'Location permission denied. Please enable it in settings.',
              });
              break;
            case 2:
              Toast.show({
                type: 'error',
                text1:
                  'Location unavailable. Please check your internet connection or GPS.',
              });
              if (Platform.OS === 'android') {
                try {
                  const result = await promptForEnableLocationIfNeeded();
                  if (result === 'enabled' || result === 'already-enabled') {
                    getLocation().then(resolve).catch(reject);
                  }
                } catch (err) {
                  Toast.show({
                    type: 'error',
                    text1: 'Failed to enable GPS. Please enable it manually.',
                  });
                }
              }
              break;
            case 3:
              Toast.show({
                type: 'error',
                text1:
                  'Location request timed out. Try again or move to an open area.',
              });
              break;
            default:
              Toast.show({
                type: 'error',
                text1: 'An unknown location error occurred.',
              });
              break;
          }
        },
        {
          enableHighAccuracy: true,
          timeout: 30000,
          maximumAge: 0,
          showLocationDialog: true,
        },
      );
    });
  };

  return { coords, getLocation };
};

export default useCurrentLocation;
