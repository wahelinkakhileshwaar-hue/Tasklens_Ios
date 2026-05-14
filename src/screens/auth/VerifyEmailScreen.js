import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  Image,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Linking,
  Alert,
} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {EmailVerificationImage} from '../../assets/images';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';
import Button from '../../components/Custom/Button';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useMutation} from '@tanstack/react-query';
import {useAppDispatch, useAppSelector} from '../../store/store';
import {apiCallAdmin} from '../../utilities/Helpers';
import {useQuery} from '@tanstack/react-query';
import useErrorHandler from '../../hooks/useErrorHandler';
import axios from 'axios';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {BaseURLAdmin} from '../../config';
import {logout} from '../../store/auth/authSlice';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import moment from 'moment';
import Toast from 'react-native-toast-message';

const VerifyEmailScreen = ({route}) => {
  const userEmail = route?.params?.userEmail;
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const isFocused = useIsFocused();
  const [date, setDate] = useState(new Date());
  const [modalVisible, setModalVisible] = useState(false);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const startDate = moment();

  const {isPending: isVerificationEmail, mutate: VerificationEmailMutate} =
    useMutation({
      mutationFn: () => apiCallAdmin('/resend-verification', {}, token),
      onSuccess: res => {
        // const authResponse = res?.data?.data;
            Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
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

  const fetchVerificationStatus = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/dashboard?month=${moment(date).format(
        'MM',
      )}&year=${moment(date).format('YYYY')}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    if (response?.data?.user?.userInfo?.verify_status === 'Y') {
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

  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: verificationData,
  } = useQuery({
    queryKey: ['verificationData'],
    queryFn: fetchVerificationStatus,
    gcTime: 0,
    enabled: false,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const handleLogout = () => {
    dispatch(logout());
    navigation.reset({
      index: 0,
      routes: [{name: 'LoginScreen'}],
    });
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={false}
        isImage={false}
        headerTitle={'Verification Email'}
        imageURL={''}
        isTask={true}
      />
      <View style={styles.headerContiner}>
        <Text style={styles.titles}>Verification Email</Text>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setModalVisible(true)}
          style={{
            backgroundColor: COLORS.white,
            borderRadius: 20,
            paddingHorizontal: hp(2),
            paddingVertical: hp(0.5),
          }}>
          <Text
            style={[
              styles.titles,
              {color: COLORS.primaryColor, fontFamily: 'Poppins-Medium'},
            ]}>
            LogOut
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.flexConteiner}>
        <Image
          source={EmailVerificationImage}
          style={{
            height: 200,
            width: '100%',
            resizeMode: 'contain',
            marginTop: hp(10),
          }}
        />
        <View
          style={{
            marginTop: hp(3),
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <Text style={styles.title}>We have sent you an email</Text>
          <Text style={styles.subTitle}>
            Click on the email verification link sent to you on{' '}
            <Text
              style={{
                color: COLORS.subTitle,
                fontSize: 14,
                fontFamily: 'Poppins-Medium',
              }}>
              {userEmail || 'N/A'}
            </Text>
          </Text>
          <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              flexDirection: 'row',
              paddingVertical: hp(1),
              gap: hp(0.5),
            }}>
            <Text
              style={{
                color: COLORS.subTitle,
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Light',
              }}>
              Didn't receive the email yet?
            </Text>
            <TouchableOpacity
              disabled={isVerificationEmail}
              activeOpacity={0.9}
              onPress={() => {
                VerificationEmailMutate();
              }}>
              {isVerificationEmail ? (
                <ActivityIndicator size={'small'} color={COLORS.primaryColor} />
              ) : (
                <Text style={styles.sendAgainButton}>Send Again</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <Button
          title={'Open Email App'}
          onPress={() => {
            Linking.openURL('https://gmail.app.goo.gl');
          }}
        />
        <TouchableOpacity
          disabled={isPending}
          activeOpacity={0.1}
          onPress={() => {
            refetch();
          }}
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            paddingVertical: hp(1.5),
            flexDirection: 'row',
            gap: hp(0.5),
            marginTop: hp(0.5),
          }}>
          <Text
            style={{
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
              fontSize: textFonts.sm.fontSize,
            }}>
            Refresh
          </Text>
          {isPending || isRefetching ? (
            <ActivityIndicator size={'small'} color={COLORS.black} />
          ) : (
            <FontAwesome name="refresh" size={16} color={COLORS.black} />
          )}
        </TouchableOpacity>
      </View>
      {modalVisible && (
        <ConfirmationModal
          visible={modalVisible}
          title="Confirm Logout"
          subtitle="Are you sure you want to log out?"
          confirmText="Logout"
          cancelText="Cancel"
          onConfirm={() => {
            setModalVisible(false);
            handleLogout();
          }}
          onCancel={() => setModalVisible(false)}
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
  flexConteiner: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: COLORS.black,
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.sm.fontSize,
  },
  subTitle: {
    color: COLORS.subTitle,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
    textAlign: 'center',
  },
  buttonContainer: {
    position: 'absolute',
    bottom: hp(1.5),
    right: hp(1.5),
    left: hp(1.5),
  },
  sendAgainButton: {
    color: COLORS.primaryColor,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
    textDecorationLine: 'underline',
  },
  headerContiner: {
    // position: 'absolute',
    // top: hp(4),
    marginTop: -hp(6.5),
    paddingHorizontal: hp(1.5),
    justifyContent: 'space-between',
    flexDirection: 'row',
    alignItems: 'center',
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
});

export default VerifyEmailScreen;
