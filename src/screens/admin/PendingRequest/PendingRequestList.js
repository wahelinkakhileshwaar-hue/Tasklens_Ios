import React, {useState, useEffect, useCallback} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {COLORS} from '../../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {filterOptions} from '../../../utilities/DummyData';
import FilterModal from '../../../components/Custom/FilterModel';
import {useIsFocused} from '@react-navigation/native';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../../../store/store';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import {BaseURL, BaseURLAdmin} from '../../../config';
import {NoData} from '../../../components/Custom/NoData';
import Loader from '../../../components/Custom/Loader';
import {dummyEmployeeData} from '../../../utilities/DummyData';
import {allFilterOptions} from '../../../utilities/DummyData';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import {styles} from '../AllStyles/styles';
import {EmployeeCard} from '../../../components/EmployeeCard';
import {useInfiniteQuery} from '@tanstack/react-query';
import {textFonts} from '../../../utilities/TypoGraphy';
import {leaveRequests} from '../../../utilities/DummyData';
import RequestCard from '../../../components/RequestCard';
import {expenses} from '../../../utilities/DummyData';
import {useQuery} from '@tanstack/react-query';
import {CountSkeletion} from '../../../components/Custom/SkeletonLoading';

const FILTERS = [
  {label: 'All', value: '', key: 'totalRecords'},
  {label: 'Pending', value: 'P', key: 'PendingCount'},
  {label: 'Approved', value: 'A', key: 'ApprovedCount'},
  {label: 'Rejected', value: 'R', key: 'RejectedCount'},
];

