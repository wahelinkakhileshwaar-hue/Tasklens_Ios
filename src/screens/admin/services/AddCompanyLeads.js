import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  ScrollView,
  TouchableOpacity,
  KeyboardAvoidingView,
  Modal,
} from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import { COLORS } from '../../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Button from '../../../components/Custom/Button';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { useAppSelector } from '../../../store/store';
import { useMutation } from '@tanstack/react-query';
import { apiCallAdmin } from '../../../utilities/Helpers';
import SelectCustomDropdown from '../../../components/Custom/SelectCustomDropdown';
import CustomSelectDropdown from '../../../components/Custom/CustomSelectDropDown';
import { useQuery } from '@tanstack/react-query';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../../config';
import axios from 'axios';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { BaseURL } from '../../../config';
import Toast from 'react-native-toast-message';
import AddCurrentCompanyLocation from './AddCurrentCompanyLocation';

const AddCompanyLeads = ({ route }) => {
  const isCompanyList = route?.params?.isCompanyList || false;
  const CompanyData = route?.params?.formData;
  const companyId = CompanyData?.id;
  const [visibleLocation, setVisibleLocation] = useState(false);
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [form, setForm] = useState({
    companyName: '',
    phone: '',
    email: '',
    website: '',
    description: '',
    billingStreet: '',
    billingCity: '',
    billingState: '',
    lat: '',
    lng: '',
  });
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [visible, setVisible] = useState(false);
  const [searchCountry, setSearchCountry] = useState('');
  const [selectedCountry, setSelectedCountry] = useState({
    id: CompanyData?.country || '101',
    name: CompanyData?.country_name || 'India',
  });
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );

  const handleChange = (key, value) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const validateForm = () => {
    if (!form.companyName.trim()) {
      Toast.show({
        type: 'error',
        text1: 'Company Name is required',
      });
      return false;
    }
    if (form.companyName.trim().length < 2) {
      Toast.show({
        type: 'error',
        text1: 'Company Name must be at least 2 characters',
      });
      return false;
    }
  const phoneNumber = form.phone?.replace(/\s+/g, '');

if (phoneNumber && !/^[0-9]{7,15}$/.test(phoneNumber)) {
  Toast.show({
    type: 'error',
    text1: 'Enter valid Phone Number.',
  });
  return false;
}

    if (
      form.website &&
      !/^(https?:\/\/)?([\w\d-]+\.)+[\w-]{2,}(\/.*)?$/.test(form.website)
    ) {
      Toast.show({
        type: 'error',
        text1: 'Enter a valid Website URL',
      });
      return false;
    }
    return true;
  };

  const handleSave = () => {
    if (!validateForm()) return;
    addCompanyLeadMutate({});
  };

  const handleInputChange = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const { isPending: isAddCompanyLead, mutate: addCompanyLeadMutate } =
    useMutation({
      mutationFn: () =>
        apiCallAdmin(
          '/crmCompany',
          {
            name: form?.companyName,
            desc: form?.description,
            email: form?.email,
            phone: form?.phone,
            website: form?.website,
            address: form?.billingStreet,
            city: selected?.id,

            country: selectedCountry?.id || '101',
            id: companyId || '',
            lat: form.lat,
            lng: form.lng,
          },
          token,
        ),
      onSuccess: res => {
        Toast.show({
          type: 'success',
          text1: `${res?.data?.message}`,
        });
        if (AccountType === 'A') {
          if (isCompanyList) {
            navigation.goBack();
          } else {
            navigation.replace('AddAdminContact', {
              item: form,
              cityId: selected,
            });
          }
        } else {
          if (isCompanyList) {
            navigation.goBack();
          } else {
            navigation.replace('AddContact', { item: form, cityId: selected });
          }
        }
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

  const fetchCityListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/dropdown/cities?page=${pageParam}&search=${search}&country_id=${selectedCountry?.id}`,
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
    queryKey: ['data', search],
    queryFn: fetchCityListData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalRecord ?? 0;
      const currentPage = lastPage?.data?.page;
      const pageSize = lastPage?.data?.page_size ?? 25;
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

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (CompanyData) {
      setForm({
        companyName: CompanyData?.name || '',
        phone: CompanyData?.phone || '',
        email: CompanyData?.email || '',
        website: CompanyData?.website || '',
        description: CompanyData?.description || '',
        billingStreet: CompanyData?.address || '',
        billingCity: CompanyData?.city_name || '',
        state: CompanyData?.state || '',
        lat: CompanyData?.lat || '',
        lng: CompanyData?.lng || '',
      });
      // Set city dropdown value
      setSelected({
        id: CompanyData?.city,
        name: CompanyData?.city_name,
      });
    }
  }, [CompanyData]);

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
        headerTitle={companyId ? 'Update Company' : 'Add Company'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={{ paddingBottom: 30 }}
        >
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Company Information</Text>

            <View style={styles.inputRow}>
              <Icon name="office-building" size={20} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>
                  Company Name <Text style={styles.required}>*</Text>
                </Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={COLORS.subTitle}
                  placeholder="Enter Company Name"
                  value={form.companyName}
                  onChangeText={text => handleChange('companyName', text)}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <Icon name="phone-outline" size={20} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Phone</Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={COLORS.subTitle}
                  placeholder="Enter Phone"
                  keyboardType="phone-pad"
                  value={form.phone}
                  maxLength={20}
                  onChangeText={text => handleChange('phone', text)}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <Icon name="email" size={20} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>
                  Email
                  {/* <Text style={styles.required}>*</Text> */}
                </Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={COLORS.subTitle}
                  placeholder="Enter Email"
                  value={form.email}
                  onChangeText={text => handleChange('email', text)}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <Icon name="web" size={20} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Website</Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={COLORS.subTitle}
                  placeholder="Enter Website"
                  value={form.website}
                  onChangeText={text => handleChange('website', text)}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <Icon
                name="file-document-outline"
                size={20}
                color={COLORS.gray}
              />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Description</Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={COLORS.subTitle}
                  placeholder="Enter Description"
                  value={form.description}
                  onChangeText={text => handleChange('description', text)}
                />
              </View>
            </View>
          </View>

          {/* Address Info */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Address Information</Text>

            <View style={styles.inputRow}>
              <Icon name="map-marker-outline" size={20} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Billing Street</Text>
                <TextInput
                  style={styles.input}
                  placeholderTextColor={COLORS.subTitle}
                  placeholder="Enter Billing Street"
                  value={form.billingStreet}
                  onChangeText={text => handleChange('billingStreet', text)}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <Icon name="flag-outline" size={22} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Billing Country</Text>
                <CustomSelectDropdown
                  data={countryList}
                  selectedValue={selectedCountry}
                  onSelect={item =>
                    setSelectedCountry({ id: item.id, name: item.name })
                  }
                  placeholder="Select Country"
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearchCountry}
                  onEndReached={loadMoreCountry}
                  loading={isFetchingNextPageCountry}
                  search={searchCountry}
                />
              </View>
            </View>

            <View style={styles.inputRow}>
              <Icon name="city" size={20} color={COLORS.gray} />
              <View style={styles.inputWrapper}>
                <Text style={styles.label}>Billing City</Text>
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
              </View>
            </View>

            {form.lat && (
              <Text
                style={{
                  fontFamily: 'Poppins-Medium',
                  fontSize: 12,
                  color: '#000',
                }}
              >
                Save Location: lat:{form.lat} lng:{form.lng}
              </Text>
            )}
            <TouchableOpacity
              onPress={() => {
                setVisibleLocation(true);
              }}
              style={{
                borderWidth: 0.8,
                borderColor: COLORS.primaryColor,
                borderRadius: 20,
                backgroundColor: '#d7f1fa',
                justifyContent: 'center',
                alignItems: 'center',
                height: hp(4.3),
                width: hp(20),
              }}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: COLORS.primaryColor, fontSize: 12, marginBottom: 0 },
                ]}
              >
                +Add Location
              </Text>
            </TouchableOpacity>
          </View>
        </ScrollView>

        <View
          style={{
            marginHorizontal: hp(1.5),
            marginTop: hp(2.5),
            marginBottom: hp(2.5),
          }}
        >
          <Button
            title={'Submit'}
            onPress={() => handleSave()}
            isLoading={isAddCompanyLead}
          />
        </View>
      </KeyboardAvoidingView>
      <Modal
        visible={visibleLocation}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <AddCurrentCompanyLocation
          initialLocation={''}
          hideCancel={true}
          isBranch={true}
          lat={form.lat}
          lng={form.lng}
          onClose={() => setVisibleLocation(false)}
          onSave={loc => {
            setForm(prev => ({
              ...prev,
              lat: loc.latitude,
              lng: loc.longitude,
            }));
          }}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 15,
    paddingVertical: 12,
    backgroundColor: COLORS.white,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: { fontSize: 16, fontWeight: '600', color: COLORS.black },
  scroll: { flex: 1, backgroundColor: COLORS.white },
  section: { marginTop: 15, paddingHorizontal: 15 },
  sectionTitle: {
    fontSize: 14,
    marginBottom: 10,
    color: COLORS.black,
    fontFamily: 'Poppins-SemiBold',
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  inputWrapper: { marginLeft: 10, flex: 1 },
  label: {
    fontSize: 13,
    color: COLORS.subTitle,
    marginBottom: 2,
    fontFamily: 'Poppins-Medium',
  },
  required: { color: 'red' },
  input: {
    borderWidth: 0.8,
    borderColor: COLORS.subTitle,
    paddingVertical: hp(1.8),
    fontSize: 12,
    // fontFamily: 'Poppins-Medium',
    color: COLORS.black,
    borderRadius: hp(1),
    paddingHorizontal: hp(1.5),
  },
  value: { fontSize: 14, color: COLORS.black, paddingVertical: 4 },
  button: {
    backgroundColor: COLORS.primaryColor,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: hp(1.5),
    paddingVertical: hp(1.5),
    borderRadius: hp(1.5),
  },
});

export default AddCompanyLeads;
