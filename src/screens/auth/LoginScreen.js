import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Keyboard,
  Linking,
    Platform,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import CustomTextInput from '../../components/Custom/TextInput';
import Feather from 'react-native-vector-icons/Feather';
import Button from '../../components/Custom/Button';
import { Logo } from '../../assets/images';
import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import apiCall, { apiCallAdmin } from '../../utilities/Helpers';
import { useMutation } from '@tanstack/react-query';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { useAppDispatch } from '../../store/store';
import { setAuthData } from '../../store/auth/authSlice';
import { useAppSelector } from '../../store/store';
import DeviceInfo from 'react-native-device-info';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Toast from 'react-native-toast-message';
import {AppVersion} from '../../components/Custom/AppVersion';

const LoginScreen = () => {
  const dispatch = useAppDispatch();
  const [emailFocus, setEmailFocus] = useState(true);
  const [passwordFocus, setPasswordFocus] = useState(false);
  const [loginPinFocus, setLoginPinFocus] = useState(false);
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showLoginPin, setShowLoginPin] = useState(false);
  const [errors, setErrors] = useState({ email: '', password: '' });
  const fcmToken = useAppSelector(state => state.auth?.fcmToken);
  const token = useAppSelector(state => state.auth?.token);
  const deviceId = DeviceInfo.getUniqueId();
  const phoneNumber = '919041818149';
  const message = 'Hello! I need some help.';
  const sendToWhatsApp = () => {
    const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(
      message,
    )}`;
    Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('Error', 'WhatsApp is not installed on this device');
        }
      })
      .catch(err => console.error('Error opening WhatsApp:', err));
  };

  const { isPending: isLoggingIn, mutate: loginMutate } = useMutation({
    mutationFn: async () => {
      const deviceId = await DeviceInfo.getUniqueId();
       const osVersion = DeviceInfo.getSystemVersion();
      return apiCall(
        '/login',
        {
          email: email,
          password: password,
          deviceId,
          osVersion,
          platform: Platform.OS,
          AppVersion: DeviceInfo.getVersion(),
        },
        null,
      );
    },
    onSuccess: res => {
      const authResponse = res?.data?.data;
      const accessToken = authResponse?.accessToken;
      dispatch(setAuthData(authResponse));
      SendFcmToken({accessToken});
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
      const userEmail = res?.data?.data?.email;
      if (
        res?.data?.data?.account_type === 'E' ||
        res?.data?.data?.account_type === 'H' ||
        res?.data?.data?.account_type === 'T'
      ) {
        navigation.reset({
          index: 0,
          routes: [
            {
              name: 'TabNavigation',
              state: {
                routes: [{ name: 'HomeScreen' }],
              },
            },
          ],
        });
      } else {
        if (res?.data?.data?.userInfo !== null) {
          if (res?.data?.data?.userInfo?.verify_status === 'N') {
            navigation.reset({
              index: 0,
              routes: [{ name: 'VerifyEmailScreen', params: { userEmail } }],
            });
          } else {
            navigation.reset({
              index: 0,
              routes: [
                {
                  name: 'AdminTabNavigation',
                  state: {
                    routes: [{ name: 'DashboardScreen' }],
                  },
                },
              ],
            });
          }
        }
        // }
        else {
        }
      }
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

  const SendFcmToken = async ({accessToken}) => {
    try {
      const res = await apiCallAdmin(
        '/fcmToken',
        {
          token: fcmToken || '',
        },
        accessToken,
      );
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
    }
  };

  const validateForm = () => {
    const tempErrors = { email: '', password: '', loginPin: '' };
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      tempErrors.email = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(email)) {
      tempErrors.email = 'Please enter a valid email';
      isValid = false;
    }

    const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
    if (!password.trim()) {
      tempErrors.password = 'Password is required';
      isValid = false;
    } else if (password.length < 8) {
      tempErrors.password = 'Password must be at least 8 characters';
      isValid = false;
    } else if (!passwordRegex.test(password)) {
      tempErrors.password = 'Use 8+ chars with letters & numbers';
      isValid = false;
    }
    setErrors(tempErrors);
    return isValid;
  };

  const handleLogin = () => {
    if (validateForm()) {
      Keyboard.dismiss();
      loginMutate();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
      >
        <BackgroundScreen
          isHeader={false}
          isImage={true}
          headerTitle={false}
          imageURL={Logo}
        />
        <View style={styles.modalContainer}>
          <View style={styles.centerContainer}>
            <Text style={styles.title}>Welcome To TaskLens</Text>
            <Text style={styles.subTitle}>
              Enter your email & password to login
            </Text>
          </View>
          <View style={{ gap: hp(1), marginTop: hp(2) }}>
            <View>
              <CustomTextInput
                placeholder={'Enter your email'}
                value={email}
                onchange={val => setEmail(val)}
                onBlur={() => setEmailFocus(false)}
                onFocus={() => setEmailFocus(true)}
                isFocused={emailFocus}
                icon={
                  <Feather
                    name="user"
                    size={18}
                    color={COLORS.placeHolderColor}
                  />
                }
                inputMode={'email'}
              />
              <ErrorMessage message={errors.email} />
            </View>
            <View>
              <CustomTextInput
                placeholder={'Enter your password'}
                value={password}
                onchange={val => setPassword(val)}
                onBlur={() => setPasswordFocus(false)}
                onFocus={() => setPasswordFocus(true)}
                isFocused={passwordFocus}
                icon={
                  <Feather
                    name="lock"
                    size={18}
                    color={COLORS.placeHolderColor}
                  />
                }
                inputMode={'text'}
                secureTextEntry={!showPassword}
                rightIcon={
                  <TouchableOpacity
                    onPress={() => setShowPassword(!showPassword)}
                  >
                    <Feather
                      name={showPassword ? 'eye' : 'eye-off'}
                      size={18}
                      color={password ? COLORS.black : COLORS.placeHolderColor}
                    />
                  </TouchableOpacity>
                }
              />
              <ErrorMessage message={errors.password} />
            </View>
            <Button
              title={'Login'}
              isLoading={isLoggingIn}
              onPress={handleLogin}
            />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginTop: hp(1),
              }}>
              <AppVersion />
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('ForgetPasswordScreen');
                }}
                style={{ marginLeft: 'auto', marginTop: hp(1) }}
              >
                <Text style={styles.forgetPasswordTitle}>Forget Password?</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: hp(1),
        }}
      >
        <Text
          style={{
            color: COLORS.errorTextColor,
            fontFamily: 'Poppins-SemiBold',
            fontSize: textFonts.xs.fontSize,
          }}
        >
          Product By <Text style={{ color: COLORS.green }}>WaheLink</Text>
        </Text>
      </View>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          gap: hp(1.5),
          justifyContent: 'center',
          marginBottom: hp(1.5),
        }}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            Linking.canOpenURL(`tel:${9041818149}`).then(supported => {
              if (supported) {
                Linking.openURL(`tel:${9041818149}`);
              } else {
                console.warn('Phone call not supported on this device');
              }
            });
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <Text style={{ fontFamily: 'Poppins-Medium', color: COLORS.black }}>
            Need Help? Call Us
          </Text>
          <Feather name="phone-call" size={20} color={COLORS.green} />
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            sendToWhatsApp();
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 4,
          }}
        >
          <FontAwesome name="whatsapp" size={22} color={COLORS.green} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          navigation.navigate('SignUpScreen');
        }}
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          marginBottom: 10,
        }}
      >
        <Text
          style={{
            color: COLORS.black,
            fontSize: textFonts.xs.fontSize,
            fontFamily: 'Poppins-Medium',
          }}
        >
          Create free{' '}
          <Text
            style={{
              color: COLORS.primaryColor,
              textDecorationLine: 'underline',
              fontSize: textFonts.xs.fontSize,
              fontFamily: 'Poppins-Medium',
            }}
          >
            SignUp
          </Text>
        </Text>
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    elevation: 1,
    marginTop: -hp(4),
    marginHorizontal: hp(1.5),
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(2.5),
  },
  centerContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  title: {
    color: COLORS.title,
    fontSize: textFonts.lg.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  subTitle: {
    color: COLORS.subTitle,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  forgetPasswordTitle: {
    color: COLORS.primaryColor,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  flexrowContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: hp(0.5),
    marginVertical: hp(1),
  },
});
export default LoginScreen;
