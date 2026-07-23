import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  Platform,
  PermissionsAndroid,
  Model,
  FlatList,
  ActivityIndicator,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { COLORS } from '../../../utilities/Colors';
import SelectCustomDropdown from '../../../components/Custom/SelectCustomDropdown';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import LablewithAstrick from '../../../components/Custom/LableWithAstrick';
import CustomTextInput from '../../../components/Custom/TextInput';
import Button from '../../../components/Custom/Button';
import ErrorMessage from '../../../components/Custom/ErrorMessage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { launchCamera } from 'react-native-image-picker';
import { Image as CompressorImage } from 'react-native-compressor';
import Feather from 'react-native-vector-icons/Feather';
import AntDesign from 'react-native-vector-icons/AntDesign';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { textFonts } from '../../../utilities/TypoGraphy';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { BaseURL } from '../../../config';
import axios from 'axios';
import { useAppSelector } from '../../../store/store';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { useQuery } from '@tanstack/react-query';
import moment from 'moment';
import { useInfiniteQuery } from '@tanstack/react-query';
import CustomSelectDropdown from '../../../components/Custom/CustomSelectDropDown';
import ErrorHandler from '../../../utilities/ErrorHandler';
import DateTimePickerModal from '../../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';
import VoiceInputButton from '../../../components/Custom/VoiceInputButton';

