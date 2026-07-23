import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  FlatList,
  Text,
  View,
  StyleSheet,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import AntDesign from 'react-native-vector-icons/AntDesign';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { NoData } from '../../components/Custom/NoData';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAppSelector } from '../../store/store';
import Loader from '../../components/Custom/Loader';
import { BaseURL } from '../../config';
import useErrorHandler from '../../hooks/useErrorHandler';
import axios from 'axios';
import moment from 'moment';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { COLORS } from '../../utilities/Colors';

const Notification = () => {
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const accountType = useAppSelector(state => state.auth.authData?.accountType);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const timeAgo = date => {
    const now = new Date();
    const targetDate = new Date(date);
    const diffInSeconds = Math.floor((now - targetDate) / 1000);

    if (diffInSeconds < 0) {
      return ''; // Future date — don't show anything
    }

    if (diffInSeconds < 60) {
      return `Just now`;
    } else if (diffInSeconds < 3600) {
      const minutes = Math.floor(diffInSeconds / 60);
      return `${minutes} min${minutes > 1 ? 's' : ''} ago`;
    } else if (diffInSeconds < 86400) {
      const hours = Math.floor(diffInSeconds / 3600);
      return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    } else {
      const days = Math.floor(diffInSeconds / 86400);
      return `${days} day${days > 1 ? 's' : ''} ago`;
    }
  };

  const fetchNotificationData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/annouceList?page=${pageParam}`,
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
    isLoading,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['notificationListingData'],
    queryFn: fetchNotificationData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.count?.All;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.list_data).length;

      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
  });

  const errorHandler = useErrorHandler();

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const notificationListingData = data?.pages?.flatMap(page => page.data) || [];

  const onViewRef = useRef(({ changed }) => {
    const updatedList = [...notificationListingData];
    changed.forEach(({ item, isViewable }) => {
      if (isViewable && item.status === 1) {
        const index = updatedList.findIndex(i => i.id === item.id);
        if (index !== -1) {
          updatedList[index].status = 0;
        }
      }
    });
  });
  const viewConfigRef = useRef({ viewAreaCoveragePercentThreshold: 50 });

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.8}
        onPress={() => {
          if (accountType === 'A') {
            navigation.navigate('SearchList');
          } else if (accountType === 'T') {
            switch (item?.title) {
              case 'New Expense Claim':
              case 'New Leave Request':
              case 'Leave Cancelled':
                navigation.navigate('PendingRequestList');
                break;

              case 'New Task Assigned':
              case 'New Event Assigned':
                navigation.navigate('TabNavigation', {
                  screen: 'Tasks',
                });
                break;
              case 'New Lead Assigned':
                navigation.navigate('ViewLeads');
                break;
              default:
                navigation.navigate('TabNavigation', {
                  screen: 'HomeScreen',
                });
                break;
            }
          } else {
            switch (item?.title) {
              case 'Leave Approved':
              case 'Leave Rejected':
                navigation.navigate('LeaveScreen');
                break;
              case 'Expense Approved':
              case 'Expense Rejected':
                navigation.navigate('ReimbursementScreen');
                break;
              case 'New Task Assigned':
              case 'New Reminder':
              case 'New Event Assigned':
                navigation.navigate('TabNavigation', {
                  screen: 'Tasks',
                });
                break;
              case 'New Lead Assigned':
                navigation.navigate('ViewLeads');
                break;
              default:
                navigation.navigate('TabNavigation', {
                  screen: 'HomeScreen',
                });
                break;
            }
          }
        }}
        style={[
          styles.notificationCard,
          item.status === 'a' && styles.unreadBackground,
        ]}
      >
        <View
          style={[
            styles.iconContainer,
            { backgroundColor: item.status === 'a' ? COLORS.white : '#d6f4ff' },
          ]}
        >
          <AntDesign
            name="notification"
            size={20}
            color={COLORS.primaryColor}
          />
        </View>
        <View style={styles.textContainer}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.message}>{item.message}</Text>
          <Text style={styles.time}>{timeAgo(item.datetime)}</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Notifications'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      {(isRefetching || isLoading) && (
        <Loader isLoading={isLoading || isRefetching} />
      )}
      {!isLoading && notificationListingData.length === 0 ? (
        <View>
          <NoData title={'No Data Here'} subTitle={'No notification Here'} />
        </View>
      ) : null}
      {!isLoading && !isRefetching && notificationListingData.length > 0 && (
        <FlatList
          data={notificationListingData}
          renderItem={renderItem}
          keyExtractor={item => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingBottom: hp(5), paddingTop: hp(2) }}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          onViewableItemsChanged={onViewRef.current}
          viewabilityConfig={viewConfigRef.current}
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
    </View>
  );
};

export default Notification;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  notificationCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: hp(1.5),
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginHorizontal: hp(1.5),
  },
  unreadBackground: {
    backgroundColor: '#e7f4ff',
  },
  iconContainer: {
    backgroundColor: '#e7f4ff',
    padding: hp(1.5),
    borderRadius: hp(10),
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: hp(1.5),
  },
  textContainer: {
    flex: 1,
  },
  title: {
    fontSize: hp(2),
    fontWeight: '600',
    color: '#333',
  },
  message: {
    fontSize: hp(1.8),
    color: '#666',
    marginTop: hp(0.5),
  },
  time: {
    fontSize: hp(1.6),
    color: '#999',
    marginTop: hp(0.5),
  },
  separator: {
    height: 0.5,
    backgroundColor: '#ddd',
    marginVertical: hp(1),
    marginHorizontal: hp(2),
  },
});
