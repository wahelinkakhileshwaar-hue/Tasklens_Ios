import React, {useState, useEffect} from 'react';
import {
  TouchableOpacity,
  View,
  Text,
  StyleSheet,
  Image,
  ScrollView,
  TextInput,
  ActivityIndicator,
  PermissionsAndroid,
  Platform,
  Linking,
  Keyboard,
  Dimensions,
  Alert,
} from 'react-native';
import {logout} from '../../store/auth/authSlice';
import {setAuthData} from '../../store/auth/authSlice';
import {textFonts} from '../../utilities/TypoGraphy';
import {useNavigation} from '@react-navigation/native';
import {useAppDispatch, useAppSelector} from '../../store/store';
import {COLORS} from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {ProfilePicture} from '../../assets/images';
import Feather from 'react-native-vector-icons/Feather';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import Entypo from 'react-native-vector-icons/Entypo';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useMutation} from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';  
import {launchCamera} from 'react-native-image-picker';
import {Image as CompressorImage} from 'react-native-compressor';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import axios from 'axios';
import {BaseURL} from '../../config';
import {forceStopAllLocationServices} from '../../utilities/Helpers';
import notifee from '@notifee/react-native';
import Toast from 'react-native-toast-message';
import {
  startTracking,
  stopTracking,
  getPendingLocations,
  markLocationsSynced,
  clearAll,
} from '../../native/useNativeLocation';
import BackgroundFetch from 'react-native-background-fetch';
import {AppVersion} from '../../components/Custom/AppVersion';
import QRCode from 'react-native-qrcode-svg';
import { QrCode } from '../../assets/images';


