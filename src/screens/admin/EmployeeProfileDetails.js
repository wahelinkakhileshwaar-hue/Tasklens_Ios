import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  PermissionsAndroid,
  ScrollView,
  Linking,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
  Switch,
  ActivityIndicator,
  TextInput,
  Keyboard,
  Platform,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import Icon from 'react-native-vector-icons/FontAwesome';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import Fontisto from 'react-native-vector-icons/Fontisto';
import MaterialDesignIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import Feather from 'react-native-vector-icons/Feather';
import { useAppSelector } from '../../store/store';
import axios from 'axios';
import { BaseURLAdmin } from '../../config';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Entypo from 'react-native-vector-icons/Entypo';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import { useQuery } from '@tanstack/react-query';
import { useIsFocused } from '@react-navigation/native';
import useErrorHandler from '../../hooks/useErrorHandler';
import Loader from '../../components/Custom/Loader';
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get('window');

const EmployeeProfileDetails = ({ route, navigation }) => {
  const Details = route?.params?.item;
  const userStatus = Details?.status;
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [isEnabled, setIsEnabled] = useState(false);
  const [employeeStatus, setEmployeeStatus] = useState('');
  const [loading, setLoading] = useState(false);
  const [pendingStatus, setPendingStatus] = useState(null);
  const [pendingActionTitle, setPendingActionTitle] = useState('');
  useEffect(() => {
    if (userStatus === 'A') {
      setIsEnabled(true);
      setEmployeeStatus('A');
    } else {
      setIsEnabled(false);
      setEmployeeStatus('I');
    }
  }, [Details?.status]);

  const switchSizeGteIos26 = { width: 63, height: 28 };
  const switchSizeLteIos18 = { width: 51, height: 31 };

  const switchSize =
    Platform.OS === 'ios' && parseInt(Platform.Version, 10) >= 26
      ? switchSizeGteIos26
      : switchSizeLteIos18;

  const toggleSwitch = () => {
    const newValue = !isEnabled;
    const newStatus = newValue ? 'A' : 'I';
    setPendingStatus({ value: newValue, status: newStatus });
    const actionTitle =
      newStatus === 'A' ? 'Activate Account' : 'Deactivate Account';
    setPendingActionTitle(actionTitle);

    setConfirmModalVisible(true);
  };

  const handleSubmit = async (status = employeeStatus) => {
    setLoading(true);
    const formData = new FormData();
    formData.append('status', status);
    formData.append('id', Details.id);
    try {
      const response = await axios.post(`${BaseURLAdmin}/empUpdate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      setLoading(false);
           Toast.show({
        type: 'success',
        text1: `${response?.data?.message}`,
      });
    } catch (error) {
      setIsEnabled(false);
      setLoading(false);
      const responseMsg = error?.response?.data?.message || 'Failed to update';
          Toast.show({
        type: 'error',
        text1: `${responseMsg}`,
      });
    }
  };

  const fetchEmployeeData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/editEmp?id=${Details?.id}`,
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

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (errorEmployee && isFocused) {
      errorHandler(errorEmployee, 'Error fetching dashboard data', navigation);
    }
  }, [isErrorEmployee, errorEmployee, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetchEmployee();
    }
  }, [isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Employee Profile'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isPendingEmployee && <Loader isLoading={isPendingEmployee} />}
      {!isPendingEmployee && (
        <>
          <View style={styles.flexrowContain}>
            <View>
              {EmployeeData?.data?.profile_picture ? (
                <TouchableOpacity activeOpacity={0.9}>
                  <Image
                    source={{ uri: EmployeeData?.data?.profile_picture }}
                    style={styles.profileImage}
                  />
                </TouchableOpacity>
              ) : (
                <View style={styles.profilePlaceholder}>
                  <Text style={styles.initialText}>
                    {EmployeeData?.data?.emp_name.charAt(0).toUpperCase()}
                  </Text>
                </View>
              )}
            </View>

            <View style={{}}>
              <Text
                style={[
                  styles.titles,
                  {
                    fontSize: textFonts.sm.fontSize,
                    fontFamily: 'Poppins-Bold',
                  },
                ]}
              >
                {EmployeeData?.data?.emp_name || 'N/A'}
                <Text style={{ fontSize: 12, color: COLORS.subTitle }}>
                  ({EmployeeData?.data?.gender === 'M' ? 'Male' : 'Female'})
                </Text>
              </Text>

              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  if (EmployeeData?.data?.email)
                    Linking.openURL(`mailto:${EmployeeData?.data?.email}`);
                }}
                style={styles.row}
              >
                <Fontisto
                  name="email"
                  size={14}
                  color={COLORS.errorTextColor}
                />
                <Text style={styles.infoText}>{EmployeeData?.data.email}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.innerRow}
                onPress={() => {
                  if (EmployeeData?.data?.mobile)
                    Linking.openURL(`tel:${EmployeeData?.data?.mobile}`);
                }}
              >
                <Feather name="phone" size={14} color={COLORS.primaryColor} />
                <Text style={styles.infoText}>
                  {EmployeeData?.data?.mobile}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
          <ScrollView
            contentContainerStyle={{
              paddingHorizontal: hp(1.5),
              paddingVertical: hp(1.5),
              gap: hp(1.5),
            }}
          >
            <View style={styles.detailsCard}>
              <Text style={[styles.sectionTitle, { paddingBottom: hp(0.5) }]}>
                Manage Details
              </Text>

              <TouchableOpacity
                disabled={Details.status === 'I' ? true : false}
                onPress={() => {
                  navigation.navigate('AddEmployee', {
                    userId: Details?.id,
                  });
                }}
                activeOpacity={0.9}
                style={[styles.flexrowContainer]}
              >
                <View style={styles.innerRow}>
                  <FontAwesome5
                    name="user-edit"
                    size={20}
                    color={COLORS.primaryColor}
                  />
                  <Text
                    style={[
                      styles.countTitle,
                      {
                        color: COLORS.black,
                        fontSize: textFonts.xs.fontSize,
                        fontFamily: 'Poppins-Medium',
                      },
                    ]}
                  >
                    {' '}
                    Edit Profile
                  </Text>
                </View>
                <TouchableOpacity activeOpacity={0.9} onPress={() => {}}>
                  <Entypo
                    name={'chevron-right'}
                    size={20}
                    color={COLORS.primaryColor}
                  />
                </TouchableOpacity>
              </TouchableOpacity>

              <View style={[styles.dashLine, { marginVertical: hp(1) }]} />

              <TouchableOpacity
                disabled={Details.status === 'I' ? true : false}
                onPress={() => {
                  navigation.navigate('AssignTaskCRMScreen', {
                    id: Details?.id,
                  });
                }}
                activeOpacity={0.9}
                style={[styles.flexrowContainer]}
              >
                <View style={styles.innerRow}>
                  <FontAwesome5
                    name="tasks"
                    size={20}
                    color={COLORS.primaryColor}
                  />
                  <Text
                    style={[
                      styles.countTitle,
                      {
                        color: COLORS.black,
                        fontSize: textFonts.xs.fontSize,
                        fontFamily: 'Poppins-Medium',
                      },
                    ]}
                  >
                    {' '}
                    Assign Task & Leads
                  </Text>
                </View>
                <TouchableOpacity activeOpacity={0.9} onPress={() => {}}>
                  <Entypo
                    name={'chevron-right'}
                    size={20}
                    color={COLORS.primaryColor}
                  />
                </TouchableOpacity>
              </TouchableOpacity>

              <View style={[styles.dashLine, { marginVertical: hp(1) }]} />

              <TouchableOpacity
                disabled={Details.status === 'I' ? true : false}
                onPress={() => {
                  navigation.navigate('ManageLeaveBalance', {
                    userId: Details?.id,
                  });
                }}
                activeOpacity={0.9}
                style={[styles.flexrowContainer]}
              >
                <View style={styles.innerRow}>
                  <FontAwesome5
                    name="calendar-check"
                    size={20}
                    color={COLORS.primaryColor}
                  />
                  <Text
                    style={[
                      styles.countTitle,
                      {
                        color: COLORS.black,
                        fontSize: textFonts.xs.fontSize,
                        fontFamily: 'Poppins-Medium',
                      },
                    ]}
                  >
                    {' '}
                    Leave balance
                  </Text>
                </View>
                <TouchableOpacity activeOpacity={0.9} onPress={() => {}}>
                  <Entypo
                    name={'chevron-right'}
                    size={20}
                    color={COLORS.primaryColor}
                  />
                </TouchableOpacity>
              </TouchableOpacity>

              <View style={[styles.dashLine, { marginVertical: hp(1) }]} />

              <View style={styles.statusRow}>
                <View style={styles.row}>
                  <MaterialDesignIcons
                    name="list-status"
                    size={20}
                    color={
                      Details.status === 'A'
                        ? COLORS.green
                        : COLORS.errorTextColor
                    }
                  />
                  <Text style={[styles.infoText, { color: COLORS.black }]}>
                    {Details.status === 'A' ? 'Active' : 'In-Active'}
                  </Text>
                </View>
                <View style={{ width: 50, alignItems: 'flex-end' }}>
                  <Switch
                    onValueChange={toggleSwitch}
                    value={isEnabled}
                    style={{
                      backgroundColor: 'red',
                      borderRadius: 20,
                      ...switchSize,
                    }}
                    trackColor={{
                      false: COLORS.lightRedBg,
                      true: COLORS.lightGreenBg,
                    }}
                    thumbColor={
                      isEnabled ? COLORS.green : COLORS.white
                    }
                    ios_backgroundColor="red"
                    disabled={Details.account_type === 'A'}
                  />
                </View>
              </View>
            </View>
          </ScrollView>
        </>
      )}
      {confirmModalVisible && (
        <ConfirmationModal
          visible={confirmModalVisible}
          title={pendingActionTitle}
          subtitle={`Are you sure you want to ${pendingActionTitle.toLowerCase()}?`}
          confirmText="Yes"
          cancelText="No"
          onConfirm={() => {
            setIsEnabled(pendingStatus.value);
            setEmployeeStatus(pendingStatus.status);
            handleSubmit(pendingStatus.status);
            setConfirmModalVisible(false);
          }}
          onCancel={() => {
            setConfirmModalVisible(false);
          }}
        />
      )}

      {loading && (
        <View style={styles.loader}>
          <ActivityIndicator size="large" color={COLORS.primaryColor} />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  flexrowContain: {
    marginVertical: hp(2),
    flexDirection: 'row',
    gap: hp(1.5),
    marginHorizontal: hp(1.5),
  },
  titles: {
    color: COLORS.black,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  subTitle: {
    color: COLORS.subTitle,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
  profileImage: { width: hp(9), height: hp(9), borderRadius: hp(5) },
  profilePlaceholder: {
    width: hp(9),
    height: hp(9),
    borderRadius: hp(5),
    backgroundColor: '#f5fcff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  initialText: {
    color: '#156c91',
    fontSize: textFonts['2xl'].fontSize,
    fontFamily: 'Poppins-Medium',
  },
  detailsCard: {
    borderRadius: hp(1.5),
    backgroundColor: '#FAFAFA',
    padding: hp(1.5),
    gap: hp(1),
  },
  sectionTitle: {
    color: '#919191',
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.sm.fontSize,
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: hp(1) },
  infoText: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  dashLine: {
    borderWidth: 0.5,
    borderBottomColor: COLORS.subTitle,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: { width, height, resizeMode: 'contain' },
  loader: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(0,0,0,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  flexrowContainer: {
    justifyContent: 'space-between',
    alignItems: 'center',
    flexDirection: 'row',
    //  backgroundColor:'red',
    // gap: hp(1.5),
  },
  innerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
  text: {
    color: COLORS.primaryColor,
    fontSize: 16,
  },
  buttonContainer: {
    elevation: 2,
    backgroundColor: '#FAFAFA',
    paddingVertical: hp(1),
    paddingHorizontal: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
  button: {
    paddingVertical: hp(1.8),
    paddingHorizontal: hp(1.5),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
    flex: 1,
    borderRadius: hp(4),
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    width: '80%',
    backgroundColor: COLORS.white,
    borderRadius: 10,
    padding: 15,
    elevation: 5,
  },
  modalTitle: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
    color: '#7D7D7D',
    // marginBottom: 10,
    // textAlign: 'center',
  },
  modalItem: {
    paddingVertical: 10,
    borderBottomWidth: 0.5,
    borderBottomColor: '#EDEDED',
  },
  modalItemText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
    // textAlign: 'center',
  },
  modalCancel: {
    marginTop: 10,
    padding: 10,
    alignItems: 'center',
  },
});

export default EmployeeProfileDetails;
