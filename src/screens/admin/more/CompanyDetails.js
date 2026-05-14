import React, {useState, useEffect} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Keyboard,
  Image,
  PermissionsAndroid,
  Text,
  KeyboardAvoidingView,
  Platform, Modal,
} from 'react-native';
import {COLORS} from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import Button from '../../../components/Custom/Button';
import {Image as CompressorImage} from 'react-native-compressor';
import {OfficeImage, ProfilePicture} from '../../../assets/images';
import {textFonts} from '../../../utilities/TypoGraphy';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {useAppDispatch, useAppSelector} from '../../../store/store';
import axios from 'axios';
import {BaseURLAdmin} from '../../../config';
import LablewithAstrick from '../../../components/Custom/LableWithAstrick';
import CustomTextInput from '../../../components/Custom/TextInput';
import ErrorMessage from '../../../components/Custom/ErrorMessage';
import {isPending} from '@reduxjs/toolkit';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {useQuery} from '@tanstack/react-query';
import {useMutation} from '@tanstack/react-query';
import {apiCallAdmin} from '../../../utilities/Helpers';
import Loader from '../../../components/Custom/Loader';
import SelectCustomDropdown from '../../../components/Custom/SelectCustomDropdown';
import Toast from 'react-native-toast-message';
import AddCurrentCompanyLocation from '../services/AddCurrentCompanyLocation';