const AddReimbursementScreen = ({ route }) => {
  const expensesData = route?.params?.item;
  const [form, setForm] = useState({
    amount: '',
    date: new Date(),
    endDate: new Date(),
    note: '',
    image: '',
    ExpensesType: 1,
    travelLocation: '',
    fromCity: '',
    toCity: '',
    tour: '',
    city: '',
  });
  const [errors, setErrors] = useState({});
  const [maxAmount, setMaxAmount] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [compressedImageUri, setCompressedImageUri] = useState(null);
  const [loading, setLoading] = useState(false);
  const [personalVehicle, setPersonalVehicle] = useState(null);
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedTOCity, setSelectedTOCity] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);

  useEffect(() => {
    if (expensesData) {
      setForm({
        amount: String(expensesData.exp_amount || ''),
        date: expensesData.from_dt
          ? new Date(expensesData.from_dt)
          : new Date(),
        endDate: expensesData.to_dt ? new Date(expensesData.to_dt) : new Date(),
        image: expensesData.docs || '',
        ExpensesType: expensesData.type || 1,
        travelLocation: expensesData.travel_loc || '',
        fromCity: expensesData.from_city || '',
        toCity: expensesData.to_city || '',
        tour: expensesData.tour || '',
        city: expensesData.city || '',
        note: expensesData.remarks || '',
      });

      setSelected(
        expensesData.from_city
          ? { id: expensesData.from_city, name: expensesData.from_city_name }
          : null,
      );

      setSelectedTOCity(
        expensesData.to_city
          ? { id: expensesData.to_city, name: expensesData.to_city_name }
          : null,
      );

      if (expensesData?.docs) {
        setCompressedImageUri({
          uri: `${expensesData.docs}`,
          name: 'oldImage.jpg',
          type: 'image/jpeg',
        });
      } else {
        setCompressedImageUri(null);
      }
      setPersonalVehicle(expensesData.personal_vehical);
    }
  }, [expensesData]);

  const handleInputChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.ExpensesType)
      newErrors.ExpensesType = 'Expenses Type is required';
    if (form.ExpensesType === 1) {
      if (!personalVehicle) newErrors.personalVehicle = 'Select Yes or No';
      if (!form.travelLocation)
        newErrors.travelLocation = 'Travel Location is required';
      if (!selected) newErrors.selected = 'From City is required';
      if (!selectedTOCity) newErrors.selectedTOCity = 'To City is required';
    }
    if (form.ExpensesType === 2 || form.ExpensesType === 3) {
      if (!form.tour) newErrors.tour = 'Tour is required';
      if (!selected) newErrors.selected = 'City is required';
    }
    if (!form.amount) {
      newErrors.amount = 'Amount is required';
    } else if (maxAmount && parseFloat(form.amount) > maxAmount) {
      newErrors.amount = `Amount cannot exceed maximum limit ₹${maxAmount}`;
    }
    if (!form.note) newErrors.note = 'Note is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      setForm(prev => ({ ...prev, date: selectedDate }));
    } else {
    }
    setShowDatePicker(false);
  };

  const handleEndDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      if (selectedDate < form.date) {
        Toast.show({
          type: 'error',
          text1: 'To Date cannot be before From Date',
        });

        setShowEndDatePicker(false);
        return;
      }
      setForm(prev => ({ ...prev, endDate: selectedDate }));
    }
    setShowEndDatePicker(false);
  };

  const openCamera = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          return;
        }
      }
      launchCamera({ mediaType: 'photo', quality: 1 }, async response => {
        if (response.didCancel || response.errorCode) {
          return;
        }
        const asset = response.assets?.[0];
        if (!asset?.uri) {
          Toast.show({
            type: 'error',
            text1: 'Failed to get image',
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
      });
    } catch (err) {
      // console.error('Camera error:', err);
      Toast.show({
        type: 'error',
        text1: 'Error accessing camera',
      });
    }
  };

  const handleSubmit = () => {
    if (!validateForm()) return;
    uploadImage();
  };

  const uploadImage = async () => {
    setLoading(true);
    try {
      const formData = new FormData();
      if (compressedImageUri) {
        formData.append('file', {
          uri: compressedImageUri.uri,
          type: compressedImageUri.type,
          name: compressedImageUri.name,
        });
      }
      if (expensesData?.id) {
        formData.append('id', expensesData?.id);
      }
      formData.append('type', form.ExpensesType);
      formData.append('Remarks', form.note);
      const formattedDate = moment(form.date).format('YYYY-MM-DD');
      const formattedEndDate = moment(form.endDate).format('YYYY-MM-DD');
      if (form.ExpensesType === 1) {
        formData.append('vehical', personalVehicle);
        formData.append('treval_loc', form.travelLocation);
        formData.append('from_city', selected?.id);
        formData.append('to_city', selectedTOCity?.id);
        formData.append('exp_amount', form.amount);
        formData.append('from_dt', formattedDate);
        formData.append('to_dt', formattedEndDate);
      }
      if (form.ExpensesType === 2) {
        formData.append('tour', form.tour);
        formData.append('from_city', selected?.id);
        formData.append('exp_amount', form.amount);
        formData.append('from_dt', formattedDate);
      }
      if (form.ExpensesType === 3) {
        formData.append('tour', form.tour);
        formData.append('from_city', selected?.id);
        formData.append('exp_amount', form.amount);
        formData.append('from_dt', formattedDate);
        formData.append('to_dt', formattedEndDate);
      }
      const response = await axios.post(`${BaseURL}/expenseClaim`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response?.data?.status === 'success') {
        navigation.goBack();
        Toast.show({
          type: 'success',
          text1: `${response?.data?.message}`,
        });
      }
    } catch (error) {
      const message =
        error?.response?.data?.message || error?.message || 'Upload failed';
      Toast.show({
        type: 'error',
        text1: `${message}`,
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchExpensesTypeData = async () => {
    const response = await axios.get(`${BaseURL}/dropdown/exptype`, {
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
    data: expensesTypeData,
  } = useQuery({
    queryKey: ['expensesTypeData'],
    queryFn: fetchExpensesTypeData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const fetchCityListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/dropdown/cities?page=${pageParam}&search=${search}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );
    return response.data;
  };

  const {
    data,
    isLoading,
    isRefetchingCity,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetchCity,
  } = useInfiniteQuery({
    queryKey: ['data', search],
    queryFn: fetchCityListData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalRecord ?? 0;
      const currentPage = lastPage?.data?.page;
      const pageSize = lastPage?.pageSize ?? 25;
      const totalPages = Math.ceil(total / pageSize);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const cityData = data?.pages?.flatMap(page => page.data.results) || [];

  if (isPending) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={COLORS.primaryColor} />
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <BackgroundScreen
            isHeader={true}
            headerTitle="Expenses Claim"
            isTask={true}
          />

          <View style={{ flexDirection: 'row' }}>
            <FlatList
              data={expensesTypeData?.data}
              numColumns={3}
              key={3}
              renderItem={({ item }) => (
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={{
                    flex: 1,
                    borderBottomWidth: form.ExpensesType === item.id ? 1.2 : 0,
                    borderColor:
                      form.ExpensesType === item.id
                        ? COLORS.primaryColor
                        : COLORS.subTitle,
                    paddingVertical: hp(1.5),
                    paddingHorizontal: hp(1),
                    backgroundColor:
                      form.ExpensesType === item.id
                        ? COLORS.primaryColor + '30'
                        : COLORS.backgroundColor,
                  }}
                  onPress={() => {
                    handleInputChange('ExpensesType', item.id);
                    if (item) {
                      setMaxAmount(parseFloat(item.max_amount));
                    } else {
                      setMaxAmount(null);
                    }
                  }}
                >
                  <Text
                    style={{
                      fontSize: textFonts.xs.fontSize,
                      color:
                        form.ExpensesType === item.id
                          ? COLORS.primaryColor
                          : COLORS.subTitle,
                      textAlign: 'center',
                      fontFamily: 'Poppins-SemiBold',
                    }}
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={item => item.id.toString()}
            />
          </View>
          <ErrorMessage message={errors.ExpensesType} />

          <ScrollView contentContainerStyle={{}}>
            <View style={styles.modalContainer}>
              <View>
                <TouchableOpacity
                  activeOpacity={0.7}
                  style={styles.imageBox}
                  onPress={openCamera}
                >
                  {compressedImageUri ? (
                    <Image
                      source={{ uri: compressedImageUri.uri }}
                      style={styles.imagePreview}
                    />
                  ) : (
                    <FontAwesome5
                      name="images"
                      size={20}
                      color={COLORS.subTitle}
                    />
                  )}
                  {compressedImageUri && (
                    <TouchableOpacity
                      onPress={() => setCompressedImageUri(null)}
                      style={styles.deleteIcon}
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

              {form.ExpensesType === 1 && (
                <>
                  <View>
                    <LablewithAstrick
                      lable="Personal Vehical"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <View
                      style={{
                        flexDirection: 'row',
                        columnGap: 15,
                        marginTop: 5,
                      }}
                    >
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => setPersonalVehicle('y')}
                        style={{
                          paddingVertical: 8,
                          paddingHorizontal: 30,
                          borderRadius: 20,
                          backgroundColor:
                            personalVehicle === 'y'
                              ? COLORS.primaryColor
                              : COLORS.backgroundColor,
                        }}
                      >
                        <Text
                          style={{
                            color:
                              personalVehicle === 'y'
                                ? COLORS.white
                                : COLORS.black,
                            fontFamily: 'Poppins-Medium',
                            fontSize: textFonts.xs.fontSize,
                          }}
                        >
                          Yes
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={() => setPersonalVehicle('n')}
                        style={{
                          paddingVertical: 8,
                          paddingHorizontal: 30,
                          borderRadius: 20,
                          backgroundColor:
                            personalVehicle === 'n'
                              ? COLORS.primaryColor
                              : COLORS.backgroundColor,
                        }}
                      >
                        <Text
                          style={{
                            color:
                              personalVehicle === 'n'
                                ? COLORS.white
                                : COLORS.black,
                            fontFamily: 'Poppins-Medium',
                            fontSize: textFonts.xs.fontSize,
                          }}
                        >
                          No
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <ErrorMessage message={errors.personalVehicle} />
                  </View>
                  <View>
                    <LablewithAstrick
                      lable="Travel Location"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <CustomTextInput
                      placeholder="Enter Location"
                      inputMode={''}
                      value={form.travelLocation}
                      isStyle={true}
                      maxLength={150}
                      onchange={val => handleInputChange('travelLocation', val)}
                    />
                    <ErrorMessage message={errors.travelLocation} />
                  </View>
                  <View style={{ flexDirection: 'row', columnGap: 10 }}>
                    <View style={{ flex: 1 }}>
                      <LablewithAstrick
                        lable="From City"
                        isAstrick={true}
                        isAddEmp={true}
                      />
                      <CustomSelectDropdown
                        data={cityData}
                        selectedValue={selected}
                        onSelect={item => {
                          setSelected({ id: item.id, name: item.name });
                          setSearch('');
                        }}
                        placeholder="Select From City"
                        isShift={false}
                        isDepartment={false}
                        onSearch={setSearch}
                        onEndReached={loadMore}
                        loading={isFetchingNextPage}
                        search={search}
                      />
                    </View>

                    <View style={{ flex: 1 }}>
                      <LablewithAstrick
                        lable="To City"
                        isAstrick={true}
                        isAddEmp={true}
                      />
                      <CustomSelectDropdown
                        data={cityData}
                        selectedValue={selectedTOCity}
                        onSelect={item => {
                          setSelectedTOCity({ id: item.id, name: item.name });
                          setSearch('');
                        }}
                        placeholder="Select To City"
                        isShift={false}
                        isDepartment={false}
                        onSearch={setSearch}
                        onEndReached={loadMore}
                        loading={isFetchingNextPage}
                        search={search}
                      />
                    </View>
                  </View>
                  <ErrorMessage
                    message={errors.selected || errors.selectedTOCity}
                  />
                </>
              )}

              {(form.ExpensesType === 2 || form.ExpensesType === 3) && (
                <>
                  <View>
                    <LablewithAstrick
                      lable="Tour"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <CustomTextInput
                      placeholder="Enter Tour"
                      inputMode={''}
                      value={form.tour}
                      isStyle={true}
                      onchange={val => handleInputChange('tour', val)}
                    />
                    <ErrorMessage message={errors.tour} />
                  </View>
                  <View>
                    <LablewithAstrick
                      lable="City"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <CustomSelectDropdown
                      data={cityData}
                      selectedValue={selected}
                      onSelect={item =>
                        setSelected({ id: item.id, name: item.name })
                      }
                      placeholder="Select City"
                      isShift={false}
                      isDepartment={false}
                      onSearch={setSearch}
                      onEndReached={loadMore}
                      loading={isFetchingNextPage}
                      search={search}
                    />
                    <ErrorMessage message={errors.selected} />
                  </View>
                </>
              )}

              <View style={{ flexDirection: 'row', columnGap: 10 }}>
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable="Expenses Amount"
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <CustomTextInput
                    placeholder="Enter Amount"
                    inputMode={'numeric'}
                    value={form.amount}
                    isStyle={true}
                    onchange={val => handleInputChange('amount', val)}
                  />
                  <ErrorMessage message={errors.amount} />
                </View>

                {/* <View style={{flex: 0.5}}>
              <LablewithAstrick
                lable="Your Limit"
                isAstrick={false}
                isAddEmp={true}
              />
              <View
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  height: hp(5.5),
                  borderColor: COLORS.subTitle,
                  borderRadius: hp(0.8),
                  backgroundColor: COLORS.errorTextColorLight + '10',
                }}>
                <Text
                  style={{
                    color: COLORS.errorTextColor,
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                  }}>
                  10000
                </Text>
              </View>
            </View> */}
              </View>

              {form.ExpensesType === 2 && (
                <View style={{ flexDirection: 'row', columnGap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <LablewithAstrick
                      lable="Date"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <TouchableOpacity
                      style={styles.dateContainer}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text style={styles.dateText}>
                        {form.date.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              {(form.ExpensesType === 1 || form.ExpensesType === 3) && (
                <View style={{ flexDirection: 'row', columnGap: 10 }}>
                  <View style={{ flex: 1 }}>
                    <LablewithAstrick
                      lable="From Date"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <TouchableOpacity
                      style={styles.dateContainer}
                      onPress={() => setShowDatePicker(true)}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text style={styles.dateText}>
                        {form.date.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1 }}>
                    <LablewithAstrick
                      lable="To Date"
                      isAstrick={true}
                      isAddEmp={true}
                    />
                    <TouchableOpacity
                      style={styles.dateContainer}
                      onPress={() => setShowEndDatePicker(true)}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text style={styles.dateText}>
                        {form.endDate.toLocaleDateString()}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              )}

              <View>
                <LablewithAstrick
                  lable="Remarks"
                  isAstrick={true}
                  isAddEmp={true}
                />
                <CustomTextInput
                  placeholder="Enter Remarks"
                  value={form.note}
                  onchange={val => handleInputChange('note', val)}
                  isReason={true}
                  maxLength={180}
                  isStyle={true}
                />
                <VoiceInputButton
                  value={form.note}
                  onChangeText={val => handleInputChange('note', val)}
                  style={{ top: 23 }}
                />
                <ErrorMessage message={errors.note} />
              </View>
            </View>

            {showDatePicker && (
              <DateTimePickerModal
                mode={'date'}
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                selectedDate={form.date}
                onChange={handleDateChange}
                maximumDate={new Date()}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              />
            )}

            {showEndDatePicker && (
              <DateTimePickerModal
                mode={'date'}
                visible={showEndDatePicker}
                onClose={() => setShowEndDatePicker(false)}
                selectedDate={form.endDate}
                onChange={handleEndDateChange}
                maximumDate={new Date()}
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
              />
            )}
          </ScrollView>

          <View
            style={{
              paddingHorizontal: hp(1.5),
              paddingBottom: hp(2.5),
              backgroundColor: COLORS.white,
            }}
          >
            <Button title="Submit" onPress={handleSubmit} isLoading={loading} />
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
};

export default AddReimbursementScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    padding: hp(2),
    rowGap: hp(1.5),
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.subTitle,
    paddingVertical: hp(1.3),
    paddingHorizontal: hp(1.8),
    borderRadius: hp(0.8),
    // marginBottom: hp(2),
    marginTop: hp(0.5),
  },
  dateText: {
    fontSize: 14,
    color: COLORS.black,
    marginLeft: 10,
  },
  imageBox: {
    height: hp(13),
    // width: hp(16),
    borderWidth: 1,
    borderRadius: 8,
    borderStyle: 'dashed',
    borderColor: '#BDBDBD',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.backgroundColor,
  },
  imagePreview: {
    width: '100%',
    height: '100%',
    borderRadius: 12,
    resizeMode: 'contain',
  },
  deleteIcon: {
    backgroundColor: '#fef2f2',
    borderRadius: 50,
    padding: 8,
    position: 'absolute',
    top: 3,
    right: 3,
  },
  inputAndroid: {
    borderWidth: hp(0.15),
    borderColor: COLORS.subTitle,
    color: COLORS.black,
    borderRadius: hp(0.9),
    marginTop: hp(0.5),
    marginBottom: hp(2),
    height: hp(6),
  },
});
