import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Linking,
} from 'react-native';
import React, { useState, useRef, useEffect } from 'react';
import CustomDropDown from '../../components/Custom/CustomDropDown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { launchCamera } from 'react-native-image-picker';
import Geolocation from '@react-native-community/geolocation';
import { Image as Compressor } from 'react-native-compressor';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Button from '../../components/Custom/Button';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';
import { BaseURL } from '../../config';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { CurrentLocationPermission } from '../../components/Custom/CurrentLocationPermission';
import Feather from 'react-native-vector-icons/Feather';
import apiCall from '../../utilities/Helpers';
import { useMutation } from '@tanstack/react-query';
import { getStatusColor } from '../../utilities/Helpers';
import { getStatusBackgroundColor } from '../../utilities/Helpers';
import { openWhatsApp } from '../../utilities/Helpers';
import { openGmail } from '../../utilities/Helpers';
import { openDialer } from '../../utilities/DummyData';
import CustomDatePicker from '../../components/Custom/CustomDatePicker';
import Toast from 'react-native-toast-message';
import moment from 'moment';
import { useQuery } from '@tanstack/react-query';
import Loader from '../../components/Custom/Loader';
import { setAddContactVisitCheckOut } from '../../store/auth/authSlice';
import VoiceInputButton from '../../components/Custom/VoiceInputButton';

