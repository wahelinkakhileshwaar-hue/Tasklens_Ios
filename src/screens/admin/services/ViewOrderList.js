import {
  StyleSheet,
  View,
  FlatList,
  TouchableOpacity,
  TextInput,
  Text,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import React, { useState, useEffect, useCallback } from 'react';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../../config';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { styles } from '../../admin/services/ViewCompanyDetailStyles';
import { useAppSelector } from '../../../store/store';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Loader from '../../../components/Custom/Loader';
import { NoData } from '../../../components/Custom/NoData';
import moment from 'moment';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import DateTimePicker from '@react-native-community/datetimepicker';

const ViewOrderList = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [orderStatus, setOrderStatus] = useState('ALL');
  const [refreshing, setRefreshing] = useState(false);
  const [fromDate, setFromDate] = useState(new Date());
  const [toDate, setToDate] = useState(new Date());
  const [showFromPicker, setShowFromPicker] = useState(false);
  const [showToPicker, setShowToPicker] = useState(false);
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetchOrder();
    wait(2000).then(() => setRefreshing(false));
  }, []);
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
  const fetchOrderData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/compOrderList?page=${pageParam}&search=${searchText.trim()}&client_id=${''}&orderStatus=${orderFlag}&from_date=${
        fromDate ? moment(fromDate).format('YYYY-MM-DD') : ''
      }&to_date=${toDate ? moment(toDate).format('YYYY-MM-DD') : ''}`,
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
    isError,
    error,
    isPending: isPendingOrder,
  } = useInfiniteQuery({
    queryKey: ['orderData', searchText.trim(), orderFlag, fromDate, toDate],
    queryFn: fetchOrderData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      refetchOrder();
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  useEffect(() => {
    if (isFocused) {
      refetchOrder();
    }
  }, [isFocused]);

  const orderData = orderList?.pages.flatMap(page => page.data) || [];

  const filteredOrders =
    orderStatus === 'ALL'
      ? orderData
      : orderData.filter(item => item.status?.toUpperCase() === orderFlag);

  const orderRenderItem = ({ item }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.orderCard}
        onPress={() => {
          navigation.navigate('ViewOrderShow', { item });
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <FontAwesome5 name="building" size={16} color={COLORS.black} />
            <Text
              style={{
                color: '#000',
                fontSize: 12,
                fontFamily: 'Poppins-Bold',
              }}
            >
              {item.client_name}
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: hp(1.2),
            }}
          >
            <Text style={styles.orderTitle}>Order #{item.id}</Text>
          </View>
          <Text
            style={{
              color: '#000',
              fontSize: 13,
              fontFamily: 'Poppins-SemiBold',
            }}
          >
            No Item: {item.tot_items}
          </Text>
        </View>
        <View style={styles.divider} />
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Text
            style={{
              color: '#a7a7a7',
              fontSize: 12,
              fontFamily: 'Poppins-Medium',
            }}
          >
            {item.datetime
              ? moment(item.datetime).format('DD MMM YYYY')
              : item.datetime}
          </Text>
          <Text
            style={{
              color: '#a7a7a7',
              fontSize: 12,
              fontFamily: 'Poppins-Medium',
            }}
          >
            ₹ {item.order_value}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
            }}
          >
            <FontAwesome5 name="user" size={13} color={COLORS.subTitle} />
            <Text
              style={{
                color: 'black',
                fontSize: 12,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item?.emp_name}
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
            }}
          >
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
              ]}
            >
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
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Order List'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={{ flex: 1 }}>
        <View style={{}}>
          <FlatList
            data={['ALL', 'PENDING', 'APPROVED', 'CANCELLED', 'DELIVERED']}
            renderItem={({ item: status }) => (
              <TouchableOpacity
                activeOpacity={0.8}
                onPress={() => setOrderStatus(status)}
                style={[
                  styles.filterBox,
                  orderStatus === status && styles.activeFilterBox,
                ]}
              >
                <Text
                  style={[
                    styles.filterText,
                    orderStatus === status && styles.activeFilterText,
                  ]}
                >
                  {status}
                </Text>
              </TouchableOpacity>
            )}
            keyExtractor={item => item}
            showsHorizontalScrollIndicator={false}
            horizontal
          />

          <View
            style={{
              flexDirection: 'row',
              marginVertical: hp(1),
              marginLeft: hp(1.5),
              gap: hp(1.5),
            }}
          >
            {!showFromPicker && (
              <TouchableOpacity
                onPress={() => setShowFromPicker(true)}
                style={styles.dateContainer}
              >
                <Text
                  style={{
                    color: '#868687',
                    fontFamily: 'Poppins-Medium',
                    fontSize: 11,
                  }}
                >
                  {fromDate
                    ? moment(fromDate).format('DD MMM YYYY')
                    : 'From Date'}
                </Text>
              </TouchableOpacity>
            )}

            {showFromPicker && (
              <DateTimePicker
                value={fromDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowFromPicker(false);
                  if (selectedDate) setFromDate(selectedDate);
                }}
              />
            )}

            {!showToPicker && (
              <TouchableOpacity
                onPress={() => setShowToPicker(true)}
                style={styles.dateContainer}
              >
                <Text
                  style={{
                    color: '#868687',
                    fontFamily: 'Poppins-Medium',
                    fontSize: 11,
                  }}
                >
                  {toDate ? moment(toDate).format('DD MMM YYYY') : 'To Date'}
                </Text>
              </TouchableOpacity>
            )}

            {showToPicker && (
              <DateTimePicker
                value={toDate || new Date()}
                mode="date"
                display="default"
                onChange={(event, selectedDate) => {
                  setShowToPicker(false);
                  if (selectedDate) setToDate(selectedDate);
                }}
              />
            )}
            {(fromDate || toDate) && (
              <TouchableOpacity
                onPress={() => {
                  setFromDate(null);
                  setToDate(null);
                  refetchOrder();
                }}
                style={{
                  justifyContent: 'center',
                  paddingHorizontal: 20,
                  backgroundColor: COLORS.lightRedBg,
                  borderRadius: 50,
                }}
              >
                <Text style={{ color: 'red', fontSize: 12 }}>Clear</Text>
              </TouchableOpacity>
            )}
          </View>

          <View
            style={[
              styles.searchContainer,
              { marginTop: hp(1), marginHorizontal: hp(1.5) },
            ]}
          >
            <TextInput
              style={[styles.searchInputConainer, { paddingVertical: hp(0.2) }]}
              placeholder="search Order..."
              placeholderTextColor={COLORS.subTitle}
              value={searchText}
              onChangeText={setSearchText}
            />
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.searchfillterContainer}
            >
              <Feather name="search" size={16} color={COLORS.subTitle} />
            </TouchableOpacity>
          </View>
          {isPendingOrder && orderData.length === 0 ? (
            <View style={{ marginTop: hp(1.5) }}>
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
              contentContainerStyle={{ padding: 10, paddingBottom: hp(15) }}
              onEndReached={() => {
                if (hasNextPageOrder && !isFetchingNextPageOrder) {
                  fetchNextPageOrder();
                }
              }}
              onEndReachedThreshold={0.9}
              ListFooterComponent={
                isFetchingNextPageOrder && (
                  <ActivityIndicator style={{ marginTop: 20 }} />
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
            navigation.navigate('AddOrders');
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
          ]}
        >
          <Feather name="plus" size={22} color="#fff" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

export default ViewOrderList;
