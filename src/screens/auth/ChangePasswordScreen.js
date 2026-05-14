import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';
import CustomTextInput from '../../components/Custom/TextInput';
import Feather from 'react-native-vector-icons/Feather';
import Button from '../../components/Custom/Button';
import {Logo} from '../../assets/images';
import {useMutation} from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import {setAuthData} from '../../store/auth/authSlice';
import {useAppDispatch, useAppSelector} from '../../store/store';
import {useNavigation} from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const ChangePasswordScreen = () => {
  const dispatch = useAppDispatch();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [changePasswordError, setChangePasswordError] = useState('');
  const [passwordFocus, setPasswordFocus] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showChangePassword, setshowChangePassword] = useState(false);
  const [changePasswordFocus, setChangePasswordFocus] = useState(false);
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const {isPending: isChangePassword, mutate: changePasswordMutate} =
    useMutation({
      mutationFn: () =>
        apiCall(
          '/changePassword',
          {
            newpassword: password,
            confirmpassword: confirmPassword,
          },
          token,
        ),
      onSuccess: res => {
        const authResponse = res?.data?.data;
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
        navigation.goBack();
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

  const handlePress = () => {
    let isValid = true;
    let tempErrors = {};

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

    if (!confirmPassword.trim()) {
      tempErrors.confirmPassword = 'Confirm password is required';
      isValid = false;
    } else if (password !== confirmPassword) {
      tempErrors.confirmPassword = 'Passwords do not match';
      isValid = false;
    }
    setChangePasswordError(tempErrors);
    if (!isValid) return;
    changePasswordMutate();
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <BackgroundScreen
          isHeader={true}
          isImage={true}
          headerTitle={'Change Password'}
          imageURL={Logo}
        />
        <View style={styles.modalContainer}>
          <View style={styles.centerContainer}>
            <Text style={styles.title}>Welcome To TaskLens</Text>
            <Text style={[styles.subTitle, {textAlign: 'center'}]}>
              Please Enter new password to change your password
            </Text>
          </View>
          <View style={{gap: hp(1), marginTop: hp(2)}}>
            <CustomTextInput
              placeholder={'Enter your password'}
              value={password}
              onchange={text => setPassword(text)}
              isFocused={passwordFocus}
              onBlur={() => setPasswordFocus(false)}
              onFocus={() => setPasswordFocus(true)}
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
                  onPress={() => setShowPassword(!showPassword)}>
                  <Feather
                    name={showPassword ? 'eye' : 'eye-off'}
                    size={18}
                    color={password ? COLORS.black : COLORS.placeHolderColor}
                  />
                </TouchableOpacity>
              }
            />

            <CustomTextInput
              placeholder={'Confirm your password'}
              value={confirmPassword}
              onchange={text => setConfirmPassword(text)}
              isFocused={changePasswordFocus}
              onBlur={() => setChangePasswordFocus(false)}
              onFocus={() => setChangePasswordFocus(true)}
              icon={
                <Feather
                  name="lock"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
              inputMode={'text'}
              secureTextEntry={!showChangePassword}
              rightIcon={
                <TouchableOpacity
                  onPress={() => setshowChangePassword(!showChangePassword)}>
                  <Feather
                    name={showChangePassword ? 'eye' : 'eye-off'}
                    size={18}
                    color={
                      confirmPassword ? COLORS.black : COLORS.placeHolderColor
                    }
                  />
                </TouchableOpacity>
              }
            />

            {changePasswordError?.confirmPassword ? (
              <Text style={styles.errorText}>
                {changePasswordError?.confirmPassword}
              </Text>
            ) : null}

            <Button
              title={'Change Password'}
              isLoading={isChangePassword}
              onPress={handlePress}
            />
          </View>
        </View>
      </ScrollView>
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
    paddingHorizontal: hp(2),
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
  errorText: {
    color: COLORS.errorTextColor,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
  },
});

export default ChangePasswordScreen;
