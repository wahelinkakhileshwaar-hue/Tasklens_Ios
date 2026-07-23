import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  PermissionsAndroid,
  Linking,
  Platform,
  Image,
  KeyboardAvoidingView,
  TouchableWithoutFeedback,
  Keyboard,
  Modal,
  Pressable,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import Button from '../../components/Custom/Button';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useAppSelector } from '../../store/store';
import axios from 'axios';
import { useInfiniteQuery } from '@tanstack/react-query';
import useErrorHandler from '../../hooks/useErrorHandler';
import { BaseURL } from '../../config';
import { COLORS } from '../../utilities/Colors';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Feather from 'react-native-vector-icons/Feather';
import useCurrentLocation from '../../hooks/useCurrentLocation';
import NetInfo, { refresh } from '@react-native-community/netinfo';
import apiCall from '../../utilities/Helpers';
import moment from 'moment';
import { textFonts } from '../../utilities/TypoGraphy';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { NoData } from '../../components/Custom/NoData';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { Image as CompressorImage } from 'react-native-compressor';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { launchCamera } from 'react-native-image-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { useQuery } from '@tanstack/react-query';
import { setAddContactVisitCheckOut } from '../../store/auth/authSlice';
import { useAppDispatch } from '../../store/store';
import { GOOGLE_MAPS_API_KEY } from '../../config';
import { calculateDistance } from '../../utilities/Helpers';
import VoiceInputButton from '../../components/Custom/VoiceInputButton';

