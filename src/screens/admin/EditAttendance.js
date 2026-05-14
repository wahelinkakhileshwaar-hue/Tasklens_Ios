import React, {useState, useEffect, useCallback} from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  TextInput,
  FlatList,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {COLORS} from '../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {filterOptions} from '../../utilities/DummyData';
import FilterModal from '../../components/Custom/FilterModel';
import {useIsFocused} from '@react-navigation/native';
import useErrorHandler from '../../hooks/useErrorHandler';
import {useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../../store/store';
import Feather from 'react-native-vector-icons/Feather';
import axios from 'axios';
import {BaseURL, BaseURLAdmin} from '../../config';
import {NoData} from '../../components/Custom/NoData';
import Loader from '../../components/Custom/Loader';
import {dummyEmployeeData} from '../../utilities/DummyData';
import {allFilterOptions} from '../../utilities/DummyData';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import {styles} from './AllStyles/styles';
import {EmployeeCard} from '../../components/EmployeeCard';
import {useInfiniteQuery} from '@tanstack/react-query';
import {useMutation} from '@tanstack/react-query';
import {CountSkeletion} from '../../components/Custom/SkeletonLoading';
import MonthPicker from 'react-native-month-year-picker';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';

const EditAttendance = ({route}) => {
  const filterKey = route?.params?.key;
  const [activeTab, setActiveTab] = useState('Today');
  const [activeFilter, setActiveFilter] = useState('');
  const [dateTimePicker, setDateTimePicker] = useState(new Date());
  const dateShow = moment(dateTimePicker).format('YYYY-MM-DD');
  const [openSubFilter, setOpenSubFilter] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [selectedDeparmentFilter, setSelectedDeparmentFilter] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [date, setDate] = useState('');
  const [show, setShow] = useState(false);
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const dateTimeFormate = moment(dateTimePicker).format('YYYY-MM-DD');
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };

  const errorHandler = useErrorHandler();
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
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    if (filterKey) {
      setActiveFilter(filterKey);
    }
  }, [filterKey]);

  const handleFilterPress = key => {
    const nextActiveFilter = activeFilter === key ? null : key;
    setSelectedFilter('');
    setSelectedDeparmentFilter('');
    if (
      nextActiveFilter === 'Departmentcount' ||
      nextActiveFilter === 'shiftcount'
    ) {
      setOpenSubFilter(nextActiveFilter);
    } else {
      setOpenSubFilter(null);
    }
    setActiveFilter(nextActiveFilter);
  };

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      setDateTimePicker(selectedDate);
    }
    setShowDatePicker(false);
  };

  const maxDate = moment();
  const increaseDate = () => {
    const newDate = moment(dateTimePicker).add(1, 'days');
    if (newDate.isAfter(maxDate, 'day')) {
      return;
    }
    setDateTimePicker(newDate.toDate());
  };

  const increaseDateMonthly = () => {
    const newDate = moment(date).add(1, 'month');
    if (newDate.isAfter(maxDate, 'month')) {
      return;
    }
    setDate(newDate.toDate());
  };

  const decreaseDateMonthly = () => {
    const newDate = moment(date).subtract(1, 'month');
    const minDate = moment(dateOfJoin);
    if (newDate.isBefore(minDate, 'month')) {
      return;
    }
    setDate(newDate.toDate());
  };

  const month = date ? moment(date).format('MM') : '';
  const year = date ? moment(date).format('YYYY') : '';

  const fetchLeaveData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/editAttendance?page=${pageParam}&filter=${
        activeFilter || ''
      }&search=${searchText}&date=${dateTimeFormate}&department=${selectedDeparmentFilter}&shift=${selectedFilter}`, //&month=${month}&year=${year}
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
    queryKey: [
      'searchListData',
      activeFilter,
      searchText,
      dateTimeFormate,
      selectedFilter,
      selectedDeparmentFilter,
      date,
    ],
    queryFn: fetchLeaveData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page || 1;
      const totalItems = lastPage.totalCountList;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.totalempList).length;
      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    // keepPreviousData: true,
  });
  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const searchListData = data?.pages?.flatMap(page => page.totalempList) || [];
  const departmentList =
    data?.pages?.flatMap(page => page.DepartmentList) || [];
  const shiftList = data?.pages?.[0]?.shiftList || [];

  const countData = data?.pages?.[0] || {};
  const dateOfJoin = countData?.doj
    ? moment(countData.doj, 'YYYY-MM-DD').toDate()
    : new Date();
  const decreaseDate = () => {
    const newDate = moment(dateTimePicker).subtract(1, 'days');
    if (newDate.isBefore(dateOfJoin, 'day')) {
      return;
    }
    setDateTimePicker(newDate.toDate());
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(1000).then(() => setRefreshing(false));
  }, []);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Attendance Details'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === 'Today' && styles.activeTabItem,
          ]}
          onPress={() => {
            setDate('');
            setSelectedFilter('');
            setDateTimePicker(new Date());
            setActiveTab('Today');
          }}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'Today' && styles.activeTabText,
            ]}>
            Today Attendance
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === 'Daily' && styles.activeTabItem,
          ]}
          onPress={() => {
            setActiveFilter('');
            setSelectedFilter('');
            setDate('');
            setActiveTab('Daily');
          }}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'Daily' && styles.activeTabText,
            ]}>
            Records Attendance
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === 'Monthly' && styles.activeTabItem,
          ]}
          onPress={() => {
            setDate(new Date());
            setSelectedFilter('');
            setActiveFilter('');
            setActiveTab('Monthly');
          }}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'Monthly' && styles.activeTabText,
            ]}>
            Monthly Attendance
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.contentContainer}>
        {activeTab === 'Today' && (
          <>
            {isPending ? (
              <CountSkeletion />
            ) : (
              <View style={styles.filterRow}>
                {filterOptions.map(item => (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.filterBox,
                      activeFilter === item.key
                        ? styles.activeFilterBox
                        : {
                            backgroundColor: '#f7f7f7',
                            borderWidth: 1,
                            borderColor: '#ededed',
                          },
                    ]}
                    onPress={() => handleFilterPress(item.key)}>
                    <Text
                      style={[
                        styles.filterText,
                        activeFilter === item.key && styles.activeFilterText,
                      ]}>
                      {item.label} {countData[item.key] ?? 0}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {openSubFilter === 'Departmentcount' && (
              <FilterModal
                data={departmentList}
                visible={openSubFilter === 'Departmentcount'}
                onClose={() => setOpenSubFilter(null)}
                onSelect={value => {
                  setSelectedDeparmentFilter(value.id);
                  setSelectedFilter('');
                  setOpenSubFilter(null);
                }}
                isEmployeeFilter={true}
              />
            )}
            {openSubFilter === 'shiftcount' && (
              <FilterModal
                data={shiftList}
                visible={openSubFilter === 'shiftcount'}
                onClose={() => setOpenSubFilter(null)}
                onSelect={value => {
                  setSelectedFilter(value.id);
                  setSelectedDeparmentFilter('');
                  setOpenSubFilter(null);
                }}
                isShiftFilter={true}
              />
            )}

            <View style={styles.searchBarContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search staff name..."
                placeholderTextColor={COLORS.subTitle}
                value={searchText}
                onChangeText={setSearchText}
                //   autoFocus={true}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.filterContainer}>
                <Feather name="search" size={16} color={COLORS.subTitle} />
              </TouchableOpacity>
            </View>

            {!isPending && searchListData?.length === 0 ? (
              <View style={{marginTop: hp(2)}}>
                <NoData
                  title={'No Employee Found'}
                  subTitle={'Here no Employee History'}
                />
              </View>
            ) : null}

            <View style={{marginTop: hp(3)}}>
              {isPending && searchListData?.length === 0 ? (
                <>
                  <Loader isLoading={isPending} />
                </>
              ) : (
                <FlatList
                  data={searchListData}
                  keyExtractor={item => item.id.toString()}
                  renderItem={({item}) => (
                    <EmployeeCard item={item} dateShow={dateShow} />
                  )}
                  onEndReached={loadMore}
                  showsVerticalScrollIndicator={false}
                  onEndReachedThreshold={0.5}
                  contentContainerStyle={{paddingBottom: hp(25), gap: hp(1.5)}}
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

        {activeTab === 'Daily' && (
          <>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: hp(2),
              }}>
              <TouchableOpacity
                onPress={decreaseDate}
                style={styles.sideDatePicker}>
                <Feather name="chevron-left" size={20} color={COLORS.black} />
              </TouchableOpacity>
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  setShowDatePicker(true);
                }}
                style={styles.datePicker}>
                <Feather
                  name="calendar"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
                <Text style={styles.title}>
                  {dateTimePicker
                    ? moment(dateTimePicker).format('DD MMM YYYY')
                    : moment(new Date()).format('DD MMM YYYY')}
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={increaseDate}
                style={styles.sideDatePicker}>
                <Feather name="chevron-right" size={20} color={COLORS.black} />
              </TouchableOpacity>
            </View>
            {isPending ? (
              <CountSkeletion />
            ) : (
              <View style={styles.filterRow}>
                {allFilterOptions.map(item => (
                  <TouchableOpacity
                    key={item.key}
                    style={[
                      styles.filterBox,
                      activeFilter === item.key && styles.activeFilterBox,
                    ]}
                    onPress={() => handleFilterPress(item.key)}>
                    <Text
                      style={[
                        styles.filterText,
                        activeFilter === item.key && styles.activeFilterText,
                      ]}>
                      {item.label} {countData[item.key] ?? 0}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {openSubFilter === 'Departmentcount' && (
              <FilterModal
                data={departmentList}
                visible={openSubFilter === 'Departmentcount'}
                onClose={() => setOpenSubFilter(null)}
                onSelect={value => {
                  setSelectedDeparmentFilter(value.id);
                }}
                isEmployeeFilter={true}
              />
            )}

            {openSubFilter === 'shiftcount' && (
              <FilterModal
                data={shiftList}
                visible={openSubFilter === 'shiftcount'}
                onClose={() => setOpenSubFilter(null)}
                onSelect={value => {
                  setSelectedFilter(value.id);
                }}
                isShiftFilter={true}
              />
            )}

            <View style={styles.searchBarContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search staff name..."
                placeholderTextColor={COLORS.subTitle}
                value={searchText}
                onChangeText={setSearchText}
                //   autoFocus={true}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.filterContainer}>
                <Feather name="search" size={16} color={COLORS.subTitle} />
              </TouchableOpacity>
            </View>

            {!isPending && searchListData?.length === 0 ? (
              <View style={{marginTop: hp(2)}}>
                <NoData
                  title={'No Employee Found'}
                  subTitle={'Here no Employee History'}
                />
              </View>
            ) : null}

            <View style={{marginTop: hp(3)}}>
              {isPending && searchListData?.length === 0 ? (
                <>
                  <Loader isLoading={isPending} />
                </>
              ) : (
                <FlatList
                  data={searchListData}
                  keyExtractor={item => item.id.toString()}
                  renderItem={({item}) => (
                    <EmployeeCard item={item} dateShow={dateShow} />
                  )}
                  onEndReached={loadMore}
                  showsVerticalScrollIndicator={false}
                  onEndReachedThreshold={0.5}
                  contentContainerStyle={{paddingBottom: hp(25), gap: hp(1.5)}}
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

            {showDatePicker && (
             <DateTimePickerModal
                mode={'date'}
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                selectedDate={dateTimePicker || new Date()}
                onChange={handleDateChange}
                  maximumDate={new Date()}
                minimumDate={dateOfJoin}
              />


            )}
          </>
        )}

        {activeTab === 'Monthly' && (
          <View>

            <View style={styles.searchBarContainer}>
              <TextInput
                style={styles.searchInput}
                placeholder="Search staff name..."
                placeholderTextColor={COLORS.subTitle}
                value={searchText}
                onChangeText={setSearchText}
                //   autoFocus={true}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.filterContainer}>
                <Feather name="search" size={16} color={COLORS.subTitle} />
              </TouchableOpacity>
            </View>

            {!isPending && searchListData?.length === 0 ? (
              <View style={{marginTop: hp(2)}}>
                <NoData
                  title={'No Employee Found'}
                  subTitle={'Here no Employee History'}
                />
              </View>
            ) : null}

            <View style={{marginTop: hp(3)}}>
              {isPending && searchListData?.length === 0 ? (
                <>
                  <Loader isLoading={isPending} />
                </>
              ) : (
                <FlatList
                  data={searchListData}
                  keyExtractor={item => item.id.toString()}
                  renderItem={({item}) => (
                    <EmployeeCard
                      item={item}
                      dateShow={dateShow}
                      isMonthly={true}
                    />
                  )}
                  onEndReached={loadMore}
                  showsVerticalScrollIndicator={false}
                  onEndReachedThreshold={0.5}
                  contentContainerStyle={{paddingBottom: hp(25), gap: hp(1.5)}}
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

            {show && (
              <MonthPicker
                onChange={onValueChange}
                value={date}
                minimumDate={dateOfJoin}
                maximumDate={new Date()}
              />
            )}
          </View>
        )}
      </View>
    </View>
  );
};

export default EditAttendance;
