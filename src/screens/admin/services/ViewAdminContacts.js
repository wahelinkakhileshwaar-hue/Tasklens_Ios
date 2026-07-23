import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
  TextInput,
  Linking,
  Modal,
  Image,
  Dimensions,
  Keyboard,
  RefreshControl,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Entypo from 'react-native-vector-icons/Entypo';
import AddContact from './AddAdminContact';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Icon from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import axios from 'axios';
import { apiCallAdmin, openWhatsApp } from '../../../utilities/Helpers';
import { openGmail } from '../../../utilities/Helpers';
import { getStatusBackgroundColor } from '../../../utilities/Helpers';
import { getStatusColor } from '../../../utilities/Helpers';
import ErrorHandler from '../../../utilities/ErrorHandler';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { BaseURL, BaseURLAdmin } from '../../../config';
import { useQuery } from '@tanstack/react-query';
import { NoData } from '../../../components/Custom/NoData';
import Loader from '../../../components/Custom/Loader';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { useAppSelector } from '../../../store/store';
import { statusLabels } from '../../../utilities/Helpers';
import { COLORS } from '../../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import moment from 'moment';
import { useInfiniteQuery } from '@tanstack/react-query';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { textFonts } from '../../../utilities/TypoGraphy';
import ConfirmationModal from '../../../components/Custom/ConfirmationModal';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../../../utilities/Helpers';
import Toast from 'react-native-toast-message';
import { openWebsite } from '../../../utilities/Helpers';
import FloatingActions from '../../../components/Custom/FloatingActions';

const { width, height } = Dimensions.get('window');

