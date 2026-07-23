import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Text,
  Platform,
  PermissionsAndroid,
  Image,
  KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Feather from 'react-native-vector-icons/Feather';
import CheckBox from 'react-native-check-box';
import { launchCamera } from 'react-native-image-picker';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import CustomTextInput from '../../components/Custom/TextInput';
import Button from '../../components/Custom/Button';
import LablewithAstrick from '../../components/Custom/LableWithAstrick';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { Image as CompressorImage } from 'react-native-compressor';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { textFonts } from '../../utilities/TypoGraphy';
import { useQuery } from '@tanstack/react-query';
import { BaseURL } from '../../config';
import useErrorHandler from '../../hooks/useErrorHandler';
import axios from 'axios';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useAppSelector } from '../../store/store';
import moment from 'moment';
import apiCall from '../../utilities/Helpers';
import SelectCustomDropdown from '../../components/Custom/SelectCustomDropdown';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';
import VoiceInputButton from '../../components/Custom/VoiceInputButton';

const AddLeaveScreen = () => {
  const [form, setForm] = useState({
    leaveType: '',
    reason: '',
    fromDate: new Date(),
    toDate: new Date(),
    halfDay: false,
    file: null,
    image: '',
  });
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [compressedImageUri, setCompressedImageUri] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentDateField, setCurrentDateField] = useState(null);

  const handleInputChange = (field, value) => {
    setForm(prev => {
      const updatedForm = { ...prev, [field]: value };
      if (field === 'halfDay' && value === true) {
        updatedForm.toDate = prev.fromDate; // sync toDate with fromDate on Half Day selection
      }
      return updatedForm;
    });
  };

  const isDateWithinFinancialYear = date => {
    const givenDate = moment(date);
    const fyStart = moment().startOf('year');
    const fyEnd = moment().endOf('year');
    return givenDate.isBetween(fyStart, fyEnd, 'day', '[]');
  };

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      if (!isDateWithinFinancialYear(selectedDate)) {
        Toast.show({
          type: 'error',
          text1: 'Date should be within current financial year',
        });
        return;
      }
      setForm(prev => ({ ...prev, [currentDateField]: selectedDate }));
    }
    setShowDatePicker(false);
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.leaveType) newErrors.leaveType = 'Leave Type is required';
    if (!form.reason) newErrors.reason = 'Reason is required';

    const fromDate = moment(form.fromDate);
    const toDate = moment(form.toDate);

    // 🔹 Check if end date is before start date
    if (toDate.isBefore(fromDate, 'day')) {
      newErrors.toDate = 'End date cannot be earlier than start date';
    }

    // const selectedLeave = leaveTypeData?.data?.find(
    //   item => item.id === form.leaveType,
    // );

    // if (selectedLeave) {
    //   const leaveBalance = parseFloat(selectedLeave.bal || 0);
    //   const leaveDays = form.halfDay ? 0.5 : toDate.diff(fromDate, 'days') + 1;

    //   if (leaveBalance <= 0) {
    //     newErrors.leaveType =
    //       'Insufficient leave balance. Please select a different type.';
    //   } else if (leaveDays > leaveBalance) {
    //     newErrors.leaveType = `Not enough leave balance. You have ${leaveBalance} days left.`;
    //   }
    // }

    const selectedLeave = leaveTypeData?.data?.find(
      item => item.id === form.leaveType,
    );

    const isUnpaidLeave = selectedLeave?.description
      ?.toLowerCase()
      ?.includes('unpaid');
    if (!isUnpaidLeave && selectedLeave) {
      const leaveBalance = parseFloat(selectedLeave.bal || 0);
      const leaveDays = form.halfDay ? 0.5 : toDate.diff(fromDate, 'days') + 1;
      if (leaveBalance <= 0) {
        newErrors.leaveType =
          'Insufficient leave balance. Please select a different type.';
      } else if (leaveDays > leaveBalance) {
        newErrors.leaveType = `Not enough leave balance. You have ${leaveBalance} days left.`;
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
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
            text1: 'Camera permission denied',
          });
          return;
        }
      }
      launchCamera(
        {
          mediaType: 'photo',
          cameraType: 'back', // Only 'back' or 'front', not 'back' || 'front'
          quality: 1,
        },
        async response => {
          if (response.didCancel || response.errorCode) {
            return;
          }
          const asset = response.assets?.[0];
          if (!asset || !asset.uri || !asset.fileName || !asset.type) {
            Toast.show({
              type: 'error',
              text1: 'Failed to get image details',
            });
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
    } catch (err) {}
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    uploadImage();
  };

  const uploadImage = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      if (compressedImageUri?.uri) {
        formData.append('file', {
          uri: compressedImageUri?.uri,
          type: compressedImageUri?.type,
          name: compressedImageUri?.name,
        });
      }
      formData.append('reason', form.reason);
      formData.append('fromDate', moment(form.fromDate).format('YYYY-MM-DD'));
      formData.append('toDate', moment(form.toDate).format('YYYY-MM-DD'));
      formData.append('halfDay', form.halfDay);
      formData.append('leaveType', form.leaveType.toString());
      const response = await axios.post(`${BaseURL}/addLeave`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response?.data?.success === true) {
        setLoading(false);
        navigation.goBack();
        Toast.show({
          type: 'success',
          text1: `${response?.data?.message}`,
        });
      }
    } catch (error) {
      setLoading(false);
      const message =
        error?.response?.data?.message || error?.message || 'Upload failed';
      Toast.show({
        type: 'error',
        text1: `${message}`,
      });
    }
  };

  const fetchLeaveTypeData = async () => {
    const response = await axios.get(`${BaseURL}/leave`, {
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
    data: leaveTypeData,
  } = useQuery({
    queryKey: ['leaveTypeData'],
    queryFn: fetchLeaveTypeData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        headerTitle="Request Leave"
        isTask={true}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView contentContainerStyle={styles.scrollContainer}>
          <View style={styles.modalContainer}>
            <View>
              <LablewithAstrick lable="Leave Type" isAstrick={true} />
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  paddingBottom: hp(0.5),
                }}
              >
                <SelectCustomDropdown
                  data={
                    leaveTypeData?.data?.map(item => ({
                      label: item.description,
                      value: item.id,
                    })) || []
                  }
                  selectedValue={form.leaveType}
                  onSelect={value =>
                    handleInputChange('leaveType', value?.value)
                  }
                  placeholder="Select Leave Type"
                  isAddEmp={true}
                />
              </View>
              <ErrorMessage message={errors.leaveType} />
            </View>
            <View>
              <View style={{ flexDirection: 'row', gap: hp(1) }}>
                {['fromDate', 'toDate'].map(field => (
                  <View key={field} style={{ flex: 1 }}>
                    <View style={{}}>
                      <LablewithAstrick
                        lable={field === 'fromDate' ? 'From Date' : 'To Date'}
                        isAstrick={false}
                      />
                    </View>
                    <TouchableOpacity
                      disabled={form.halfDay}
                      style={styles.timeContainer}
                      onPress={() => {
                        setCurrentDateField(field);
                        setShowDatePicker(true);
                      }}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text style={styles.title}>
                        {form[field].toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>
              <ErrorMessage message={errors.toDate} />
            </View>
            <View>
              <LablewithAstrick lable="Reason" isAstrick={true} />
              <CustomTextInput
                placeholder="Enter Reason"
                value={form.reason}
                onchange={val => handleInputChange('reason', val)}
                isReason={true}
                maxLength={180}
                isStyle={true}
              />
              <VoiceInputButton
                value={form.reason}
                onChangeText={val => handleInputChange('reason', val)}
                style={{ top: 23 }}
              />
              <ErrorMessage message={errors.reason} />
            </View>

            <View style={styles.checkboxContainer}>
              <CheckBox
                isChecked={form.halfDay}
                onClick={() => handleInputChange('halfDay', !form.halfDay)}
                checkBoxColor={COLORS.primary}
              />
              <Text style={styles.title}>Request for Half Day</Text>
            </View>
            <View style={{ marginBottom: hp(1) }}>
              <LablewithAstrick
                lable="Upload images for references"
                isAstrick={false}
              />
            </View>
            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                height: hp(20),
                width: hp(16),
                borderWidth: 1,
                borderRadius: 12,
                // borderStyle: 'dashed',
                borderColor: '#BDBDBD',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: COLORS.backgroundColor,
                marginBottom: hp(1.5),
              }}
              onPress={openCamera}
            >
              {compressedImageUri ? (
                <Image
                  source={{ uri: compressedImageUri?.uri }}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 12,
                    resizeMode: 'contain',
                  }}
                />
              ) : (
                <View>
                  <FontAwesome5
                    name="images"
                    size={20}
                    color={COLORS.subTitle}
                  />
                </View>
              )}

              {compressedImageUri && (
                <TouchableOpacity
                  onPress={() => {
                    setCompressedImageUri(null);
                    handleInputChange('image', null);
                  }}
                  style={{
                    backgroundColor: '#fef2f2',
                    borderRadius: 50,
                    padding: 10,
                    position: 'absolute',
                    top: 3,
                    right: 3,
                  }}
                >
                  <AntDesign
                    name="delete"
                    size={16}
                    color={COLORS.errorTextColor}
                  />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          </View>

          {showDatePicker && (
            <DateTimePickerModal
              mode={'date'}
              visible={showDatePicker}
              onClose={() => setShowDatePicker(false)}
              selectedDate={form[currentDateField] || new Date()}
              onChange={handleDateChange}
              minimumDate={new Date()}
            />
          )}
        </ScrollView>
        <View
          style={{
            paddingHorizontal: hp(1.5),
            paddingBottom: hp(1),
            backgroundColor: COLORS.white,
            marginTop: hp(1.5),
            marginBottom: hp(2.5),
          }}
        >
          <Button
            title="Submit Request"
            onPress={handleSubmit}
            isLoading={loading}
          />
        </View>
      </KeyboardAvoidingView>
    </View>
  );
};

export default AddLeaveScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContainer: {
    // paddingBottom: hp(4),
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    padding: hp(2),
    rowGap: hp(0.8),
  },
  inputAndroid: {
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    borderRadius: hp(0.9),
    marginTop: hp(0.5),
    marginBottom: hp(2),
    height: hp(6),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.subTitle,
    padding: hp(1.3),
    paddingVertical: hp(1.8),
    borderRadius: hp(0.8),
    // marginBottom: hp(2),
  },
  title: {
    fontSize: 14,
    color: COLORS.black,
    marginLeft: 10,
  },
  checkboxContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: hp(2),
  },
  fileName: {
    fontSize: 13,
    color: COLORS.subTitle,
    marginVertical: 4,
  },
  imageTitle: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.sm.fontSize,
    color: COLORS.black,
  },
});