const CustomerLeadCheckIn = ({ route }) => {
  const isCheckIn = route?.params?.isCheckIn;
  const customerRecord = route?.params?.customerRecord || {};
  const [dateTime, setDateTime] = useState(new Date());
  const { coords, getLocation } = useCurrentLocation();
  const [search, setSearch] = useState('');
  const [errors, setErrors] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [selectedCustomer, setSelectedCustomer] = useState(
    AddContactVisitCheckOut || null,
  );
  const [leadActionData, setLeadActionData] = useState(
    AddContactVisitCheckOut || null,
  );
  const [isCheckInLoading, setIsCheckInLoading] = useState(false);
  const [checkOut, setCheckOut] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [visible, setVisible] = useState(false);
  const [compressedImageUri, setCompressedImageUri] = useState(null);
  const [activeTab, setActiveTab] = useState(
    customerRecord?.type === 'L' ? 'Lead' : 'Customer',
  );
  const act = 'findContact';
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const AddContactVisitCheckOut = useAppSelector(
    state => state.auth.AddContactVisitCheckOut,
  );
  const dispatch = useAppDispatch();
  const [visitStatus, setVisitStatus] = useState('positive');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const errorHandler = useErrorHandler();

  const [locationModal, setLocationModal] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [currentAddress, setCurrentAddress] = useState('');
  const [currentCoordsData, setCurrentCoordsData] = useState(null);

  useEffect(() => {
    if (customerRecord?.customer_id) {
      setSelectedCustomer({
        id: Number(customerRecord.customer_id),
        name: customerRecord.contact_name || '',
      });
    }

    if (customerRecord?.lead_id) {
      setLeadActionData({
        ...customerRecord,
        id: Number(customerRecord.lead_id),
        name: customerRecord.lead_name || '',
      });
    }
  }, [customerRecord]);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);
    return () => clearTimeout(handler);
  }, [search]);

  const fetchListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    let url = `${BaseURL}/${act}?search=${search.trim()}&page=${pageParam}`;
    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + (token || ''),
      },
    });
    return {
      data: response.data?.data ?? [],
      nextPage: response.data?.data?.length > 0 ? pageParam + 1 : null,
    };
  };
  const {
    data,
    isLoading,
    isFetchingNextPage,
    fetchNextPage,
    hasNextPage,
    error,
    isError,
    isFetching,
    isRefetching,

    refetch,
  } = useInfiniteQuery({
    queryKey: ['ListingData', debouncedSearch, token],
    queryFn: fetchListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const fetchLeadListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    const url = `${BaseURL}/leadDropdown?search=${search.trim()}&page=${pageParam}`;
    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + (token || ''),
      },
    });
    return {
      data: response.data?.data ?? [],
      nextPage: response.data?.data?.length > 0 ? pageParam + 1 : null,
    };
  };
  const {
    data: leadData,
    isLoading: isLoadingLead,
    isFetchingNextPage: isFetchingNextPageLead,
    fetchNextPage: fetchNextPageLead,
    hasNextPage: hasNextPageLead,
    error: errorLead,
    isError: isErrorLead,
    isFetching: isFetchingLead,
    isRefetching: isRefetchingLead,
    refetch: refetchLeadData,
  } = useInfiniteQuery({
    queryKey: ['leadData', debouncedSearch, token],
    queryFn: fetchLeadListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const fetchVisitReason = async ({}) => {
    const url = `${BaseURL}/dropdown/visitReason`;
    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + (token || ''),
      },
    });
    return response.data?.data?.listData;
  };
  const {
    data: visitReasonList,
    isLoading: isLoadingReason,
    isFetchingNextPage: isFetchingNextPageReason,
    fetchNextPage: fetchNextPageReason,
    hasNextPage: hasNextPageReason,
    error: errorReason,
    isError: isErrorReason,
    isFetching: isFetchingReason,
    isRefetching: isRefetchingReason,
    refetch: refetchVisitReason,
  } = useQuery({
    queryKey: ['visitReasonList'],
    queryFn: fetchVisitReason,
  });

  useEffect(() => {
    if (isError && isFocused) {
      errorHandler(error, 'Error fetching customer list', navigation);
    }
  }, [isError, error, isFocused]);

  const customers = data?.pages.flatMap(page => page.data) || [];
  const LeadData = leadData?.pages.flatMap(page => page.data) || [];

  const renderItem = ({ item }) => {
    const isSelected = selectedCustomer?.id === item.id;
    return (
      <TouchableOpacity
        disabled={isCheckInLoading || checkOut}
        style={[styles.card, isSelected && styles.selectedCard]}
        onPress={() => {
          if (isCheckIn && customerRecord?.customer_id) return;
          setSelectedCustomer(item);
        }}
      >
        <View
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            height: hp(5),
            width: hp(5),
            borderWidth: 1,
            borderColor: COLORS.subTitle,
            borderRadius: 50,
          }}
        >
          <FontAwesome
            name={isCheckIn ? 'location-arrow' : 'user'}
            size={18}
            color={COLORS.subTitle}
          />
        </View>
        <View>
          <Text style={[styles.customerName, { fontSize: 14 }]}>
            {isCheckIn
              ? item.cont_name
              : activeTab === 'Lead'
              ? item.name
              : item.cont_name}
          </Text>
          <Text
            style={[styles.customerName, { fontSize: 12, color: '#B0B0B0' }]}
          >
            {item?.comp_name}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderItemLeads = ({ item }) => {
    const isSelected = leadActionData?.id === item.id;
    return (
      <TouchableOpacity
        disabled={isCheckInLoading || checkOut}
        style={[
          styles.card,
          isSelected && styles.selectedCard,
          {
            paddingVertical: 10,
            paddingHorizontal: 15,
            gap: 10,
            flexDirection: 'column',
            alignItems: 'flex-start',
          },
        ]}
        onPress={() => {
          if (isCheckIn && customerRecord?.lead_id) return;
          setLeadActionData(item);
        }}
      >
        <View style={{ rowGap: 4 }}>
          <Text style={[styles.customerName]}>
            {item.comp_name}
            <Text style={{ fontSize: 10 }}> ({item?.citi_name})</Text>
          </Text>

          <Text
            style={[styles.customerName, { fontSize: 11, color: '#969696' }]}
          >
            {isCheckIn
              ? item.name
              : activeTab === 'Lead'
              ? item.name
              : item.cont_name}
          </Text>
          <Text
            style={[styles.customerName, { fontSize: 12, color: '#969696' }]}
          >
            Next Action Date:{' '}
            {item.scheduled_date
              ? moment(item.scheduled_date).format('DD MMM YYYY')
              : 'N/A'}
          </Text>
          <Text
            style={[styles.customerName, { fontSize: 12, color: '#969696' }]}
          >
            Next Action: {item.outcome}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const renderVisitReasonItem = ({ item }) => {
    return (
      <TouchableOpacity
        style={styles.visitReasonItem}
        onPress={async () => {
          const currentCoords = await getLocation(setIsCheckInLoading);
          checkInMutate({
            attet_dt: moment(dateTime).format('YYYY-MM-DD HH:mm:ss'),
            latitude: selectedPlace?.latitude
              ? selectedPlace.latitude
              : currentCoords.latitude,
            longitude: selectedPlace?.longitude
              ? selectedPlace.longitude
              : currentCoords.longitude,
            selectedCustomer: selectedCustomer?.id,
            reason_id: item.id,
            address: selectedPlace?.address || '',
            address_name: selectedPlace?.name || '',
          });
        }}
      >
        <Text style={{ fontSize: 15 }}>{item.name || item.title || 'N/A'}</Text>
      </TouchableOpacity>
    );
  };

  const requestLocationPermissions = async () => {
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
    return true;
  };

  const handleCheckIn = async () => {
    if (isCheckIn) {
      if (!remarks || !remarks.trim()) {
        setErrors('Please Enter Remarks');
        return;
      } else {
        setErrors('');
      }
      if (customerRecord?.type === 'C' || customerRecord?.type === 'L') {
        if (
          selectedCustomer?.id === undefined &&
          customerRecord?.type === 'C'
        ) {
          Toast.show({
            type: 'error',
            text1: 'Please select a contact to check out',
          });
          return;
        }
        if (leadActionData === null && customerRecord?.type === 'L') {
          Toast.show({
            type: 'error',
            text1: 'Please select a lead to proceed with checkout.',
          });
          return;
        }
      }
    }
    if (customerRecord?.type === 'L') {
      navigation.navigate('AddAction', {
        actionId: leadActionData?.action_id,
        id: leadActionData?.lead_id,
        leadStatus: leadActionData,
        item: leadActionData,
        isCustomer: true,
        isCustomerLeadCheckIn: true,
        customerRecordId: customerRecord?.id,
        remarks,
        compressedImageUri,
      });
    } else {
      setIsCheckInLoading(true);
      try {
        const netState = await NetInfo.fetch();
        if (!netState.isConnected) {
          Toast.show({
            type: 'error',
            text1: 'Internet is not available.',
          });
          setIsCheckInLoading(false);
          return;
        }
        const granted = await requestLocationPermissions();
        if (!granted) {
          setIsCheckInLoading(false);
          return;
        }
        const currentCoords = await getLocation(setIsCheckInLoading);
        if (!currentCoords) {
          Toast.show({
            type: 'error',
            text1: 'Unable to fetch location.',
          });
          setIsCheckInLoading(false);
          return;
        }
        if (isCheckIn) {
          await checkOutMutate({
            attet_dt: moment(dateTime).format('YYYY-MM-DD HH:mm:ss'),
            latitude: currentCoords.latitude,
            longitude: currentCoords.longitude,
            // selectedCustomer: selectedCustomer.id,
            remarks,
          });
        } else {
          const lat = currentCoords.latitude;
          const lng = currentCoords.longitude;
          const address = await getCurrentAddress(lat, lng);
          setCurrentAddress(address);
          setCurrentCoordsData({ latitude: lat, longitude: lng });
          const nearby = await getNearbyPlaces(lat, lng);
          const formattedPlaces = nearby
            .map(item => {
              const placeLat = item.geometry?.location?.lat;
              const placeLng = item.geometry?.location?.lng;
              const distance = calculateDistance(lat, lng, placeLat, placeLng);
              return {
                id: item.place_id,
                name: item.name,
                address: item.vicinity,
                latitude: placeLat,
                longitude: placeLng,
                distance,
              };
            })
            .sort((a, b) => a.distance - b.distance);
          setNearbyPlaces(formattedPlaces);
          setLocationModal(true);
        }
      } catch (error) {
        Toast.show({
          type: 'error',
          text1: 'Check-in failed. Try again.',
        });
      } finally {
        setIsCheckInLoading(false);
      }
    }
  };

  const checkInMutate = async ({
    attet_dt,
    latitude,
    longitude,
    selectedCustomer,
    reason_id,
    address,
    address_name,
  }) => {
    setIsCheckInLoading(true);
    try {
      const res = await apiCall(
        '/custmorCheckin',
        {
          checkin: attet_dt,
          type: activeTab === 'Customer' ? 'C' : 'L',
          lat: latitude,
          lng: longitude,
          id:
            activeTab === 'Customer'
              ? selectedCustomer
              : leadActionData?.id || '',
          reason_id,
          address_name: `${address_name}${address ? `${address}` : ''}`,
        },
        token,
      );
      navigation.goBack();
      setVisible(false);
      setIsCheckInLoading(false);
    } catch (error) {
      setIsCheckInLoading(false);
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
    } finally {
      setIsCheckInLoading(false);
    }
  };

  const checkOutMutate = async ({ attet_dt, latitude, longitude, remarks }) => {
    setCheckOut(true);
    try {
      const formData = new FormData();
      if (compressedImageUri?.uri) {
        formData.append('file', {
          uri: compressedImageUri?.uri,
          type: compressedImageUri?.type,
          name: compressedImageUri?.name,
        });
      }
      formData.append('id', customerRecord?.id);
      formData.append('remarks', remarks);
      formData.append('checkout', attet_dt);
      formData.append('lat', latitude);
      formData.append('lng', longitude);
      formData.append(
        'contact_id',
        customerRecord?.customer_id
          ? customerRecord?.customer_id
          : selectedCustomer?.id
          ? selectedCustomer?.id
          : AddContactVisitCheckOut?.id || '',
      );
      formData.append(
        'visitStatus',
        visitStatus === 'positive'
          ? true
          : visitStatus === 'negative'
          ? false
          : '',
      );
      const response = await axios.post(
        `${BaseURL}/custmorCheckout`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            Authorization: `Bearer ${token}`,
          },
        },
      );
      if (response?.data?.success === true) {
        dispatch(
          setAddContactVisitCheckOut({
            id: null,
            name: null,
          }),
        );
        setCheckOut(false);
        navigation.goBack();
        Toast.show({
          type: 'success',
          text1: `${response.data.message}`,
        });
      }
    } catch (error) {
      setCheckOut(false);
      const message =
        error?.response?.data?.message || error?.message || 'Upload failed';
      Toast.show({
        type: 'error',
        text1: `${message}`,
      });
    }
  };

  useEffect(() => {
    if (isFocused) {
      refetch();
      refetchLeadData();
    }
  }, [isFocused]);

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

  const getNearbyPlaces = async (lat, lng) => {
    try {
      const response = await axios.get(
        'https://maps.googleapis.com/maps/api/place/nearbysearch/json',
        {
          params: {
            location: `${lat},${lng}`,
            radius: 300,
            key: GOOGLE_MAPS_API_KEY,
          },
        },
      );
      return response.data.results || [];
    } catch (error) {
      return [];
    }
  };
  const getCurrentAddress = async (lat, lng) => {
    try {
      const geoRes = await axios.get(
        'https://maps.googleapis.com/maps/api/geocode/json',
        {
          params: {
            latlng: `${lat},${lng}`,
            key: GOOGLE_MAPS_API_KEY,
          },
        },
      );
      const data = geoRes.data;
      if (data.results && data.results.length > 0) {
        return data.results[0].formatted_address;
      }
      return `${lat}, ${lng}`;
    } catch (geoError) {
      return `${lat}, ${lng}`;
    }
  };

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
            isImage={false}
            headerTitle={
              isCheckIn ? 'Contact/Lead Check-Out' : 'Contact/Lead Check-In'
            }
            imageURL={''}
            isTask={true}
          />
          {!isCheckIn && (
            <View style={styles.tabContainer}>
              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.tabItem,
                  activeTab === 'Customer' && styles.activeTabItem,
                ]}
                onPress={() => {
                  setActiveTab('Customer');
                  setSelectedCustomer(null);
                  setSearch('');
                }}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'Customer' && styles.activeTabText,
                  ]}
                >
                  My Contact
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.8}
                style={[
                  styles.tabItem,
                  activeTab === 'Lead' && styles.activeTabItem,
                ]}
                onPress={() => {
                  setActiveTab('Lead');
                  setSelectedCustomer(null);
                  setSearch('');
                }}
              >
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'Lead' && styles.activeTabText,
                  ]}
                >
                  My Leads
                </Text>
              </TouchableOpacity>
            </View>
          )}

          {customers.length !== 0 && !isCheckIn && activeTab === 'Customer' && (
            <TouchableOpacity
              style={{
                borderRadius: 6,
                justifyContent: 'center',
                alignItems: 'center',
                paddingVertical: hp(2),
                backgroundColor: '#F2FFFF',
              }}
              activeOpacity={0.9}
              onPress={() => {
                navigation.navigate('AddContact', {
                  contactName: search,
                });
              }}
            >
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                }}
              >
                + Add Contact
              </Text>
            </TouchableOpacity>
          )}

          {customerRecord?.type === 'C' && isCheckIn && (
            <TouchableOpacity
              style={{
                borderRadius: 6,
                justifyContent: 'center',
                alignItems: 'center',
                paddingVertical: hp(2),
                backgroundColor: '#F2FFFF',
              }}
              activeOpacity={0.9}
              onPress={() => {
                navigation.navigate('AddContact', {
                  contactName: search,
                });
              }}
            >
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                }}
              >
                + Add Contact
              </Text>
            </TouchableOpacity>
          )}

          {customerRecord?.type === 'L' && isCheckIn && (
            <TouchableOpacity
              style={{
                borderRadius: 6,
                justifyContent: 'center',
                alignItems: 'center',
                paddingVertical: hp(2),
                backgroundColor: '#F2FFFF',
              }}
              activeOpacity={0.9}
              onPress={() => {
                navigation.navigate('AddLeads', {
                  leadName: search,
                });
              }}
            >
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                }}
              >
                + Add Lead
              </Text>
            </TouchableOpacity>
          )}

          <ScrollView>
            {isCheckIn && (
              <View
                style={{
                  backgroundColor: '#fff',
                  marginHorizontal: hp(1.5),
                  marginVertical: hp(1.2),
                  gap: hp(0.5),
                }}
              >
                <Text
                  style={{
                    color: COLORS.black,
                    fontSize: 11,
                    fontFamily: 'Poppins-Medium',
                  }}
                >
                  Please enter remarks for check-out and optionally upload an
                  image as proof of visit.
                </Text>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                  }}
                >
                  <View style={{ flex: 1 }}>
                    <TextInput
                      style={styles.locationInput}
                      placeholder={'✏️ Enter Remarks'}
                      placeholderTextColor={COLORS.subTitle}
                      value={remarks}
                      onChangeText={setRemarks}
                      multiline
                    />
                    <VoiceInputButton
                      value={remarks}
                      onChangeText={text => {
                        setRemarks(text);
                      }}
                      style={{
                        position: 'absolute',
                        bottom: 0,
                      }}
                    />
                  </View>
                  <TouchableOpacity
                    activeOpacity={0.7}
                    style={{
                      height: hp(8),
                      width: hp(8),
                      borderWidth: 1,
                      borderRadius: 12,
                      borderStyle: 'dashed',
                      borderColor: '#45B7FF',
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: '#F0FAFF',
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
                          color={'#45B7FF'}
                        />
                      </View>
                    )}

                    {compressedImageUri && (
                      <TouchableOpacity
                        onPress={() => {
                          setCompressedImageUri(null);
                        }}
                        style={{
                          backgroundColor: '#fef2f2',
                          borderRadius: 50,
                          padding: 5,
                          position: 'absolute',
                          top: 3,
                          right: 3,
                        }}
                      >
                        <AntDesign
                          name="delete"
                          size={14}
                          color={COLORS.errorTextColor}
                        />
                      </TouchableOpacity>
                    )}
                  </TouchableOpacity>
                </View>
                <ErrorMessage message={errors} />
                {customerRecord?.type === 'C' && (
                  <View style={styles.row}>
                    <Text
                      style={[
                        {
                          color: COLORS.black,
                          fontSize: 12,
                          fontFamily: 'Poppins-Medium',
                        },
                      ]}
                    >
                      Visit Status
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 10 }}>
                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setVisitStatus('positive')}
                        style={[
                          styles.statusButton,
                          visitStatus === 'positive' && styles.activePositive,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            visitStatus === 'positive' && { color: '#28a745' },
                          ]}
                        >
                          Positive
                        </Text>
                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.8}
                        onPress={() => setVisitStatus('negative')}
                        style={[
                          styles.statusButton,
                          visitStatus === 'negative' && styles.activeNegative,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            visitStatus === 'negative' && { color: '#dc3545' },
                          ]}
                        >
                          Negative
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                <View
                  style={{
                    borderBottomWidth: 0.7,
                    borderColor: '#858585',
                    paddingVertical: hp(1),
                    borderStyle: 'dashed',
                  }}
                />
              </View>
            )}

            {activeTab === 'Customer' &&
              (!isCheckIn || customerRecord?.type === 'C') && (
                <>
                  <Text
                    style={{
                      color: COLORS.black,
                      fontSize: textFonts.xs.fontSize,
                      fontFamily: 'Poppins-Medium',
                      marginHorizontal: hp(1.5),
                      marginTop: !isCheckIn && hp(1.5),
                    }}
                  >
                    {'Select Contact Name'}
                  </Text>

                  <>
                    <View
                      style={[
                        styles.searchContainer,
                        { marginBottom: hp(0.8) },
                      ]}
                    >
                      <Feather
                        name="search"
                        size={20}
                        color="#999"
                        style={styles.searchIcon}
                      />
                      <TextInput
                        style={styles.searchInput}
                        placeholderTextColor={COLORS.placeHolderColor}
                        placeholder={'Search contact name...'}
                        value={search}
                        onChangeText={setSearch}
                      />
                    </View>
                    {isLoading || isRefetching ? (
                      <ActivityIndicator
                        size="large"
                        color={COLORS.primaryColor}
                        style={{ marginTop: 20 }}
                      />
                    ) : (
                      <>
                        <FlatList
                          data={customers}
                          keyExtractor={item => item.id.toString()}
                          renderItem={renderItem}
                          contentContainerStyle={{ paddingBottom: 100 }}
                          onEndReached={() => {
                            if (hasNextPage) fetchNextPage();
                          }}
                          onEndReachedThreshold={0.5}
                          ListFooterComponent={
                            isFetchingNextPage ? (
                              <ActivityIndicator
                                size="small"
                                color="blue"
                                style={{ margin: 10 }}
                              />
                            ) : null
                          }
                        />
                      </>
                    )}
                  </>
                </>
              )}

            {activeTab === 'Lead' &&
              (!isCheckIn || customerRecord?.type === 'L') && (
                <>
                  <Text
                    style={{
                      color: COLORS.black,
                      fontSize: textFonts.xs.fontSize,
                      fontFamily: 'Poppins-Medium',
                      marginHorizontal: hp(1.5),
                      marginTop: !isCheckIn && hp(1.5),
                    }}
                  >
                    {'Select Lead Type'}
                  </Text>

                  <View
                    style={[styles.searchContainer, { marginBottom: hp(0.8) }]}
                  >
                    <Feather
                      name="search"
                      size={20}
                      color="#999"
                      style={styles.searchIcon}
                    />
                    <TextInput
                      style={styles.searchInput}
                      placeholderTextColor={COLORS.placeHolderColor}
                      placeholder={'Search Lead Type...'}
                      value={search}
                      onChangeText={setSearch}
                    />
                  </View>

                  {isLoadingLead || isRefetchingLead ? (
                    <ActivityIndicator
                      size="large"
                      color={COLORS.primaryColor}
                      style={{ marginTop: 20 }}
                    />
                  ) : LeadData.length === 0 ? (
                    <NoData title={'No Data Here'} subTitle={'No List Here'} />
                  ) : (
                    <>
                      <FlatList
                        data={LeadData}
                        keyExtractor={item => item.id.toString()}
                        renderItem={renderItemLeads}
                        contentContainerStyle={{ paddingBottom: 100 }}
                        onEndReached={() => {
                          if (hasNextPageLead) {
                            fetchNextPageLead();
                          }
                        }}
                        onEndReachedThreshold={0.5}
                        ListFooterComponent={
                          isFetchingNextPageLead ? (
                            <ActivityIndicator
                              size="small"
                              color="blue"
                              style={{ margin: 10 }}
                            />
                          ) : null
                        }
                      />
                    </>
                  )}
                </>
              )}
          </ScrollView>

          <View style={styles.bottomButton}>
            <Button
              title={isCheckIn ? 'Check-Out' : 'Check-In'}
              onPress={handleCheckIn}
              isLoading={isCheckIn ? checkOut : isCheckInLoading}
            />
          </View>
        </View>
      </TouchableWithoutFeedback>
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={() => setVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setVisible(false)}
        >
          <View style={styles.modalContent}>
            <Text style={{ fontSize: 16, fontWeight: '600', marginBottom: 8 }}>
              Select Visit Reason
            </Text>
            {isCheckInLoading ? (
              <ActivityIndicator size={'large'} color={COLORS.primaryColor} />
            ) : (
              <>
                {isLoadingReason && visitReasonList?.length === 0 ? (
                  <ActivityIndicator size="large" color={COLORS.primaryColor} />
                ) : (
                  <FlatList
                    data={visitReasonList}
                    keyExtractor={item =>
                      item.id?.toString() || Math.random().toString()
                    }
                    renderItem={renderVisitReasonItem}
                    onEndReached={() => {
                      if (hasNextPageReason) fetchNextPageReason();
                    }}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={
                      isFetchingNextPageReason ? (
                        <ActivityIndicator
                          size="small"
                          color={COLORS.primaryColor}
                        />
                      ) : null
                    }
                  />
                )}
              </>
            )}
          </View>
        </Pressable>
      </Modal>

      <Modal
        visible={locationModal}
        transparent
        animationType="slide"
        onRequestClose={() => setLocationModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: '600',
                marginBottom: 15,
              }}
            >
              Select Location
            </Text>
            {/* Current Location */}
            <TouchableOpacity
              style={styles.visitReasonItem}
              onPress={() => {
                setSelectedPlace({
                  address: currentAddress,
                });
                setSelectedPlace({
                  address: currentAddress,
                  latitude: currentCoordsData.latitude,
                  longitude: currentCoordsData.longitude,
                });
                setLocationModal(false);
                setVisible(true);
              }}
            >
              <Text style={{ fontWeight: '600' }}>📍 Current Location</Text>
              <Text style={{ fontSize: 12, color: '#666' }}>
                {currentAddress}
              </Text>
            </TouchableOpacity>
            {/* Nearby Places */}
            <FlatList
              data={nearbyPlaces}
              keyExtractor={item => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.visitReasonItem}
                  onPress={() => {
                    setSelectedPlace({
                      address: item.address,
                      name: item.name,
                      latitude: item.latitude,
                      longitude: item.longitude,
                    });
                    setLocationModal(false);
                    setVisible(true);
                  }}
                >
                  <Text style={{ fontWeight: '600' }}>{item.name}</Text>
                  <Text style={{ fontSize: 12, color: '#666' }}>
                    {item.address}
                  </Text>
                  <Text style={{ fontSize: 12, color: '#666' }}>
                    {item.distance.toFixed(2)} km away
                  </Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </View>
      </Modal>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: 'white' },
  locationInput: {
    backgroundColor: '#F7F7F7',
    paddingHorizontal: 8,
    paddingVertical: hp(1),
    height: hp(8),
    borderRadius: 6,
    fontFamily: 'Poppins-Regular',
    textAlignVertical: 'top',
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    marginHorizontal: 10,
    marginVertical: 5,
    paddingVertical: 20,
    paddingHorizontal: 15,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#E0E0E0',
    backgroundColor: '#FAFAFA',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  selectedCard: {
    borderWidth: 2,
    borderColor: 'blue',
    backgroundColor: '#F5FAFF',
  },
  customerName: {
    fontSize: 16,
    fontWeight: '500',
    flexShrink: 1,
  },
  bottomButton: {
    position: 'absolute',
    bottom: 4,
    left: 8,
    right: 8,
    marginVertical: hp(2.5),
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ededed',
    borderRadius: 10,
    marginHorizontal: 12,
    marginTop: 5,
    paddingHorizontal: 10,
    elevation: 2,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000',
    paddingVertical: 12,
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#F5F9FC',
  },
  tab: { paddingVertical: 12 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#3F51B5' },
  tabText: { fontSize: 16, fontWeight: '600' },
  activeTabItem: {
    borderBottomColor: '#3a7bd5',
  },
  activeTabText: {
    color: '#3a7bd5',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 15,
  },
  tabItem: {
    flex: 1,
    paddingVertical: hp(1.5),
    paddingTop: hp(2.5),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
    flexDirection: 'row',
    justifyContent: 'center',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalContent: {
    width: '100%',
    maxHeight: '70%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    elevation: 6,
  },
  visitReasonItem: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    justifyContent: 'space-between',
    marginTop: hp(1),
  },
  statusButton: {
    paddingVertical: hp(0.3),
    paddingHorizontal: hp(0.8),
    borderRadius: 12,
    borderWidth: 1.2,
    borderColor: '#ccc',
    alignItems: 'center',
    backgroundColor: '#F7F7F7',
  },

  activePositive: {
    backgroundColor: '#E6F9F0',
    borderColor: '#28a745',
  },

  activeNegative: {
    backgroundColor: '#FDEAEA',
    borderColor: '#dc3545',
  },

  statusText: {
    fontSize: 11,
    fontFamily: 'Poppins-Medium',
    color: '#666',
  },

  activeText: {
    color: '#000',
  },
});
export default CustomerLeadCheckIn;