const CompanyDetails = () => {
  const naviagtion = useNavigation();
  const isFocused = useIsFocused();
  const [compressedImageUri, setCompressedImageUri] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const emails = useAppSelector(state => state.auth.authData?.email);
  const [errors, setErrors] = useState('');
  const [isLoading, setIsLoading] = useState(false);
   const [visible, setVisible] = useState(false);
  const [form, setForm] = useState({
    companyName: '',
    state: null,
    companyAddress: '',
    gstNumber: 0,
    mobileNumbers: '',
    lat: '',
    lng: '',
  });

  const handleInputChange = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const {isPending: isCompanyDetailsPending, mutate: companyDetailMutation} =
    useMutation({
      mutationFn: () =>
        apiCallAdmin(
          '/addCompany',
          {
            name: form.companyName,
            state: form.state,
            mobile: form.mobileNumbers,
            gst: form.gstNumber,
            address: form.companyAddress,
              lat: form.lat,
            lng: form.lng,
          },
          token,
        ),
      onSuccess: res => {
        naviagtion.goBack();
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

  const validateForm = () => {
    const mobileRegex = /^[0-9]{10}$/;
    const newErrors = {};

    if (!form.companyName) newErrors.companyName = 'Company Name is required';
    // if (!form.companyAddress)
    //   newErrors.companyAddress = 'Company Address is required';
    if (!form.gstNumber) {
      newErrors.gstNumber = 'GST Number is required';
    } else if (form.gstNumber.length !== 15) {
      newErrors.gstNumber = 'GST Number must be 15 characters long';
    }

    if (!form.state) newErrors.state = 'State Type is required';

    if (!form.mobileNumbers) {
      newErrors.mobileNumbers = 'Mobile Number is required';
    } else if (!mobileRegex.test(form.mobileNumbers)) {
      newErrors.mobileNumbers = 'Please enter a valid 10-digit mobile number';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      Keyboard.dismiss();
      companyDetailMutation();
    }
  };

  const fetchSateData = async () => {
    const response = await axios.get(`${BaseURLAdmin}/states`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + token || '',
      },
    });
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: stateData,
  } = useQuery({
    queryKey: ['stateData'],
    queryFn: fetchSateData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();

  const fetchCompanyData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/editCompany?email=${emails}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return response.data;
  };
  const {
    isPending: isPendingCompany,
    isRefetching: isRefetchingCompany,
    isError: isCompanyError,
    error: companyError,
    refetch: companyRefetch,
    data: companyData,
  } = useQuery({
    queryKey: ['companyData'],
    queryFn: fetchCompanyData,
    gcTime: 0,
  });
  const companyDetails = companyData?.data;

  useEffect(() => {
    if (companyDetails && isFocused) {
      setForm(prev => ({
        ...prev,
        companyName: companyDetails?.name || '',
        companyAddress: companyDetails?.address || '',
        mobileNumbers: companyDetails?.mobile || '',
        state: companyDetails?.state || '',
        gstNumber: companyDetails?.gst_no || '',
               lat:companyDetails?.lat,
        lng:companyDetails?.lng,
      }));
    }
  }, [companyDetails, isFocused]);

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', naviagtion);
    }
  }, [isError, error, isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Company Details'}
        imageURL={''}
        isTask={true}
      />
      {isPendingCompany && <Loader isLoading={isPendingCompany} />}
      {!isPendingCompany && (
  <KeyboardAvoidingView
                   behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                   style={{ flex: 1 }}
                 >
          <View
            style={{
              paddingHorizontal: hp(1),
              paddingVertical: hp(1),
              backgroundColor: '#F0FFFF',
            }}>
            <Text
              style={{
                color: '#404040',
                fontFamily: 'Poppins-Medium',
                fontSize: textFonts.xs.fontSize,
              }}>
              Manage your company details in this section. Admins can add new
              info or update existing records.
            </Text>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingVertical: hp(2.5),
              paddingHorizontal: hp(1.5),
            }}>
            <View
              style={{
                gap: hp(1.5),
              }}>
              <View>
                <LablewithAstrick lable="Company Name" isAstrick={true} />
                <View style={{marginTop: hp(0.5)}}>
                  <CustomTextInput
                    placeholder="Enter Company Name"
                    value={form.companyName}
                    onchange={val => handleInputChange('companyName', val)}
                    isFocused={false}
                    icon={
                      <Feather
                        name="edit"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    isStyle={true}
                  />
                </View>
                <ErrorMessage message={errors.companyName} />
              </View>
              <View>
                <LablewithAstrick lable="Mobile Number" isAstrick={true} />
                <View style={{marginTop: hp(0.5)}}>
                  <CustomTextInput
                    placeholder="Enter number"
                    value={form.mobileNumbers}
                    onchange={val => handleInputChange('mobileNumbers', val)}
                    isFocused={false}
                    inputMode={'numeric'}
                    icon={
                      <Feather
                        name="phone-call"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    maxLength={10}
                    isStyle={true}
                  />
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      naviagtion.replace('MobileNumberList', {
                        isEmployee: true,
                      });
                    }}
                    style={styles.centerBox}>
                    <MaterialIcons
                      name="add-call"
                      size={16}
                      color={COLORS.black}
                    />
                  </TouchableOpacity>
                </View>
                <ErrorMessage message={errors.mobileNumbers} />
              </View>
              <View>
                <LablewithAstrick lable="GST Number" isAstrick={true} />
                <View style={{marginTop: hp(0.5)}}>
                  <CustomTextInput
                    placeholder="Enter GST Number"
                    value={form.gstNumber}
                    onchange={val => handleInputChange('gstNumber', val)}
                    isFocused={false}
                    icon={
                      <Feather
                        name="edit"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    maxLength={15}
                    isStyle={true}
                  />
                </View>
                <ErrorMessage message={errors.gstNumber} />
              </View>

              <View>
                <LablewithAstrick lable="Select State" isAstrick={true} />
                <View
                  style={{
         marginTop: hp(0.5)
                  }}>
                  <SelectCustomDropdown
                    data={
                      stateData?.results
                        ? stateData.results.map(state => ({
                            label: state.name,
                            value: state.id,
                          }))
                        : []
                    }
                    selectedValue={form.state}
                    onSelect={value => handleInputChange('state', value?.value)}
                    placeholder="Select State"
                    isAddEmp={true}
                  />
                </View>
                <ErrorMessage message={errors.state} />
              </View>

              <View>
                <LablewithAstrick lable="Company Address" isAstrick={false} />
                <View style={{    marginTop: hp(0.5)}}>
                  <CustomTextInput
                    placeholder="Enter Company Address"
                    value={form.companyAddress}
                    onchange={val => handleInputChange('companyAddress', val)}
                    isFocused={false}
                    isReason={true}
                    maxLength={180}
                    isStyle={true}
                  />
                </View>
                <ErrorMessage message={errors.companyAddress} />
              </View>
                    {form.lat && (
                <Text
                  style={{
                    fontFamily: 'Poppins-Medium',
                    fontSize: 12,
                    color: '#000',
                  }}>
                  Save Location: lat:{form.lat} lng:{form.lng}
                </Text>
              )}
              <TouchableOpacity
                style={{
                  borderWidth: 1,
                  borderColor: COLORS.primaryColor,
                  borderRadius: 20,
                  backgroundColor: '#d7f1fa',
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: hp(4.5),
                  width: hp(20),
                }}
                    onPress={() => {
                    setVisible(true);
                  }}
                >
                <Text
                  style={[
                    styles.sectionTitle,
                    {color: COLORS.primaryColor, marginBottom: 0},
                  ]}>
                  +Add Location
                </Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
          <View style={styles.buttonContainer}>
            <Button
              title={'Submit'}
              isLoading={isCompanyDetailsPending}
              onPress={handleSubmit}
            />
          </View>
      </KeyboardAvoidingView>
      )}
        <Modal
        visible={visible}
        animationType="slide"
        presentationStyle="fullScreen">
        <AddCurrentCompanyLocation
          initialLocation={''}
          hideCancel={true}
          onClose={() => setVisible(false)}
          onSave={loc => {
            setForm(prev => ({...prev, lat: loc.latitude, lng: loc.longitude}));
          }}
        />
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  buttonContainer: {
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(1.5),
    marginBottom:hp(1),
  },
  inputAndroid: {
    borderWidth: 1.5,
    borderRadius: 10,
    borderColor: COLORS.subTitle,
    marginTop: hp(1),
    marginBottom: hp(1),
  },
  centerBox: {
    alignItems: 'center',
    justifyContent: 'center',
    right: 2.5,
    top: 5,
    position: 'absolute',
    backgroundColor: COLORS.white,
    padding: hp(1.3),
  },
    sectionTitle: {
    fontSize: 14,
    marginBottom: 10,
    color: COLORS.black,
    fontFamily: 'Poppins-SemiBold',
  },
});
export default CompanyDetails;
