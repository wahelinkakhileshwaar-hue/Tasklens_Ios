import React, { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Modal,
  TouchableWithoutFeedback,
  ScrollView,
  ActivityIndicator,
  Text,
  TextInput,
  FlatList,
  RefreshControl,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import Feather from 'react-native-vector-icons/Feather';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { textFonts } from '../../utilities/TypoGraphy';
import { useAppSelector } from '../../store/store';
import LablewithAstrick from '../../components/Custom/LableWithAstrick';
import SelectCustomDropdown from '../../components/Custom/SelectCustomDropdown';
import moment from 'moment';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../config';
import axios from 'axios';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';
import { refresh } from '@react-native-community/netinfo';
import { isPending } from '@reduxjs/toolkit';
import DateTimePicker from '@react-native-community/datetimepicker';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Loader from '../../components/Custom/Loader';
import { NoData } from '../../components/Custom/NoData';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';
import { useIsFocused } from '@react-navigation/native';

const EmployeeVisitTracks = () => {
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const isFocused = useIsFocused();
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [form, setForm] = useState({
    departMent: '',
    pdfLocalPath: '',
    error: '',
    startDate: new Date(),
    endDate: new Date(),
  });
  const [search, setSearch] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentDateField, setCurrentDateField] = useState(null);
  const [selected, setSelected] = useState(null);
  const [searchTask, setSearchTask] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const formateDate = moment(form.startDate).format('YYYY-MM-DD');
  const formateStartDate = moment(form.startDate).format('YYYY-MM-DD');
  const formateEndDate = moment(form.endDate).format('YYYY-MM-DD');

  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      if (currentDateField === 'endDate' && selectedDate < form.startDate) {
        setForm(prev => ({
          ...prev,
          endDate: prev.startDate,
        }));
        Toast.show({
          type: 'error',
          text1: 'End date adjusted to match start date',
        });
      } else {
        setForm(prev => ({
          ...prev,
          [currentDateField]: selectedDate,
        }));
      }
      setShowDatePicker(false);
    } else if (event.type === 'dismissed') {
      setShowDatePicker(false);
    }
  };

  const formatDate = date => {
    if (!date) return '';
    return date.toLocaleDateString();
  };

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    const endpoint =
      AccountType === 'T'
        ? `${BaseURLAdmin}/myTeam?page=${pageParam}&search=${search}`
        : `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${search}`;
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
    totalPages: response.data?.totalCountList ? response.data?.totalCountList : response.data?.limit,
  };
  };

