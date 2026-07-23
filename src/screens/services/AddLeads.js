import {
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Keyboard,
  KeyboardAvoidingView,
  PermissionsAndroid,
  Platform,
  Linking,
} from 'react-native';
import React, { useState, useEffect } from 'react';
import CustomDropDown from '../../components/Custom/CustomDropDown';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Button from '../../components/Custom/Button';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import { useAppDispatch, useAppSelector } from '../../store/store';
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';
import Geolocation from '@react-native-community/geolocation';
import { CurrentLocationPermission } from '../../components/Custom/CurrentLocationPermission';
import moment from 'moment';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../config';
import CustomDatePicker from '../../components/Custom/CustomDatePicker';
import Toast from 'react-native-toast-message';
import { useQuery } from '@tanstack/react-query';
import { BaseURL } from '../../config';
import Loader from '../../components/Custom/Loader';
import { setAddContactVisitCheckOut } from '../../store/auth/authSlice';
import VoiceInputButton from '../../components/Custom/VoiceInputButton';

const AddLeads = ({ route }) => {
  const contactName = route?.params?.contactName;
  const contactId = route?.params?.contactId;
  const LeadsData = route?.params?.item;
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const dispatch = useAppDispatch();
  const [searchProduct, setSearchProduct] = useState('');
  const [productId, setProductId] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const username = useAppSelector(state => state.auth.authData?.username);
  const [locationLatLog, setLocationLatLog] = useState('');
  const [leadTitle, setLeadTitle] = useState('');
  const today = new Date();
  const formattedDate = today.toISOString().split('T')[0];
  const [formData, setFormData] = useState({
    LeadsType: 'N',
    LeadsFor: '',
    ProductFor: '',
    IndustryFor: '',
    LeadsSource: 'C',
    LeadSubSource: '',
    GSTNumber: '',
    ActionType: '',
    Description: '',
    ActionRemarks: '',
    fromDate: '',
    NextFromDate: '',
    contactName: '',
    NextActionType: '',
  });
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const [searchText, setSearchText] = useState('');
  const [page, setPage] = useState(1);
  const [leadsValue, setLeadsValue] = useState('');
  const [leadsTypePage, setLeadsTypePage] = useState(1);
  const [leadsForPage, setLeadsForPage] = useState(1);
  const [industryForPage, setIndustryForPage] = useState(1);
  const [leadsSourcePage, setLeadsSourcePage] = useState(1);
  const [actionTypePage, setActionTypePage] = useState(1);
  const [nextActionTypePage, setNextActionTypePage] = useState(1);
  const [contactNamePage, setContactNamePage] = useState(1);
  const [leadSubSourcePage, setLeadSubSourcePage] = useState(1);
  const [date, setDate] = useState(new Date());
  const [fromDate, setFromDate] = useState(new Date());
  const [nextFromDate, setNextFromDate] = useState(new Date());
  const [leadsTypeList, setLeadsTypeList] = useState([]);
  const [contactNameList, setContactNameList] = useState([]);
  const [leadsForList, setLeadsForList] = useState([]);
  const [productForList, setProductForList] = useState([]);
  const [industryForList, setIndustryForList] = useState([]);
  const [leadsSourceList, setLeadsSourceList] = useState([]);
  const [leadSubSourceList, setLeadSubSourceList] = useState([]);
  const [actionTypeList, setActionTypeList] = useState([]);
  const [nextActionTypeList, setNextActionTypeList] = useState([]);
  const [nextActionTypeRemarks, setNextActionTypeRemarks] = useState('');
  const [description, setDescription] = useState('');
  const [showLeadsValueSection, setShowLeadsValueSection] = useState(false);
  const [selectEmployee, setSelectEmployee] = useState(null);
  const [searchEmployee, setSearchEmployee] = useState('');
  const [loading, setLoading] = useState(false);
  const [openPicker, setOpenPicker] = useState({
    picker: false,
  });
  const [openNextDatePicker, setOpenNextDatePicker] = useState({
    picker: false,
  });
  const [errors, setErrors] = useState({});
  const [loactionLoading, setLocationLoading] = useState(false);
  const selectedLeadType = leadsTypeList.find(
    item => item.id === formData.LeadsType,
  );
  const validate = () => {
    const newErrors = {};
    if (!formData.LeadsType) newErrors.LeadsType = 'LeadsType is required';
    if (!formData.contactName)
      newErrors.contactName = 'Contact Name is required';
    if (!formData.LeadsSource) newErrors.LeadsSource = 'Activity is required';
    // if (!description.trim())
    //   newErrors.description = 'Action Remarks is required';
    if (selectedLeadType?.name !== 'Lost' && selectedLeadType?.name !== 'Win') {
      if (!formData.NextActionType)
        newErrors.NextActionType = 'Activity Type is required';
      if (!nextFromDate) newErrors.nextFromDate = 'Action Date is required';
      if (!leadTitle.trim()) newErrors.leadTitle = 'Lead Title is required';
      if (!nextActionTypeRemarks.trim())
        newErrors.nextActionTypeRemarks = 'Action Remarks is required';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (LeadsData) {
      setFormData({
        LeadsType: LeadsData?.status || '',
        LeadsSource: LeadsData?.scheduled_type || '',
        NextActionType: LeadsData?.next_action_type || '',
        contactName: LeadsData?.contact_id || '',
      });
      // setDescription(LeadsData?.notes || '');
      setNextActionTypeRemarks(LeadsData?.notes || '');
      setLeadsValue(LeadsData?.lead_value || '');
      setFromDate(moment(LeadsData?.Date).format('YYYY-MM-DD') || new Date());
      setNextFromDate(
        moment(LeadsData?.nextAction_date).format('YYYY-MM-DD') || new Date(),
      );
      setLeadTitle(LeadsData?.leadTitle || '');
      setProductId({
        id: LeadsData?.product_id,
        product_desc: LeadsData?.product,
      });
      setSelectEmployee({
        id: LeadsData?.assigned_to,
        emp_name: LeadsData?.emp_name,
      });
    }
  }, [LeadsData]);

  useEffect(() => {
    if (contactName && contactId) {
      setContactNameList([{ cont_name: contactName }]);
      setFormData(prev => ({ ...prev, contactName: contactId }));
    }
  }, [contactName, contactId]);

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
                'Location Error',
                error?.message || 'Unable to fetch location',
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
    leadsAddMutate();
  };

  const { isPending: isLeadsAdd, mutate: leadsAddMutate } = useMutation({
    mutationFn: () =>
      apiCall(
        '/addLeads',
        {
          ContactId: formData.contactName || 0,
          LeadsType: formData.LeadsType,
          ActionDate: moment(nextFromDate).format('YYYY-MM-DD'),
          ActionType: formData.NextActionType,
          LeadRemark: nextActionTypeRemarks,
          Remarks: nextActionTypeRemarks,
          LeadsValue: parseInt(leadsValue),
          lat: locationLatLog?.latitude,
          log: locationLatLog?.longitude,
          source: formData.LeadsSource,
          Leadfor: productId?.id,
          assigned_to: selectEmployee ? selectEmployee?.id : '',
          sourceDate: moment(fromDate).format('YYYY-MM-DD'),
          id: LeadsData ? LeadsData.id : '',
          leadTitle,
        },
        token,
      ),
    onSuccess: res => {
      dispatch(
        setAddContactVisitCheckOut({
          id: res?.data?.lead_id,
          name: res?.data?.name,
        }),
      );
      navigation.goBack();
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
    },
    onError: error => {
      let errMsg = '';
      if (error.response && error.response.data) {
        errMsg = error.response.data.message || 'Something went wrong!';
      } else {
        errMsg = error.message || 'Network Error!';
      }
      Toast.show({
        type: 'error',
        text1: `${errMsg}`,
      });
    },
  });

  useEffect(() => {
    if (leadsTypeList.length > 0 && !formData.LeadsType) {
      const defaultItem = leadsTypeList.find(item => item.name === 'New');
      if (defaultItem) {
        setFormData(prev => ({
          ...prev,
          LeadsType: defaultItem.id,
        }));
      }
    }
  }, [leadsTypeList]);

  const fetchproductData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/productList?page=${pageParam}&search=${searchProduct}&status_filter=${'A'}`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
      },
    );
    return response.data;
  };
  const {
    data: productsData,
    isPending,
    isRefetching: isRefetchingProduct,
    fetchNextPage: fetchNextPageProduct,
    hasNextPage: hasNextPageProduct,
    isFetchingNextPage: isFetchingNextPageProduct,
    refetch: refetchProduct,
    isError: isErrorProduct,
    error: iserror,
  } = useInfiniteQuery({
    queryKey: ['productData', searchProduct],
    queryFn: fetchproductData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalProducts;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.data).length;
      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    keepPreviousData: true,
  });
  const loadMoreProduct = () => {
    if (hasNextPageProduct) {
      fetchNextPageProduct();
    }
  };
  const productListData = productsData?.pages?.flatMap(page => page.data) || [];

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

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, searchEmployee, token] = queryKey;
    const endpoint =
      AccountType === 'T'
        ? `${BaseURLAdmin}/myTeam?page=${pageParam}&search=${
            searchEmployee || ''
          }`
        : `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${
            searchEmployee || ''
          }`;
    const response = await axios.get(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        authorization: token ? `Bearer ${token}` : '',
      },
    });
    const list =
      AccountType === 'T'
        ? response.data?.searchResults || []
        : response.data?.data || [];

    return {
      data: list,
      currentPage: response.data?.page,
      totalPages: response.data?.totalPages
        ? response.data?.totalPages
        : response.data?.limit,
    };
  };

  const {
    data: employeData,
    isFetchingNextPage: isFetchingNextPageEmployee,
    fetchNextPage: isFetchNextPageEmployee,
    hasNextPage: hasNextPageEmployee,
    isLoading: isEmployeeDataLoading,
    refetch: refetchEmployeeData,
  } = useInfiniteQuery({
    queryKey: ['data', searchEmployee, token],
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => {
      return lastPage.currentPage < lastPage.totalPages
        ? lastPage.currentPage + 1
        : undefined;
    },
  });

  const loadMoreEmployee = () => {
    if (hasNextPageEmployee && !isFetchingNextPageEmployee) {
      isFetchNextPageEmployee();
    }
  };

  const employeeData = employeData?.pages?.flatMap(page => page.data) || [];

  useEffect(() => {
    if (isFocused) {
      refetchEmployeeData();
    }
  }, [isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Add Leads'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isPendingListData ? (
        <Loader isLoading={isPendingListData} />
      ) : (
        <>
          {AccountType !== 'E' && (
            <TouchableOpacity
              activeOpacity={0.9}
              style={[
                styles.notificationContniners,
                {
                  flexDirection: 'row',
                  alignItems: 'center',
                },
              ]}
            >
              <CustomSelectDropdown
                data={employeeData}
                selectedValue={selectEmployee}
                onSelect={item => setSelectEmployee(item)}
                placeholder={username || 'Assign Employee'}
                isShift={false}
                isDepartment={false}
                onSearch={setSearchEmployee}
                onEndReached={loadMoreEmployee}
                loading={isEmployeeDataLoading}
                search={searchEmployee}
                isEmployee={true}
                isAdminTask={true}
                isAdminEmpShow={true}
                setSelectedValue={setSelectEmployee}
              />
            </TouchableOpacity>
          )}
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={{ flex: 1 }}
          >
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={{ marginHorizontal: hp(1.5), marginTop: hp(1.5) }}>
                <Text style={styles.label}>Lead Type</Text>
                <View style={styles.row}>
                  {ListData?.data.map(item => {
                    const isSelected = formData.LeadsType === item.id;
                    return (
                      <TouchableOpacity
                        key={item.id}
                        style={[styles.box, isSelected && styles.selectedBox]}
                        onPress={() => {
                          setFormData({ ...formData, LeadsType: item.id });
                          setErrors(prev => ({
                            ...prev,
                            LeadsType: undefined,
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
              <View style={[{ marginHorizontal: hp(1.5), marginTop: hp(1) }]}>
                <Text style={styles.label}>Lead Title*</Text>
                <TextInput
                  placeholder={'Lead Title'}
                  placeholderTextColor="#888"
                  style={[styles.input, { height: hp(5) }]}
                  keyboardType={'default'}
                  value={leadTitle}
                  onChangeText={text => {
                    setLeadTitle(text);
                    setErrors(prevErrors => ({
                      ...prevErrors,
                      leadTitle: undefined,
                    }));
                  }}
                />
                {errors.leadTitle && (
                  <Text style={styles.errorText}>{errors.leadTitle}</Text>
                )}
              </View>
              <View
                style={{
                  marginHorizontal: hp(1.5),
                  marginTop: hp(2),
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                  }}
                >
                  <View style={[styles.dropdownBlock, { flex: 1 }]}>
                    <Text style={styles.label}>Company Name*</Text>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: hp(1),
                      }}
                    >
                      <View style={{ flex: 1.5 }}>
                        <CustomDropDown
                          type="contact"
                          isEmployee={true}
                          placeholder="Select Company"
                          data={contactNameList}
                          setData={setContactNameList}
                          value={formData.contactName}
                          onChange={item => {
                            setFormData({ ...formData, contactName: item.id }),
                              setErrors(prevErrors => ({
                                ...prevErrors,
                                contactName: undefined,
                              }));
                          }}
                          labelField="cont_name"
                          valueField="id"
                          act="findContact"
                          searchText={searchText}
                          setSearchText={setSearchText}
                          page={contactNamePage}
                          setPage={setContactNamePage}
                        />
                      </View>
                    </View>
                    {errors.contactName && (
                      <Text style={styles.errorText}>{errors.contactName}</Text>
                    )}
                  </View>
                </View>
                <View style={{ flexDirection: 'row', gap: 8 }}>
                  <View style={[styles.dropdownBlock, { flex: 1 }]}>
                    <Text style={styles.label}>Activity*</Text>
                    <CustomDropDown
                      data={leadsSourceList}
                      setData={setLeadsSourceList}
                      value={formData.LeadsSource}
                      onChange={item => {
                        setFormData({ ...formData, LeadsSource: item.id }),
                          setErrors(prevErrors => ({
                            ...prevErrors,
                            LeadsSource: undefined,
                          }));
                      }}
                      labelField="name"
                      valueField="id"
                      act="findActionType"
                      searchText={searchText}
                      setSearchText={setSearchText}
                      page={leadsSourcePage}
                      setPage={setLeadsSourcePage}
                    />
                    {errors.LeadsSource && (
                      <Text style={styles.errorText}>{errors.LeadsSource}</Text>
                    )}
                  </View>
                  <View style={{ flex: 1, marginBottom: hp(1.2) }}>
                    <Text style={styles.label}>Date</Text>
                    <CustomDatePicker
                      value={fromDate}
                      onChange={setFromDate}
                      maximumDate={new Date()}
                      customBackgroundColor={'#fff'}
                      mode="date"
                      placeholder="MM / DD / YYYY"
                    />
                  </View>
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    gap: hp(1),
                    alignItems: 'center',
                  }}
                >
                  <View style={{ flex: 1, marginBottom: hp(1.2) }}>
                    <Text style={styles.label}>Lead Value</Text>
                    <TextInput
                      placeholder="0.00"
                      placeholderTextColor={COLORS.subTitle}
                      keyboardType="number-pad"
                      value={leadsValue}
                      onChangeText={text => setLeadsValue(text)}
                      maxLength={10}
                      style={{
                        fontSize: textFonts.xs.fontSize,
                        // fontFamily: 'Poppins-SemiBold',
                        color: COLORS.black,
                        borderWidth: 1,
                        borderColor: COLORS.subTitle,
                        borderRadius: 6,
                        paddingVertical: hp(1.5),
                        paddingHorizontal: hp(1),
                      }}
                    />
                  </View>
                  <View style={{ marginBottom: hp(1.2), flex: 1 }}>
                    <Text style={styles.label}>Select Product</Text>
                    <CustomSelectDropdown
                      data={productListData}
                      selectedValue={productId}
                      onSelect={item =>
                        setProductId({
                          product_desc: item?.product_desc,
                          id: item?.id,
                        })
                      }
                      placeholder="Select Product"
                      isShift={false}
                      isDepartment={false}
                      onSearch={setSearchProduct}
                      onEndReached={loadMoreProduct}
                      loading={isFetchingNextPageProduct}
                      search={searchProduct}
                      isProductFor={true}
                    />
                  </View>
                </View>
              </View>
              {selectedLeadType?.name !== 'Lost' &&
                selectedLeadType?.name !== 'Win' && (
                  <View
                    style={{
                      marginHorizontal: hp(1.5),
                      // paddingVertical: hp(1),
                      // backgroundColor: '#E8E8E8',
                    }}
                  >
                    <View style={{}}>
                      <View
                        style={{
                          flexDirection: 'row',
                          alignItems: 'center',
                          marginBottom: hp(1),
                        }}
                      >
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
                    </View>

                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      <View style={[styles.dropdownBlock, { flex: 1 }]}>
                        <Text style={styles.label}>Activity Type*</Text>
                        <CustomDropDown
                          data={nextActionTypeList}
                          setData={setNextActionTypeList}
                          value={formData.NextActionType}
                          onChange={item => {
                            setFormData({
                              ...formData,
                              NextActionType: item.id,
                            }),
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
                        <Text style={styles.label}>FollowUp Date*</Text>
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
              <View
                style={[styles.dropdownBlock, { marginHorizontal: hp(1.5) }]}
              >
                <Text style={styles.label}>Final Remarks*</Text>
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
                  onChangeText={setNextActionTypeRemarks}
                />
                {errors.nextActionTypeRemarks && (
                  <Text style={styles.errorText}>
                    {errors.nextActionTypeRemarks}
                  </Text>
                )}
              </View>
            </ScrollView>
            <View
              style={{
                marginHorizontal: hp(1.5),
                marginTop: hp(1.5),
                marginBottom: hp(2.5),
              }}
            >
              <Button
                title={'Submit'}
                isLoading={isLeadsAdd || loactionLoading}
                onPress={() => {
                  Keyboard.dismiss();
                  handleSubmit();
                }}
              />
            </View>
          </KeyboardAvoidingView>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  label: {
    fontWeight: '500',
    color: '#4F4F4F',
    fontSize: textFonts.xs.fontSize,
    marginBottom: 5,
  },
  dropdownBlock: {
    marginBottom: 20,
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
  notificationContniners: {
    paddingHorizontal: hp(1.5),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: hp(0),
    top: hp(6.5),
  },
});

export default AddLeads;