const ProfileScreen = () => {
  const naviagtion = useNavigation();
  const dispatch = useAppDispatch();
  const [compressedImageUri, setCompressedImageUri] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [loadingField, setLoadingField] = useState(null);
  const [isEditProfile, setIsEditProfile] = useState(false);
  const [isEditingEmail, setIsEditingEmail] = useState(false);
  const [isEditingPhone, setIsEditingPhone] = useState(false);
  const emails = useAppSelector(state => state.auth.authData?.email);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const RoleType = useAppSelector(state => state.auth.authData?.permissions);
  const mobileNumbers = useAppSelector(state => state.auth.authData?.mobile);
  const currentAuthData = useAppSelector(state => state.auth.authData);
  const [email, setEmail] = useState(emails || 'xyz@gmail.com');
  const [mobileNumber, setMobileNumber] = useState(
    mobileNumbers || 'XXXX123456',
  );
  const userName = useAppSelector(state => state.auth.authData?.username);
  const userDepartment = useAppSelector(state => state.auth.authData?.dep_name);
  const profile_picture = useAppSelector(
    state => state.auth.authData?.profile_picture,
  );
  const QRCodeValue = useAppSelector(state => state.auth.authData?.contact_url);
  const isValidEmail = email => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const isValidPhoneNumber = number => {
    const regex = /^\d{10}$/;
    return regex.test(number);
  };

  const handleEmailToggle = () => {
    if (isEditingEmail) {
      if (!isValidEmail(email)) {
          Toast.show({
        type: 'error',
        text1: 'Please enter a valid email address',
      });
        return;
      }
      setLoadingField('email');
      Keyboard.dismiss();
      uploadImage();
    }
    setIsEditingEmail(!isEditingEmail);
  };

  const handlePhoneToggle = () => {
    if (isEditingPhone) {
      if (!isValidPhoneNumber(mobileNumber)) {
           Toast.show({
        type: 'error',
        text1: 'Please enter a valid 10-digit phone number',
      });
        return;
      }
      setLoadingField('phone');
      Keyboard.dismiss();
      uploadImage();
    }
    setIsEditingPhone(!isEditingPhone);
  };

  const {isPending: isChangeTaskStatus, mutate: changeTaskStatusMutate} =
    useMutation({
      mutationFn: () => apiCall('/logout', {}, token),
      onSuccess: async res => {
        console.log(res,'logout response--');
        await forceStopAllLocationServices();
        stopTracking();
        await BackgroundFetch.stop();
        handleLogout();
          Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
        setModalVisible(false);
      },
      onError: error => {
        console.log(error,'logout error--');
        const message =
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong';
            Toast.show({
        type: 'error',
        text1: `${message}`,
      });
        setModalVisible(false);
      },
    });

  const handleLogout = () => {
    dispatch(logout());
    naviagtion.reset({
      index: 0,
      routes: [{name: 'LoginScreen'}],
    });
  };

  const uploadImage = async () => {
    setIsEditProfile(true);
    try {
      const formData = new FormData();
      if (compressedImageUri?.uri) {
        formData.append('profile_picture', {
          uri: compressedImageUri?.uri,
          type: compressedImageUri?.type,
          name: compressedImageUri?.name,
        });
      }
      formData.append('email', email);
      formData.append('mobile', mobileNumber);
      const response = await axios.post(`${BaseURL}/updateProfile`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });

      if (response?.data) {
        const updatedData = response?.data?.data;
        const newAuthData = {
          ...currentAuthData,
          email: updatedData.email,
          mobile: updatedData.mobile,
          profile_picture: updatedData?.file[0]?.uri,
        };
        setIsEditProfile(false);
        dispatch(setAuthData(newAuthData));
             Toast.show({
        type: 'success',
        text1: `${response?.data?.message}`,
      });
      }
    } catch (error) {
      setIsEditProfile(false);
      const message =
        error?.response?.data?.message || error?.message || 'Upload failed';
          Toast.show({
        type: 'error',
        text1: `${message}`,
      });
    }
  };

  const openCamera = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
             Toast.show({
        type: 'error',
        text1:'Camera permission denied',
      });
          return;
        }
      }
      launchCamera(
        {
          mediaType: 'photo',
          cameraType: 'back',
          quality: 1,
        },
        async response => {
          if (response.didCancel || response.errorCode) {
            return;
          }
          const asset = response.assets?.[0];
          if (!asset || !asset.uri || !asset.fileName || !asset.type) {
            return;
          }
          const compressedUri = await CompressorImage.compress(asset.uri, {
            compressionMethod: 'auto',
            quality: 0.7,
          });
          const imageObject = {
            name: asset.fileName,
            type: asset.type,
            uri: compressedUri,
          };

          setCompressedImageUri(imageObject);
        },
      );
    } catch (err) {
    }
  };

  useEffect(() => {
    if (compressedImageUri?.uri) {
      setLoadingField(null);
      uploadImage();
    }
  }, [compressedImageUri]);

  return (
    <View style={styles.constiner}>
          <BackgroundScreen
          isHeader={false}
          isImage={false}
          headerTitle={false}
          imageURL={''}
          isHome={true}
        />
        <View style={[styles.flexrowContain,{marginVertical:hp(2),}]}>
          <View>
            <Image
              source={
                compressedImageUri?.uri
                  ? {uri: compressedImageUri?.uri}
                  : profile_picture
                  ? {uri: profile_picture}
                  : ProfilePicture
              }
              style={{
                height: hp(10),
                width: hp(10),
                borderRadius: hp(5),
                resizeMode: 'cover',
              }}
            />
            <TouchableOpacity
              onPress={openCamera}
              style={{
                position: 'absolute',
                bottom: 0,
                right: 0,
                backgroundColor: COLORS.white,
                borderRadius: hp(2.5),
                padding: 5,
                elevation: 4,
              }}>
              <Ionicons name="camera" size={16} color={COLORS.primaryColor} />
            </TouchableOpacity>
          </View>

          <Text style={styles.titles}>{userName || 'N/A'}</Text>
          <Text style={styles.subTitle}>{userDepartment}</Text>
        </View>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{rowGap: hp(2)}}>
        <View style={[styles.checkInContainer, {rowGap: hp(1)}]}>
          <TouchableOpacity activeOpacity={0.9} style={styles.flexrowContainer}>
            <View style={styles.innerRow}>
              <Fontisto name="email" size={20} color={COLORS.primaryColor} />
              <TextInput
                placeholder="Enter Email"
                placeholderTextColor={COLORS.black}
                value={email}
                editable={isEditingEmail || isEditProfile}
                onChangeText={text => setEmail(text)}
                style={[
                  styles.countTitle,
                  {color: isEditingEmail ? COLORS.black : COLORS.subTitle},
                ]}
              />
            </View>
            <TouchableOpacity activeOpacity={0.9} onPress={handleEmailToggle}>
              {loadingField === 'email' && isEditProfile ? (
                <ActivityIndicator size={'small'} color={COLORS.primaryColor} />
              ) : (
                <AntDesign
                  name={isEditingEmail ? 'arrowright' : 'edit'}
                  size={20}
                  color={COLORS.primaryColor}
                />
              )}
            </TouchableOpacity>
          </TouchableOpacity>
          <View style={styles.dashLines} />
          <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.flexrowContainer]}>
            <View style={styles.innerRow}>
              <Feather name="phone" size={20} color={COLORS.primaryColor} />
              <TextInput
                maxLength={10}
                placeholder="Enter mobile number"
                placeholderTextColor={COLORS.black}
                value={mobileNumber}
                keyboardType="numeric"
                editable={isEditingPhone || isEditProfile}
                onChangeText={text => setMobileNumber(text)}
                style={[
                  styles.countTitle,
                  {color: isEditingPhone ? COLORS.black : COLORS.subTitle},
                ]}
              />
            </View>
            <TouchableOpacity activeOpacity={0.9} onPress={handlePhoneToggle}>
              {loadingField === 'phone' && isEditProfile ? (
                <ActivityIndicator size={'small'} color={COLORS.primaryColor} />
              ) : (
                <AntDesign
                  name={isEditingPhone ? 'arrowright' : 'edit'}
                  size={20}
                  color={COLORS.primaryColor}
                />
              )}
            </TouchableOpacity>
          </TouchableOpacity>
          <View style={styles.dashLines} />

          <TouchableOpacity
            onPress={() => {
              naviagtion.navigate('ChangePasswordScreen');
            }}
            style={[styles.flexrowContainer, {paddingVertical: hp(1)}]}>
            <View style={[styles.flexrowContainer, {justifyContent: ''}]}>
              <Fontisto name="locked" size={18} color={COLORS.primaryColor} />
              <Text style={styles.countTitle}>Change Password</Text>
            </View>
            <Entypo
              name="chevron-small-right"
              size={20}
              color={COLORS.primaryColor}
            />
          </TouchableOpacity>
          <View style={styles.dashLines} />

          <TouchableOpacity
            onPress={() => {
              naviagtion.navigate('ChatNotes');
            }}
            style={[styles.flexrowContainer, {paddingVertical: hp(1)}]}>
            <View style={[styles.flexrowContainer, {justifyContent: ''}]}>
              <MaterialIcons
                name="speaker-notes"
                size={18}
                color={COLORS.primaryColor}
              />
              <Text style={styles.countTitle}>Notes</Text>
            </View>
            <Entypo
              name="chevron-small-right"
              size={20}
              color={COLORS.primaryColor}
            />
          </TouchableOpacity>
          <View style={styles.dashLines} />

          {RoleType?.HR === true && (
            <>
              <TouchableOpacity
                onPress={() => {
                  naviagtion.navigate('EditAttendance');
                }}
                style={[styles.flexrowContainer, {paddingVertical: hp(1)}]}>
                <View style={[styles.flexrowContainer, {justifyContent: ''}]}>
                  <MaterialIcons
                    name="calendar-month"
                    size={18}
                    color={COLORS.primaryColor}
                  />
                  <Text style={styles.countTitle}>Attendance</Text>
                </View>
                <Entypo
                  name="chevron-small-right"
                  size={20}
                  color={COLORS.primaryColor}
                />
              </TouchableOpacity>
              <View style={styles.dashLines} />
            </>
          )}

          <TouchableOpacity
            onPress={() => {
              const message = `Hey! Check out this awesome app on the Play Store: https://play.google.com/store/apps/details?id=com.tasklens&pcampaignid=web_share`;
              const url = `whatsapp://send?text=${encodeURIComponent(message)}`;

              Linking.canOpenURL(url)
                .then(supported => {
                  if (supported) {
                    Linking.openURL(url);
                  } else {
                    Alert.alert(
                      'WhatsApp not installed',
                      'Please install WhatsApp to share this message.',
                    );
                  }
                })
                .catch(err => {
                  console.error('An error occurred', err);
                });
            }}
            style={[styles.flexrowContainer, {paddingVertical: hp(1)}]}>
            <View style={[styles.flexrowContainer, {justifyContent: ''}]}>
              <Fontisto name="whatsapp" size={18} color={COLORS.primaryColor} />
              <Text style={styles.countTitle}>Refer</Text>
            </View>
            <Entypo
              name="chevron-small-right"
              size={20}
              color={COLORS.primaryColor}
            />
          </TouchableOpacity>
          <View style={styles.dashLines} />

            <TouchableOpacity
            onPress={() => {
              naviagtion.navigate('HolidayListScreen');
            }}
            style={[styles.flexrowContainer, {paddingVertical: hp(1)}]}>
            <View style={[styles.flexrowContainer, {justifyContent: ''}]}>
              <Fontisto name="holiday-village" size={18} color={COLORS.primaryColor} />
              <Text style={styles.countTitle}>Holiday List</Text>
            </View>
            <Entypo
              name="chevron-small-right"
              size={20}
              color={COLORS.primaryColor}
            />
          </TouchableOpacity>
          <View style={styles.dashLines} />

          <TouchableOpacity
            style={[styles.flexrowContainer, {paddingVertical: hp(1)}]}
            activeOpacity={0.9}
            onPress={() => setModalVisible(true)}>
            <View style={[styles.flexrowContainer, {justifyContent: ''}]}>
           <Feather
                name="log-out"
                size={18}
                color={COLORS.errorTextColor}
              />
              <Text style={styles.countTitle}>LogOut</Text>
            </View>
          </TouchableOpacity>

        <View
            style={{
              justifyContent: 'center',
              alignItems: 'center',
              // marginTop: hp(1),
            }}>
            <Text
              style={{
                color: COLORS.subTitle,
                fontSize: textFonts.sm.fontSize,
                fontFamily: 'Poppins-SemiBold',
              }}>
              MY QR Code
            </Text>
            <View
              style={{
                marginTop: hp(1),
                borderWidth: 0.5,
                borderColor: COLORS.subTitle,
                padding: hp(4),
                borderRadius: hp(1),
                backgroundColor: '#F0F0F0',
              }}>
              <Text
                style={{
                  textAlign: 'center',
                  marginBottom: hp(1.5),
                  color: COLORS.subTitle,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                }}>
                Scan & Connect Instantly
              </Text>
              <QRCode
                value={QRCodeValue}
                size={190}
                color="black"
                backgroundColor="#F0F0F0"
                logo={QrCode}
                logoSize={35}
                logoBackgroundColor="#F0F0F0"
                logoMargin={0.02}
                logoBorderRadius={60}
              />
            </View>
          </View>
        

          {modalVisible && (
            <ConfirmationModal
              visible={modalVisible}
              title="Confirm Logout"
              subtitle="Are you sure you want to log out?"
              confirmText="Logout"
              cancelText="Cancel"
              isLoading={isChangeTaskStatus}
              onConfirm={() => {
                changeTaskStatusMutate({});
                // setModalVisible(false);
              }}
              onCancel={() => setModalVisible(false)}
            />
          )}
        </View>
      </ScrollView>
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          paddingBottom: hp(1),
        }}>
        <Text
          style={{
            color: '#cbcbcb',
            fontFamily: 'Poppins-Medium',
            fontSize: textFonts.xs.fontSize,
          }}>
          TaskLens
        </Text>
        <Text
          style={{
            color: '#c8c8c8',
            fontFamily: 'Poppins-SemiBold',
            fontSize: textFonts.xs.fontSize,
          }}>
          Product By <Text style={{color: '#c8c8c8'}}>WaheLink</Text>
        </Text>
      <AppVersion/>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  constiner: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  flexrowContain: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -hp(19),
  },
  flexrowContains: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  imageContain: {height: hp(10), width: hp(10), resizeMode: 'contain'},
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
    marginTop:hp(1)
  },
  subTitle: {
    color: COLORS.white,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
  checkInContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(0.8),
    paddingVertical: hp(2),
    paddingHorizontal: hp(2),
    marginHorizontal: hp(1.5),
    // marginTop: -hp(5),
    rowGap: hp(2),
  },
  flexrowContainer: {
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    gap: hp(1.5),
  },
  timeTitle: {
    color: COLORS.black,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  countShow: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.sm.fontSize,
    color: COLORS.primaryColor,
  },
  countTitle: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
    color: COLORS.subTitle,
  },
  dashLines: {
    height: hp(0.1),
    backgroundColor: COLORS.backgroundColor,
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    paddingVertical:hp(1)
  },
  text: {
    color: COLORS.primaryColor,
    fontSize: 16,
  },
});

export default ProfileScreen;
