import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
  TextInput,
  Keyboard,
  Linking,
  ScrollView,
} from 'react-native';
import React, { useCallback, useEffect, useId, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Entypo from 'react-native-vector-icons/Entypo';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Octicons from 'react-native-vector-icons/Octicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FilterModal from '../../components/Custom/FilterModel';
import moment from 'moment';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import { filters } from '../../utilities/DummyData';
import { openWhatsApp } from '../../utilities/Helpers';
import { openGmail } from '../../utilities/Helpers';
import { getStatusBackgroundColor } from '../../utilities/Helpers';
import { getStatusColor } from '../../utilities/Helpers';
import ErrorHandler from '../../utilities/ErrorHandler';
import useErrorHandler from '../../hooks/useErrorHandler';
import { BaseURL } from '../../config';
import { useQuery } from '@tanstack/react-query';
import { NoData } from '../../components/Custom/NoData';
import Loader from '../../components/Custom/Loader';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { useAppSelector } from '../../store/store';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import { useInfiniteQuery } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import { BaseURLAdmin } from '../../config';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';

const ViewAction = ({ route }) => {
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const isFocused = useIsFocused();
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('');
  const [searchText, setSearchText] = useState('');
  const [selected, setSelected] = useState('');
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState('Due');
  const [dueFilter, setDueFilter] = useState(route?.params?.status);
  let debounceTimer;

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [currentPage, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      setCurrentPage(1);
      refetch();
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  useEffect(() => {
    if (dueFilter === 'AH') {
      setActiveTab('History');
    }
  }, [dueFilter]);

  const fetchActionData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/LeadStatusList?page=${pageParam}&search=${searchText.trim()}&check_status=${selectedFilter}&due_filter=${dueFilter}&empId=${
        selected || ''
      }`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );

    return {
      activities: response.data?.activities ?? [],
      data: response.data?.list_data ?? [],
      nextPage:
        response.data?.list_data?.length === 25 ? pageParam + 1 : undefined,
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
    queryKey: [
      'actionData',
      selectedFilter,
      searchText.trim(),
      dueFilter,
      activeTab,
      selected,
    ],
    queryFn: fetchActionData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const actionList = data?.pages?.flatMap(page => page.data) || [];
  const activities = data?.pages?.[0]?.activities || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    const endpoint = `${BaseURLAdmin}/myTeam?page=${pageParam}&search=${search}`;
    console.log(endpoint, 'endpoint');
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
      totalPages: response.data?.totalPages ? response.data?.totalPages : response.data?.limit,
    };
  };

  const {
    data: EmployeeData,
    isFetchingNextPage: isFetchingNextPageEmployee,
    fetchNextPage: fetchNextPageEmployee,
    hasNextPage: hasNextPageEmployee,
    isLoading: isEmployeeDataLoading,
    refetch: refetchEmployeeData,
  } = useInfiniteQuery({
    queryKey: ['data', search, token],
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => {
      return lastPage.currentPage < lastPage.totalPages
        ? lastPage.currentPage + 1
        : undefined;
    },
  });

  const loadMores = () => {
    if (hasNextPageEmployee && !isFetchingNextPageEmployee) {
      fetchNextPageEmployee();
    }
  };

  const employeeData = EmployeeData?.pages?.flatMap(page => page.data) || [];

  const renderItem = ({ item }) => {
    const openImage = () => {
      if (item.action_img) {
        setViewImage(item?.action_img);
        setModalVisible(true);
      } else {
        Toast.show({
          type: 'error',
          text1: 'No image available',
        });
      }
    };

    const handlePress = () => {
      const now = new Date();
      const scheduledDate = new Date(item?.scheduled_date);
      if (dueFilter === 'AH') {
        if (scheduledDate < now) {
          Toast.show({
            type: 'error',
            text1: 'This action is already completed.',
          });
          return;
        }
      }
      navigation.navigate('AddAction', {
        actionId: item?.action_id,
        id: item?.lead_id,
        leadStatus: item,
        item: item,
      });
    };

    const getScheduleColor = date => {
      if (!date) return COLORS.lightGray;
      const today = moment().startOf('day');
      const scheduleDate = moment(date).startOf('day');
      if (scheduleDate.isBefore(today)) {
        return COLORS.red;
      } else if (scheduleDate.isSame(today)) {
        return COLORS.primaryColor;
      } else {
        return COLORS.green;
      }
    };

    return (
      <TouchableOpacity
        activeOpacity={1}
        onPress={() => {
          handlePress();
        }}
      >
        <View key={item.id} style={styles.card}>
          <View style={{ flexDirection: 'row', gap: 5 }}>
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: 'black',
                  fontFamily: 'Poppins-Bold',
                  fontSize: 14,
                }}
              >
                {item?.leadTitle || 'N/A'}
              </Text>
            </View>
            <View>
              <View style={{ flexDirection: 'row', gap: 1 }}>
                <Text
                  style={[
                    styles.title,
                    {
                      color: getScheduleColor(item?.scheduled_date),
                      fontSize: textFonts.xs.fontSize,
                      fontWeight: '600',
                    },
                  ]}
                >
                  {moment(item.scheduled_date).format('DD MMM, YYYY') || 'NA'}
                </Text>
              </View>
            </View>
          </View>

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
                navigation.navigate('ViewCompanyDetails', {
                  companyId: item.company_id,
                  companyName: item.company_name,
                  companyDetails: item,
                });
              }}
              style={{ flexDirection: 'row', gap: 1 }}
            >
              <Ionicons
                name="business-outline"
                size={16}
                color={COLORS.black}
              />
              <Text
                style={[
                  styles.title,
                  {
                    color: 'black',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: 12,
                    fontWeight: '900',
                  },
                ]}
              >
                {item.company_name || 'NA'}
              </Text>
            </TouchableOpacity>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <FontAwesome name="users" size={12} color={COLORS.subTitle} />
              <Text
                style={[
                  styles.title,
                  {
                    color: '#242424',
                    fontSize: textFonts.xs.fontSize,
                    fontFamily: 'Poppins-Medium',
                  },
                ]}
              >
                {item?.employee ? item.employee.split(' ')[0] : 'NA'}
              </Text>
            </View>
          </View>

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}
          >
            <View style={{ flexDirection: 'row', gap: 1 }}>
              <MaterialIcons
                name="task-alt"
                size={13}
                color={COLORS.subTitle}
              />
              <Text
                style={[
                  styles.title,
                  {
                    color: 'black',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: 13,
                    fontWeight: '700',
                    color: COLORS.subTitle,
                  },
                ]}
              >
                {item.scheduled_type_name || 'NA'}
              </Text>
            </View>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                gap: 2,
                alignItems: 'center',
                paddingHorizontal: 10,
                paddingVertical: 5,
                borderRadius: 30,
                backgroundColor: '#e3f7ff',
              }}
              onPress={() => {
                navigation.navigate('ActionHistory', {
                  Id: item?.lead_id,
                  status: item.status,
                  actionId: item?.action_id,
                  data: item,
                });
              }}
            >
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontSize: 10,
                  fontFamily: 'Poppins-Medium',
                }}
              >
                Lead History
              </Text>
            </TouchableOpacity>
          </View>

          <View
            style={{
              borderWidth: 1,
              borderColor: '#e9e9e9',
              borderStyle: 'dashed',
              marginVertical: 5,
            }}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Text
              style={[
                styles.title,
                {
                  color: '#242424',
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Medium',
                },
              ]}
            >
              {item.outcome || 'N/A'}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.constainer}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'View Action'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {AccountType === 'T' && (
        <TouchableOpacity
          activeOpacity={0.9}
          style={[
            styles.notificationContniners,
            { flexDirection: 'row', alignItems: 'center' },
          ]}
        >
          <CustomSelectDropdown
            data={employeeData}
            selectedValue={selected}
            onSelect={item => setSelected(item.id)}
            placeholder="All Staff"
            isShift={false}
            isDepartment={false}
            onSearch={setSearch}
            onEndReached={loadMores}
            loading={isEmployeeDataLoading}
            search={search}
            isEmployee={true}
            isAdminTask={true}
            setSelectedValue={setSelected}
          />
        </TouchableOpacity>
      )}

      <View style={styles.tabContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[styles.tabItem, activeTab === 'Due' && styles.activeTabItem]}
          onPress={() => {
            setDueFilter('');
            refetch();
            setSearchText('');
            setActiveTab('Due');
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Due' && styles.activeTabText,
            ]}
          >
            Actions Due
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.tabItem,
            activeTab === 'History' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSearchText('');
            setActiveTab('History');
            setDueFilter('AH');
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'History' && styles.activeTabText,
            ]}
          >
            Actions History
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'Due' && (
        <View style={{ marginTop: hp(2.5) }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 10 }}
          >
            <TouchableOpacity
              key={''}
              onPress={() => setDueFilter('')}
              style={{
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(0.5),
                marginRight: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
                backgroundColor:
                  dueFilter === '' ? COLORS.primaryColor : 'white',
              }}
            >
              <Text
                style={{
                  color: dueFilter === '' ? COLORS.white : COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: 11,
                }}
              >
                {'All'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              key={'OD'}
              onPress={() => setDueFilter('OD')}
              style={{
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(0.5),
                marginRight: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
                backgroundColor:
                  dueFilter === 'OD' ? COLORS.primaryColor : 'white',
              }}
            >
              <Text
                style={{
                  color:
                    dueFilter === 'OD' ? COLORS.white : COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: 11,
                }}
              >
                {'Over'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              key={'TD'}
              onPress={() => setDueFilter('TD')}
              style={{
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(0.5),
                marginRight: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
                backgroundColor:
                  dueFilter === 'TD' ? COLORS.primaryColor : 'white',
              }}
            >
              <Text
                style={{
                  color:
                    dueFilter === 'TD' ? COLORS.white : COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: 11,
                }}
              >
                {'Today'}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              key={'UP'}
              onPress={() => setDueFilter('UP')}
              style={{
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(0.5),
                marginRight: 8,
                borderRadius: 20,
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
                backgroundColor:
                  dueFilter === 'UP' ? COLORS.primaryColor : 'white',
              }}
            >
              <Text
                style={{
                  color:
                    dueFilter === 'UP' ? COLORS.white : COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: 11,
                }}
              >
                {'Upcoming'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>
      )}
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by company, Leads Type or Source"
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity
          onPress={() => {
            Keyboard.dismiss();
            if (selectedFilter) {
              setSelectedFilter(false);
              setSelectedFilter('');
            } else {
              setShowFilterModal(true);
            }
          }}
          style={styles.filterContainer}
        >
          <Ionicons name="filter" size={15} color={'red'} />
          {selectedFilter && (
            <View style={{ position: 'absolute', right: 9, top: 7 }}>
              <Octicons name="dot-fill" size={17} color={'#FFC300'} />
            </View>
          )}
        </TouchableOpacity>
      </View>

      {showFilterModal && (
        <FilterModal
          data={activities}
          visible={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          onSelect={value => {
            setSelectedFilter(value.value);
          }}
        />
      )}

      {isPending && actionList.length === 0 ? (
        <Loader isLoading={isPending} />
      ) : !isPending && actionList?.length === 0 ? (
        <NoData title={'No Data Here'} subTitle={'No Action Here'} />
      ) : (
        <FlatList
          data={actionList}
          keyExtractor={item => item?.id?.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 10 }}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.9}
          ListFooterComponent={
            isFetchingNextPage ? (
              <ActivityIndicator style={{ margin: 20 }} />
            ) : null
          }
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
    height: 50,
    width: 50,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    backgroundColor: 'red',
    bottom: 20,
    right: 20,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    elevation: 4,
    marginVertical: 6,
    gap: 8,
  },
  label: {
    color: '#4f4f4f',
    fontWeight: 'bold',
    fontSize: 12,
  },
  title: {
    color: 'gray',
    fontSize: 10,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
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
  searchInput: {
    flex: 1,
    paddingVertical: hp(1.8),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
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
  filterContainer: {
    padding: hp(1.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
  lableData: {
    color: COLORS.subTitle,
    fontSize: hp(1.5),
    fontFamily: 'Poppins-Light',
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
  notificationContniners: {
    paddingHorizontal: hp(1.5),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: hp(0),
    top: hp(6.5),
  },
});
export default ViewAction;