const {
  data,
  isFetchingNextPage,
  fetchNextPage,
  hasNextPage,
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

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const employeeData = data?.pages?.flatMap(page => page.data) || [];

  useEffect(() => {
    if (isFocused) {
      refetchEmployeeData();
    }
  }, [isFocused]);

  const fetchVisitListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/trackReport?page=${pageParam}&empId=${
        selected || ''
      }&search=${searchTask}&fromdt=${formateStartDate}&todt=${formateEndDate}`,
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
    data: trackData,
    isLoading,
    isRefetching,
    fetchNextPage: fetchNextPages,
    hasNextPage: hasNextPages,
    isFetchingNextPage: isFetchingNextPages,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: [
      'Visitdata',
      selected,
      searchTask,
      formateStartDate,
      formateEndDate,
    ],
    queryFn: fetchVisitListData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.totalcompanyList ?? 0;
      const currentPage = lastPage?.page ?? 1;
      const pageSize = lastPage?.pageSize ?? 25;
      const totalPages = Math.ceil(total / pageSize);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });

  const loadMores = () => {
    if (hasNextPages && !isFetchingNextPages) {
      fetchNextPages();
    }
  };

  const VisitData = trackData?.pages?.flatMap(page => page.data) || [];

  const renderItems = data => {
    const item = data?.item;
    return (
      <View
        style={{
          backgroundColor: COLORS.white,
          marginHorizontal: hp(1.5),
          marginBottom: hp(1),
          borderRadius: hp(1),
          padding: hp(1.5),
          elevation: 2,
          shadowColor: '#000',
          shadowOpacity: 0.05,
          shadowOffset: { width: 0, height: 2 },
          shadowRadius: 4,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <MaterialIcons
            name="business"
            size={20}
            color={COLORS.primaryColor}
          />
          <Text
            style={{
              fontSize: 14,
              color: COLORS.black,
              fontFamily: 'Poppins-SemiBold',
              marginLeft: 6,
            }}
          >
            {item.name || 'N/A'}
          </Text>
          <View style={{ marginLeft: 'auto' }}>
            {item.VisitStatus === 1 ? (
              <Text style={{ fontSize: 17 }}>😇</Text>
            ) : (
              <Text style={{ fontSize: 17 }}>😞</Text>
            )}
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginBottom: 6,
          }}
        >
          <FontAwesome5 name="user-alt" size={16} color={COLORS.primaryColor} />
          <Text
            style={{
              fontSize: 13,
              color: COLORS.subTitle,
              marginLeft: 6,
              fontFamily: 'Poppins-Medium',
            }}
          >
            {item.emp_name || 'N/A'}
          </Text>
        </View>
        {item.remarks && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: 6,
            }}
          >
            <FontAwesome5 name="edit" size={16} color={COLORS.primaryColor} />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.subTitle,
                marginLeft: 6,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item.remarks}
            </Text>
          </View>
        )}
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 4,
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Feather name="corner-up-right" size={15} color={COLORS.green} />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.black,
                marginLeft: 4,
              }}
            >
              {item.date_tm
                ? moment(item?.date_tm).format('DD MMM YYYY, hh:mm A')
                : 'NO Time'}
            </Text>
          </View>
          <Text
            style={{
              fontSize: 13,
              color: COLORS.subTitle,
              marginHorizontal: 6,
            }}
          >
            →
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Feather
              name="corner-up-left"
              size={15}
              color={COLORS.errorTextColor}
            />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.black,
                marginLeft: 4,
              }}
            >
              {item.checkout_dt
                ? moment(item?.checkout_dt).format('DD MMM YYYY, hh:mm A')
                : 'NO Time'}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Visit Track'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <TouchableOpacity
        onPress={() => {
          setFilterModalVisible(true);
        }}
        activeOpacity={0.9}
        style={{
          position: 'absolute',
          right: hp(2),
          top: hp(8),
        }}
      >
        <Feather name="filter" size={20} color={COLORS.white} />
      </TouchableOpacity>

      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search employee or company name..."
          placeholderTextColor={COLORS.subTitle}
          value={searchTask}
          onChangeText={setSearchTask}
        />
        <TouchableOpacity activeOpacity={0.9} style={styles.filterContainer}>
          <Feather name="search" size={16} color={COLORS.subTitle} />
        </TouchableOpacity>
      </View>

      {isLoading && <Loader isLoading={isLoading} />}
      {!isLoading && VisitData.length === 0 && (
        <View style={styles.emptyContainer}>
          <NoData title="No Data Here" subTitle="No Visit List" />
        </View>
      )}

      {!isLoading && VisitData.length > 0 && (
        <FlatList
          data={VisitData}
          renderItem={renderItems}
          keyExtractor={item => item?.id?.toString()}
          onEndReached={loadMores}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() =>
            isLoading || isRefetching ? (
              <ActivityIndicator size="small" color={COLORS.primaryColor} />
            ) : null
          }
          contentContainerStyle={{ paddingVertical: hp(1) }}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={[COLORS.primaryColor]}
            />
          }
        />
      )}
      <Modal
        visible={isFilterModalVisible}
        animationType="slide"
        transparent={true}
        // onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setFilterModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(1),
                }}
              >
                <FontAwesome5 name="filter" size={16} color={COLORS.black} />
                <Text
                  style={{
                    color: COLORS.black,
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.sm.fontSize,
                  }}
                >
                  Filter Options
                </Text>
              </View>
              <ScrollView>
                {AccountType !== 'E' && (
                  <View
                    style={{
                      rowGap: hp(0.5),
                      marginTop: hp(1.5),
                    }}
                  >
                    <LablewithAstrick
                      lable={'Employee Name'}
                      isAstrick={false}
                    />
                    <CustomSelectDropdown
                      data={employeeData}
                      selectedValue={selected}
                      onSelect={item => setSelected(item?.id)}
                      placeholder="All Employees"
                      isShift={false}
                      isDepartment={false}
                      onSearch={setSearch}
                      onEndReached={loadMore}
                      loading={isEmployeeDataLoading}
                      search={search}
                      isEmployee={true}
                      isReports={true}
                    />
                  </View>
                )}

                <View style={styles.row}>
                  <View style={{ flex: 1 }}>
                    <LablewithAstrick lable="From Date" isAstrick={false} />
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setCurrentDateField('startDate');
                        setShowDatePicker(true);
                      }}
                      style={styles.timeContainer}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text style={styles.title}>
                        {formatDate(form.startDate)}
                      </Text>
                    </TouchableOpacity>
                  </View>

                  <View style={{ flex: 1 }}>
                    <LablewithAstrick lable="To Date" isAstrick={false} />
                    <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() => {
                        setCurrentDateField('endDate');
                        setShowDatePicker(true);
                      }}
                      style={styles.timeContainer}
                    >
                      <Feather
                        name="calendar"
                        size={18}
                        color={COLORS.placeHolderColor}
                      />
                      <Text style={styles.title}>
                        {formatDate(form.endDate)}
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>

                {showDatePicker && (
                  <DateTimePickerModal
                    mode={'date'}
                    visible={showDatePicker}
                    onClose={() => setShowDatePicker(false)}
                    selectedDate={form[currentDateField] || new Date()}
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                    minimumDate={
                      currentDateField === 'endDate'
                        ? form.startDate
                        : undefined
                    }
                  />
                )}
              </ScrollView>

              <TouchableOpacity
                activeOpacity={0.9}
                style={styles.applyBtn}
                onPress={() => {
                  refetch();
                  setFilterModalVisible(false);
                }}
              >
                {isLoading ? (
                  <ActivityIndicator size={'small'} color={COLORS.white} />
                ) : (
                  <Text style={styles.applyText}>Apply Filter</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 5,
    paddingVertical: 10,
    maxHeight: '80%',
    paddingHorizontal: hp(1.3),
  },
  applyBtn: {
    marginTop: 16,
    padding: 16,
    backgroundColor: COLORS.primaryColor,
    borderRadius: hp(3),
    alignItems: 'center',
    marginBottom: hp(2),
  },
  applyText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    // marginHorizontal: hp(1.5),
    marginTop: hp(1.5),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    paddingVertical: hp(1.3),
    borderRadius: hp(0.8),
    paddingHorizontal: 12,
    gap: hp(1),
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginHorizontal: hp(1),
    marginTop: hp(1.5),
    marginBottom: hp(1),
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
});
export default EmployeeVisitTracks;
