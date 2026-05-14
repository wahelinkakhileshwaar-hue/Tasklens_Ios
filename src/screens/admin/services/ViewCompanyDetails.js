import React, {useState, useEffect, useCallback} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  FlatList,
  RefreshControl,
  ActivityIndicator,
  Image,
  TextInput,
  ScrollView,
} from 'react-native';
import MapView, {Marker} from 'react-native-maps';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {COLORS} from '../../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {ordersData} from '../../../utilities/DummyData';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {BaseURLAdmin} from '../../../config';
import axios from 'axios';
import {useInfiniteQuery} from '@tanstack/react-query';
import {useAppSelector} from '../../../store/store';
import Loader from '../../../components/Custom/Loader';
import {NoData} from '../../../components/Custom/NoData';
import {apiCallAdmin, getStatusColor} from '../../../utilities/Helpers';
import {getStatusBackgroundColor} from '../../../utilities/Helpers';
import {getStatusStyle} from '../../../utilities/Helpers';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Entypo from 'react-native-vector-icons/Entypo';
import {styles} from '../../admin/services/ViewCompanyDetailStyles';
import {textFonts} from '../../../utilities/TypoGraphy';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import apiCall from '../../../utilities/Helpers';
import {useMutation} from '@tanstack/react-query';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import moment from 'moment';
import Toast from 'react-native-toast-message';

