import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  ScrollView,
  Image,
  PermissionsAndroid,
  Linking,
  KeyboardAvoidingView,
  Keyboard,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import axios from 'axios';
import { Image as Compressor } from 'react-native-compressor';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import CustomAlertBox from '../../../components/Custom/CustomAlertBox';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../../utilities/Colors';
import Button from '../../../components/Custom/Button';
import { useAppSelector } from '../../../store/store';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { BaseURL } from '../../../config';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { CurrentLocationPermission } from '../../../components/Custom/CurrentLocationPermission';
import { ContactField } from '../../../utilities/DummyData';
import SelectCustomDropdown from '../../../components/Custom/SelectCustomDropdown';
import { useInfiniteQuery } from '@tanstack/react-query';
import Feather from 'react-native-vector-icons/Feather';
import { textFonts } from '../../../utilities/TypoGraphy';
import CustomSelectDropdown from '../../../components/Custom/CustomSelectDropDown';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { launchCamera } from 'react-native-image-picker';
import { BaseURLAdmin } from '../../../config';
import CustomSelectCompanyDropdown from '../../../components/CustomSelectCompanyDropDown';
import Toast from 'react-native-toast-message';
import { useQuery } from '@tanstack/react-query';
import { CommonActions } from '@react-navigation/native';
import VoiceInputButton from '../../../components/Custom/VoiceInputButton';

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const websiteRegex = /^(https?:\/\/)?([\w.-]+\.)+[a-zA-Z]{2,}(:\d+)?(\/.*)?$/;

