import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  PermissionsAndroid,
  Platform,
  Linking,
} from 'react-native';
import StackNavigation from './navigation/StackNavigation';
import {SafeAreaView} from 'react-native-safe-area-context';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {QueryClient, QueryClientProvider} from '@tanstack/react-query';
import {Provider} from 'react-redux';
import {persistor, store} from './store/store';
import {PersistGate} from 'redux-persist/integration/react';
import notifee, {AndroidImportance, EventType} from '@notifee/react-native';
import {setFcmToken} from './store/auth/authSlice';
import {getApp} from '@react-native-firebase/app';
import {MenuProvider} from 'react-native-popup-menu';
import {
  getMessaging,
  getToken as getFcmToken,
  onMessage,
  setBackgroundMessageHandler,
  onNotificationOpenedApp,
  getInitialNotification,
} from '@react-native-firebase/messaging';
import Toast from 'react-native-toast-message';
import BackgroundGeolocation from 'react-native-geolocation-service';

const TaskHeadless = async () => {
  // Logic is handled by the library configuration in HomeScreen
  return;
};
BackgroundGeolocation.registerHeadlessTask(TaskHeadless);

notifee.onBackgroundEvent(async ({type, detail}) => {
  const {notification, pressAction} = detail;

  if (type === EventType.PRESS) {
    // Open deep link or navigate when app is killed/background
    Linking.openURL('myapp://Notification');
  }
});

const queryClient = new QueryClient();

const App = () => {
  const app = getApp();
  const messaging = getMessaging(app);

const requestPermission = async () => {
  if (Platform.OS === 'ios') {
    await messaging().requestPermission();
    await getFcmTokenAndStore();
  } else if (Platform.OS === 'android') {
    if (Platform.Version >= 33) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
      );
      if (granted === PermissionsAndroid.RESULTS.GRANTED) {
        await getFcmTokenAndStore();
      }
    } else {
      await getFcmTokenAndStore();
    }
  }
};

  const getFcmTokenAndStore = async () => {



getDeviceToken.then( async (token) => {
  console.log('promise token: ', token);
})
    const token = await getFcmToken(messaging);
    store.dispatch(setFcmToken(token));
  };

  const showLocalNotification = async (title, body) => {
    await notifee.displayNotification({
      title,
      body,
      android: {
        channelId: 'default',
        smallIcon: 'ic_launcher',
      },
    });
  };

  const createChannel = async () => {
    await notifee.createChannel({
      id: 'default',
      name: 'Default Channel',
      importance: AndroidImportance.HIGH,
    });
  };

  useEffect(() => {
    requestPermission();
    createChannel();

    const unsubscribe = onMessage(messaging, async remoteMessage => {
      if (remoteMessage.notification) {
        showLocalNotification(
          remoteMessage.notification.title,
          remoteMessage.notification.body,
        );
      }
    });

    setBackgroundMessageHandler(messaging, async remoteMessage => {
      // handle background notification if needed
    });

    onNotificationOpenedApp(messaging, remoteMessage => {
      // handle notification opened
    });

    getInitialNotification(messaging).then(remoteMessage => {
      if (remoteMessage) {
        // handle notification opened
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    const handleOpenURL = event => {
      // console.log('Opened from notification:', event.url);
    };
    const subscription = Linking.addEventListener('url', handleOpenURL);
    return () => {
      subscription.remove();
    };
  }, []);

  return (
    <GestureHandlerRootView style={{flex: 1}}>
      <QueryClientProvider client={queryClient}>
        <Provider store={store}>
          <PersistGate loading={null} persistor={persistor}>
            <MenuProvider>
              <SafeAreaView style={{flex: 1, backgroundColor: 'white'}}>
                <StackNavigation />
                <Toast />
              </SafeAreaView>
            </MenuProvider>
          </PersistGate>
        </Provider>
      </QueryClientProvider>
    </GestureHandlerRootView>
  );
};

export default App;