const ViewAdminContacts = () => {
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [contactId, setcontactId] = useState('');
  const [companyId, setCompanyId] = useState('');
  const [isCompanyModalVisibles, setIsCompanyModalVisibles] = useState(false);
  const [currentPageCompany, setCurrentPageCompany] = useState(1);
  const [activeTab, setActiveTab] = useState('Contacts');
  const [hasMoreCompany, setHasMoreCompany] = useState(false);
  const [empId, setEmpId] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [modalVisibles, setModalVisibles] = useState(false);
  const [inActiveModalVisibles, setInActiveModalVisibles] = useState(false);
  const isFocused = useIsFocused();
  const [currentPage, setCurrentPage] = useState(1);
  const [contactList, setContactList] = useState([]);
  const [hasMore, setHasMore] = useState(false);
  const [viewImage, setViewImage] = useState('');
  const userId = useAppSelector(state => state.auth.authData?.userId);
  const [searchText, setSearchText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [range, setRange] = useState({
    startDate: new Date(),
    endDate: new Date(),
  });
  let debounceTimer;
  const [refreshing, setRefreshing] = useState(false);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  useEffect(() => {
    if (isFocused) {
      if (activeTab === 'Contacts') {
        refetch();
      } else {
        refetchCompany();
      }
    }
  }, [currentPage, isFocused, currentPageCompany]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (activeTab === 'Contacts') {
        setCurrentPage(1);
        refetch();
      } else {
        setCurrentPageCompany(1);
        refetchCompany();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  const fetchContactsData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/contactList?page=${pageParam}&search=${searchText.trim()}`,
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
    queryKey: ['contactData', searchText.trim()],
    queryFn: fetchContactsData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const contactData = data?.pages.flatMap(page => page.data) || [];

  const onEndReachedCompany = () => {
    if (!hasMoreCompany || isPendingCompany) return;
    setCurrentPageCompany(prev => prev + 1);
  };
  const fetchCompanyData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/crmCompanyList?page=${pageParam}&search=${searchText.trim()}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );
    return {
      data: response.data.data,
      nextPage: response.data.data.length > 0 ? pageParam + 1 : undefined,
    };
  };
  const {
    data: companyList,
    fetchNextPage: fetchNextCompanyList,
    hasNextPage: hasNextPageCompany,
    isFetchingNextPage: isFetchingNextPageCompany,
    isFetching: isFetchingCompany,
    refetch: refetchCompany,
    isError: isErrorCompany,
    error: errorCompany,
    isPending: isPendingCompany,
  } = useInfiniteQuery({
    queryKey: ['companyData', searchText.trim()],
    queryFn: fetchCompanyData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });
  const companyData = companyList?.pages.flatMap(page => page.data) || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const handleConfirm = () => {
    if (range.startDate || range.endDate) {
      setShowDatePicker(false);
    } else {
      Toast.show({
        type: 'error',
        text1: 'Please select both start and end date',
      });
    }
  };

  const { isPending: iscontactUpdate, mutate: ContactUpdateMutate } =
    useMutation({
      mutationFn: () =>
        apiCall(
          '/contactUpdate',
          {
            contactId: contactId,
            type: inActiveModalVisibles === true ? 'I' : 'D',
            id: empId,
          },
          token,
        ),
      onSuccess: res => {
        setInActiveModalVisibles(false);
        setModalVisibles(false);
        refetch();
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
        setInActiveModalVisibles(false);
        setModalVisibles(false);
        Toast.show({
          type: 'error',
          text1: `${errMsg}`,
        });
      },
    });

  const { isPending: isCompanyDelete, mutate: CompanyDeleteMutate } =
    useMutation({
      mutationFn: () =>
        apiCallAdmin(
          '/deletecrmCompany',
          {
            id: companyId,
          },
          token,
        ),
      onSuccess: res => {
        setIsCompanyModalVisibles(false);
        refetchCompany();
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
        setIsCompanyModalVisibles(false);
        Toast.show({
          type: 'error',
          text1: `${errMsg}`,
        });
      },
    });

  const renderItem = useCallback(({ item }) => {
    const openWebsite = url => {
      if (url && url.startsWith('http')) {
        Linking.openURL(url);
      } else if (url) {
        Linking.openURL('http://' + url);
      } else {
      }
    };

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
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            {item?.image ? (
              <Image
                source={{ uri: item?.image }}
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
          {/* {item?.assigned_by === userId && ( */}
          <TouchableOpacity activeOpacity={0.9}>
            <Menu>
              <MenuTrigger
                customStyles={{
                  TriggerTouchableComponent: TouchableOpacity,
                  triggerTouchable: { activeOpacity: 1 },
                }}
              >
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
                }}
              >
                <MenuOption
                  onSelect={() => {
                    setEmpId(item?.assigned_by);
                    setcontactId(item.id);
                    setModalVisibles(true);
                  }}
                >
                  <Text
                    style={{
                      color: 'red',
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: textFonts.sm.fontSize,
                    }}
                  >
                    Delete
                  </Text>
                </MenuOption>
                <View
                  style={{
                    borderBottomWidth: 1,
                    // borderStyle: 'dashed',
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
                  }}
                >
                  <Text
                    style={{
                      color: COLORS.subTitle,
                      padding: 10,
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: textFonts.sm.fontSize,
                      paddingHorizontal: 10,
                      paddingVertical: 5,
                    }}
                  >
                    In-Active
                  </Text>
                </MenuOption>
              </MenuOptions>
            </Menu>
          </TouchableOpacity>
          {/* )} */}
        </View>


        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            navigation.navigate('ViewCompanyDetails', {
              companyId: item.companyId,
              companyName: item.company_name,
              companyDetails: item,
            });
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <FontAwesome5 name="building" size={16} color={COLORS.subTitle} />
            <Text
              style={{
                fontSize: 14,
                color: COLORS.black,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item.company_name || 'N/A'}
            </Text>
          </View>
        </TouchableOpacity>


        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
          <Entypo name="location" size={16} color={COLORS.subTitle} />
          <Text
            style={{
              fontSize: 14,
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
            }}
          >
            {item.address || ''}
          </Text>
        </View>
        <Text
          style={{
            fontSize: 14,
            color: COLORS.black,
            fontFamily: 'Poppins-Medium',
          }}
        >
          {item?.emp_name || 'N/A'}(
          {item?.assigned_by === userId ? 'Admin' : 'Employee'})
        </Text>

        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            // borderStyle: 'dashed',
            marginVertical: 5,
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
                }}
              >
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
                }}
              >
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
                  shadowColor: '#000',
                  shadowOffset: {
                    width: 0,
                    height: 2,
                  },
                  shadowOpacity: 0.25,
                  shadowRadius: 3.84,
                }}
              >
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
            }}
          >
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AddAdminContact', {
                  contactId: item?.id,
                  formData: item,
                })
              }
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
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 3,
              }}
            >
              <Feather name="edit-2" size={14} color="#656565" />
              <Text>Edit</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AddAdminLeads', {
                  contactName: item.cont_name,
                  contactId: item.id,
                  contactName: item.company_name,
                })
              }
              style={{
                backgroundColor: '#fff',
                borderRadius: 20,
                justifyContent: 'center',
                alignItems: 'center',
                elevation: 2,
                flexDirection: 'row',
                paddingHorizontal: hp(1),
                paddingVertical: hp(1),
                shadowColor: '#000',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 3,
              }}
            >
              <Ionicons name="add" size={16} color="#656565" />
              <Text>Lead</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  });

  const renderItemCompany = ({ item }) => {
    return (
      <View style={styles.card}>
        {/* Header */}
        <View style={styles.headerRow}>
          <View style={styles.nameRow}>
            <Feather name="briefcase" size={18} color={COLORS.primary} />
            <Text style={styles.companyName}>{item?.name || 'N/A'}</Text>
          </View>
          {/* Menu */}
          <Menu>
            <MenuTrigger>
              <Entypo
                name="dots-three-vertical"
                size={16}
                color={COLORS.subTitle}
              />
            </MenuTrigger>
            <MenuOptions style={styles.menuBox}>
              <MenuOption
                onSelect={() => {
                  setCompanyId(item?.id);
                  setIsCompanyModalVisibles(true);
                }}
              >
                <Text style={styles.deleteText}>Delete</Text>
              </MenuOption>
            </MenuOptions>
          </Menu>
        </View>
        {/* Location (Required) */}
        <View style={styles.infoRow}>
          <Entypo name="location-pin" size={16} color={COLORS.subTitle} />
          <Text style={styles.infoText}>
            {item?.city_name || ''},{item?.state_name || ''},
            {item?.country_name || ''}
          </Text>
        </View>
        {/* Street */}
        {item?.address && (
          <View style={styles.infoRow}>
            <Ionicons name="home-outline" size={16} color={COLORS.subTitle} />
            <Text style={styles.infoText}>{item.address}</Text>
          </View>
        )}
        {/* Description */}
        {item?.description && (
          <View style={styles.infoRow}>
            <Ionicons
              name="document-text-outline"
              size={16}
              color={COLORS.subTitle}
            />
            <Text numberOfLines={2} style={styles.infoText}>
              {item.description}
            </Text>
          </View>
        )}
        {/* Divider */}
        <View style={styles.divider} />
        {/* Contact Row */}
        <View style={styles.bottomRow}>
          {/* Left Actions */}
          <View style={styles.actionRow}>
            {item?.phone && (
              <TouchableOpacity
                onPress={() => openDialer(item.phone)}
                style={styles.callBtn}
              >
                <Icon name="phone" size={14} color="#fff" />
              </TouchableOpacity>
            )}
            {item?.email && (
              <TouchableOpacity
                onPress={() => openGmail(item.email)}
                style={styles.mailBtn}
              >
                <Icon name="envelope" size={14} color="#ff5b3b" />
              </TouchableOpacity>
            )}
            {item?.website && (
              <TouchableOpacity
                onPress={() => openWebsite(item.website)}
                style={styles.webBtn}
              >
                <Ionicons name="globe-outline" size={15} color="#0066cc" />
              </TouchableOpacity>
            )}
          </View>
          {/* Right Buttons */}
          <View style={styles.actionRow}>
            {/* Edit */}
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AddCompanyLeads', {
                  isCompanyList: true,
                  formData: item,
                })
              }
              style={styles.editBtn}
            >
              <Feather name="edit-2" size={13} color="#555" />
              <Text style={styles.btnText}>Edit</Text>
            </TouchableOpacity>
            {/* Lead */}
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('ViewCompanyDetails', {
                  companyId: item.id,
                  companyName: item.name,
                  companyDetails: item,
                })
              }
              style={styles.leadBtn}
            >
              <Icon name="building" size={12} color="#555" />
              <Text style={styles.btnText}>View</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.constainer}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Contacts  & Company'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <View style={styles.tabContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.tabItem,
            activeTab === 'Contacts' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSearchText('');
            setActiveTab('Contacts');
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Contacts' && styles.activeTabText,
            ]}
          >
            Contacts
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.tabItem,
            activeTab === 'Company' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSearchText('');
            setActiveTab('Company');
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Company' && styles.activeTabText,
            ]}
          >
            Company
          </Text>
        </TouchableOpacity>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Search by company, contact, or mobile..."
        placeholderTextColor={COLORS.subTitle}
        value={searchText}
        onChangeText={setSearchText}
      />
      {activeTab === 'Contacts' && (
        <>
          {isPending && contactData.length === 0 ? (
            <Loader isLoading={isPending} />
          ) : !isPending && contactData?.length === 0 ? (
            <NoData title={'No Data Here'} subTitle={'No Contacts Here'} />
          ) : (
            <FlatList
              data={contactData}
              keyExtractor={item => item.id.toString()}
              renderItem={renderItem}
              contentContainerStyle={{ padding: 10 }}
              onEndReached={() => {
                if (hasNextPage) {
                  fetchNextPage();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={() =>
                isFetchingNextPage ? (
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
        </>
      )}

      {activeTab === 'Company' && (
        <>
          {isPendingCompany && companyData.length === 0 ? (
            <Loader isLoading={isPendingCompany} />
          ) : !isPendingCompany && companyData?.length === 0 ? (
            <NoData title={'No Data Here'} subTitle={'No Contacts Here'} />
          ) : (
            <FlatList
              data={companyData}
              keyExtractor={item => item.id.toString()}
              renderItem={renderItemCompany}
              contentContainerStyle={{ padding: 10 }}
              onEndReached={() => {
                if (hasNextPageCompany) {
                  fetchNextCompanyList();
                }
              }}
              onEndReachedThreshold={0.5}
              ListFooterComponent={() =>
                isFetchingNextPageCompany ? (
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
        </>
      )}

       {activeTab === 'Contacts' ? (
        <FloatingActions />
      ) : (
        <TouchableOpacity
          activeOpacity={0.8}
          style={styles.contactButtonContainer}
          onPress={() => {
            if (activeTab === 'Contacts') {
              navigation.navigate('AddAdminContact');
            } else {
              navigation.navigate('AddCompanyLeads', { isCompanyList: true });
            }
          }}
        >
          <Entypo name="plus" size={20} color={'white'} />
        </TouchableOpacity>
      )}

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(0,0,0,0.8)',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <TouchableOpacity
            style={{ position: 'absolute', top: 40, right: 20, zIndex: 1 }}
            onPress={() => setModalVisible(false)}
          >
            <Icon name="times" size={30} color="white" />
          </TouchableOpacity>

          <Image
            source={{ uri: viewImage }}
            style={{
              width: width,
              height: height,
              resizeMode: 'contain',
            }}
          />
        </View>
      </Modal>

      {modalVisibles && (
        <ConfirmationModal
          visible={modalVisibles}
          title="Confirm Contact"
          subtitle="Are you sure you want to delete contact?"
          confirmText="Delete"
          cancelText="Cancel"
          isContact={true}
          onConfirm={() => {
            ContactUpdateMutate({});
          }}
          onCancel={() => {
            setEmpId('');
            setcontactId('');
            setModalVisibles(false);
          }}
          isLoading={iscontactUpdate}
        />
      )}

      {inActiveModalVisibles && (
        <ConfirmationModal
          visible={inActiveModalVisibles}
          title="Confirm In-Active"
          subtitle="Are you sure you want to in-active contact?"
          confirmText="In-Active"
          cancelText="Cancel"
          isContact={true}
          onConfirm={() => {
            ContactUpdateMutate({});
          }}
          onCancel={() => {
            setcontactId('');
            setEmpId('');
            setInActiveModalVisibles(false);
          }}
          isLoading={iscontactUpdate}
        />
      )}

      {isCompanyModalVisibles && (
        <ConfirmationModal
          visible={isCompanyModalVisibles}
          title="Confirm Delete"
          subtitle="Are you sure you want to delete company?"
          confirmText="Delete"
          cancelText="Cancel"
          isContact={true}
          onConfirm={() => {
            CompanyDeleteMutate({});
          }}
          onCancel={() => {
            setCompanyId('');
            setIsCompanyModalVisibles(false);
          }}
          isLoading={isCompanyDelete}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  constainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contactButtonContainer: {
    padding: hp(2.5),
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    backgroundColor: COLORS.primaryColor,
    bottom: 20,
    right: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    elevation: 1,
    marginVertical: 6,
    gap: 4,
  },
  label: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    fontSize: 14,
  },
  title: {
    color: COLORS.black,
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  searchInput: {
    backgroundColor: '#fff',
    padding: 14,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  emptyContainer: {
    // flex: 1,
    // justifyContent: 'center',
    // alignItems: 'center',
    // marginTop: 50,
  },
  emptyText: {
    fontSize: 16,
    color: '#000',
    textAlign: 'center',
  },
  leadListingContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'red',
    borderRadius: 6,
    paddingVertical: 6,
    marginTop: 6,
  },
  notificationContniner: {
    height: hp(5.5),
    width: hp(22),
    borderRadius: hp(10),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: hp(2),
    right: hp(1.5),
  },
  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#EDF6FF',
  },
  tab: { paddingVertical: 12 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#3F51B5' },
  tabText: { fontSize: 16, fontWeight: '600' },
  activeTabItem: {
    borderBottomColor: '#3a7bd5',
  },
  tabText: {
    fontSize: 14,
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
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
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  companyName: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.black,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 4,
  },
  infoText: {
    fontSize: 13,
    fontFamily: 'Poppins-Regular',
    color: COLORS.subTitle,
    flex: 1,
  },
  divider: {
    borderBottomWidth: 1,
    borderColor: '#eaeaea',
    marginVertical: 8,
  },
  bottomRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  callBtn: {
    height: 32,
    width: 32,
    backgroundColor: '#25D366',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  mailBtn: {
    height: 32,
    width: 32,
    backgroundColor: '#fff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  webBtn: {
    height: 32,
    width: 32,
    backgroundColor: '#fff',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 2.84,
  },
  leadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#fff',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  btnText: {
    fontSize: 12,
    color: '#555',
    fontFamily: 'Poppins-Medium',
  },
  menuBox: {
    borderRadius: 8,
    paddingVertical: 4,
  },
  deleteText: {
    color: 'red',
    padding: 8,
    fontSize: 13,
  },
  inactiveText: {
    color: COLORS.subTitle,
    padding: 8,
    fontSize: 13,
  },
  menuDivider: {
    borderBottomWidth: 1,
    borderColor: '#ddd',
    marginHorizontal: 6,
  },
});
export default ViewAdminContacts;