const ViewCompanyDetails = ({route}) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const userId = useAppSelector(state => state.auth.authData?.userId);
  const [activeTab, setActiveTab] = useState('Leads');
  const [orderStatus, setOrderStatus] = useState('ALL');
  const orderFlag =
    orderStatus === 'PENDING'
      ? 'P'
      : orderStatus === 'APPROVED'
      ? 'A'
      : orderStatus === 'CANCELLED'
      ? 'C'
      : orderStatus === 'DELIVERED'
      ? 'D'
      : '';
  const [searchText, setSearchText] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [currentPageContact, setCurrentPageContact] = useState(1);
  const companyDetails = route?.params?.companyDetails;
  const companyId = route?.params?.companyId;
  const [location, setLocation] = useState({
    latitude: Number(companyDetails?.lat) || 28.6139,
    longitude: Number(companyDetails?.lng) || 77.209,
  });
  const company = route?.params?.companyName;
  const onDragEnd = e => {
    const {latitude, longitude} = e.nativeEvent.coordinate;
    setLocation({
      latitude,
      longitude,
    });
  };
  const [refreshing, setRefreshing] = useState(false);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchLeadsData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/clientLeadList?page=${pageParam}&search=${searchText.trim()}&client_id=${companyId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );
    return {
      leadStatusList: response.data.leadStatusList,
      data: response.data.results,
      nextPage: response.data.results.length === 25 ? pageParam + 1 : undefined,
    };
  };
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    refetch,
    isError,
    error,
    isPending,
  } = useInfiniteQuery({
    queryKey: ['leadsData', searchText.trim()],
    queryFn: fetchLeadsData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const leadList = data?.pages.flatMap(page => page.data) || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (activeTab === 'Leads') {
        setCurrentPage(1);
        refetch();
      } else {
        setCurrentPageContact(1);
        refetchContact();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  useEffect(() => {
    if (isFocused) {
      refetch();
      refetchContact();
      refetchOrder();
    }
  }, [isFocused]);

  const fetchContactsData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/clientContactList?page=${pageParam}&search=${searchText.trim()}&client_id=${companyId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );
    return {
      data: response.data.results,
      nextPage: response.data.results.length === 25 ? pageParam + 1 : undefined,
    };
  };
  const {
    data: contactList,
    fetchNextPage: fetchNextPageContact,
    hasNextPage: hasNextPageContact,
    isFetchingNextPage: isFetchingNextPageContact,
    isFetching: isFetchingContact,
    refetch: refetchContact,
    isError: isErrorContact,
    error: errorContact,
    isPending: isPendingContact,
  } = useInfiniteQuery({
    queryKey: ['contactData', searchText.trim()],
    queryFn: fetchContactsData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });
  const contactData = contactList?.pages.flatMap(page => page.data) || [];

  const fetchOrderData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/compOrderList?page=${pageParam}&search=${searchText.trim()}&client_id=${companyId}&orderStatus=${orderFlag}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );
    return {
      data: response.data.results,
      nextPage: response.data.results.length === 10 ? pageParam + 1 : undefined,
    };
  };
  const {
    data: orderList,
    fetchNextPage: fetchNextPageOrder,
    hasNextPage: hasNextPageOrder,
    isFetchingNextPage: isFetchingNextPageOrder,
    isFetching: isFetchingOrder,
    refetch: refetchOrder,
    isError: isErrorOrder,
    error: errorOrder,
    isPending: isPendingOrder,
  } = useInfiniteQuery({
    queryKey: ['orderData', searchText.trim(), orderFlag],
    queryFn: fetchOrderData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const orderData = orderList?.pages.flatMap(page => page.data) || [];

  const renderItem = useCallback(({item}) => {
    const openDialer = number => {
      if (number) {
        Linking.openURL(`tel:${number}`);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Phone number not available',
        });
      }
    };
    const openImage = () => {
      if (item.cont_img) {
        setViewImage(item?.cont_img);
        setModalVisible(true);
      } else {
        Toast.show({
          type: 'error',
          text1: 'No image available',
        });
      }
    };
    return (
      <View style={styles.card}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
            {item?.image ? (
              <Image
                source={{uri: item?.image}}
                style={{
                  backgroundColor: 'gray',
                  borderRadius: hp(7),
                  height: hp(5),
                  width: hp(5),
                }}
              />
            ) : (
              <Feather name="user" size={16} color={COLORS.subTitle} />
            )}
            <Text style={styles.title}>{item.name || 'N/A'}</Text>
          </View>
          <TouchableOpacity activeOpacity={0.9}>
            <Menu>
              <MenuTrigger
                customStyles={{
                  TriggerTouchableComponent: TouchableOpacity,
                  triggerTouchable: {activeOpacity: 1},
                }}>
                <Entypo
                  name="dots-three-vertical"
                  size={16}
                  color={COLORS.errorTextColor}
                />
              </MenuTrigger>
              <MenuOptions
                activeOpacity={0.9}
                optionsContainerStyle={{
                  borderRadius: 8,
                  paddingVertical: 1,
                  marginTop: 10,
                }}>
                <MenuOption
                  onSelect={() => {
                    setEmpId(item?.assigned_by);
                    setcontactId(item.id);
                    setModalVisibles(true);
                  }}>
                  <Text
                    style={{
                      color: 'red',
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: textFonts.sm.fontSize,
                    }}>
                    Delete
                  </Text>
                </MenuOption>
                <View
                  style={{
                    borderBottomWidth: 1,
                    borderStyle: 'dashed',
                    borderColor: '#ccc',
                    marginHorizontal: 8,
                  }}
                />
                <MenuOption
                  activeOpacity={0.9}
                  onSelect={() => {
                    setEmpId(item?.assigned_by);
                    setcontactId(item.id);
                    setInActiveModalVisibles(true);
                  }}>
                  <Text
                    style={{
                      color: COLORS.subTitle,
                      padding: 10,
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: textFonts.sm.fontSize,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                    }}>
                    In-Active
                  </Text>
                </MenuOption>
              </MenuOptions>
            </Menu>
          </TouchableOpacity>
        </View>

        <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
          <Entypo name="location" size={16} color={COLORS.subTitle} />
          <Text
            style={{
              fontSize: 14,
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
            }}>
            {item.address || ''}
          </Text>
        </View>
        <Text
          style={{
            fontSize: 14,
            color: COLORS.black,
            fontFamily: 'Poppins-Medium',
          }}>
          {item?.emp_name || 'N/A'}(
          {item?.assigned_by === userId ? 'Admin' : 'Employee'})
        </Text>
        {item.notes && (
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
            <Entypo name="message" size={16} color={COLORS.subTitle} />
            <Text
              style={{
                fontSize: 14,
                color: COLORS.black,
                fontFamily: 'Poppins-Medium',
              }}>
              {item.notes || ''}
            </Text>
          </View>
        )}
        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            borderStyle: 'dashed',
            marginVertical: 5,
          }}
        />

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
            {item.phone && (
              <TouchableOpacity
                onPress={() => openDialer(item.phone)}
                style={{
                  height: 32,
                  width: 32,
                  backgroundColor: '#25D366',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Icon name="phone" size={16} color={'white'} />
              </TouchableOpacity>
            )}
            {item.phone && (
              <TouchableOpacity
                onPress={() => openWhatsApp(item.phone)}
                style={{
                  height: 32,
                  width: 32,
                  backgroundColor: '#25D366',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Icon name="whatsapp" size={16} color="white" />
              </TouchableOpacity>
            )}
            {item.email && (
              <TouchableOpacity
                onPress={() => openGmail(item.email)}
                style={{
                  height: 35,
                  width: 35,
                  backgroundColor: '#fff',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                  elevation: 2,
                }}>
                <Icon name="envelope" size={16} color="#ff5b3b" />
              </TouchableOpacity>
            )}
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
            }}>
            <TouchableOpacity
              onPress={() => {
                if (AccountType === 'A') {
                  navigation.navigate('AddAdminContact', {
                    contactId: item?.id,
                    formData: item,
                  });
                } else {
                  navigation.navigate('AddContact', {
                    contactId: item?.id,
                    formData: item,
                  });
                }
              }}
              style={{
                backgroundColor: '#fff',
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
                elevation: 2,
                flexDirection: 'row',
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(1),
                gap: 1,
                shadowColor: '#000',
                shadowOffset: {width: 0, height: 1},
                shadowOpacity: 0.2,
                shadowRadius: 1.41,
              }}>
              <Feather name="edit-2" size={14} color="#656565" />
              <Text>Edit</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  });

  const renderItemLeads = ({item}) => {
    const openDialer = number => {
      if (number) {
        Linking.openURL(`tel:${number}`);
      } else {
        Toast.show({
          type: 'error',
          text1: 'Phone number not available',
        });
      }
    };
    return (
      <View style={styles.card}>
        <Text
          style={{
            color: COLORS.black,
            fontSize: 13,
            fontFamily: 'Poppins-Bold',
          }}>
          {item.leadTitle || 'N/A'}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
            <Text
              style={{
                color: COLORS.black,
                fontSize: 12,
                fontFamily: 'Poppins-SemiBold',
              }}>
              {item.name}
            </Text>
          </View>
          <View
            style={{
              borderWidth: 1,
              borderRadius: 15,
              paddingHorizontal: 14,
              paddingVertical: 5,
              justifyContent: 'center',
              alignItems: 'center',
              borderColor: getStatusColor(item.status),
              backgroundColor: getStatusBackgroundColor(item.status),
            }}>
            <Text
              style={[
                styles.title,
                {
                  color: getStatusColor(item.status),
                  fontFamily: 'Poppins-Medium',
                  fontSize: 8,
                },
              ]}>
              {item.status === 'N'
                ? 'New'
                : item.status === 'L'
                ? 'Lost'
                : item.status === 'W'
                ? 'Win'
                : item.status === 'C'
                ? 'Contacted'
                : 'Qualified' || 'N/A'}
            </Text>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          {(item.product_desc || item.lead_value) && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: 5,
                // justifyContent: 'space-between',
              }}>
              <Entypo name="shopping-bag" size={17} color={COLORS.subTitle} />
              <Text
                style={{
                  fontSize: 13,
                  color: COLORS.black,
                  fontFamily: 'Poppins-Medium',
                }}>
                {item.product_desc} (₹{item.lead_value})
              </Text>
            </View>
          )}
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
            <FontAwesome name="user" size={17} color={COLORS.subTitle} />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.black,
                fontFamily: 'Poppins-Medium',
              }}>
              {item.emp_name || 'N/A'}
            </Text>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingRight: hp(2),
          }}>
          <MaterialIcons name="event-note" size={17} color={COLORS.subTitle} />
          <Text
            style={{
              fontSize: 13,
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
            }}>
            {item.notes}
          </Text>
        </View>
        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            borderStyle: 'dashed',
            marginTop: 5,
          }}
        />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
            {item.phone && (
              <TouchableOpacity
                onPress={() => openDialer(item.phone)}
                style={{
                  height: 32,
                  width: 32,
                  backgroundColor: '#54dd1e',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Icon name="phone" size={16} color={'white'} />
              </TouchableOpacity>
            )}
            {item.phone && (
              <TouchableOpacity
                onPress={() => openWhatsApp(item.phone)}
                style={{
                  height: 32,
                  width: 32,
                  backgroundColor: '#54dd1e',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}>
                <Icon name="whatsapp" size={16} color="white" />
              </TouchableOpacity>
            )}
            {item?.email && (
              <TouchableOpacity
                onPress={() => openGmail(item?.email)}
                style={{
                  // marginLeft: 10,
                  height: 35,
                  width: 35,
                  backgroundColor: '#fff',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                  elevation: 2,
                }}>
                <Icon name="envelope" size={16} color="#ff5b3b" />
              </TouchableOpacity>
            )}
          </View>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
            {item.status !== 'W' && item.status !== 'L' && (
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  gap: 2,
                  alignItems: 'center',
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 30,
                  backgroundColor: '#e3f7ff',
                }}
                onPress={() => {
                  if (AccountType === 'A') {
                    navigation.navigate('AddAdminLeads', {item});
                  } else {
                    navigation.navigate('AddLeads', {item});
                  }
                }}>
                <Text
                  style={{
                    color: COLORS.primaryColor,
                    fontSize: hp(1.5),
                    fontFamily: 'Poppins-Medium',
                  }}>
                  Edit
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                gap: 2,
                alignItems: 'center',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 30,
                backgroundColor: '#e3f7ff',
              }}
              onPress={() => {
                if (AccountType === 'A') {
                  navigation.navigate('ActionAdminHistory', {
                    Id: item?.id,
                    status: item.status,
                    actionId: item?.action_id,
                    data: item,
                  });
                } else {
                  navigation.navigate('ActionHistory', {
                    Id: item?.id,
                    status: item.status,
                    actionId: item?.action_id,
                    data: item,
                  });
                }
              }}>
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontSize: hp(1.5),
                  fontFamily: 'Poppins-Medium',
                }}>
                Action History
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  const orderRenderItem = ({item}) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.orderCard}
        onPress={() => {
          navigation.navigate('ViewOrderShow', {item});
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: hp(1.2),
            }}>
            <Text style={styles.orderTitle}>Order #{item.id}</Text>
          </View>
          <Text
            style={{
              color: '#000',
              fontSize: 13,
              fontFamily: 'Poppins-SemiBold',
            }}>
            No Item: {item.tot_items}
          </Text>
        </View>
        <View style={styles.divider} />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text
            style={{
              color: '#a7a7a7',
              fontSize: 12,
              fontFamily: 'Poppins-Medium',
            }}>
            {item.datetime
              ? moment(item.datetime).format('DD MMM YYYY')
              : item.datetime}
          </Text>
          <Text
            style={{
              color: '#a7a7a7',
              fontSize: 12,
              fontFamily: 'Poppins-Medium',
            }}>
            ₹ {item.order_value}
          </Text>
        </View>
        <View
          style={{
            justifyContent: 'center',
            height: hp(3),
            width: hp(8),
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor:
              item?.status === 'A' || item?.status === 'D'
                ? COLORS.lightGreenBg
                : COLORS.lightRedBg,
            borderRadius: 10,
            marginLeft: 'auto',
          }}>
          <Text
            style={[
              styles.companyName,
              {
                color:
                  item?.status === 'A' || item?.status === 'D'
                    ? COLORS.green
                    : COLORS.red,
                fontSize: 10,
              },
            ]}>
            {item?.status === 'P'
              ? 'Pending'
              : item?.status === 'A'
              ? 'Approved'
              : item?.status === 'C'
              ? 'Cancelled'
              : item?.status === 'D'
              ? 'Delivered'
              : 'N/A'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  const {
    isPending: isUpdateCompanyLocation,
    mutate: UpdateCompanyLocationMutate,
  } = useMutation({
    mutationFn: () =>
      apiCallAdmin(
        '/UpdateCompLatLng',
        {
          lat: location?.latitude,
          lng: location.longitude,
          client_id: companyId,
        },
        token,
      ),
    onSuccess: res => {
      Toast.show({
        type: 'success',
        text1: res.data.message,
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
        text1: errMsg,
      });
    },
  });

  const filteredOrders =
    orderStatus === 'ALL'
      ? orderData
      : orderData.filter(item => item.status?.toUpperCase() === orderFlag);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`${company}`}
        isHome={true}
        isTask={true}
        isCompanyDetails={true}
        isCompanyAddress={companyDetails}
      />

      <View style={styles.tabContainer}>
        {['Leads', 'Contacts', 'Orders', 'Locations'].map(item => (
          <TouchableOpacity
            key={item}
            style={[styles.tabItem, activeTab === item && styles.activeTabItem]}
            onPress={() => setActiveTab(item)}>
            <Text
              style={[
                styles.tabText,
                activeTab === item && styles.activeTabText,
              ]}>
              {item}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {activeTab === 'Leads' && (
        <View style={{flex: 1}}>
          <View style={[styles.searchContainer, {marginHorizontal: hp(1.5)}]}>
            <TextInput
              style={styles.searchInputConainer}
              placeholder="search Leads..."
              placeholderTextColor={COLORS.subTitle}
              value={searchText}
              onChangeText={setSearchText}
            />
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.searchfillterContainer}>
              <Feather name="search" size={16} color={COLORS.subTitle} />
            </TouchableOpacity>
          </View>
          {isPending && leadList.length === 0 ? (
            <Loader isLoading={isPending} />
          ) : !isPending && leadList?.length === 0 ? (
            <NoData title={'No Data Here'} subTitle={'No Leads Here'} />
          ) : (
            <FlatList
              style={{flex: 1}}
              data={leadList}
              keyExtractor={item => item.id.toString()}
              renderItem={renderItemLeads}
              contentContainerStyle={{padding: 10}}
              onEndReached={() => {
                if (hasNextPage && !isFetchingNextPage) {
                  fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.9}
              ListFooterComponent={
                isFetchingNextPage && <ActivityIndicator style={{margin: 20}} />
              }
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[COLORS.primaryColor]}
                />
              }
            />
          )}
        </View>
      )}

      {activeTab === 'Leads' && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            if (AccountType === 'A') {
              navigation.navigate('AddAdminLeads');
            } else {
              navigation.navigate('AddLeads');
            }
          }}
          style={[
            styles.addBtn,
            {
              height: 60,
              width: 60,
              borderRadius: 30,
              justifyContent: 'center',
              alignItems: 'center',
              position: 'absolute',
              alignSelf: 'center',
              bottom: hp(3),
              right: hp(3),
              backgroundColor: COLORS.primaryColor,
              flexDirection: 'row',
              gap: 6,
            },
          ]}>
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      )}

      {activeTab === 'Contacts' && (
        <View style={{flex: 1}}>
          <View style={[styles.searchContainer, {marginHorizontal: hp(1.5)}]}>
            <TextInput
              style={styles.searchInputConainer}
              placeholder="search Contacts..."
              placeholderTextColor={COLORS.subTitle}
              value={searchText}
              onChangeText={setSearchText}
            />
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.searchfillterContainer}>
              <Feather name="search" size={16} color={COLORS.subTitle} />
            </TouchableOpacity>
          </View>
          {isPendingContact && contactData.length === 0 ? (
            <Loader isLoading={isPendingContact} />
          ) : !isPendingContact && contactData?.length === 0 ? (
            <NoData title={'No Data Here'} subTitle={'No Contacts Here'} />
          ) : (
            <FlatList
              style={{flex: 1}}
              data={contactData}
              keyExtractor={item => item.id.toString()}
              renderItem={renderItem}
              contentContainerStyle={{padding: 10}}
              onEndReached={() => {
                if (hasNextPageContact) {
                  fetchNextPageContact();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={() =>
                isFetchingNextPageContact ? (
                  <ActivityIndicator size="small" color={COLORS.primaryColor} />
                ) : null
              }
              refreshControl={
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[COLORS.primaryColor]}
                />
              }
            />
          )}
        </View>
      )}

      {activeTab === 'Contacts' && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            if(AccountType === 'A'){
            navigation.navigate('AddAdminContact');
            }else{
             navigation.navigate('AddContact'); 
            }
          }}
          style={[
            styles.addBtn,
            {
              height: 60,
              width: 60,
              borderRadius: 30,
              justifyContent: 'center',
              alignItems: 'center',
              position: 'absolute',
              alignSelf: 'center',
              bottom: hp(3),
              right: hp(3),
              backgroundColor: COLORS.primaryColor,
              flexDirection: 'row',
              gap: 6,
            },
          ]}>
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      )}

      {activeTab === 'Locations' && (
        <View style={styles.mapContainer}>
          <MapView
            style={styles.map}
            initialRegion={{
              latitude: location.latitude,
              longitude: location.longitude,
              latitudeDelta: 0.01,
              longitudeDelta: 0.01,
            }}>
            <Marker
              draggable
              coordinate={location}
              onDragEnd={onDragEnd}
              title="Company Location"
            />
          </MapView>
          <View style={styles.bottomBox}>
            <Text
              style={{
                fontSize: 12,
                color: '#777',
                textAlign: 'center',
                marginBottom: 6,
              }}>
              Tap and hold the pin, then move it to update the location
            </Text>
            <Text style={styles.locationText}>
              Lat: {location?.latitude?.toFixed(6)} • Lng:{' '}
              {location?.longitude?.toFixed(6)}
            </Text>
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.saveBtn}
              onPress={UpdateCompanyLocationMutate}>
              {isUpdateCompanyLocation ? (
                <ActivityIndicator size="small" color="#fff" />
              ) : (
                <Text style={styles.saveText}>Save Location</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      )}

      {activeTab === 'Orders' && (
        <View style={{flex: 1}}>
          <View style={{}}>
            <FlatList
              data={['ALL', 'PENDING', 'APPROVED', 'CANCELLED', 'DELIVERED']}
              renderItem={({item: status}) => (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setOrderStatus(status)}
                  style={[
                    styles.filterBox,
                    orderStatus === status && styles.activeFilterBox,
                  ]}>
                  <Text
                    style={[
                      styles.filterText,
                      orderStatus === status && styles.activeFilterText,
                    ]}>
                    {status}
                  </Text>
                </TouchableOpacity>
              )}
              keyExtractor={item => item}
              showsHorizontalScrollIndicator={false}
              horizontal
            />
            <View
              style={[
                styles.searchContainer,
                {marginTop: hp(1), marginHorizontal: hp(1.5)},
              ]}>
              <TextInput
                style={[styles.searchInputConainer, {paddingVertical: hp(0.2)}]}
                placeholder="search Order..."
                placeholderTextColor={COLORS.subTitle}
                value={searchText}
                onChangeText={setSearchText}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.searchfillterContainer}>
                <Feather name="search" size={16} color={COLORS.subTitle} />
              </TouchableOpacity>
            </View>
            {isPendingOrder && orderData.length === 0 ? (
              <View style={{marginTop: hp(1.5)}}>
                <Loader isLoading={isPendingOrder} />
              </View>
            ) : !isPendingOrder && orderData?.length === 0 ? (
              <NoData title={'No Data Here'} subTitle={'No Orders Here'} />
            ) : (
              <FlatList
                data={filteredOrders}
                keyExtractor={item => item.id}
                showsVerticalScrollIndicator={false}
                renderItem={orderRenderItem}
                contentContainerStyle={{padding: 10, paddingBottom: hp(15)}}
                onEndReached={() => {
                  if (hasNextPageOrder && !isFetchingNextPageOrder) {
                    fetchNextPageOrder();
                  }
                }}
                onEndReachedThreshold={0.9}
                ListFooterComponent={
                  isFetchingNextPageOrder && (
                    <ActivityIndicator style={{marginTop: 20}} />
                  )
                }
                ListEmptyComponent={() => {
                  return (
                    <NoData title={'No Data Here'} subTitle={'No Order Here'} />
                  );
                }}
                refreshControl={
                  <RefreshControl
                    refreshing={refreshing}
                    onRefresh={onRefresh}
                    colors={[COLORS.primaryColor]}
                  />
                }
              />
            )}
          </View>
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('AddOrders', {cliendId: companyId});
            }}
            style={[
              styles.addBtn,
              {
                height: 60,
                width: 60,
                borderRadius: 50,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'absolute',
                right: hp(2),
                bottom: hp(4),
                backgroundColor: COLORS.primaryColor,
              },
            ]}>
            <Feather name="plus" size={22} color="#fff" />
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
};

export default ViewCompanyDetails;
