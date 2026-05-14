import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
  Linking,
  Keyboard,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import CustomTextInput from '../../components/Custom/TextInput';
import Feather from 'react-native-vector-icons/Feather';
import Fontisto from 'react-native-vector-icons/Fontisto';
import Button from '../../components/Custom/Button';
import { Logo } from '../../assets/images';
import { useMutation } from '@tanstack/react-query';
import apiCall, { apiCallAdmin } from '../../utilities/Helpers';
import { useAppSelector } from '../../store/store';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { useNavigation } from '@react-navigation/native';
import CheckBox from 'react-native-check-box';
import { useAppDispatch } from '../../store/store';
import { setAuthData } from '../../store/auth/authSlice';
import Toast from 'react-native-toast-message';

const SignUpScreen = () => {
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const [isFocused, setIsFocused] = useState(true);
  const [isFocusedName, setIsFocusedName] = useState(false);
  const [isFocusedPassword, setIsFocusedPassword] = useState(false);
  const [isFocusedReferral, setIsFocusedReferral] = useState(false);
  const [isFocusedMobile, setIsFocusedMobile] = useState(false);
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [mobile, setMobile] = useState('');
  const [password, setPassword] = useState('');
  const [referral, setReferral] = useState('');
  const [isAgreed, setIsAgreed] = useState(false);
  const [forgetErrors, setForgetErrors] = useState();
  const [showPassword, setShowPassword] = useState(false);
  const token = useAppSelector(state => state.auth.authData?.accessToken);

  const validateForm = () => {
    const tempErrors = { email: '' };
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      tempErrors.email = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(email)) {
      tempErrors.email = 'Please enter a valid email';
      isValid = false;
    }
    if (!name.trim()) {
      tempErrors.name = 'Name is required';
      isValid = false;
    }
    if (!mobile.trim()) {
      tempErrors.mobile = 'Mobile is required';
      isValid = false;
    }
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

    if (!password.trim()) {
      tempErrors.password = 'Password is required';
      isValid = false;
    } else if (!passwordRegex.test(password)) {
      tempErrors.password =
        'Password must be 8+ characters with uppercase, lowercase, number, and special character';
      isValid = false;
    }

    if (!isAgreed) {
      tempErrors.isAgreed = 'Please agree to the terms before continuing.';
      isValid = false;
    }
    setForgetErrors(tempErrors);
    return isValid;
  };

  const { isPending: isSignUpPending, mutate: signUpMutate } = useMutation({
    mutationFn: () =>
      apiCallAdmin(
        '/signUp',
        {
          email: email,
          emp_name: name,
          password: password,
          refferal_cd: referral,
          mobile,
        },
        null,
      ),
    onSuccess: res => {
      const authResponse = res?.data?.data;
      const userEmail = res?.data?.data?.email;
      dispatch(setAuthData(authResponse));
      // navigation.reset({
      //   index: 0,
      //   routes: [
      //     {
      //       name: 'VerifyEmailScreen',
      //       params: {userEmail},
      //     },
      //   ],
      // });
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
        text1: `${error.response.data.message}`,
      });
    },
  });

  const handlePress = () => {
    Keyboard.dismiss();
    if (validateForm()) {
      signUpMutate();
    }
    // navigation.navigate('VerifyEmailScreen');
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
              Create your account to get started
            </Text>
          </View>
          <View style={{ gap: hp(1), marginTop: hp(2) }}>
            <CustomTextInput
              placeholder={'Enter your email'}
              value={email}
              onchange={text => {
                setEmail(text);
              }}
              onBlur={() => {
                setIsFocused(false);
              }}
              onFocus={() => {
                setIsFocused(true);
              }}
              isFocused={isFocused}
              icon={
                <Fontisto
                  name="email"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
              inputMode={'email'}
            />
            {forgetErrors?.email && (
              <ErrorMessage message={forgetErrors?.email} />
            )}

            <CustomTextInput
              placeholder={'Enter your name'}
              value={name}
              onchange={text => {
                setName(text);
              }}
              onBlur={() => {
                setIsFocusedName(false);
              }}
              onFocus={() => {
                setIsFocusedName(true);
              }}
              isFocused={isFocusedName}
              icon={
                <Feather
                  name="user"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
              inputMode={'email'}
            />
            {forgetErrors?.name && (
              <ErrorMessage message={forgetErrors?.name} />
            )}

            <CustomTextInput
              placeholder={'Enter your mobile number'}
              value={mobile}
              onchange={text => {
                setMobile(text);
              }}
              onBlur={() => {
                setIsFocusedMobile(false);
              }}
              onFocus={() => {
                setIsFocusedMobile(true);
              }}
              isFocused={isFocusedName}
              icon={
                <Feather
                  name="phone-call"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
              inputMode={'numeric'}
            />
            {forgetErrors?.mobile && (
              <ErrorMessage message={forgetErrors?.mobile} />
            )}

            <CustomTextInput
              placeholder={'Enter your password'}
              value={password}
              onchange={text => {
                setPassword(text);
              }}
              onBlur={() => {
                setIsFocusedPassword(false);
              }}
              onFocus={() => {
                setIsFocusedPassword(true);
              }}
              isFocused={isFocusedPassword}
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
            {forgetErrors?.password && (
              <ErrorMessage message={forgetErrors?.password} />
            )}

            {/* <CustomTextInput
              placeholder={'Enter your referral code'}
              value={referral}
              onchange={text => {
                setReferral(text);
              }}
              onBlur={() => {
                setIsFocusedReferral(false);
              }}
              onFocus={() => {
                setIsFocusedReferral(true);
              }}
              isFocused={isFocusedReferral}
              icon={
                <Feather
                  name="codesandbox"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
              inputMode={'email'}
            />
            {forgetErrors?.referral && (
              <ErrorMessage message={forgetErrors?.referral} />
            )} */}
            <View style={styles.checkboxContainer}>
              <CheckBox
                isChecked={isAgreed}
                onClick={() => setIsAgreed(!isAgreed)}
                checkBoxColor={COLORS.primaryColor}
                keyboardShouldPersistTaps="handled"
              />
              <Text style={styles.checkboxText}>
                By clicking Sign-Up below you agree to our&nbsp;
                <Text
                  style={styles.linkText}
                  onPress={() =>
                    Linking.openURL(
                      'https://www.tasklens.in/Term-and-conditions.html',
                    )
                  }
                >
                  Terms of Service
                </Text>
                ,&nbsp;
                <Text
                  style={styles.linkText}
                  onPress={() =>
                    Linking.openURL('https://www.tasklens.in/Privacy.html')
                  }
                >
                  Privacy Policy
                </Text>
                , and&nbsp;
                <Text
                  style={styles.linkText}
                  onPress={() =>
                    Linking.openURL('https://www.tasklens.in/tasklens/#contact')
                  }
                >
                  Contact Us
                </Text>
                .
              </Text>
            </View>

            {forgetErrors?.isAgreed && (
              <ErrorMessage message={forgetErrors?.isAgreed} />
            )}

            <Button
              title={'Sign Up'}
              isLoading={isSignUpPending}
              onPress={handlePress}
            />
          </View>
        </View>
      </ScrollView>
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
          paddingVertical: hp(1),
          gap: hp(0.5),
        }}
      >
        <Text
          style={{
            color: COLORS.black,
            fontSize: textFonts.sm.fontSize,
            fontFamily: 'Poppins-MEdium',
          }}
        >
          Already have an account?
        </Text>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            navigation.navigate('LoginScreen');
          }}
        >
          <Text
            style={{
              color: COLORS.primaryColor,
              fontSize: textFonts.sm.fontSize,
              fontWeight: '500',
              textDecorationLine: 'underline',
            }}
          >
            Sign-In
          </Text>
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: hp(1),
    paddingVertical: hp(2),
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
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    flexWrap: 'wrap',
    // marginBottom: hp(2),
  },
  linkText: {
    color: COLORS.primaryColor,
    textDecorationLine: 'underline',
    fontFamily: 'Poppins-Light',
  },
  checkboxText: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Light',
  },
});
export default SignUpScreen;
