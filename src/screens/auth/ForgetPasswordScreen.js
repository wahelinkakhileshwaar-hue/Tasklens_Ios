import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Pressable,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import CustomTextInput from '../../components/Custom/TextInput';
import Feather from 'react-native-vector-icons/Feather';
import Button from '../../components/Custom/Button';
import { Logo } from '../../assets/images';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import { useAppSelector } from '../../store/store';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { useNavigation } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const ForgetPasswordScreen = () => {
  const navigation = useNavigation();
  const [isFocused, setIsFocused] = useState(false);
  const [forgetPassword, setForgetPassword] = useState('');
  const [forgetErrors, setForgetErrors] = useState();
  const token = useAppSelector(state => state.auth.authData?.accessToken);

  const { isPending: isForgetPassword, mutate: forgetPasswordMutate } =
    useMutation({
      mutationFn: () =>
        apiCall(
          '/forgotPassword',
          {
            email: forgetPassword,
          },
          null,
        ),
      onSuccess: res => {
        const authResponse = res?.data?.data;
            Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
        navigation.reset({
          index: 0,
          routes: [{ name: 'LoginScreen' }],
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

  const validateForm = () => {
    const tempErrors = { forgetPassword: '' };
    let isValid = true;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!forgetPassword.trim()) {
      tempErrors.forgetPassword = 'Email is required';
      isValid = false;
    } else if (!emailRegex.test(forgetPassword)) {
      tempErrors.forgetPassword = 'Please enter a valid email';
      isValid = false;
    }
    setForgetErrors(tempErrors);
    return isValid;
  };

  const handlePress = () => {
    if (validateForm()) {
      forgetPasswordMutate();
    }
  };

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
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
              Enter your email to reset your password
            </Text>
          </View>
          <View style={{ gap: hp(1), marginTop: hp(2) }}>
            <CustomTextInput
              placeholder={'Enter your email'}
              value={forgetPassword}
              onchange={text => {
                setForgetPassword(text);
              }}
              onBlur={() => {
                setIsFocused(false);
              }}
              onFocus={() => {
                setIsFocused(true);
              }}
              isFocused={isFocused}
              icon={
                <Feather
                  name="user"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
              inputMode={'email'}
            />
            {forgetErrors?.forgetPassword && (
              <ErrorMessage message={forgetErrors?.forgetPassword} />
            )}

            <Button
              title={'Forget Password'}
              isLoading={isForgetPassword}
              onPress={handlePress}
            />
          </View>
        </View>
      </ScrollView>
      <TouchableOpacity
        style={{ position: 'absolute', bottom: hp(2), alignSelf: 'center' }}
        onPress={() => navigation.goBack()}
      >
        <Text
          style={{
            color: COLORS.black,
            fontFamily: 'Poppins-Medium',
            fontSize: textFonts.sm.fontSize,
            textDecorationLine: 'underline',
          }}
        >
          Go Back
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
});
export default ForgetPasswordScreen;
