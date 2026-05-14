import React, {useEffect, useState} from 'react';
import {StyleSheet, View, Image, StatusBar} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import {COLORS} from '../../utilities/Colors';
import {widthPercentageToDP as wp} from 'react-native-responsive-screen';
import {SplashLogo} from '../../assets/images';
import {useNavigation, useIsFocused} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from '../../store/store';
import {BaseURLAdmin} from '../../config';
import axios from 'axios';
import {useQuery} from '@tanstack/react-query';
import useErrorHandler from '../../hooks/useErrorHandler';
import moment from 'moment';
import {apiCallAdmin} from '../../utilities/Helpers';
import { setAuthData } from '../../store/auth/authSlice';

const SplashScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const dispatch = useAppDispatch();
  const authData = useAppSelector(state => state.auth.authData);
  const fcmToken = useAppSelector(state => state.auth?.fcmToken);
  const [date, setDate] = useState(new Date());
  const accountType = authData?.account_type;
  const token = authData?.accessToken;
  const firstRingPadding = useSharedValue(0);
  const secondRingPadding = useSharedValue(0);
  const firstRingStyle = useAnimatedStyle(() => ({
    padding: firstRingPadding.value,
  }));
  const secondRingStyle = useAnimatedStyle(() => ({
    padding: secondRingPadding.value,
  }));
  const errorHandler = useErrorHandler();
  useEffect(() => {
    firstRingPadding.value = 0;
    secondRingPadding.value = 0;

    setTimeout(() => {
      firstRingPadding.value = withSpring(wp(8));
    }, 100);
    setTimeout(() => {
      secondRingPadding.value = withSpring(wp(8));
    }, 200);
  }, []);

  const fetchVerificationStatus = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/dashboard?month=${moment(date).format(
        'MM',
      )}&year=${moment(date).format('YYYY')}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: `Bearer ${token}`,
        },
      },
    );
    const authResponse = response?.data?.user;
    dispatch(setAuthData(authResponse));
    const userEmail = response?.data?.user?.email;
    const {verify_status, order_status} = response?.data?.user?.userInfo || {};
    if (verify_status === 'Y') {
      if (order_status !== null) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'AdminTabNavigation',
              state: {
                routes: [{name: 'DashboardScreen'}],
              },
            },
          ],
        });
      } else {

      }
    } else {
      // navigation.reset({
      //   index: 0,
      //   routes: [{name: 'VerifyEmailScreen', params: {userEmail}}],
      // });
         navigation.reset({
          index: 0,
          routes: [
            {
              name: 'AdminTabNavigation',
              state: {
                routes: [{name: 'DashboardScreen'}],
              },
            },
          ],
        });
    }

    return response.data;
  };

  const {isError, error, refetch, data} = useQuery({
    queryKey: ['verificationData'],
    queryFn: fetchVerificationStatus,
    enabled: false,
    gcTime: 0,
  });

  useEffect(() => {
    if (isError && isFocused) {
      errorHandler(error, 'Error verifying account', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!token) {
        navigation.reset({
          index: 0,
          routes: [{name: 'LoginScreen'}],
        });
      } else if (
        accountType === 'E' ||
        accountType === 'H' ||
        accountType === 'T'
      ) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'TabNavigation',
              state: {
                routes: [{name: 'HomeScreen'}],
              },
            },
          ],
        });
      } else {
        refetch();
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [token, accountType, isFocused]);

  const SendFcmToken = async ({}) => {
    try {
      const res = await apiCallAdmin(
        '/fcmToken',
        {
          token: fcmToken || '',
        },
        token,
      );
      // console.log('FCM Token sent successfully:', res);
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
    }
  };

  useEffect(() => {
    if (token && fcmToken) {
      SendFcmToken({});
    }
  }, [token, fcmToken]);

  return (
    <View style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.white} />
      <Animated.View style={[styles.firstRing, firstRingStyle]}>
        <Animated.View style={[styles.secondRing, secondRingStyle]}>
          <View style={styles.logoContainer}>
            <Image
              source={SplashLogo}
              style={styles.logo}
              resizeMode="contain"
            />
          </View>
        </Animated.View>
      </Animated.View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
  },
  firstRing: {
    backgroundColor: '#e2f6fd',
    borderRadius: 200,
  },
  secondRing: {
    backgroundColor: '#c1edfd',
    borderRadius: 200,
  },
  logoContainer: {
    height: 182,
    width: 182,
    borderRadius: 96,
    backgroundColor: '#4194b2',
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    height: 190,
    width: 190,
    borderRadius: 20,
    tintColor: COLORS.white,
  },
});

export default SplashScreen;