const AddAction = ({ route }) => {
  const actionId = route?.params?.actionId;
  const id = route?.params?.id;
  const AllItem = route?.params?.item;
  const isFocused = useIsFocused();
  const leadStatus = route?.params?.leadStatus;
  const isCustomer = route?.params?.isCustomer;
  const customerRecordId = route?.params?.customerRecordId;
  const remarks = route?.params?.remarks || '';
  const isCustomerLeadCheckIn = route?.params?.isCustomerLeadCheckIn || false;
  const compressedImageUri = route?.params?.compressedImageUri || null;
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const [visitStatus, setVisitStatus] = useState('positive');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [form, setForm] = useState({
    imageDetails: {
      imageFile: '',
      imageUri: '',
      imageType: '',
    },
    LeadsStatus: '',
    ActionType: '',
    Description: '',
    ActionRemarks: '',
    fromDate: '',
    NextFromDate: '',
    contactName: '',
    NextActionType: '',
  });
  const [searchText, setSearchText] = useState('');
  const [locationLatLog, setLocationLatLog] = useState('');
  const [leadsTypePage, setLeadsTypePage] = useState(1);
  const [actionTypePage, setActionTypePage] = useState(1);
  const [nextActionTypePage, setNextActionTypePage] = useState(1);
  const [date, setDate] = useState(new Date());
  const [leadsTypeList, setLeadsTypeList] = useState([]);
  const [actionTypeList, setActionTypeList] = useState([]);
  const [nextActionTypeList, setNextActionTypeList] = useState([]);
  const [nextActionTypeRemarks, setNextActionTypeRemarks] = useState(
    remarks || '',
  );
  const [description, setDescription] = useState('');
  const [fromDate, setFromDate] = useState(new Date());
  const [nextFromDate, setNextFromDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  const [loactionLoading, setLocationLoading] = useState(false);
  const [isAddAction, setIsAddAction] = useState(false);
  const [openPicker, setOpenPicker] = useState({
    picker: false,
  });
  const [openNextDatePicker, setOpenNextDatePicker] = useState({
    picker: false,
  });
  const [errors, setErrors] = useState({});
  const selectedLeadType = leadsTypeList.find(
    item => item.id === form.LeadsStatus,
  );
  const today = new Date();
  const formattedDate = today.toISOString().split('T')[0];
  const validate = () => {
    const newErrors = {};
    if (!form.LeadsStatus) newErrors.LeadsStatus = 'Leads Status is required';
    if (!form.ActionType) newErrors.ActionType = 'Action Type is required';
    if (!fromDate) newErrors.fromDate = 'Action Date is required';
    // if (!description.trim())
    //   newErrors.description = 'Action Remarks is required';
    if (selectedLeadType?.name !== 'Lost' && selectedLeadType?.name !== 'Win') {
      if (!form.NextActionType)
        newErrors.NextActionType = 'Next Action Type is required';
      if (!nextFromDate)
        newErrors.nextFromDate = 'Next Action Date is required';
      if (!nextActionTypeRemarks.trim())
        newErrors.nextActionTypeRemarks = 'Next Action Remarks is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (leadsTypeList.length > 0 && !form.LeadsStatus) {
      const defaultItem = leadsTypeList.find(
        item => item.id === leadStatus?.status,
      );
      if (defaultItem) {
        setForm(prev => ({
          ...prev,
          LeadsStatus: defaultItem.id,
        }));
      }
    }
  }, [leadsTypeList]);

  useEffect(() => {
    if (actionTypeList.length > 0 && !form.ActionType) {
      const defaultItem = actionTypeList.find(
        item => item.name === AllItem?.scheduled_type,
      );
      if (defaultItem) {
        setForm(prev => ({
          ...prev,
          ActionType: defaultItem.name,
        }));
      }
    }
  }, [actionTypeList]);

  useEffect(() => {
    if (!AllItem) return;
    setForm(prev => ({
      ...prev,
      LeadsStatus: leadStatus?.status,
      ActionType: AllItem?.scheduled_type || '',
      contactName: AllItem?.contact_name || '',
    }));
    setFromDate(
      AllItem?.scheduled_date
        ? moment(AllItem.scheduled_date).toDate()
        : new Date(),
    );
    setDescription(AllItem?.outcome || '');
    if (AllItem?.lat && AllItem?.lng) {
      setLocationLatLog({
        latitude: Number(AllItem.lat),
        longitude: Number(AllItem.lng),
      });
    }
  }, [AllItem]);

  useEffect(() => {
    if (selectedLeadType?.name === 'Lost' || selectedLeadType?.name === 'Win') {
      setNextFromDate('');
      setForm(prev => ({
        ...prev,
        NextActionType: '',
      }));
    }
  }, [selectedLeadType?.name]);

  const handleSubmit = async () => {
    const alertMessage =
      'TaskLens needs access to your current location to attach accurate latitude and longitude information when click button. This data is collected only once at the time of click button and is not tracked in the background.';
    const proceed = await CurrentLocationPermission(alertMessage);
    if (!proceed) return;
    const location = await checkAndRequestPermission();
    if (!location) {
      return;
    }
    if (!validate()) return;
    AddActionMutate(location);
  };

  const AddActionMutate = async location => {
    setIsAddAction(true);
    try {
      const formData = new FormData();
      if (compressedImageUri?.uri) {
        formData.append('file', {
          uri: compressedImageUri?.uri,
          type: compressedImageUri?.type,
          name: compressedImageUri?.name,
        });
      }
      formData.append('LeadsType', form.LeadsStatus);
      formData.append('ActionDate', fromDate ? moment(fromDate).format('YYYY-MM-DD') || '' : '');
      formData.append('ActionType', form.ActionType);
      formData.append('Remarks', description);
      formData.append('nextActionDate', nextFromDate ? moment(nextFromDate).format('YYYY-MM-DD') || '' : '');
      formData.append('nextActionType', form.NextActionType);
      formData.append('nextActionRemarks', nextActionTypeRemarks);
      formData.append('ActionId', actionId);
      formData.append('leadId', id || AllItem?.id);
      formData.append('ContactId', leadStatus?.contact_id || '');
      formData.append('isCustomer', isCustomer);
      formData.append('lat', location.latitude);
      formData.append('log', location.longitude);
      formData.append(
        'id',
        isCustomerLeadCheckIn ? Number(customerRecordId) : AllItem?.id,
      );
      formData.append(
        'visitStatus',
        isCustomer
          ? visitStatus === 'positive'
            ? true
            : visitStatus === 'negative'
            ? false
            : ''
          : undefined,
      );
      const res = await axios.post(`${BaseURL}/addLeadAction`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      if (isCustomerLeadCheckIn) {
        dispatch(
          setAddContactVisitCheckOut({
            id: null,
            name: null,
          }),
        );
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
        navigation.goBack();
      }
      setIsAddAction(false);
            Toast.show({
            type: 'success',
            text1:`${res.data.message}`,
          });
    } catch (error) {
      setIsAddAction(false);
      let errMsg = '';
      if (error.response && error.response.data) {
        errMsg = error.response.data.message || 'Something went wrong!';
      } else {
        errMsg = error.message || 'Network Error!';
      }
                 Toast.show({
            type: 'error',
            text1:`${errMsg}`,
          });
    }
  };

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
          { enableHighAccuracy: true, timeout: 10000, maximumAge: 5000 },
        );
      });
    } catch (error) {
      return null;
    }
  };

  const handleImagePicker = async () => {
    const alertMessage =
      'TaskLens needs access to your current location to attach accurate latitude and longitude information when uploading images. This data is collected only once at the time of upload and is not tracked in the background.';
    const proceed = await CurrentLocationPermission(alertMessage);
    if (!proceed) return;
    const location = await checkAndRequestPermission();
    if (!location) {
      return;
    }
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

  const fetchListData = async () => {
    let url = `${BaseURL}/${'find-lead-type'}?search=${searchText.trim()}`;
    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + (token || ''),
      },
    });
    setLeadsTypeList(response?.data?.data);
    return response.data;
  };
  const {
    isPending: isPendingListData,
    isRefetchin: isRefetchingList,
    isError: isErrorList,
    error: errorList,
    refetch: refetchList,
    data: ListData,
  } = useQuery({
    queryKey: ['ListingData', searchText],
    queryFn: fetchListData,
    gcTime: 0,
    enabled: isFocused,
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Add Action'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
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
        {isAddAction || loactionLoading ? (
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

      <View
        style={{
          backgroundColor: '#F7FDFF',
          paddingVertical: 15,
          paddingHorizontal: 10,
          gap: hp(1.2),
        }}
      >
        <Text
          style={{
            color: COLORS.black,
            fontSize: textFonts.sm.fontSize,
            fontFamily: 'Poppins-Bold',
          }}
        >
          {AllItem?.leadTitle || 'N/A'}
        </Text>
        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            // borderStyle: 'dashed',
          }}
        />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <View
              style={{
                paddingHorizontal: 12,
                paddingVertical: 12,
                borderRadius: 20,
                backgroundColor: '#eeebfe',
              }}
            >
              <MaterialCommunityIcons
                name="office-building-marker-outline"
                size={20}
                color={'#9d8dff'}
              />
            </View>
            <View style={{ gap: hp(0.3) }}>
              <Text
                style={{
                  color: COLORS.black,
                  fontSize: 12,
                  fontFamily: 'Poppins-Medium',
                }}
              >
                {leadStatus?.name}
              </Text>
              <Text
                style={{
                  color: '#898989',
                  fontSize: 13,
                  fontFamily: 'Poppins-Light',
                }}
              >
                {leadStatus?.company_name || leadStatus?.comp_name || 'N/A'}
              </Text>
            </View>
          </View>
          <View style={{ gap: hp(0.3) }}>
            <Text
              style={{
                color: '#6c6c6c',
                fontSize: 12,
                fontFamily: 'Poppins-SemiBold',
                marginLeft: 'auto',
              }}
            >
              {AllItem?.product_desc || 'N/A'}
            </Text>
            <Text
              style={{
                color: '#6c6c6c',
                fontSize: 12,
                fontFamily: 'Poppins-Light',
                marginLeft: 'auto',
              }}
            >
              ₹{AllItem?.lead_value || '0.00'}
            </Text>
          </View>
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            // borderStyle: 'dashed',
            marginTop: 5,
          }}
        />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {leadStatus.phone && (
              <TouchableOpacity
                onPress={() => openDialer(leadStatus.phone)}
                style={{
                  height: 32,
                  width: 32,
                  backgroundColor: '#54dd1e',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Icon name="phone" size={16} color={'white'} />
              </TouchableOpacity>
            )}
            {leadStatus.phone && (
              <TouchableOpacity
                onPress={() => openWhatsApp(leadStatus.phone)}
                style={{
                  height: 32,
                  width: 32,
                  backgroundColor: '#54dd1e',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Icon name="whatsapp" size={16} color="white" />
              </TouchableOpacity>
            )}
            {leadStatus?.email && (
              <TouchableOpacity
                onPress={() => openGmail(leadStatus?.email)}
                style={{
                  height: 35,
                  width: 35,
                  backgroundColor: '#fff',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                  elevation: 2,
                }}
              >
                <Icon name="envelope" size={16} color="#ff5b3b" />
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
      {isCustomer && (
        <View style={[styles.row, { paddingHorizontal: hp(1.5) }]}>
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
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
      >
        {isPendingListData ? (
          <Loader isLoading={isPendingListData} />
        ) : (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{}}
          >
            <View
              style={{
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(1.5),
                rowGap: hp(1),
              }}
            >
              <View style={[styles.dropdownBlock, {}]}>
                <Text style={styles.label}>Leads Status*</Text>
                <View style={styles.row}>
                  {ListData?.data.map(item => {
                    const isSelected = form.LeadsStatus === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[styles.box, isSelected && styles.selectedBox]}
                        onPress={() => {
                          setForm({ ...form, LeadsStatus: item.id });
                          setErrors(prev => ({
                            ...prev,
                            LeadsStatus: undefined,
                          }));
                        }}
                      >
                        <Text
                          style={[
                            styles.text,
                            isSelected && styles.selectedText,
                          ]}
                        >
                          {item.name}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              </View>

              <View style={{ flexDirection: 'row', gap: 8 }}>
                <View style={[styles.dropdownBlock, { flex: 1 }]}>
                  <Text style={styles.label}>Action Type*</Text>
                  <CustomDropDown
                    data={actionTypeList}
                    setData={setActionTypeList}
                    value={form.ActionType}
                    onChange={item => {
                      setForm({ ...form, ActionType: item.id }),
                        setErrors(prevErrors => ({
                          ...prevErrors,
                          ActionType: undefined,
                        }));
                    }}
                    labelField="name"
                    valueField="id"
                    act="findActionType"
                    searchText={searchText}
                    setSearchText={setSearchText}
                    page={actionTypePage}
                    setPage={setActionTypePage}
                  />
                  {errors.ActionType && (
                    <Text style={styles.errorText}>{errors.ActionType}</Text>
                  )}
                </View>
                <View style={[styles.dropdownBlock, { flex: 1 }]}>
                  <Text style={styles.label}>Action Date*</Text>

                  <CustomDatePicker
                    value={fromDate}
                    onChange={setFromDate}
                    maximumDate={new Date()}
                    customBackgroundColor={'#fff'}
                    mode="date"
                    placeholder="MM / DD / YYYY"
                  />

                  {errors.fromDate && (
                    <Text style={styles.errorText}>{errors.fromDate}</Text>
                  )}
                </View>
              </View>
            </View>
            {selectedLeadType?.name !== 'Lost' &&
              selectedLeadType?.name !== 'Win' && (
                <View
                  style={{
                    paddingHorizontal: hp(1.5),
                    paddingBottom: hp(1.5),
                  }}
                >
                  <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                    <Text
                      style={{
                        fontSize: textFonts.sm.fontSize,
                        fontFamily: 'Poppins-SemiBold',
                        color: COLORS.black,
                        marginRight: 8,
                      }}
                    >
                      Add FollowUp
                    </Text>
                  </View>

                  <View style={{ flexDirection: 'row', gap: 8 }}>
                    <View style={[styles.dropdownBlock, { flex: 1 }]}>
                      <Text style={styles.label}>Action Type*</Text>
                      <CustomDropDown
                        data={nextActionTypeList}
                        setData={setNextActionTypeList}
                        value={form.NextActionType}
                        onChange={item => {
                          setForm({ ...form, NextActionType: item.id }),
                            setErrors(prevErrors => ({
                              ...prevErrors,
                              NextActionType: undefined,
                            }));
                        }}
                        labelField="name"
                        valueField="id"
                        act="findActionType"
                        searchText={searchText}
                        setSearchText={setSearchText}
                        page={nextActionTypePage}
                        setPage={setNextActionTypePage}
                      />
                      {errors.NextActionType && (
                        <Text style={styles.errorText}>
                          {errors.NextActionType}
                        </Text>
                      )}
                    </View>
                    <View style={[styles.dropdownBlock, { flex: 1 }]}>
                      <Text style={styles.label}>Date*</Text>
                      <CustomDatePicker
                        value={nextFromDate}
                        onChange={setNextFromDate}
                        minimumDate={new Date()}
                        customBackgroundColor={'#E8E8E8'}
                        mode="date"
                        placeholder="MM / DD / YYYY"
                      />

                      {errors.NextFromDate && (
                        <Text style={styles.errorText}>
                          {errors.NextFromDate}
                        </Text>
                      )}
                    </View>
                  </View>
                </View>
              )}
            <View style={{ marginHorizontal: hp(1.5) }}>
              <Text style={styles.label}>Remarks*</Text>
              <TextInput
                placeholder={'Enter Next Action Remarks'}
                placeholderTextColor="#888"
                style={[styles.input, { paddingBottom: hp(5) }]}
                keyboardType={'default'}
                value={nextActionTypeRemarks}
                onChangeText={text => {
                  setNextActionTypeRemarks(text);
                  setErrors(prevErrors => ({
                    ...prevErrors,
                    nextActionTypeRemarks: undefined,
                  }));
                }}
              />
              <VoiceInputButton
                value={nextActionTypeRemarks}
                onChangeText={text => {
                  setNextActionTypeRemarks(text);
                }}
                style={{
                  top: 28,
                }}
              />
              {errors.nextActionTypeRemarks && (
                <Text style={styles.errorText}>
                  {errors.nextActionTypeRemarks}
                </Text>
              )}
            </View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  label: {
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    marginBottom: 5,
  },
  dropdownBlock: {
    // marginBottom: 20,
  },
  input: {
    padding: 11,
    borderRadius: 5,
    borderWidth: 1,
    borderColor: COLORS.subTitle,
    marginTop: 2,
  },
  dateBtn: {
    borderRadius: 5,
    paddingHorizontal: 15,
    justifyContent: 'center',
    paddingVertical: 11,
    borderWidth: 1,
    borderColor: COLORS.subTitle,
  },
  submitBtn: {
    backgroundColor: 'red',
    padding: 15,
    alignItems: 'center',
    borderRadius: 8,
    marginVertical: 4,
  },
  btnText: {
    color: 'white',
    fontWeight: 'bold',
    fontSize: 16,
  },
  errorText: {
    color: 'red',
    marginTop: 4,
    fontSize: 12,
  },
  box: {
    flex: 1,
    paddingVertical: 8,
    borderWidth: 0.5,
    borderColor: '#808080',
    alignItems: 'center',
    backgroundColor: '#fff',
    // borderRadius:5,
  },
  selectedBox: {
    backgroundColor: '#2E86DE',
    borderColor: '#2E86DE',
  },
  text: {
    fontSize: 14,
    color: '#333',
    fontWeight: '500',
  },
  selectedText: {
    color: '#fff',
    fontWeight: '600',
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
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

export default AddAction;
