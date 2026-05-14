import BackgroundGeolocation from 'react-native-background-geolocation';
import NetInfo from '@react-native-community/netinfo';
import { useAppSelector,useAppDispatch } from '../../store/store';
import axios from 'axios';
import { setAddLocation } from '../../store/auth/authSlice';
import { useEffect } from 'react';

export const configureLocationTracking = (dispatch, getState) => {
  BackgroundGeolocation.ready({
    desiredAccuracy: BackgroundGeolocation.DESIRED_ACCURACY_HIGH,
    distanceFilter: 50,
    stopOnTerminate: false,
    startOnBoot: true,
    locationAuthorizationRequest: 'Always',
    notification: {
      title: "Tracking",
      text: "Location tracking active"
    }
  }, (state) => {
    if (!state.enabled) {
      BackgroundGeolocation.start();
    }
  });

  BackgroundGeolocation.onLocation(async location => {
    const { latitude, longitude } = location.coords;
    const isConnected = await NetInfo.fetch().then(state => state.isConnected);

    if (isConnected) {
      try {
        await axios.post('https://your-backend.com/locations', {
          lat: latitude,
          lon: longitude,
        });
      } catch (err) {
        dispatch(setAddLocationddLocation({ latitude, longitude }));
      }
    } else {
      dispatch(setAddLocation({ latitude, longitude }));
    }
  });

  // When network comes back
  NetInfo.addEventListener(state => {
    if (state.isConnected) {
      const addLocation = useAppSelector(state => state.auth.addLocation);
      const locations = getState.auth.addLocation;
      if (locations.length) {
        Promise.all(locations.map(loc =>
          axios.post('https://your-backend.com/locations', loc)
        )).then(() => {
          // store.dispatch(clearLocations());
        });
      }
    }
  });
};

export const stopLocationTracking = () => {
  BackgroundGeolocation.stop();
};