const PendingRequestList = ({route}) => {
  const [activeTab, setActiveTab] = useState('Leave');
  const [activeFilter, setActiveFilter] = useState(null);
  const [dateTimePicker, setDateTimePicker] = useState(new Date());
  const [openSubFilter, setOpenSubFilter] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [searchTextExpenses, setSearchTextExpenses] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  let debounceTimer;
  let expensesDebounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const dateTimeFormate = moment(dateTimePicker).format('YYYY-MM-DD');
  const [page, setPage] = useState(1);
  const [refreshing, setRefreshing] = useState(false);

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (activeTab === 'Leave') {
      refetch();
    } else {
      expensesRefetch();
    }
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchLeaveData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/leaveRequest?page=${pageParam}&leave_status=${selectedFilter}&search=${searchText}`,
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
    queryKey: ['leaveListingData', selectedFilter, searchText],
    queryFn: fetchLeaveData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalRecords;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.LeaveData).length;

      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    keepPreviousData: true,
  });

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
    if (isFocused) {
      refetch();
    }
  }, [selectedFilter, page, isFocused]);

  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const leaveListingData = data?.pages?.flatMap(page => page.LeaveData) || [];
  const leaveListingDataCount = data?.pages?.[0] || {};

  const fetchExpensesData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/expensesRequest?page=${pageParam}&exp_status=${selectedFilter}&search=${searchTextExpenses}`,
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
    data: expensesData,
    isPending: isEpensesPending,
    isRefetching: isExpensesRefetching,
    fetchNextPage: expensesfetchNextPage,
    hasNextPage: expenseshasNextPage,
    isFetchingNextPage: isFetchingExpensesNextPage,
    refetch: expensesRefetch,
    isError: isExpensesError,
    error: expensesError,
  } = useInfiniteQuery({
    queryKey: ['expensesListingData', selectedFilter, searchTextExpenses],
    queryFn: fetchExpensesData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalRecords;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.expensData).length;

      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    keepPreviousData: true,
  });

  useEffect(() => {
    if (expensesError && isFocused) {
      errorHandler(expensesError, 'Error fetching dashboard data', navigation);
    }
  }, [isExpensesError, expensesError, isFocused]);

  useEffect(() => {
    if (expensesDebounceTimer) clearTimeout(expensesDebounceTimer);
    expensesDebounceTimer = setTimeout(() => {
      if (searchTextExpenses.trim().length > 0 || selectedFilter) {
        expensesRefetch();
      }
    }, 500);
    return () => clearTimeout(expensesDebounceTimer);
  }, [searchTextExpenses]);

  useEffect(() => {
    if (isFocused) {
      expensesRefetch();
    }
  }, [selectedFilter, page, isFocused]);

  const expensesLoadMore = () => {
    if (expenseshasNextPage) {
      expensesfetchNextPage();
    }
  };
  const expensesListingData =
    expensesData?.pages?.flatMap(page => page.expensData) || [];
  const expensesListingDataCount = expensesData?.pages?.[0] || {};

  const renderItem = ({item}) => {
    return (
      <RequestCard
        profilePic={item.doc_file}
        employeeName={item.emp_name}
        status={item.leave_status}
        leaveType={item.leave_type}
        fromDate={item.start_date}
        toDate={item.end_date}
        approve_by={item.approve_by}
        rejected_by={item.reject_by}
          days={item.days}
        reason={item.user_remark}
        role={moment(item.apply_date).format("DD, MMM, YYYY")}
        onPress={() => navigation.navigate('ConfirmPendingRequest', {item})}
      />
    );
  };

  const renderExpensesItem = ({item}) => {
    return (
      <RequestCard
        profilePic={item.docs}
        employeeName={item.emp_name}
        status={item.status}
        leaveType={item.exp_type}
        fromDate={item.exp_dt}
        toDate={item.toDate}
        amount={item?.exp_amount}
        approve_by={item.approve_by}
        rejected_by={item.reject_by}
        reason={item.remarks}
        role={item.dep_name}
        onPress={() =>
          navigation.navigate('ConfirmExpensesPendingRequest', {item})
        }
        isExpenses={true}
      />
    );
  };

  const LeavePending = data?.pages?.[0]?.PendingCount || 0;
  const ExpensesPending = expensesData?.pages?.[0]?.PendingCount || 0;

  return (
    <View style={[styles.container, {backgroundColor: COLORS.backgroundColor}]}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Request Details'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

         <View style={styles.tabContainer}>
              <TouchableOpacity
                activeOpacity={0.9}
                style={[
                  styles.tabItem,
                  activeTab === 'Leave' && styles.activeTabItem,
                ]}
                onPress={() => setActiveTab('Leave')}>
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'Leave' && styles.activeTabText,
                  ]}>
                  Leave Request
                </Text>
                {LeavePending !== 0 && (
                  <View style={styles.notificationNumber}>
                    <Text style={styles.notificationtext}>{LeavePending}</Text>
                  </View>
                )}
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.9}
                style={[
                  styles.tabItem,
                  activeTab === 'Expenses' && styles.activeTabItem,
                ]}
                onPress={() => {
                    setActiveTab('Expenses');
                }}>
                <Text
                  style={[
                    styles.tabText,
                    activeTab === 'Expenses' && styles.activeTabText,
                  ]}>
                  Expenses Request
                </Text>
                {ExpensesPending !== 0 && (
                  <View style={styles.notificationNumber}>
                    <Text style={styles.notificationtext}>{ExpensesPending}</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>

      <View style={styles.contentContainer}>
        {activeTab === 'Leave' && (
          <>
            <View style={styles.searchBarContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search employees name..."
                placeholderTextColor={COLORS.subTitle}
                value={searchText}
                onChangeText={setSearchText}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.filterContainer}>
                <Feather name="search" size={16} color={COLORS.subTitle} />
              </TouchableOpacity>
            </View>
            <View style={styless.filterScroll}>
              {isPending ? (
                <CountSkeletion />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{}}>
                  <View style={[styless.flexrowContainer, {gap: hp(2)}]}>
                    {FILTERS.map(filter => {
                      const isSelected = selectedFilter === filter.value;
                      const count = leaveListingDataCount?.[filter.label] ?? 0;
                      return (
                        <TouchableOpacity
                          key={filter.value}
                          activeOpacity={0.9}
                          onPress={() => {
                            setSelectedFilter(filter.value);
                            setPage(1);
                          }}
                          style={[
                            styless.filterContaioner,
                            isSelected && {
                              backgroundColor: COLORS.primaryColor,
                            },
                          ]}>
                          <Text
                            style={[
                              styless.textTitle,
                              isSelected && {color: COLORS.white},
                            ]}>
                            {filter.label}{' '}
                            {leaveListingDataCount[filter.key] ?? 0}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
            </View>

            {!isPending && leaveListingData?.length === 0 ? (
              <View style={{marginTop: hp(2)}}>
                <NoData
                  title={'No Employee Found'}
                  subTitle={'Here no Employee History'}
                />
              </View>
            ) : null}

            <View style={{marginTop: hp(3)}}>
              {isPending && leaveListingData?.length === 0 ? (
                <>
                  <Loader isLoading={isPending} />
                </>
              ) : (
                <FlatList
                  data={leaveListingData}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderItem}
                  onEndReached={loadMore}
                  showsVerticalScrollIndicator={false}
                  onEndReachedThreshold={0.5}
                  contentContainerStyle={{paddingBottom: hp(10)}}
                  ListFooterComponent={() =>
                    isPending || isRefetching ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.primaryColor}
                      />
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
          </>
        )}

        {activeTab === 'Expenses' && (
          <>
            <View style={styles.searchBarContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search employees name..."
                placeholderTextColor={COLORS.subTitle}
                value={searchTextExpenses}
                onChangeText={setSearchTextExpenses}
                //   autoFocus={true}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.filterContainer}>
                <Feather name="search" size={16} color={COLORS.subTitle} />
              </TouchableOpacity>
            </View>

            <View style={styless.filterScroll}>
              {isPending ? (
                <CountSkeletion />
              ) : (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  contentContainerStyle={{}}>
                  <View style={[styless.flexrowContainer, {gap: hp(2)}]}>
                    {FILTERS.map(filter => {
                      const isSelected = selectedFilter === filter.value;
                      const count = leaveListingDataCount?.[filter.label] ?? 0;
                      return (
                        <TouchableOpacity
                          key={filter.value}
                          activeOpacity={0.9}
                          onPress={() => {
                            setSelectedFilter(filter.value);
                            setPage(1);
                          }}
                          style={[
                            styless.filterContaioner,
                            isSelected && {
                              backgroundColor: COLORS.primaryColor,
                            },
                          ]}>
                          <Text
                            style={[
                              styless.textTitle,
                              isSelected && {color: COLORS.white},
                            ]}>
                            {filter.label}{' '}
                            {expensesListingDataCount[filter.key] ?? 0}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                </ScrollView>
              )}
            </View>

            {!isEpensesPending && expensesListingData?.length === 0 ? (
              <View style={{marginTop: hp(2)}}>
                <NoData
                  title={'No Employee Found'}
                  subTitle={'Here no Employee History'}
                />
              </View>
            ) : null}

            <View style={{marginTop: hp(3)}}>
              {isEpensesPending && expensesListingData?.length === 0 ? (
                <>
                  <Loader isLoading={isEpensesPending} />
                </>
              ) : (
                <FlatList
                  data={expensesListingData}
                  keyExtractor={item => item.id.toString()}
                  renderItem={renderExpensesItem}
                  onEndReached={expensesLoadMore}
                  showsVerticalScrollIndicator={false}
                  onEndReachedThreshold={0.5}
                  contentContainerStyle={{paddingBottom: hp(10)}}
                  ListFooterComponent={() =>
                    isEpensesPending || isExpensesRefetching ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.primaryColor}
                      />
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
          </>
        )}
      </View>
    </View>
  );
};
const styless = StyleSheet.create({
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  filterContaioner: {
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(1),
    paddingVertical: hp(1),
    paddingHorizontal: hp(2),
  },
  textTitle: {
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.textFonts,
  },
  filterScroll: {
    marginTop: hp(2),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: textFonts.xs.fontSize,
    color: '#888',
  },
  value: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
  },
});

export default PendingRequestList;