const AddContact = ({ route }) => {
  const contactId = route?.params?.contactId;
  const contactName = route?.params?.contactName;
  const email = route?.params?.email;
  const fetchedData = route?.params?.formData;
  const number = route?.params?.number;
  const item = route?.params?.item;
  const cityId = route?.params?.cityId;
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [isLoad, setIsLoad] = useState(false);
  const [disable, setDisable] = useState(false);
  const [selectedAssign, setSelectedAssign] = useState(
    fetchedData?.assigned_to,
  );
  const [companyId, setCompanyId] = useState();
  const [isFetchContact, setIsFetchContact] = useState(false);
  const [isAlertVisible, setIsAlertVisible] = useState(false);
  const [locationLatLog, setLocationLatLog] = useState('');
  const [search, setSearch] = useState('');
  const [searchEmployee, setSearchEmployee] = useState('');
  const [searchCompany, setSearchCompany] = useState('');
  const [form, setForm] = useState({
    contactName: '',
    companyName: '',
    mobileNumber: '',
    email: '',
    address: '',
    gender: '',
    remarks: fetchedData?.notes || '',
    imageDetails: {
      imageFile: '',
      imageUri: '',
      imageType: '',
    },
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [loactionLoading, setLocationLoading] = useState(false);
  const [selected, setSelected] = useState('');
  const [searchCountry, setSearchCountry] = useState('');
  const [selectedCountry, setSelectedCountry] = useState({
    id: '101',
    name: 'India',
  });

  const validate = () => {
    const newErrors = {};
    if (!form.contactName.trim())
      newErrors.contactName = 'Contact name is required';
    if (!selected) newErrors.selected = 'Select city is required';
    if (!companyId) newErrors.companyId = 'Company name is required';
    if (!/^[0-9]{10}$/.test(form.mobileNumber))
      newErrors.mobileNumber = 'Mobile must be 10 digits';
    if (!form.address || !form.address.trim()) {
      newErrors.address = 'Please enter your correct address';
    }
    setErrors(newErrors);
    setLocationLoading(false);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    if (value && value.trim() !== '') {
      setErrors(prevErrors => ({ ...prevErrors, [field]: undefined }));
    }
  };

  useEffect(() => {
    if (number || email || contactName) {
      setForm(prev => ({
        ...prev,
        mobileNumber: number || prev.mobileNumber,
        email: email || prev.email,
        contactName: contactName || prev.contactName,
      }));
    }
  }, [number, isFocused, contactName, email]);

  useEffect(() => {
    if (fetchedData) {
      setForm(prev => ({
        ...prev,
        contactName: fetchedData.name || '',
        companyName: fetchedData?.company_name || '',
        mobileNumber: prev.mobileNumber || fetchedData.phone || '',
        email: fetchedData.email || '',
        address: fetchedData.address || '',
        gender: fetchedData?.gender || '',
        imageDetails: {
          imageFile: fetchedData?.image,
          imageUri: fetchedData?.image,
          imageType: 'image/jpeg',
        },
      }));
      setSelected({
        id: fetchedData.city || '',
        name: fetchedData.city_state || '',
      });
      setCompanyId({
        id: fetchedData.companyId || '',
        name: fetchedData.company_name || '',
      });
    }
  }, [fetchedData]);

  useEffect(() => {
    if (item || cityId) {
      setForm(prev => ({
        ...prev,
        mobileNumber: prev.mobileNumber || item?.phone || '',
        email: item?.email || '',
        address: item?.billingStreet || '',
      }));
      if (cityId) {
        setSelected({
          id: cityId?.id,
          name: cityId?.name,
        });
      }
    }
  }, [item, cityId]);

  const handleSubmit = async () => {
    const alertMessage =
      'TaskLens needs access to your current location to attach accurate latitude and longitude information when uploading images. This data is collected only once at the time of upload and is not tracked in the background.';
    const proceed = await CurrentLocationPermission(alertMessage);
    if (!proceed) return;
    const location = await checkAndRequestPermission();
    if (!location) {
      return;
    }
    if (!validate()) return;
    setLoading(true);
    const formData = new FormData();
    if (form.imageDetails.imageUri) {
      formData.append('file', {
        uri: form?.imageDetails?.imageUri,
        type: form?.imageDetails?.imageType || 'image/jpeg',
        name: form?.imageDetails?.imageFile || `upload_${Date.now()}.jpg`,
      });
    }
    if (contactId) {
      formData.append('id', contactId || 0);
    }
    formData.append('contactName', form.contactName);
    formData.append('companyName', companyId?.id);
    formData.append('mobileNumber', form.mobileNumber);
    formData.append('email', form.email);
    formData.append('city', selected?.id);
    formData.append('notes', form.remarks.trim());
    formData.append('address', form.address);
    formData.append('assigned_to', selectedAssign || '');
    formData.append('lat', locationLatLog.latitude || '');
    formData.append('log', locationLatLog.longitude || '');
    formData.append('country_id', selectedCountry?.id || '101');
    try {
      const response = await axios.post(`${BaseURL}/addContact`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      setLoading(false);
      navigation.goBack();
      Toast.show({
        type: 'success',
        text1: `${response?.data?.message}`,
      });
    } catch (error) {
      setLoading(false);
      Toast.show({
        type: 'error',
        text1: `${error?.response?.data?.error?.[0] || 'Something went wrong'}`,
      });
    }
  };

  const fetchCityListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/dropdown/cities?page=${pageParam}&search=${search}&country_id=${selectedCountry?.id || ''}`,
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
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['data', search,selectedCountry?.id],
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

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const cityData = data?.pages?.flatMap(page => page.data.results) || [];

  const fetchCompanyData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/editcrmCompany?id=${companyId?.id || ''}`,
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
    data: companyDetails,
    isLoading: isCompanyDetailLoading,
    refetch: isCompanyRefetch,
  } = useQuery({
    queryKey: ['companyDetails', companyId?.id],
    queryFn: fetchCompanyData,
    enabled: false,
  });

  useEffect(() => {
    if (companyId?.id) {
      isCompanyRefetch();
    }
  }, [companyId?.id]);

  useEffect(() => {
    if (companyDetails?.data) {
      setForm(prev => ({
        ...prev,
        mobileNumber: prev.mobileNumber || companyDetails?.data?.phone || '',
        email: companyDetails?.data?.email || '',
        address: companyDetails?.data?.address || '',
      }));
      if (companyDetails?.data?.city) {
        setSelected({
          id: companyDetails?.data?.city,
          name: companyDetails?.data?.city_nm,
        });
      }
      if (companyDetails?.data?.country) {
        setSelectedCountry({
          id: companyDetails?.data?.country,
          name: companyDetails?.data?.country_nm,
        });
      }
    }
  }, [companyDetails?.data]);

  const checkAndRequestPermission = async () => {
    if (Platform.OS === 'android') {
      const fineLocationGranted = await PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );

      if (!fineLocationGranted) {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        );

        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Alert.alert(
            'Precise Location Required',
            'You have selected Approximate Location. Please enable Precise Location for attendance.',
            [
              { text: 'Cancel', style: 'cancel' },
              { text: 'Enable', onPress: () => Linking.openSettings() },
            ],
          );
          return false;
        }
      }
    }
    return await getCurrentLocation();
  };

  const getCurrentLocation = async () => {
    try {
      setLocationLoading(true);
      return await new Promise((resolve, reject) => {
        Geolocation.getCurrentPosition(
          position => {
            const { latitude, longitude } = position.coords;
            const location = { latitude, longitude };
            setLocationLatLog(location);
            resolve(location);
            setLocationLoading(false);
          },
          error => {
            setLocationLoading(false);
            if (error.code === 2) {
              Alert.alert(
                'Enable Location Services',
                'Location services are disabled. Please enable GPS to proceed.',
                [
                  { text: 'Cancel', style: 'cancel' },
                  { text: 'Enable', onPress: () => Linking.openSettings() },
                ],
              );
            } else {
              Alert.alert(
                'Location Issues',
                'Unable to fetch location please try again',
                [{ text: 'OK', style: 'cancel' }],
              );
            }
            reject(error);
          },
          { enableHighAccuracy: true, timeout: 20000, maximumAge: 5000 }, //enableHighAccuracy : true for
        );
      });
    } catch (error) {
      return null;
    }
  };

  const handleImagePicker = async () => {
    imagePick();
  };

  const imagePick = async () => {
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
          cameraType: 'back',
          quality: 1,
        },
        async response => {
          if (response.didCancel || response.errorCode) {
            if (Platform.OS === 'android') {
              Toast.show({
                type: 'error',
                text1: 'Camera cancelled or failed',
              });
            }
            return;
          }

          const asset = response.assets?.[0];
          if (!asset || !asset.uri || !asset.fileName || !asset.type) {
            return;
          }

          // 🗜️ Compress image
          const compressedUri = await Compressor.compress(asset.uri, {
            compressionMethod: 'manual',
            maxWidth: 1000,
            quality: 0.8,
          });

          // ✅ Update state
          setForm(prev => ({
            ...prev,
            imageDetails: {
              imageFile: asset.fileName,
              imageUri: compressedUri,
              imageType: asset.type,
            },
          }));
        },
      );
    } catch (error) {
      // console.log('Camera error:', error);
    }
  };

  const handleOkPress = async () => {
    setIsLoad(true);
    setDisable(true);
    try {
      const locationRequest = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
      );
      if (locationRequest === PermissionsAndroid.RESULTS.GRANTED) {
        Geolocation.getCurrentPosition(
          position => {
            let { latitude, longitude } = position.coords;
            fetchAddress(latitude, longitude);
            setIsLoad(false);
            setDisable(false);
            setIsAlertVisible(false);
            setContactLocation({
              lat: latitude,
              long: longitude,
            });
            setShowMap(true);
          },
          error => {},
          { enableHighAccuracy: true, timeout: 15000, maximumAge: 10000 },
        );
      } else {
        // alert('Location denied.');
      }
    } catch (error) {}
  };

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, searchEmployee, token] = queryKey;
    const response = await axios.get(
      `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${searchEmployee}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );

    return {
      data: response.data?.data ?? [],
      nextPage: response.data?.data?.length > 0 ? pageParam + 1 : undefined,
    };
  };

  const {
    data: EmployeeList,
    isLoading: isEmployeeLoading,
    isRefetching: isRefetchingmployee,
    fetchNextPage: fetchNextpageEmployee,
    hasNextPage: hasNextPageEmployee,
    isFetchingNextPage: isFetchNextPageEmployee,
    refetch: refetchEmployee,
    isError: isErrorEmployee,
    error: errorEmployee,
  } = useInfiniteQuery({
    queryKey: ['EmployeeList', searchEmployee, token],
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });
  useEffect(() => {
    if (isFocused) {
      refetch();
      refetchEmployee();
      refetchCompany();
    }
  }, [isFocused]);

  const loadMores = () => {
    if (hasNextPageEmployee && !isFetchNextPageEmployee) {
      fetchNextpageEmployee();
    }
  };

  const employeeData = EmployeeList?.pages?.flatMap(page => page.data) || [];

  const fetchCompanyListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, searchCompany, token] = queryKey;
    const response = await axios.get(
      `${BaseURLAdmin}/crmCompanyList?page=${pageParam}&search=${searchCompany}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );

    return {
      data: response.data?.data ?? [],
      nextPage: response.data?.data?.length > 0 ? pageParam + 1 : undefined,
    };
  };

  const {
    data: CompanyList,
    isLoading: isCompanyLoading,
    isRefetching: isRefetchingCompany,
    fetchNextPage: fetchNextpageCompany,
    hasNextPage: hasNextPageCompany,
    isFetchingNextPage: isFetchNextPageCompany,
    refetch: refetchCompany,
    isError: isErrorCompany,
    error: errorCompany,
  } = useInfiniteQuery({
    queryKey: ['CompanyList', searchCompany, token],
    queryFn: fetchCompanyListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const loadMoresCompany = () => {
    if (hasNextPageCompany && !isFetchNextPageCompany) {
      fetchNextpageCompany();
    }
  };

  const companyData = CompanyList?.pages?.flatMap(page => page.data) || [];

  const fetchCountryData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/dropdown/countries?page=${pageParam}&search=${searchCountry}`,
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
    isPending,
    isError: isErrorCountry,
    error: errorCountry,
    refetch: refetchCountryData,
    data: countryData,
    fetchNextPage: fetchNextPageCountry,
    hasNextPage: hasNextPageCountry,
    isFetchingNextPage: isFetchingNextPageCountry,
  } = useInfiniteQuery({
    queryKey: ['countryData', searchCountry],
    queryFn: fetchCountryData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalRecords ?? 0;
      const currentPage = lastPage?.data?.page;
      const pageSize = lastPage?.data?.page_size ?? 25;
      const totalPages = Math.ceil(total / pageSize);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });
  const loadMoreCountry = () => {
    if (hasNextPageCountry && !isFetchingNextPageCountry) {
      fetchNextPageCountry();
    }
  };
  const countryList =
    countryData?.pages?.flatMap(page => page.data.results) || [];

  useEffect(() => {
    if (selectedCountry?.id) {
      refetch();
    }
  }, [selectedCountry?.id]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={contactId ? ' Update Contact' : 'Add Contacts'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isCompanyDetailLoading && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.3)',
            justifyContent: 'center',
            alignItems: 'center',
            zIndex: 999,
          }}
        >
          <ActivityIndicator color={COLORS.primaryColor} size="large" />
        </View>
      )}

      <TouchableOpacity
        style={{
          position: 'absolute',
          right: 5,
          top: hp(7),
          paddingVertical: 5,
          paddingHorizontal: 15,
          borderRadius: 50,
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'row',
        }}
        activeOpacity={0.9}
        onPress={() => {
          Keyboard.dismiss();
          handleSubmit();
        }}
      >
        {loactionLoading || loading ? (
          <ActivityIndicator size={'small'} color={COLORS.white} />
        ) : (
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 2 }}>
            <Feather name="save" size={18} color={COLORS.white} />
            <Text
              style={{
                color: COLORS.white,
                fontFamily: 'Poppins-SemiBold',
                fontSize: textFonts.sm.fontSize,
              }}
            >
              Save
            </Text>
          </View>
        )}
      </TouchableOpacity>

      {isFetchContact ? (
        <View
          style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
        >
          <ActivityIndicator color={COLORS.primaryColor} />
        </View>
      ) : (
        <>
          <KeyboardAvoidingView
            style={{ flex: 1 }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
          >
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{}}
            >
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 15,
                  backgroundColor: '#F7FDFF',
                  paddingHorizontal: hp(1.5),
                  paddingVertical: hp(1.6),

                  shadowColor: '#47FFFF',
                  shadowOffset: { width: 0, height: 1 },
                  shadowOpacity: 0.6,
                  shadowRadius: 6,

                  // Shadow for Android
                  elevation: 5, // You can increase this value for stronger shadow
                  borderBottomRightRadius: 8,
                  borderBottomLeftRadius: 8,
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={handleImagePicker}
                >
                  {form?.imageDetails?.imageUri ? (
                    <Image
                      source={{ uri: form.imageDetails.imageUri }}
                      style={{
                        height: 85,
                        width: 85,
                        marginVertical: 4,
                        borderRadius: 10,
                      }}
                    />
                  ) : (
                    <TouchableOpacity
                      style={{
                        height: 85,
                        width: 85,
                        justifyContent: 'center',
                        alignItems: 'center',
                        backgroundColor: '#F7FDFF',
                        borderRadius: 10,
                        borderWidth: 0.5,
                        borderColor: '#2F86A8',
                      }}
                      onPress={handleImagePicker}
                    >
                      <MaterialCommunityIcons
                        name="camera"
                        color={'#2F86A8'}
                        size={24}
                      />
                    </TouchableOpacity>
                  )}
                </TouchableOpacity>

                <View style={{ flex: 1 }}>
                  <TextInput
                    placeholder="Contact name*"
                    placeholderTextColor={'#2F86A8'}
                    style={{
                      borderBottomColor: '#2F86A8',
                      borderBottomWidth: 0.5,
                      fontFamily: 'Poppons-Medium',
                      fontSize: textFonts.sm.fontSize,
                      color: '#2F86A8',
                      paddingBottom: hp(1),
                    }}
                    value={form.contactName}
                    onChangeText={text => {
                      setForm(prev => ({ ...prev, contactName: text }));
                      if (errors.contactName) {
                        setErrors(prev => ({ ...prev, contactName: null }));
                      }
                    }}
                  />
                  <CustomSelectCompanyDropdown
                    data={companyData}
                    selectedValue={companyId}
                    onSelect={item =>
                      setCompanyId({ id: item.id, name: item.name })
                    }
                    placeholder="Select Company*"
                    onSearch={setSearchCompany}
                    onEndReached={loadMoresCompany}
                    loading={isFetchNextPageCompany}
                    search={searchCompany}
                  />
                </View>
              </View>
              {(errors?.companyId || errors?.contactName) && (
                <View
                  style={{
                    backgroundColor: '#FFF7F7',
                    flexDirection: 'row',
                    paddingHorizontal: 5,
                    paddingVertical: 8,
                  }}
                >
                  {errors.companyId && (
                    <Text style={[styles.errorText, { marginTop: 0 }]}>
                      {errors.companyId},{' '}
                    </Text>
                  )}
                  {errors.contactName && (
                    <Text style={[styles.errorText, { marginTop: 0 }]}>
                      {errors.contactName}
                    </Text>
                  )}
                </View>
              )}
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  navigation.replace('MobileNumberList', {
                    isEmployee: false,
                  });
                }}
                style={styles.centerBox}
              >
                <MaterialIcons
                  name="contact-page"
                  size={24}
                  color={'#1C6EBA'}
                />
                <Text
                  style={{
                    color: '#1C6EBA',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.sm.fontSize,
                  }}
                >
                  Add From Contacts
                </Text>
              </TouchableOpacity>

              <View style={{ marginHorizontal: hp(1.5) }}>
                {(() => {
                  const grouped = ContactField.reduce(
                    (acc, field) => {
                      if (field.key === 'name') {
                        acc.name = field;
                      } else if (
                        field.key === 'email' ||
                        field.key === 'mobileNumber'
                      ) {
                        acc.row.push(field);
                      } else {
                        acc.other.push(field);
                      }
                      return acc;
                    },
                    { name: null, row: [], other: [] },
                  );

                  return (
                    <>
                      {grouped.name && (
                        <View
                          key={grouped.name.key}
                          style={[styles.inputWrapper, {}]}
                        >
                          <Text style={styles.label}>{grouped.name.label}</Text>
                          <View style={styles.inputRow}>
                            <TextInput
                              placeholder={grouped.name.label}
                              placeholderTextColor="#888"
                              style={styles.input}
                              keyboardType={grouped.name.keyboardType}
                              value={form[grouped.name.key]}
                              onChangeText={text =>
                                handleChange(grouped.name.key, text)
                              }
                            />
                          </View>
                          {errors[grouped.name.key] && (
                            <Text style={styles.errorText}>
                              {errors[grouped.name.key]}
                            </Text>
                          )}
                        </View>
                      )}

                      <View style={styles.rowContainer}>
                        {grouped.row.map(
                          ({ label, key, keyboardType, title }) => (
                            <View
                              key={key}
                              style={[styles.inputWrapper, { flex: 1 }]}
                            >
                              <Text style={styles.label}>{title}</Text>
                              <View style={styles.inputRow}>
                                <TextInput
                                  placeholder={label}
                                  placeholderTextColor="#888"
                                  style={styles.input}
                                  keyboardType={keyboardType}
                                  value={form[key]}
                                  onChangeText={text => handleChange(key, text)}
                                  maxLength={
                                    key === 'mobileNumber' ? 13 : undefined
                                  }
                                  multiline={key === 'remarks' ? true : false}
                                />
                                {key === 'remarks' && (
                                  <VoiceInputButton
                                    value={form.remarks}
                                    onChangeText={text => {
                                      setForm(prev => ({ ...prev, remarks: text }));
                                    }}
                                  />
                                )}
                              </View>
                              {errors[key] && (
                                <Text style={styles.errorText}>
                                  {errors[key]}
                                </Text>
                              )}
                            </View>
                          ),
                        )}
                      </View>

                      <View style={{ marginBottom: hp(1.2) }}>
                        <Text
                          style={{
                            color: 'black',
                            fontFamily: 'Poppins-SemiBold',
                            fontSize: textFonts.xs.fontSize,
                            marginBottom: hp(0.5),
                          }}
                        >
                          Assign To
                        </Text>
                        <CustomSelectDropdown
                          data={employeeData}
                          selectedValue={selectedAssign}
                          onSelect={item => setSelectedAssign(item.id)}
                          placeholder="Select Option"
                          isShift={false}
                          isDepartment={false}
                          onSearch={setSearchEmployee}
                          onEndReached={loadMores}
                          loading={isFetchNextPageEmployee}
                          search={searchEmployee}
                          isEmployee={true}
                        />
                      </View>

                      <View style={{ flexDirection: 'row', gap: 10 }}>
                        <View style={{ marginBottom: hp(1.2), flex: 1 }}>
                          <Text
                            style={{
                              color: 'black',
                              fontFamily: 'Poppins-SemiBold',
                              fontSize: textFonts.xs.fontSize,
                              marginBottom: hp(0.5),
                            }}
                          >
                            Select Country*
                          </Text>
                          <CustomSelectDropdown
                            data={countryList}
                            selectedValue={selectedCountry}
                            onSelect={item =>
                              setSelectedCountry({
                                id: item.id,
                                name: item.name,
                              })
                            }
                            placeholder="Select Country"
                            isShift={false}
                            isDepartment={false}
                            onSearch={setSearchCountry}
                            onEndReached={loadMoreCountry}
                            loading={isFetchingNextPageCountry}
                            search={searchCountry}
                          />
                          {errors.selectedCountry && (
                            <Text style={styles.errorText}>
                              {errors.selectedCountry}
                            </Text>
                          )}
                        </View>

                        <View style={{ marginBottom: hp(1.2), flex: 1 }}>
                          <Text
                            style={{
                              color: 'black',
                              fontFamily: 'Poppins-SemiBold',
                              fontSize: textFonts.xs.fontSize,
                              marginBottom: hp(0.5),
                            }}
                          >
                            Select City*
                          </Text>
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
                          {errors.selected && (
                            <Text style={styles.errorText}>
                              {errors.selected}
                            </Text>
                          )}
                        </View>
                      </View>

                      {grouped.other.map(
                        ({ label, key, keyboardType, title }) => (
                          <View key={key} style={styles.inputWrapper}>
                            <Text style={styles.label}>{title}</Text>
                            <View style={styles.inputRow}>
                              <TextInput
                                placeholder={label}
                                placeholderTextColor="#888"
                                style={[
                                  styles.input,
                                  {
                                    height: key === 'remarks' ? hp(10) : hp(5),
                                    textAlignVertical:
                                      key === 'remarks' ? 'top' : 'center',
                                  },
                                ]}
                                multiline={key === 'remarks' ? true : false}
                                keyboardType={keyboardType}
                                value={form[key]}
                                onChangeText={text => handleChange(key, text)}
                              />
                            </View>
                            {errors[key] && (
                              <Text style={styles.errorText}>
                                {errors[key]}
                              </Text>
                            )}
                          </View>
                        ),
                      )}
                    </>
                  );
                })()}
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
          <CustomAlertBox
            visible={isAlertVisible}
            onClose={() => setIsAlertVisible(false)}
            title="Allow Location Access"
            message="TaskLens app collect location data for set address automatically."
            onOkPress={handleOkPress}
            isLoad={isLoad}
            isDisable={disable}
            onCancelPress={() => setIsAlertVisible(false)}
            showImage={true}
          />
        </>
      )}
    </View>
  );
};

export default AddContact;

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#fff',
    flex: 1,
  },
  inputWrapper: {
    marginBottom: 12,
  },
  errorText: {
    color: 'red',
    marginTop: 8,
    fontSize: 14,
  },
  submitBtn: {
    backgroundColor: COLORS.primaryColor,
    padding: 15,
    alignItems: 'center',
    borderRadius: 8,
    marginTop: 10,
  },
  mapContainer: {
    width: '100%',
    height: 250,
    borderRadius: 0,
    overflow: 'hidden',
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  row: {
    // marginVertical: 7,
    // rowGap: 15,
    justifyContent: 'center',
    alignItems: 'center',
  },
  label: {
    fontWeight: '500',
    color: 'black',
    paddingHorizontal: 3,
    fontSize: 15,
  },
  txt: {
    color: 'black',
    marginLeft: 3,
    fontSize: 13,
  },
  dropdown: {
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    borderRadius: 6,
    height: 44,
    paddingHorizontal: 15,
  },
  placeholderStyle: {
    fontSize: 14,
    color: 'gray',
  },
  selectedTextStyle: {
    fontSize: 14,
    color: 'black',
  },
  inputSearchStyle: {
    height: 40,
    fontSize: 15,
  },
  listStyle: {
    fontSize: 14,
    color: 'black',
  },
  itemContainerStyle: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0,0,0,0.1)',
  },
  inputWrapper: {
    marginBottom: 12,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    borderRadius: 6,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    marginTop: hp(1),
  },
  input: {
    flex: 1,
    height: hp(5),
    color: '#000',
    fontSize: 14,
  },
  // centerBox: {
  //   alignItems: 'center',
  //   justifyContent: 'center',
  //   padding: hp(1),
  // },

  rowContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 10,
    // marginTop: hp(1),
  },

  inputWrapper: {
    marginBottom: 10,
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#fff',
    paddingVertical: 4,
    marginTop: hp(1),
  },

  input: {
    flex: 1,
    paddingVertical: 8,
    fontSize: 14,
    color: '#000',
  },

  centerBox: {
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginHorizontal: hp(1.5),
    marginVertical: hp(1.5),
    backgroundColor: '#F0F8FF',
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
    gap: hp(1),
  },
});
