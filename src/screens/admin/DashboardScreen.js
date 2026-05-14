import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  ScrollView,
  Image,
  Text,
  TouchableOpacity,
  RefreshControl,
  TextInput,
  Keyboard,
  Share,
  Linking,
} from 'react-native';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import useErrorHandler from '../../hooks/useErrorHandler';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { textFonts } from '../../utilities/TypoGraphy';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import { BaseURLAdmin } from '../../config';
import HomeSkeletonLoading from '../../components/Custom/SkeletonLoading';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { store, useAppDispatch, useAppSelector } from '../../store/store';
import { styles } from './styles';
import { Logo, ProfilePicture } from '../../assets/images';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { employeeAvatars } from '../../utilities/DummyData';
import { DashboardSkeletonLoading } from '../../components/Custom/SkeletonLoading';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import MonthPicker from 'react-native-month-year-picker';
import moment from 'moment';
import * as Progress from 'react-native-progress';
import LinearGradient from 'react-native-linear-gradient';
import { uiStyles } from '../home/QuickAction/styles';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import UpdateModalController from '../../components/Custom/UpdateModalController';
import { setAuthData } from '../../store/auth/authSlice';
import Toast from 'react-native-toast-message';

const DashboardScreen = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const dispatch = useAppDispatch();
  const fillPercent = 80;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const userName = useAppSelector(state => state.auth.authData?.username);
  const userDepartment = useAppSelector(state => state.auth.authData?.dep_name);
  const myCompanyName = useAppSelector(
    state => state.auth.authData?.userInfo?.company_name,
  );
  const [refreshing, setRefreshing] = useState(false);
  const [date, setDate] = useState(new Date());
  const [show, setShow] = useState(false);
  const profile_picture = useAppSelector(
    state => state.auth.authData?.profile_picture,
  );
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchDashboardData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/dashboard?month=${moment(date).format(
        'MM',
      )}&year=${moment(date).format('YYYY')}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    const authResponse = response?.data?.user;
    dispatch(setAuthData(authResponse));
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: dashboardData,
  } = useQuery({
    queryKey: ['dashboardData'],
    queryFn: fetchDashboardData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  const TotalPendingCount =
    dashboardData?.pendingExpclaim + dashboardData?.pendingLeaves;

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const handleShare = () => {
    const appLink =
      'https://play.google.com/store/apps/details?id=com.tasklens&pcampaignid=web_share';

    Share.share({
      message: `Check out the TaskLens app to manage your attendance! Download here: ${appLink}`,
      title: 'TaskLens App',
    })
      .then(result => {
        if (result.action === Share.sharedAction) {
        } else if (result.action === Share.dismissedAction) {
        }
      })
      .catch(error => console.error('Error sharing', error));
  };

  const showPicker = useCallback(value => setShow(value), []);

  const onValueChange = useCallback(
    (event, newDate) => {
      const selectedDate = newDate || date;
      showPicker(false);
      setDate(selectedDate);
    },
    [date, showPicker],
  );

  useEffect(() => {
    if (date) {
      refetch();
    }
  }, [date]);

  const phoneNumber = '919041818149';
  const message = `I am ${userName} from WaheLink . Please contact TaskLens`;
  const sendToWhatsApp = () => {
    const url = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(
      message,
    )}`;
    Linking.canOpenURL(url)
      .then(supported => {
        if (supported) {
          Linking.openURL(url);
        } else {
          Alert.alert('Error', 'WhatsApp is not installed on this device');
        }
      })
      .catch(err => console.error('Error opening WhatsApp:', err));
  };

  return (
    <View style={styles.constiner}>
      {isPending && <DashboardSkeletonLoading />}
      {!isPending && (
        <>
          <BackgroundScreen
            isHeader={false}
            isImage={false}
            headerTitle={false}
            imageURL={''}
            isHome={true}
            isTask={true}
          />

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('AdminTabNavigation', {
                screen: 'Profile',
              });
            }}
            style={styles.headerContiner}
          >
            {profile_picture ? (
              <Image source={{ uri: profile_picture }} style={styles.image} />
            ) : (
              <View
                style={{
                  backgroundColor: '#d63384',
                  width: 48,
                  height: 48,
                  borderRadius: 25,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Text
                  style={{ color: '#fff', fontWeight: 'bold', fontSize: 16 }}
                >
                  {userName ? userName.charAt(0) : 'N'}
                </Text>
              </View>
            )}
            <View>
              <Text style={[styles.titles, { color: COLORS.white }]}>
                {userName || 'N/A'}
              </Text>
              <Text style={styles.subTitle}>{userDepartment}</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('Notification');
            }}
            style={styles.notificationContniner}
          >
            <Ionicons
              name="notifications"
              size={16}
              color={COLORS.primaryColor}
            />
          </TouchableOpacity>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ rowGap: hp(1.8), paddingBottom: hp(2) }}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[COLORS.primaryColor]}
              />
            }
          >
            <View
              style={{
                marginHorizontal: hp(1.5),
                borderRadius: hp(1),
                paddingVertical: hp(2.5),
                paddingHorizontal: hp(2),
                marginTop: hp(1.5),
                backgroundColor: '#3a3ed5',
              }}
            >
              <View style={styles.checkInContainer}>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.navigate('EditAttendance', { key: 'In' });
                    }}
                    style={[styles.flexCenter, {}]}
                  >
                    <Text style={[styles.timeTitle, { color: COLORS.white }]}>
                      Punch In
                    </Text>
                    <Text
                      style={[
                        styles.titles,
                        { color: COLORS.white, fontSize: 16 },
                      ]}
                    >
                      {dashboardData?.totalPunchIn}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.navigate('EditAttendance', { key: 'Out' });
                    }}
                    style={[styles.flexCenter, {}]}
                  >
                    <Text style={[styles.timeTitle, { color: COLORS.white }]}>
                      Punch Out
                    </Text>
                    <Text
                      style={[
                        styles.titles,
                        { color: COLORS.white, fontSize: 16 },
                      ]}
                    >
                      {dashboardData?.totalPunchOut}
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    onPress={() => {
                      navigation.navigate('EditAttendance', { key: 'onLeave' });
                    }}
                    style={[styles.flexCenter, {}]}
                  >
                    <Text style={[styles.timeTitle, { color: COLORS.white }]}>
                      On Leave
                    </Text>
                    <Text
                      style={[
                        styles.titles,
                        { color: COLORS.white, fontSize: 16 },
                      ]}
                    >
                      {dashboardData?.onLeave}
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
              <View
                style={{
                  borderWidth: 0.5,
                  borderColor: '#f5f5f5',
                  marginVertical: hp(1.5),
                  borderStyle: 'dashed',
                }}
              />
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                }}
              >
                <View style={{ alignItems: 'center', flexDirection: 'row' }}>
                  <Text style={[styles.timeTitle, { color: COLORS.white }]}>
                    Total Staff -
                  </Text>
                  <Text
                    style={[
                      styles.titles,
                      { color: COLORS.white, fontSize: 16 },
                    ]}
                  >
                    {' '}
                    {dashboardData?.totalEmp}
                  </Text>
                </View>
                <TouchableOpacity
                  activeOpacity={0.9}
                  onPress={() => {
                    navigation.navigate('EditAttendance');
                  }}
                  style={{ alignItems: 'center', flexDirection: 'row' }}
                >
                  <Text style={[styles.timeTitle, { color: COLORS.white }]}>
                    Edit Attendance{' '}
                  </Text>
                  <FontAwesome5
                    name="angle-double-right"
                    size={12}
                    color={COLORS.white}
                  />
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: hp(1),
                marginHorizontal: hp(1.5),
              }}
            >
              <TouchableOpacity
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('PendingRequestList');
                }}
              >
                <View
                  style={{
                    height: hp(6),
                    width: hp(6),
                    backgroundColor: '#fff3f2',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(50),
                  }}
                >
                  {TotalPendingCount === 0 ? (
                    <MaterialCommunityIcons
                      name="file-document-multiple"
                      size={18}
                      color={'#ff2a11'}
                    />
                  ) : (
                    <Text
                      style={{
                        color: '#ff2a11',
                        fontFamily: 'Poppins-Bold',
                        fontSize: textFonts.sm.fontSize,
                      }}
                    >
                      {TotalPendingCount || 0}
                    </Text>
                  )}
                </View>
                <Text
                  style={[styles.titles, { color: COLORS.black, fontSize: 12 }]}
                >
                  Request
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('AllReports');
                }}
              >
                <View
                  style={{
                    height: hp(6),
                    width: hp(6),
                    backgroundColor: '#deeaff',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(50),
                  }}
                >
                  <MaterialIcons
                    name="pending-actions"
                    size={18}
                    color={'#1766f2'}
                  />
                </View>
                <Text
                  style={[styles.titles, { color: COLORS.black, fontSize: 12 }]}
                >
                  Reports
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}
                activeOpacity={0.9}
                onPress={() => {
                  handleShare();
                }}
              >
                <View
                  style={{
                    height: hp(6),
                    width: hp(6),
                    backgroundColor: '#eefffc',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(50),
                  }}
                >
                  <FontAwesome name="whatsapp" size={18} color={'#12c1a6'} />
                </View>
                <Text
                  style={[styles.titles, { color: COLORS.black, fontSize: 12 }]}
                >
                  Refer
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('InviteEmployee');
                }}
              >
                <View
                  style={{
                    height: hp(6),
                    width: hp(6),
                    backgroundColor: '#EEFFEB',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(10),
                  }}
                >
                  <FontAwesome name="user" size={18} color={'#A5EB98'} />
                </View>
                <Text
                  style={[styles.titles, { color: COLORS.black, fontSize: 12 }]}
                >
                  Invite
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.container}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginHorizontal: hp(1.5),
                }}
              >
                <Text
                  style={[
                    styles.timeTitle,
                    {
                      color: COLORS.black,
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: textFonts.sm.fontSize,
                    },
                  ]}
                >
                  Monthly Records
                </Text>

                <TouchableOpacity
                  onPress={() => showPicker(true)}
                  style={{
                    borderWidth: 0.8,
                    borderColor: COLORS.subTitle,
                    borderRadius: hp(20),
                    paddingHorizontal: hp(2.5),
                    paddingVertical: hp(0.8),
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: '#F0F0F0',
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.black,
                      fontSize: textFonts.xs.fontSize,
                      fontFamily: 'Poppins-Medium',
                    }}
                  >
                    {moment(date).format('MMM-YYYY')}
                  </Text>
                </TouchableOpacity>
              </View>

              {show && (
                <MonthPicker
                  onChange={onValueChange}
                  value={date}
                  minimumDate={new Date(2020, 1)}
                  maximumDate={new Date()}
                />
              )}

              <View
                style={[
                  uiStyles.monthlyAttedanceContainer,
                  { justifyContent: '', gap: hp(1.5) },
                ]}
              >
                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('ViewAdminLeads', { key: 'W' });
                  }}
                  activeOpacity={0.9}
                  style={[
                    uiStyles.monthlyLeads,
                    {
                      width: 0,
                      flex: 1,
                      borderRadius: 12,
                      flexDirection: 'row',
                      gap: hp(0.5),
                    },
                  ]}
                >
                  <View
                    style={{
                      height: hp(6),
                      width: hp(6),
                      backgroundColor: '#F4EDFC',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: hp(1.5),
                    }}
                  >
                    <FontAwesome5
                      name="user-friends"
                      size={18}
                      color={'#7d2ae8'}
                    />
                  </View>
                  <View>
                    <Text style={[styles.value, { color: '#7d2ae8' }]}>
                      {`${dashboardData?.monthlyRecord?.Leads}/${dashboardData?.monthlyRecord?.TotalLeads}`}
                    </Text>
                    <Text style={styles.label}>{'Lead Win'}</Text>
                  </View>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={() => {
                    navigation.navigate('Tasks', { taskCompleted: 'Co' });
                  }}
                  activeOpacity={0.9}
                  style={[
                    uiStyles.monthlyTask,
                    {
                      width: 0,
                      flex: 1,
                      borderRadius: 12,
                      flexDirection: 'row',
                      gap: hp(1),
                    },
                  ]}
                >
                  <View
                    style={{
                      height: hp(6),
                      width: hp(6),
                      backgroundColor: '#E2FFE0',
                      justifyContent: 'center',
                      alignItems: 'center',
                      borderRadius: hp(1.5),
                    }}
                  >
                    <FontAwesome5 name="tasks" size={18} color={'#27AD23'} />
                  </View>
                  <View style={{}}>
                    <Text style={[styles.value, { color: '#27AD23' }]}>
                      {`${dashboardData?.monthlyRecord?.Task}/${dashboardData?.monthlyRecord?.TotalTask}`}
                    </Text>
                    <Text style={[styles.label]}>{'Task Closed'}</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginHorizontal: hp(1.5),
                gap: hp(1.5),
              }}
            >
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('EmployeeVisitTracks');
                }}
                style={{
                  backgroundColor: COLORS.white,
                  borderRadius: hp(1.5),
                  paddingVertical: hp(1.5),
                  paddingHorizontal: hp(1.5),
                  shadowColor: '#000',
                  shadowOpacity: 0.05,
                  shadowOffset: { width: 0, height: 2 },
                  shadowRadius: 4,
                  elevation: 2,
                  flex: 1,
                  gap: hp(1),
                }}
              >
                <View
                  style={{
                    height: hp(4.5),
                    width: hp(4.5),
                    backgroundColor: '#E0EBFF',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(1.5),
                  }}
                >
                  <MaterialIcons
                    name="spatial-tracking"
                    size={20}
                    color={'#1A62D6'}
                  />
                </View>
                <View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                    }}
                  >
                    <Text
                      style={[
                        styles.titles,
                        {
                          color: COLORS.black,
                          fontSize: 12,
                          fontFamily: 'Poppins-Medium',
                        },
                      ]}
                    >
                      All Visit Track
                    </Text>
                    <Entypo
                      name={'chevron-right'}
                      size={14}
                      color={COLORS.black}
                    />
                  </View>
                </View>
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  navigation.navigate('ViewOrderList');
                }}
                style={{
                  backgroundColor: COLORS.white,
                  borderRadius: hp(1.5),
                  paddingVertical: hp(1.5),
                  paddingHorizontal: hp(1.5),
                  shadowColor: '#000',
                  shadowOpacity: 0.05,
                  shadowOffset: { width: 0, height: 2 },
                  shadowRadius: 4,
                  elevation: 2,
                  gap: hp(1),
                  flex: 1,
                }}
              >
                <View
                  style={{
                    height: hp(5),
                    width: hp(5),
                    backgroundColor: '#EBF5FF',
                    justifyContent: 'center',
                    alignItems: 'center',
                    borderRadius: hp(1.5),
                  }}
                >
                  <FontAwesome name="building" size={20} color={'#315F8F'} />
                </View>

                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={[
                      styles.titles,
                      {
                        color: '#444',
                        fontSize: 12,
                        fontFamily: 'Poppins-Medium',
                      },
                    ]}
                  >
                    Add Orders
                  </Text>
                  <Entypo name={'chevron-right'} size={14} color={'#444'} />
                </View>
              </TouchableOpacity>
            </View>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                if (myCompanyName !== '') {
                  navigation.navigate('ViewBranches');
                } else {
                  Toast.show({
                    type: 'error',
                    text1: 'Company Details Required',
                    text2:
                      'Please fill in company details first before accessing Branch Master.',
                  });
                }
              }}
              style={{
                backgroundColor: '#FFE8FB',
                borderRadius: hp(1.5),
                paddingVertical: hp(1.5),
                paddingHorizontal: hp(1.5),
                shadowColor: '#000',
                shadowOpacity: 0.05,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
                elevation: 2,
                marginHorizontal: hp(1.5),
                flexDirection: 'row',
                alignItems: 'center',
                gap: hp(1),
              }}
            >
              <View
                style={{
                  height: hp(6),
                  width: hp(6),
                  backgroundColor: '#FFF2FB',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: hp(1.5),
                }}
              >
                <FontAwesome name="bank" size={20} color={'#A8478C'} />
              </View>
              <View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                  }}
                >
                  <Text
                    style={[
                      styles.titles,
                      { color: COLORS.black, fontSize: 14 },
                    ]}
                  >
                    Branch Master
                  </Text>
                  <Entypo
                    name={'chevron-right'}
                    size={14}
                    color={COLORS.black}
                  />
                </View>
                <Text
                  style={[
                    styles.titles,
                    { color: '#6E6E6E', fontSize: 11, lineHeight: 14 },
                  ]}
                >
                  Manage company branches and locations.
                </Text>
              </View>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                navigation.navigate('SearchList');
              }}
              style={{
                backgroundColor: '#C0D9FC',
                borderRadius: hp(1.5),
                paddingVertical: hp(1.5),
                paddingHorizontal: hp(1.5),
                shadowColor: '#000',
                shadowOpacity: 0.05,
                shadowOffset: { width: 0, height: 2 },
                shadowRadius: 4,
                elevation: 2,
                marginHorizontal: hp(1.5),
                flexDirection: 'row',
                alignItems: 'center',
                gap: hp(1),
              }}
            >
              <View
                style={{
                  height: hp(6),
                  width: hp(6),
                  backgroundColor: '#EDF7FF',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: hp(1.5),
                }}
              >
                <FontAwesome name="user-plus" size={20} color={'#1A62D6'} />
              </View>
              <View>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    marginTop: hp(1),
                  }}
                >
                  <Text
                    style={[
                      styles.titles,
                      { color: COLORS.black, fontSize: 14 },
                    ]}
                  >
                    My Team {dashboardData?.totalEmp}/{dashboardData?.totalUser}
                  </Text>
                  <Entypo
                    name={'chevron-right'}
                    size={14}
                    color={COLORS.black}
                  />
                </View>
                <Text
                  style={[
                    styles.titles,
                    { color: '#6E6E6E', fontSize: 11, lineHeight: 14 },
                  ]}
                >
                  Manage your team — add members, view {'\n'}profiles, and
                  monitor their field movements.
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </>
      )}

      <UpdateModalController dashboardData={dashboardData} />
    </View>
  );
};
export default DashboardScreen;
