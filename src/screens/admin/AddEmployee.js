import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Image,
  Keyboard,
  Alert,
  KeyboardAvoidingView,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import LablewithAstrick from '../../components/Custom/LableWithAstrick';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import CustomTextInput from '../../components/Custom/TextInput';
import Feather from 'react-native-vector-icons/Feather';
import Fontisto from 'react-native-vector-icons/Fontisto';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useAppSelector } from '../../store/store';
import { launchCamera } from 'react-native-image-picker';
import Button from '../../components/Custom/Button';
import axios from 'axios';
import { BaseURLAdmin } from '../../config';
import { Image as Compressor } from 'react-native-compressor';
import { useQuery } from '@tanstack/react-query';
import SelectCustomDropdown from '../../components/Custom/SelectCustomDropdown';
import useErrorHandler from '../../hooks/useErrorHandler';
import { BaseURL } from '../../config';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';
import { useInfiniteQuery } from '@tanstack/react-query';
import Loader from '../../components/Custom/Loader';
import { requestCameraPermission } from '../../utilities/Helpers';
import Toast from 'react-native-toast-message';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import { TypeData } from '../../utilities/DummyData';

const AddEmployee = ({ route }) => {
  const navigation = useNavigation();
  const number = route?.params?.number;
  const contactName = route?.params?.contactName;
  const email = route?.params?.email;
  const userId = route?.params?.userId;
  const isFocused = useIsFocused();
  const adminName = useAppSelector(state => state.auth.authData);
  const [errors, setErrors] = useState({});
  const [empType, setEmpType] = useState(null);
  const authData = useAppSelector(state => state.auth.authData);
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [departmentOption, setDepartmentOption] = useState(null);
  const [shiftOption, setShiftOptions] = useState(null);
  const [gender, setGender] = useState(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selected, setSelected] = useState(null);
  const [dob, setDob] = useState('');
  const [search, setSearch] = useState('');
  const formateDOB = moment(dob).format('YYYY-MM-DD');
  const [selectBranch, setSelectBranch] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [form, setForm] = useState({
    name: '',
    mobileNumber: '',
    email: '',
    password: '',
    companyId: '',
    imageDetails: {
      imageFile: '',
      imageUri: '',
      imageType: '',
    },
  });

  const handleInputChange = (field, value) => {
    setForm(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateChange = (event, selectedDate) => {
    if (event?.type === 'set' && selectedDate) {
      setDob(selectedDate);
    }
    setShowDatePicker(false);
  };

  const validateForm = () => {
    const newErrors = {};

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const mobileRegex = /^[1-9][0-9]{9}$/;
    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;
    const pinRegex = /^[0-9]{6}$/;

    if (!form.name) newErrors.name = 'Name is required';
    if (!form.mobileNumber) {
      newErrors.mobileNumber = 'Mobile Number is required';
    }
    if (!form.email) {
      newErrors.email = 'Email is required';
    } else if (!emailRegex.test(form.email)) {
      newErrors.email = 'Please enter a valid email address';
    }

    if (!form.password.trim()) {
      newErrors.password = 'Password is required';
    } else if (!passwordRegex.test(form.password)) {
      newErrors.password =
        'Password must be 8+ characters with uppercase, lowercase, number, and special character';
    }
    if (!selectBranch) {
      newErrors.selectBranch = 'Select Branch is required';
    }
    if (!selectedOption) newErrors.selectedOption = 'Role is required';
    if (!empType) newErrors.empType = 'Type is required';
    if (!gender) newErrors.gender = 'Gender is required';
    if (!dob) newErrors.dob = 'DOB is required';
    if (!departmentOption)
      newErrors.departmentOption = 'Department is required';
    if (!shiftOption) newErrors.shiftOption = 'Shift is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const fetchDepatShiftData = async () => {
    const response = await axios.get(`${BaseURL}/dropdown/shiftDep`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: token ? `Bearer ${token}` : '',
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
    data: depart_shift_List,
  } = useQuery({
    queryKey: ['depart_shift_List'],
    queryFn: fetchDepatShiftData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const shiftList = depart_shift_List?.data?.ShiftList;
  const DepartemntList = depart_shift_List?.data?.DepartmentList;

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    const response = await axios.get(
      `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${search}&type=${'T'}`, // Team Lead List Data show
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
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchReports,
    isError: isErrorReports,
    error: errorReports,
  } = useInfiniteQuery({
    queryKey: ['data', search, token],
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });
  useEffect(() => {
    if (isFocused) {
      refetchReports();
      refetchBranch();
    }
  }, [isFocused]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const employeeData = data?.pages?.flatMap(page => page.data) || [];

  useEffect(() => {
    if (number || email || contactName) {
      setForm(prev => ({
        ...prev,
        mobileNumber: number,
      }));
      setForm(prev => ({
        ...prev,
        email: email,
      }));
      setForm(prev => ({
        ...prev,
        name: contactName,
      }));
    }
  }, [number, isFocused, contactName, email]);

  const fetchEmployeeData = async () => {
    const response = await axios.get(`${BaseURLAdmin}/editEmp?id=${userId}`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: token ? `Bearer ${token}` : '',
      },
    });
    return response.data;
  };
  const {
    isPending: isPendingEmployee,
    isRefetching: isRefetchingEmployee,
    isError: isErrorEmployee,
    error: errorEmployee,
    refetch: refetchEmployee,
    data: EmployeeData,
  } = useQuery({
    queryKey: ['EmployeeData'],
    queryFn: fetchEmployeeData,
    gcTime: 0,
  });

  useEffect(() => {
    if (EmployeeData?.data) {
      const emp = EmployeeData.data;
      setForm(prev => ({
        ...prev,
        name: emp.emp_name || '',
        mobileNumber: emp.mobile || '',
        email: emp.email || '',
        password: emp.password || '',
        companyId: emp.companyId ? String(emp.companyId) : '',
        imageDetails: {
          imageUri: emp.profile_picture || '', // ✅ leave as is
          imageFile: '',
          imageType: '',
        },
      }));
      setDob(emp.dob ? new Date(emp.dob) : '');
      if (emp.gender) {
        setGender({
          label: emp.gender === 'M' ? 'Male' : 'Female',
          value: emp.gender,
        });
      }
      if (emp.account_type) {
        setSelectedOption({
          label: emp.account_type === 'E' ? 'Employee' : emp.account_type,
          value: emp.account_type,
        });
      }
      if (emp.shift_id) {
        setShiftOptions({ id: emp.shift_id });
      }
      if (emp.emp_type) {
        setEmpType({
          value: emp.emp_type,
        });
      }
      if (emp.department) {
        setDepartmentOption({ id: emp.department });
      }
      if (emp.report_to) {
        setSelected({
          id: emp.report_to, // the ID
          name: emp.report_to_name, // the name
        });
      }
      if (emp.branch_id) {
        setSelectBranch({
          id: emp.branch_id,
          name: emp.branch_name,
        });
      }
    }
  }, [EmployeeData]);

  const handleSubmit = async () => {
    if (!validateForm()) return;
    Keyboard.dismiss();
    try {
      setLoading(true);
      const formData = new FormData();
      // if (form?.imageDetails?.imageUri) {
      //   formData.append('profile_picture', {
      //     uri: form.imageDetails.imageUri,
      //     type: form.imageDetails.imageType,
      //     name: form.imageDetails.imageFile,
      //   });
      // }
      if (
        form?.imageDetails?.imageUri &&
        form.imageDetails.imageUri.startsWith('file://')
      ) {
        formData.append('profile_picture', {
          uri: form.imageDetails.imageUri,
          type: form.imageDetails.imageType || 'image/jpeg', // fallback to jpeg
          name: form.imageDetails.imageFile || `profile_${Date.now()}.jpg`, // always ensure a name
        });
      }
      formData.append('emp_name', form.name);
      formData.append('mobile', form.mobileNumber);
      formData.append('email', form.email);
      formData.append('password', form.password);
      formData.append('account_type', selectedOption.value);
      formData.append('shift', shiftOption.id);
      formData.append('department', departmentOption.id);
      formData.append('gender', gender?.value);
      formData.append('dob', formateDOB);
      formData.append('type', empType?.value);
      formData.append('branch', selectBranch?.id || ''); // solve when backend then remove '1'
      formData.append('reportTo', selected?.id || adminName?.userId);
      if (form.companyId) {
        formData.append('companyId', form.companyId || ''); // solve when backend then remove '1'
      }
      if (userId) {
        formData.append('id', userId || '');
      }
      const url = userId
        ? `${BaseURLAdmin}/empUpdate?id=${userId}`
        : `${BaseURLAdmin}/addEmp`;
      const response = await axios.post(url, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          authorization: 'Bearer ' + (token || ''),
        },
      });
      setLoading(false);
      Toast.show({
        type: 'success',
        text1: `${response?.data?.message}`,
      });
      navigation.goBack();
    } catch (error) {
      setLoading(false);
      let errMsg = 'Something went wrong';
      const responseMsg =
        error?.response?.data?.message[0] || 'Something went wrong';
      Toast.show({
        type: 'error',
        text1: `${responseMsg}`,
      });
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

          const imagePath = asset.uri.startsWith('file://')
            ? asset.uri
            : `file://${asset.uri}`;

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

  const fetchRoleData = async () => {
    const response = await axios.get(`${BaseURLAdmin}/roleList`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + token || '',
      },
    });
    return response.data;
  };
  const {
    isPending: isPendingRole,
    isRefetching: isRefetchingRole,
    isError: isErrorRole,
    error: errorRole,
    refetch: refetchRole,
    data: RoleData,
  } = useQuery({
    queryKey: ['RoleData'],
    queryFn: fetchRoleData,
    gcTime: 0,
  });

  const fetchBranchList = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    const response = await axios.get(
      `${BaseURLAdmin}/dropdown/branches?page=${pageParam}&search=${search}`,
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
    data: branchData,
    isLoading: isLoadingBranch,
    fetchNextPage: fetchNextPageBranch,
    hasNextPage: hasNextPageBranch,
    isFetchingNextPage: isFetchingNextPageBranch,
    refetch: refetchBranch,
    isError: isErrorBranch,
    error: errorBranch,
  } = useInfiniteQuery({
    queryKey: ['branchData', search, token],
    queryFn: fetchBranchList,
    getNextPageParam: lastPage => lastPage.nextPage,
  });
  const branchList = branchData?.pages?.flatMap(page => page.data) || [];

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={userId ? 'Edit Profile' : 'Add Employees'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isPendingEmployee && <Loader isLoading={isPendingEmployee} />}
      {!isPendingEmployee && (
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: hp(2) }}
          >
            <View
              style={{
                justifyContent: 'center',
                alignItems: 'center',
                paddingVertical: hp(1.5),
              }}
            >
              {form.imageDetails.imageUri != '' ? (
                <TouchableOpacity
                  onPress={handleImagePicker}
                  activeOpacity={0.9}
                >
                  <Image
                    source={{ uri: form.imageDetails.imageUri }}
                    style={{
                      height: 70,
                      width: 70,
                      marginVertical: 4,
                      borderRadius: hp(20),
                    }}
                  />
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  style={{
                    alignItems: 'center',
                    height: 70,
                    width: 70,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: '#EDF7FF',
                    borderRadius: hp(20),
                    borderWidth: 1.2,
                    borderColor: '#22629C',
                    elevation: 3,
                  }}
                  onPress={handleImagePicker}
                >
                  <FontAwesome name="user-plus" color={'#22629C'} size={24} />
                </TouchableOpacity>
              )}
            </View>

            <View style={{ paddingHorizontal: hp(1.5), rowGap: hp(0.8) }}>
              <View>
                <LablewithAstrick
                  lable="Employee Name"
                  isAstrick={true}
                  isAddEmp={true}
                />
                <View>
                  <CustomTextInput
                    placeholder="Enter name"
                    value={form.name}
                    onchange={val => handleInputChange('name', val)}
                    isFocused={false}
                    icon={
                      <Feather
                        name="user"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    isStyle={true}
                  />
                  <ErrorMessage message={errors.name} />
                </View>
              </View>

              <View>
                <LablewithAstrick
                  lable="Mobile Number"
                  isAstrick={true}
                  isAddEmp={true}
                />
                <View>
                  <CustomTextInput
                    placeholder="Enter number"
                    value={form.mobileNumber}
                    onchange={val => handleInputChange('mobileNumber', val)}
                    isFocused={false}
                    inputMode={'numeric'}
                    icon={
                      <Feather
                        name="phone-call"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    maxLength={20}
                    isStyle={true}
                  />
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.replace('MobileNumberList', {
                        isEmployee: true,
                      });
                    }}
                    style={styles.centerBox}
                  >
                    <MaterialIcons
                      name="add-call"
                      size={16}
                      color={COLORS.black}
                    />
                  </TouchableOpacity>
                </View>
                <ErrorMessage message={errors.mobileNumber} />
              </View>

              <View>
                <LablewithAstrick
                  lable="Email"
                  isAstrick={true}
                  isAddEmp={true}
                />
                <View style={{}}>
                  <CustomTextInput
                    placeholder="Enter email"
                    value={form.email}
                    onchange={val => handleInputChange('email', val)}
                    isFocused={false}
                    icon={
                      <Fontisto
                        name="email"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    isStyle={true}
                  />
                </View>
                <ErrorMessage message={errors.email} />
              </View>

              <View style={{ flex: 1 }}>
                <LablewithAstrick
                  lable="Password"
                  isAstrick={true}
                  isAddEmp={true}
                />
                <View>
                  <CustomTextInput
                    placeholder="Enter password"
                    value={form.password}
                    onchange={val => handleInputChange('password', val)}
                    isFocused={false}
                    icon={
                      <Feather
                        name="lock"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                    }
                    inputMode={'text'}
                    secureTextEntry={!showPassword}
                    rightIcon={
                      <TouchableOpacity
                        onPress={() => setShowPassword(!showPassword)}
                      >
                        <Feather
                          name={showPassword ? 'eye' : 'eye-off'}
                          size={18}
                          color={
                            form?.password
                              ? COLORS.black
                              : COLORS.placeHolderColor
                          }
                        />
                      </TouchableOpacity>
                    }
                    isStyle={true}
                  />
                </View>
                <ErrorMessage message={errors.password} />
              </View>

              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.8),
                }}
              >
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Date of Birth'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <TouchableOpacity
                    onPress={() => {
                      setShowDatePicker(true);
                    }}
                    activeOpacity={0.9}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      borderRadius: hp(0.8),
                      borderWidth: 1,
                      borderColor: COLORS.subTitle,
                      paddingHorizontal: 12,
                      justifyContent: 'space-between',
                      paddingVertical: 14,
                      marginVertical: 2,
                    }}
                  >
                    <Text style={{ color: COLORS.black, fontSize: 12 }}>
                      {dob ? moment(dob)?.format('DD-MM-YYYY') : 'Select Date'}
                    </Text>
                    <Feather name="calendar" size={15} color={COLORS.black} />
                  </TouchableOpacity>
                  <ErrorMessage message={errors.dob} />
                </View>

                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Gender'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      marginVertical: 2,
                    }}
                  >
                    <SelectCustomDropdown
                      data={[
                        { label: 'Male', value: 'M' },
                        { label: 'Female', value: 'F' },
                      ]}
                      selectedValue={gender?.value}
                      onSelect={item => setGender(item)}
                      placeholder="Select"
                      isAddEmp={true}
                    />
                  </View>
                  <ErrorMessage message={errors.gender} />
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.8),
                }}
              >
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable="Employee ID"
                    isAstrick={false}
                    isAddEmp={true}
                  />
                  <View style={{}}>
                    <CustomTextInput
                      placeholder="Enter Employee ID"
                      value={form.companyId}
                      onchange={val => handleInputChange('companyId', val)}
                      isFocused={false}
                      icon={
                        <FontAwesome5
                          name="building"
                          size={18}
                          color={COLORS.placeHolderColor}
                        />
                      }
                      inputMode={'text'}
                      isStyle={true}
                    />
                  </View>
                </View>
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Type'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                    }}
                  >
                    <SelectCustomDropdown
                      data={TypeData}
                      selectedValue={empType?.value}
                      onSelect={item => setEmpType(item)}
                      placeholder="Select Type"
                      isAddEmp={true}
                    />
                  </View>
                  <ErrorMessage message={errors.empType} />
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.8),
                }}
              >
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Shift'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      marginVertical: 2,
                    }}
                  >
                    <SelectCustomDropdown
                      data={shiftList}
                      selectedValue={shiftOption?.id}
                      onSelect={item => setShiftOptions(item)}
                      placeholder="Select Shift"
                      isShift={true}
                      isAddEmp={true}
                    />
                  </View>
                  <ErrorMessage message={errors.shiftOption} />
                </View>
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Department'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                    }}
                  >
                    <SelectCustomDropdown
                      data={DepartemntList}
                      selectedValue={departmentOption?.id}
                      onSelect={item => setDepartmentOption(item)}
                      placeholder="Select Department"
                      isDepartment={true}
                      isAddEmp={true}
                    />
                  </View>
                  <ErrorMessage message={errors.departmentOption} />
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.8),
                }}
              >
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Role'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      marginVertical: 2,
                    }}
                  >
                    <SelectCustomDropdown
                      data={RoleData?.roles}
                      selectedValue={selectedOption?.value}
                      onSelect={item => setSelectedOption(item)}
                      placeholder="Select Role"
                      isAddEmp={true}
                    />
                  </View>
                  <ErrorMessage message={errors.selectedOption} />
                </View>
                <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Report To'}
                    isAstrick={false}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      marginVertical: 2,
                    }}
                  >
                    <CustomSelectDropdown
                      data={employeeData}
                      selectedValue={selected}
                      onSelect={item => setSelected(item)}
                      placeholder={adminName?.username}
                      isShift={false}
                      isDepartment={false}
                      onSearch={setSearch}
                      onEndReached={loadMore}
                      loading={isFetchingNextPage}
                      search={search}
                      isEmployee={true}
                      isReportTo={true}
                    />
                  </View>
                </View>
              </View>
               <View style={{ flex: 1 }}>
                  <LablewithAstrick
                    lable={'Select Branch'}
                    isAstrick={true}
                    isAddEmp={true}
                  />
                  <View
                    style={{
                      flex: 1,
                      justifyContent: 'center',
                      marginVertical: 2,
                    }}
                  >
                    <CustomSelectDropdown
                      data={branchList}
                      selectedValue={selectBranch}
                      onSelect={item => {
                        setSelectBranch(item);
                      }}
                      onSearch={setSearch}
                      placeholder={'Select Branch'}
                      onEndReached={fetchNextPageBranch}
                      loading={isFetchingNextPageBranch}
                    />
                  </View>
                  <ErrorMessage message={errors.selectBranch} />
                </View>
            </View>
          </ScrollView>
          <View
            style={{
              paddingHorizontal: hp(1.5),
              backgroundColor: COLORS.white,
              paddingBottom: hp(2.5),
            }}
          >
            <Button title="Submit" onPress={handleSubmit} isLoading={loading} />
          </View>
        </KeyboardAvoidingView>
      )}
      {showDatePicker && (
        <DateTimePickerModal
          mode={'date'}
          visible={showDatePicker}
          onClose={() => setShowDatePicker(false)}
          selectedDate={dob || new Date()}
          onChange={handleDateChange}
          maximumDate={new Date()}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
        />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  titleContainer: {
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.5),
    backgroundColor: '#f7fffe',
    borderRadius: hp(1),
  },
  subtitle: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
  inputAndroid: {
    borderWidth: hp(0.15),
    borderColor: COLORS.subTitle,
    color: COLORS.black,
    borderRadius: hp(0.9),
    marginTop: hp(1.5),
    marginBottom: hp(2),
    height: hp(6),
    backgroundColor: COLORS.white,
  },
  label: {
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    marginBottom: 5,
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
});
export default AddEmployee;
