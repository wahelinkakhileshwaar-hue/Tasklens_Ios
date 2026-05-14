import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';
import { BaseURLAdmin } from '../../config';
import useErrorHandler from '../../hooks/useErrorHandler';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { filters } from '../../utilities/DummyData';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import FilterModal from '../../components/Custom/FilterModel';
import { employeeFilters } from '../../utilities/DummyData';
import Octicons from 'react-native-vector-icons/Octicons';
import { NoData } from '../../components/Custom/NoData';
import Loader from '../../components/Custom/Loader';
import { ProfilePicture } from '../../assets/images';
import { textFonts } from '../../utilities/TypoGraphy';
import { useAppSelector } from '../../store/store';
import { useInfiniteQuery } from '@tanstack/react-query';
import Entypo from 'react-native-vector-icons/Entypo';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import MapView, { Marker } from 'react-native-maps';
import { Logo } from '../../assets/images';
import moment from 'moment';
import Toast from 'react-native-toast-message';
import { formatNumber } from '../../utilities/Helpers';

const SearchList = ({ route }) => {
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [empId, setEmpId] = useState('');
  const [modalVisibles, setModalVisibles] = useState(false);
  const [inActiveModalVisibles, setInActiveModalVisibles] = useState(false);
  const [isEmployeeUpdate, setIsEmployeeUpdate] = useState(false);
  const [userStatus, setUserStatus] = useState('');
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [track, setTrack] = useState(true);
  const [viewType, setViewType] = useState('list');
  const [showDatePicker, setShowDatePicker] = useState(false);
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const [refreshing, setRefreshing] = useState(false);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchSearchData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/search?search=${searchText}&check_status=${selectedFilter}&page=${pageParam}`,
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
    data,
    isPending,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['searchListData', searchText, selectedFilter],
    queryFn: fetchSearchData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalCountList;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.searchResults).length;

      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    keepPreviousData: true,
  });
  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const searchListData = data?.pages?.flatMap(page => page.searchResults) || [];
  const countData = data?.pages?.[0] || {};
  const totalEmp = countData?.totalEmp;
  const totalUser = countData?.totalUser;

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (searchText.trim().length > 0 || selectedFilter) {
        refetch();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  useEffect(() => {
    if (isFocused && (searchText.trim().length > 0 || selectedFilter)) {
      refetch();
    }
  }, [selectedFilter, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const employeeUpdateMutate = async () => {
    setIsEmployeeUpdate(true);
    const formData = new FormData();
    if (inActiveModalVisibles) {
      formData.append(
        'status',
        inActiveModalVisibles === true ? (userStatus === 'A' ? 'I' : 'A') : '',
      );
    }
    formData.append('id', empId);
    formData.append('logout', modalVisibles === true ? 'l' : 'l');
    try {
      const response = await axios.post(`${BaseURLAdmin}/empUpdate`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      setInActiveModalVisibles(false);
      setModalVisibles(false);
      setIsEmployeeUpdate(false);
      refetch();
      Toast.show({
        type: 'success',
        text1: `${response?.data?.message}`,
      });
    } catch (error) {
      setInActiveModalVisibles(false);
      setModalVisibles(false);
      setIsEmployeeUpdate(false);
      const responseMsg = error?.response?.data?.message || 'Failed to update';
      Toast.show({
        type: 'error',
        text1: `${responseMsg}`,
      });
    }
  };

  const EmployeeCard = ({ item }) => {
    return (
      <View
        style={{
          backgroundColor: COLORS.white,
          padding: hp(1.5),
          borderRadius: hp(1),
          gap: hp(1),
          elevation: 1,
          marginHorizontal: hp(1.5),
        }}
      >
        <TouchableOpacity
          activeOpacity={0.9}
          style={{
            flexDirection: 'row',
            gap: hp(1),
          }}
        >
          <TouchableOpacity
            activeOpacity={0.5}
            onPress={() => {
              if (item.status === 'A') {
                navigation.navigate('EmployeeProfileDetails', { item });
              }
            }}
            style={{ flexDirection: 'row' }}
          >
            {item.profile_picture ? (
              <Image
                source={{ uri: item.profile_picture }}
                style={{ width: hp(6.5), height: hp(6.5), borderRadius: hp(3) }}
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarText}>{item.emp_name.charAt(0)}</Text>
              </View>
            )}
            <View style={{ marginTop: 'auto', marginLeft: -10 }}>
              {item.status === 'A' ? (
                <Ionicons
                  name="checkmark-circle"
                  size={15}
                  color={COLORS.green}
                />
              ) : (
                <Entypo
                  name="circle-with-cross"
                  size={15}
                  color={COLORS.errorTextColor}
                />
              )}
            </View>
          </TouchableOpacity>
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: hp(0.5),
              }}
            >
              <Text
                style={{
                  fontFamily: 'Poppins-Medium',
                  fontSize: textFonts.xs.fontSize,
                  color: COLORS.black,
                }}
              >
                {item?.emp_name}
              </Text>
            </View>
            {item?.status === 'A' ? (
              <Text
                style={{
                  color: '#000',
                  fontSize: 11,
                  fontFamily: 'Poppins-Medium',
                }}
              >
                Last Seen:{' '}
                {item?.last_time
                  ? moment(item?.last_time).format('DD, MMM, YYYY, hh:mm A')
                  : 'N/A'}
              </Text>
            ) : (
              <Text
                style={{
                  color: COLORS.subTitle,
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Light',
                }}
              >
                In-Active
              </Text>
            )}
            <Text
              style={{
                color: '#757474',
                fontSize: 12,
                fontFamily: 'Poppins-Light',
              }}
            >
              Report To: {item?.manager_name || 'N/A'}
            </Text>
          </View>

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
                  color={COLORS.primaryColor}
                  style={{ paddingBottom: hp(1), paddingLeft: hp(1) }}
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
                {item?.logged_in === 'Y' && (
                  <>
                    <MenuOption
                      onSelect={() => {
                        setEmpId(item?.id);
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
                        Logout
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
                  </>
                )}
                <MenuOption
                  activeOpacity={0.9}
                  onSelect={() => {
                    setEmpId(item?.id);
                    setUserStatus(item?.status);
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
                    {item.status === 'A' ? 'In-Active' : 'Active'}
                  </Text>
                </MenuOption>
              </MenuOptions>
            </Menu>
          </TouchableOpacity>
        </TouchableOpacity>
        {item?.status === 'A' && (
          <>
            <View
              style={{
                borderTopWidth: 1,
                borderTopColor: '#E3E3E3',
                // borderStyle: 'dashed',
                marginVertical: hp(0.8),
              }}
            />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: hp(1),
                flexWrap: 'wrap',
              }}
            >
              <TouchableOpacity
                onPress={() => {
                  if (AccountType !== 'T') {
                    navigation.navigate('AdminTabNavigation', {
                      screen: 'Tasks',
                      params: { item },
                    });
                  } else {
                    navigation.navigate('TabNavigation', {
                      screen: 'Tasks',
                      params: { item },
                    });
                  }
                }}
                activeOpacity={0.9}
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#FFFCF2',
                  paddingHorizontal: hp(1.5),
                  paddingVertical: hp(0.5),
                  borderRadius: 50,
                  borderWidth: 1.5,
                  borderColor: '#FFD021',
                  flexDirection: 'row',
                }}
              >
                <FontAwesome5 name="tasks" size={15} color={'#FFD021'} />
                <Text
                  style={{
                    color: '#FFD021',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                  }}
                >
                  {'  '}
                  {formatNumber(item?.monthlyRecord?.Task)}/
                  {formatNumber(item?.monthlyRecord?.TotalTask)}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  navigation.navigate('EmployeeAttedanceDetails', { item });
                }}
                activeOpacity={0.9}
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#F3FFEB',
                  paddingHorizontal: hp(1.5),
                  paddingVertical: hp(0.5),
                  borderRadius: 50,
                  borderWidth: 1.5,
                  borderColor: '#66E010',
                  flexDirection: 'row',
                }}
              >
                <FontAwesome5 name="user-clock" size={15} color={'#66E010'} />
                <Text
                  style={{
                    color: '#66E010',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                  }}
                >
                  {' '}
                  {item?.monthlyRecord?.TotalAttendance}/
                  {item?.monthlyRecord?.AttendanceDays}
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={() => {
                  if (AccountType === 'T') {
                    navigation.navigate('ViewAction', { item, status: 'AH' });
                  } else {
                    navigation.navigate('ViewAdminAction', {
                      item,
                      status: 'AH',
                    });
                  }
                }}
                activeOpacity={0.9}
                style={{
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: '#F3F2FF',
                  paddingHorizontal: hp(1.5),
                  paddingVertical: hp(0.5),
                  borderRadius: 50,
                  borderWidth: 1.5,
                  borderColor: '#2B25B0',
                  flexDirection: 'row',
                }}
              >
                <FontAwesome name="users" size={15} color={'#2B25B0'} />
                <Text
                  style={{
                    color: '#2B25B0',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                  }}
                >
                  {' '}
                  {formatNumber(item?.monthlyRecord?.Leads)}/
                  {formatNumber(item?.monthlyRecord?.TotalLeads)}
                </Text>
              </TouchableOpacity>
            </View>
          </>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'My Team'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search employees name..."
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={setSearchText}
          onFocus={() => setViewType('list')}
        />
        <TouchableOpacity
          onPress={() => {
            Keyboard.dismiss();
            setShowFilterModal(true);
          }}
          style={styles.filterContainer}
        >
          <Ionicons name="filter" size={14} color={'red'} />
          {(selectedFilter === 'A' || selectedFilter === 'I') && (
            <View style={styles.dotBadge}>
              <Octicons name="dot-fill" size={16} color={'#FFC300'} />
            </View>
          )}
        </TouchableOpacity>
      </View>
      {!isPending && searchListData?.length !== 0 && (
        <>
          {viewType === 'map' && (
            <MapView
              style={{ height: 280 }}
              initialRegion={{
                latitude: 30.482,
                longitude: 76.0222,
                latitudeDelta: 0.05,
                longitudeDelta: 0.05,
              }}
            >
              {searchListData
                .filter(item => item.last_lat && item.last_lng)
                .map(item => (
                  <Marker
                    key={item.id}
                    coordinate={{
                      latitude: parseFloat(item.last_lat),
                      longitude: parseFloat(item.last_lng),
                    }}
                    title={item.emp_name}
                    tracksViewChanges={!track}
                    description={`Last updated: ${
                      moment(item.last_time).format('DD MMM, YYYY,HH:mm A') ||
                      'N/A'
                    }`}
                  >
                    {/* <Image
                      source={{uri: item.image}}
                      style={styles.markerAvatar}
                      onLoad={() => {
                        setTimeout(() => setTrack(true), 200);
                      }}
                    /> */}
                  </Marker>
                ))}
            </MapView>
          )}

          <View style={styles.toggleBar}>
            <TouchableOpacity
              onPress={() => setViewType(viewType === 'list' ? 'map' : 'list')}
              style={styles.toggleBtn}
            >
              <Text style={styles.toggleText}>
                {viewType === 'list' ? 'Map View' : 'List View'}
              </Text>
              <Ionicons
                name={viewType === 'list' ? 'map' : 'list'}
                size={18}
                color="#575757"
                style={{ marginLeft: 6 }}
              />
            </TouchableOpacity>
          </View>
        </>
      )}

      {!isPending && searchListData?.length === 0 ? (
        <NoData
          title={'No Employee Found'}
          subTitle={'Here no Employee History'}
        />
      ) : null}

      <View style={{ marginTop: hp(2) }}>
        {isPending && searchListData?.length === 0 ? (
          <>
            <Loader isLoading={isPending} />
          </>
        ) : (
          <FlatList
            data={searchListData}
            keyExtractor={item => item?.id?.toString()}
            renderItem={({ item }) => <EmployeeCard item={item} />}
            contentContainerStyle={{
              gap: hp(1.5),
              paddingBottom: viewType === 'map' ? hp(60) : hp(25),
            }}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={() =>
              isPending || isRefetching ? (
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
      {showFilterModal && (
        <FilterModal
          data={employeeFilters}
          visible={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          onSelect={value => {
            setSelectedFilter(value.value);
          }}
        />
      )}

      {!isPending && (
        <TouchableOpacity
          style={{
            gap: hp(0.3),
            height: hp(8),
            width: hp(8),
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'row',
            borderRadius: hp(5),
            paddingVertical: hp(1),
            paddingHorizontal: hp(2),
            position: 'absolute',
            // top: 0,
            bottom: 35,
            right: totalUser === totalEmp ? 12 : 12,
            backgroundColor: COLORS.primaryColor,
          }}
          activeOpacity={0.9}
          onPress={() => {
            navigation.navigate('AddEmployee');
          }}
        >
          <Feather
            name="plus"
            size={22}
            color={totalUser === totalEmp ? COLORS.white : COLORS.white}
          />
          {/* <Text
            style={{
              fontFamily: 'Poppins-SemiBold',
              fontSize: textFonts.xs.fontSize,
              color:
                totalUser === totalEmp ? COLORS.errorTextColor : COLORS.white,
            }}>
            Add Staff
          </Text> */}
        </TouchableOpacity>
      )}

      {modalVisibles && (
        <ConfirmationModal
          visible={modalVisibles}
          title="Confirm Logout"
          subtitle="Are you sure you want to Logout?"
          confirmText="Logout"
          cancelText="Cancel"
          onConfirm={() => {
            employeeUpdateMutate({});
          }}
          onCancel={() => {
            setEmpId('');
            setModalVisibles(false);
          }}
          isLoading={isEmployeeUpdate}
        />
      )}

      {inActiveModalVisibles && (
        <ConfirmationModal
          visible={inActiveModalVisibles}
          title={`Confirm ${userStatus === 'A' ? 'In-Active' : 'Active'}`}
          subtitle={`Are you sure you want to ${
            userStatus === 'A' ? 'In-Active' : 'Active'
          } this user?`}
          confirmText={userStatus === 'A' ? 'In-Active' : 'Active'}
          cancelText="Cancel"
          onConfirm={() => {
            employeeUpdateMutate({});
          }}
          onCancel={() => {
            setEmpId('');
            setInActiveModalVisibles(false);
          }}
          isLoading={isEmployeeUpdate}
        />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  filterContainer: {
    backgroundColor: '#f8f8f8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 20,
    paddingVertical: 16,
    position: 'absolute',
    right: 12,
    bottom: 2,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: hp(2),
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  searchInput: {
    flex: 1,
    paddingVertical: hp(1.6),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
  },
  filterContainer: {
    padding: hp(1.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  dotBadge: {
    position: 'absolute',
    right: 7,
    top: 7,
  },

  toggleBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 10,
    backgroundColor: '#F5F5F5',
    elevation: 0,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
  },
  toggleText: { fontSize: 14, fontWeight: '600', color: '#1976D2' },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 10,
    marginVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '600', color: '#222' },
  subtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  markerAvatar: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1976D2',
  },
  avatarFallback: {
    width: hp(6),
    height: hp(6),
    borderRadius: hp(3),
    backgroundColor: '#B5B5B5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: hp(2),
    fontWeight: 'bold',
  },
});

export default SearchList;
