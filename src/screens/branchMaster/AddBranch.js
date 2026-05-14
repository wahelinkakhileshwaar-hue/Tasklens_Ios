import React, { useState, useEffect } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Keyboard,
  Text,
  Modal,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Button from '../../components/Custom/Button';
import { textFonts } from '../../utilities/TypoGraphy';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useAppSelector } from '../../store/store';
import axios from 'axios';
import { BaseURLAdmin, BaseURL } from '../../config';
import LablewithAstrick from '../../components/Custom/LableWithAstrick';
import CustomTextInput from '../../components/Custom/TextInput';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { useQuery, useMutation, useInfiniteQuery } from '@tanstack/react-query';
import { apiCallAdmin } from '../../utilities/Helpers';
import Loader from '../../components/Custom/Loader';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';
import AddCurrentCompanyLocation from '../admin/services/AddCurrentCompanyLocation';
import Toast from 'react-native-toast-message';

const AddBranch = ({ route }) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const branchData = route?.params?.branchData;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const myCompanyId = useAppSelector(state => state.auth.authData?.company_id);
  const myCompanyName = useAppSelector(
    state => state.auth.authData?.userInfo?.company_name,
  );
  const [searchEmployee, setSearchEmployee] = useState('');
  const [searchType, setSearchType] = useState('');
  const [selectedAssign, setSelectedAssign] = useState(null);
  const [branchType, setBranchType] = useState('B');
  const [search, setSearch] = useState('');
  const [selectedCity, setSelectedCity] = useState(null);
  const [errors, setErrors] = useState({});
  const [visible, setVisible] = useState(false);
  const [searchCompany, setSearchCompany] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [form, setForm] = useState({
    branchName: '',
    radius: '',
    lat: '',
    lng: '',
  });

  const handleInputChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
  };

  const validateForm = () => {
    const newErrors = {};
    if (!form.branchName) newErrors.branchName = 'Branch Name is required';
    if (!branchType) {
      newErrors.branchType = 'Type is required';
    }
    if (!form.lat) {
      newErrors.lat = 'Please select your branch location on map';
    }
    if (branchType === 'W') {
      if (!companyId) {
        newErrors.companyId = 'Company Name is required';
      }
    }
    if (!selectedAssign) newErrors.selectedAssign = 'Employee name is required';
    if (!selectedCity) newErrors.selectedCity = 'city name is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const { isPending, mutate } = useMutation({
    mutationFn: () =>
      apiCallAdmin(
        '/branch/store',
        {
          branch_name: form.branchName,
          company_id: branchType === 'B' ? myCompanyId : companyId.id,
          branch_manager_id: selectedAssign?.id,
          city: selectedCity?.id,
          latitude: form.lat,
          longitude: form.lng,
          radius_meter: form.radius,
          type: branchType,
          id: branchData?.id ? branchData?.id : '',
        },
        token,
      ),
    onSuccess: res => {
      navigation.goBack();
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
    },
    onError: err => {
      Toast.show({
        type: 'error',
        text1: `${err?.response?.data?.message || 'Something went wrong'}`,
      });
    },
  });

  const handleSubmit = () => {
    if (validateForm()) {
      Keyboard.dismiss();
      mutate();
    }
  };

  const fetchCities = async ({ pageParam = 1 }) => {
    const res = await axios.get(
      `${BaseURL}/dropdown/cities?page=${pageParam}&search=${search}`,
      {
        headers: {
          authorization: `Bearer ${token}`,
        },
      },
    );
    return res.data;
  };

  const { data, fetchNextPage, hasNextPage, isFetchingNextPage, refetch } =
    useInfiniteQuery({
      queryKey: ['cities', search],
      queryFn: fetchCities,
      getNextPageParam: lastPage => {
        const total = lastPage?.data?.totalRecord ?? 0;
        const page = lastPage?.data?.page;
        const size = lastPage?.pageSize ?? 25;
        return page < Math.ceil(total / size) ? page + 1 : undefined;
      },
    });
  const cityData = data?.pages?.flatMap(p => p.data.results) || [];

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
  const loadMores = () => {
    if (hasNextPageEmployee && !isFetchNextPageEmployee) {
      fetchNextpageEmployee();
    }
  };

  const employeeData = EmployeeList?.pages?.flatMap(page => page.data) || [];

  useEffect(() => {
    if (isFocused) {
      refetch();
      refetchEmployee();
      refetchCompany();
      refetchBranch();
    }
  }, [isFocused]);

  const fetchBranchData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/branch/edit/${branchData?.id || ''}`,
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
    isPending: isPendingBranch,
    isRefetching: isRefetchingBranch,
    isError: isErrorBranch,
    error: errorBranch,
    refetch: refetchBranch,
    data: BranchData,
  } = useQuery({
    queryKey: ['BranchData'],
    queryFn: fetchBranchData,
    gcTime: 0,
  });

  useEffect(() => {
    if (BranchData && isFocused) {
      const data = BranchData?.data || BranchData;
      setForm({
        branchName: data?.branch_name || '',
        radius: data?.radius_meter?.toString() || '',
        lat: data?.latitude || '',
        lng: data?.longitude || '',
      });
      setBranchType(data?.type || null);
      setCompanyId({
        id: data?.company_id,
        name: data?.company_nm,
      });
      setSelectedAssign({
        id: data?.branch_manager_id,
        emp_name: data?.branch_manager_nm,
      });
      setSelectedCity({
        id: data?.city,
        name: data?.city_nm,
      });
    }
  }, [BranchData, isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={
          branchData?.id ? 'Update Branch / Location' : 'Add Branch / Location'
        }
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isPendingBranch && <Loader isLoading />}

      {!isPendingBranch && (
        <>
          <View
            style={{
              paddingHorizontal: hp(1),
              paddingVertical: hp(1),
              backgroundColor: '#F0FFFF',
            }}
          >
            <Text
              style={{
                color: '#404040',
                fontFamily: 'Poppins-Medium',
                fontSize: textFonts.xs.fontSize,
              }}
            >
              {' '}
              Fill in the branch details and select location on the map.{' '}
            </Text>
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.scroll}
          >
            <View style={{rowGap: hp(0.5)}}>
              <LablewithAstrick lable="Branch Name" isAstrick />
              <CustomTextInput
                value={form.branchName}
                placeholder={'Enter Branch'}
                onchange={val => handleInputChange('branchName', val)}
                isStyle={true}
              />
              <ErrorMessage message={errors.branchName} />
            </View>

            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5, }}
            >
              <View style={{ flex: 1,rowGap:hp(0.5)  }}>
                <LablewithAstrick lable="Type" isAstrick />
                <CustomSelectDropdown
                  data={[
                    { id: 'B', emp_name: 'Branch' },
                    { id: 'W', emp_name: 'Working Site' },
                  ]}
                  selectedValue={branchType}
                  onSelect={item => setBranchType(item.id)}
                  placeholder="Select type"
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearchType}
                  onEndReached={loadMores}
                  loading={isFetchNextPageEmployee}
                  search={searchType}
                  isEmployee={true}
                />
                <ErrorMessage message={errors.branchType} />
              </View>

              <View style={{ flex: 1,rowGap:hp(0.5)  }}>
                <LablewithAstrick lable="Employee" isAstrick />
                <CustomSelectDropdown
                  data={employeeData}
                  selectedValue={selectedAssign}
                  onSelect={item => setSelectedAssign(item)}
                  placeholder="Select Employee"
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearchEmployee}
                  onEndReached={loadMores}
                  loading={isFetchNextPageEmployee}
                  search={searchEmployee}
                  isEmployeeAssign={true}
                />
                <ErrorMessage message={errors.selectedAssign} />
              </View>
            </View>

            {branchType === 'W' ? (
              <View style={{ flex: 1, rowGap: hp(0.5) }}>
                <LablewithAstrick lable="Company" isAstrick />
                <CustomSelectDropdown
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
                <ErrorMessage message={errors.companyId} />
              </View>
            ) : (
              <View style={{ flex: 1, rowGap: hp(0.5) }}>
                <LablewithAstrick lable="Company" isAstrick />
                <View
                  style={{
                    borderWidth: 0.5,
                    borderColor: COLORS.subTitle,
                    padding: 11,
                    borderRadius: 8,
                    backgroundColor: '#fff',
                    backgroundColor: '#E6E6E6',
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.black,
                      fontSize: textFonts.xs.fontSize,
                      fontFamily: 'Poppins-Medium',
                    }}
                  >
                    {myCompanyName}
                  </Text>
                </View>
              </View>
            )}

            <View style={{rowGap: hp(0.5)}}>
              <LablewithAstrick lable="Select City" isAstrick />
              <CustomSelectDropdown
                data={cityData}
                selectedValue={selectedCity}
                onSelect={item => {
                  setSelectedCity(item);
                  handleInputChange('city', item.name);
                }}
                onSearch={setSearch}
                placeholder={'Select City'}
                onEndReached={fetchNextPage}
                loading={isFetchingNextPage}
              />
              <ErrorMessage message={errors.selectedCity} />
            </View>

            <View style={{rowGap: hp(0.5)}}>
              <LablewithAstrick lable="Radius (Meter)" />
              <CustomTextInput
                value={form.radius}
                placeholder={'Enter radius number for location access'}
                inputMode="numeric"
                onchange={val => handleInputChange('radius', val)}
                isStyle={true}
              />
            </View>

            {form.lat && (
              <Text>
                Lat: {form.lat} Lng: {form.lng}
              </Text>
            )}
            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
                borderRadius: 20,
                backgroundColor: '#d7f1fa',
                justifyContent: 'center',
                alignItems: 'center',
                height: hp(4.5),
                width: hp(20),
                marginTop: hp(1.5),
              }}
              onPress={() => {
                setVisible(true);
              }}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: COLORS.primaryColor, marginBottom: 0 },
                ]}
              >
                {' '}
                +Add Location{' '}
              </Text>
            </TouchableOpacity>
            <ErrorMessage message={errors.lat} />
          </ScrollView>

          <View style={styles.buttonContainer}>
            <Button
              title={branchData?.id ? 'Update Branch' : 'Create Branch'}
              isLoading={isPending}
              onPress={handleSubmit}
            />
          </View>
        </>
      )}

      <Modal visible={visible} animationType="slide">
        <AddCurrentCompanyLocation
          lat={form.lat}
          lng={form.lng}
          onClose={() => setVisible(false)}
          onSave={loc => {
            setForm(prev => ({
              ...prev,
              lat: loc.latitude,
              lng: loc.longitude,
            }));
          }}
          isBranch={true}
        />
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  scroll: { padding: hp(2), rowGap: hp(1.5) },
  buttonContainer: { padding: hp(2) },
  locationBtn: {
    borderWidth: 1,
    borderColor: COLORS.primaryColor,
    padding: 10,
    alignItems: 'center',
    marginTop: 10,
  },
});

export default AddBranch;
