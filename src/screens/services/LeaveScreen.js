import React, {useState, useEffect, useCallback} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl
} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';
import Feather from 'react-native-vector-icons/Feather';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import Entypo from 'react-native-vector-icons/Entypo';
import {useAppSelector} from '../../store/store';
import {useQuery} from '@tanstack/react-query';
import {BaseURL} from '../../config';
import useErrorHandler from '../../hooks/useErrorHandler';
import axios from 'axios';
import moment from 'moment';
import {useInfiniteQuery} from '@tanstack/react-query';
import {NoData} from '../../components/Custom/NoData';
import Loader from '../../components/Custom/Loader';
import {CountSkeletion} from '../../components/Custom/SkeletonLoading';
import {useMutation} from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import Toast from 'react-native-toast-message';

const FILTERS = [
  {label: 'All', value: ''},
  {label: 'Pending', value: 'P'},
  {label: 'Approved', value: 'A'},
  {label: 'Rejected', value: 'R'},
];

const LeaveScreen = ({route}) => {
  const [selectedFilter, setSelectedFilter] = useState('');
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const navigation = useNavigation();
  const [page, setPage] = useState(1);
  const [leaveId, setLeaveId] = useState('');
  const [modalVisibles, setModalVisibles] = useState(false);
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
      refetch();
    }
  }, [isFocused]);

  const fetchLeaveData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURL}/appliedLeave?page=${pageParam}&status=${selectedFilter}`,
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
    isLoading,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['leaveListingData', selectedFilter],
    queryFn: fetchLeaveData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.count.All;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.results).length;

      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    keepPreviousData: true,
  });

  const errorHandler = useErrorHandler();

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  // useEffect(() => {
  //   if (isFocused) {
  //     refetch();
  //   }
  // }, [selectedFilter, page, isFocused]);

  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const leaveListingData = data?.pages?.flatMap(page => page.results) || [];
  const leaveListingDataCount = data?.pages?.[0]?.count || {};
  const leaveBalanceCount = data?.pages?.[0]?.leaveBal || {};

  const {isPending: isLeaveCanel, mutate: LeaveCancelMutate} = useMutation({
    mutationFn: () =>
      apiCall(
        '/leaveCancel',
        {
          id: leaveId,
        },
        token,
      ),
    onSuccess: res => {
      refetch();
      setModalVisibles(false);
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
      setModalVisibles(false);
            Toast.show({
        type: 'error',
        text1: `${error.response.data.message}`,
      });
    },
  });

  const renderStatus = status => {
    let color, label;
    switch (status) {
      case 'P':
        color = '#E6B800';
        label = 'Pending';
        break;
      case 'A':
        color = '#28a745';
        label = 'Approved';
        break;
      case 'R':
        color = '#dc3545';
        label = 'Rejected';
        break;
      default:
        color = COLORS.subTitle;
        label = 'Unknown';
    }

    return <Text style={[styles.statusText, {color}]}>{label}</Text>;
  };

  const renderItem = ({item}) => {
    return (
      <View key={item.id} style={styles.card}>
        <View style={styles.row}>
          <Text
            style={[
              styles.value,
              {fontSize: textFonts.sm.fontSize, fontFamily: 'Poppins-SemiBold'},
            ]}>
            {item.leave_type}
          </Text>
          <Text style={styles.value}>
            {item.leave_days == 0.5
              ? 'Half Day'
              : `${Math.floor(item.leave_days)} Days`}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <Text style={[styles.value, {color: COLORS.subTitle,fontSize:12}]}>
            {item.from_dt ? moment(item.from_dt).format('DD MMM YYYY') : 'N/A'}{' '}
            - {item.to_dt ? moment(item.to_dt).format('DD MMM YYYY') : 'N/A'}
          </Text>
        </View>
           {item.user_remark && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
            }}>
            <Text style={[styles.value, {color: COLORS.subTitle,fontSize:12}]}>
              Remarks: {item.user_remark}
            </Text>
          </View>
        )}
        <View
          style={{
            borderBottomWidth: 1,
            borderBottomColor: COLORS.subTitle,
            // borderStyle: 'dashed',
            marginVertical: 10,
          }}
        />
        <View style={styles.infoRow}>
          <View style={styles.infoBlock}>
            {renderStatus(item.leave_status)}
          </View>
          <View style={styles.infoBlock}>
            {(item.leave_status === 'A' || item.leave_status === 'R') && (
              <Text style={styles.value}>
                {item.app_date
                  ? moment(item.app_date).format('DD MMM YYYY')
                  : 'N/A'}
              </Text>
            )}
          </View>
          {item?.leave_status === 'P' && (
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                setLeaveId(item?.id);
                setModalVisibles(true);
              }}
              style={{
                backgroundColor: '#D90909',
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(0.5),
                borderRadius: hp(3),
              }}>
              <Text
                style={{
                  color: COLORS.white,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: 13,
                }}>
                Cancel
              </Text>
            </TouchableOpacity>
          )}
        </View>
        {(item.leave_status === 'A' || item.leave_status === 'R') && (
          <>
            <View
              style={{
                borderBottomWidth: 1,
                borderBottomColor: COLORS.subTitle,
                // borderStyle: 'dashed',
                marginVertical: 10,
              }}
            />
            <Text style={styles.value}>
              Notes:{' '}
              <Text style={styles.label}>{item?.hr_remark || 'N/A'}</Text>
            </Text>
          </>
        )}
      </View>
    );
  };
  return (
    <View style={styles.constainer}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Leaves'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View
        style={[
          styles.checkInContainer,
          {
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          },
        ]}>
        <Text style={[styles.timeTitle]}>Total Leave Balance</Text>
        <Text style={[styles.countShow, {color: '#37d43e'}]}>
          {leaveBalanceCount?.bal || 0}
        </Text>
      </View>

      <View style={styles.filterScroll}>
        {isLoading ? (
          <CountSkeletion />
        ) : (
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{}}>
            <View style={[styles.flexrowContainer, {gap: hp(2)}]}>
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
                      styles.filterContaioner,
                      isSelected && {backgroundColor: COLORS.primaryColor},
                    ]}>
                    <Text
                      style={[
                        styles.textTitle,
                        isSelected && {color: COLORS.white},
                      ]}>
                      {filter.label} {count}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </ScrollView>
        )}
      </View>

      {!isLoading && leaveListingData.length === 0 && (
        <NoData title={'No Data Here'} subTitle={'No Leave Histroy'} />
      )}

      {isLoading && leaveListingData.length === 0 ? (
        <Loader isLoading={isLoading} />
      ) : (
        <FlatList
          data={leaveListingData}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
          ListFooterComponent={() =>
            isLoading || isRefetching ? (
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
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          navigation.navigate('AddLeaveScreen');
        }}
        style={styles.floatingButton}>
        <Feather name="plus" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {modalVisibles && (
        <ConfirmationModal
          visible={modalVisibles}
          title="Confirm Leave"
          subtitle="Are you sure you want to cancel leave?"
          confirmText="Yes"
          cancelText="No"
          isContact={true}
          onConfirm={() => {
            LeaveCancelMutate({});
          }}
          onCancel={() => {
            setLeaveId('');
            setModalVisibles(false);
          }}
          isLoading={isLeaveCanel}
        />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  constainer: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  headerContiner: {
    position: 'absolute',
    top: hp(4),
    paddingLeft: hp(1.5),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  checkInContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(0.8),
    paddingVertical: hp(2),
    paddingHorizontal: hp(2),
    marginHorizontal: hp(1.5),
    marginTop: -hp(1.5),
    rowGap: hp(1.5),
  },
  timeTitle: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  flexrowCenter: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  countTitle: {
    fontFamily: 'Poppins-Light',
    fontSize: textFonts.xs.fontSize,
    color: COLORS.subTitle,
  },
  countShow: {
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.md.fontSize,
    color: COLORS.black,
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
    marginHorizontal: hp(1.5),
    marginVertical: hp(2),
  },
  floatingButton: {
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: hp(2),
    bottom: hp(4),
    backgroundColor: COLORS.primaryColor,
    padding: hp(2.3),
    borderRadius: hp(15),
  },
  card: {
    backgroundColor: COLORS.white,
    padding: 14,
    marginBottom: 12,
    borderRadius: hp(1),
    elevation: 2,
    marginHorizontal: hp(1.5),
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  infoBlock: {
    // flex: 1,
    gap: hp(0.3),
    alignItems: 'center',
  },
  label: {
    fontSize: textFonts.xs.fontSize,
    color: '#888',
    // marginBottom: 4,
  },
  value: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
  },
  statusText: {
    fontWeight: '700',
    fontSize: textFonts.xs.fontSize,
  },
});
export default LeaveScreen;
