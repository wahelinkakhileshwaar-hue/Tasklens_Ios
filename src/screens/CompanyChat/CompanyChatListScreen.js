import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
  RefreshControl,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';
import LinearGradient from 'react-native-linear-gradient';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import ContactPickerModal from '../../components/Custom/ContactPickerModal';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../config';
import axios from 'axios';
import { useAppSelector } from '../../store/store';
import { CompanyChat } from '../../components/Custom/SkeletonLoading';
import useErrorHandler from '../../hooks/useErrorHandler';
import { NoData } from '../../components/Custom/NoData';
import { useMutation } from '@tanstack/react-query';
import { apiCallAdmin } from '../../utilities/Helpers';
import moment from 'moment';
import Toast from 'react-native-toast-message';

const CompanyChatScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [activeTab, setActiveTab] = useState('Chats');
  const [searchText, setSearchText] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetchChat();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchEmployeeData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/search?search=${searchText}&page=${pageParam}`,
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
    queryKey: ['searchListData', searchText],
    queryFn: fetchEmployeeData,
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

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (searchText.trim().length > 0) {
        if (activeTab === 'Employees') {
          refetch();
        } else if (activeTab === 'Chats') {
          refetchChat();
        } else {
          refetchTopic();
        }
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  const fetchTopicListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/topicList?search=${searchText}&page=${pageParam}`,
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
    data: topicData,
    isPending: isTopicPEnding,
    isRefetching: isRefetchjingTopic,
    fetchNextPage: fetchNextPageTopic,
    hasNextPage: hasNextPageTopic,
    isFetchingNextPage: isFetchingNextPageTopic,
    refetch: refetchTopic,
    isError: isErrorTopic,
    error: errorTopic,
  } = useInfiniteQuery({
    queryKey: ['topicData', searchText],
    queryFn: fetchTopicListData,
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
  const loadMoreTopic = () => {
    if (hasNextPageTopic) {
      fetchNextPageTopic();
    }
  };
  const topicsList = topicData?.pages?.flatMap(page => page.data) || [];

  const fetchChatListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/chatList?search=${searchText}&page=${pageParam}`,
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
    data: chatData,
    isPending: isChatPending,
    isRefetching: isRefetchjingchat,
    fetchNextPage: fetchNextPageChat,
    hasNextPage: hasNextPageChat,
    isFetchingNextPage: isFetchingNextPageChat,
    refetch: refetchChat,
    isError: isErrorChat,
    error: errorChat,
  } = useInfiniteQuery({
    queryKey: ['chatData', searchText],
    queryFn: fetchChatListData,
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
  const loadMoreChat = () => {
    if (hasNextPageChat) {
      fetchNextPageChat();
    }
  };
  const chatList = chatData?.pages?.flatMap(page => page.data) || [];

  useEffect(() => {
    if (activeTab === 'Chats' && isFocused) {
      refetchChat();
    } else {
      refetch();
    }
  }, [activeTab, isFocused]);

  const renderEmployees = () => (
    <FlatList
      data={searchListData}
      keyExtractor={item => item.id}
      onEndReached={loadMore}
      onEndReachedThreshold={0.5}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={() =>
        isPending || isRefetching ? (
          <ActivityIndicator size="small" color={COLORS.primaryColor} />
        ) : null
      }
      ListEmptyComponent={
        !isPending && !isRefetching ? (
          <NoData title="No Data Here" subTitle="No Contact List Here" />
        ) : null
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            navigation.navigate('ChatScreen', { item, activeTab });
          }}
          style={styles.row}
        >
          {item.profile_picture ? (
            <View
              style={{
                height: 50,
                width: 50,
                borderRadius: 50,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 10,
              }}
            >
              <Image
                source={{ uri: item.profile_picture }}
                style={[styles.avatar, { resizeMode: 'cover' }]}
              />
              <View
                style={[
                  styles.statusDot(item.status),
                  { borderColor: 'white', borderWidth: 3 },
                ]}
              />
            </View>
          ) : (
            <LinearGradient
              colors={['#3a7bd5', '#3a3ed5']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{item.emp_name?.charAt(0)}</Text>
              <View
                style={[
                  styles.statusDot(item.status),
                  { borderColor: 'white', borderWidth: 3 },
                ]}
              />
            </LinearGradient>
          )}
          <View>
            <Text style={styles.name}>{item.emp_name}</Text>
            <Text style={styles.subText}>{item.department_name}</Text>
          </View>
        </TouchableOpacity>
      )}
    />
  );

  const renderChats = () => (
    <FlatList
      data={chatList}
      keyExtractor={item => item.id}
      onEndReached={loadMoreChat}
      onEndReachedThreshold={0.5}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={() =>
        isChatPending || isRefetchjingchat ? (
          <ActivityIndicator size="small" color={COLORS.primaryColor} />
        ) : null
      }
      ListEmptyComponent={
        !isChatPending &&
        chatList.length === 0 && (
          <NoData title={'No Data Here'} subTitle={'No Chats List Here'} />
        )
      }
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          colors={[COLORS.primaryColor]}
        />
      }
      renderItem={({ item }) => (
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => {
            navigation.navigate('ChatScreen', { item, activeTab });
          }}
          style={styles.row}
        >
          {item.profile_picture ? (
            <View
              style={{
                height: 50,
                width: 50,
                borderRadius: 50,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 10,
              }}
            >
              <Image
                source={{ uri: item.profile_picture }}
                style={[styles.avatar, { resizeMode: 'cover' }]}
              />
              <View
                style={[
                  styles.statusDot(item.status),
                  { borderColor: 'white', borderWidth: 3 },
                ]}
              />
            </View>
          ) : (
            <LinearGradient
              colors={['#3a7bd5', '#3a3ed5']}
              style={styles.avatar}
            >
              <Text style={styles.avatarText}>{item.emp_name?.charAt(0)}</Text>
              <View
                style={[
                  styles.statusDot(item.status),
                  { borderColor: 'white', borderWidth: 3 },
                ]}
              />
            </LinearGradient>
          )}
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{item.emp_name}</Text>
            {item.last_msg && (
              <Text style={styles.subText}>{item.last_msg}</Text>
            )}
            {item.last_msg === '' && (
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}
              >
                <Entypo name="camera" size={13} color={COLORS.subTitle} />
                <Text style={{ color: COLORS.subTitle, fontSize: 13 }}>
                  Photo
                </Text>
              </View>
            )}
          </View>
          <Text style={styles.time}>
            {item.last_msg_date
              ? moment(item.last_msg_date).isSame(moment(), 'day')
                ? moment(item.last_msg_date).format('h:mm A')
                : moment(item.last_msg_date).isSame(
                    moment().subtract(1, 'day'),
                    'day',
                  )
                ? 'Yesterday'
                : moment(item.last_msg_date).format('DD/MM/YYYY')
              : ''}
          </Text>
        </TouchableOpacity>
      )}
    />
  );

  const renderTopics = () => (
    <FlatList
      data={topicsList}
      keyExtractor={item => item?.topic_id.toString()}
      onEndReached={loadMoreTopic}
      onEndReachedThreshold={0.5}
      keyboardShouldPersistTaps="handled"
      ListFooterComponent={() =>
        isTopicPEnding || isRefetchjingTopic ? (
          <ActivityIndicator size="small" color={COLORS.primaryColor} />
        ) : null
      }
      ListEmptyComponent={
        !isTopicPEnding && (
          <NoData title={'No Data Here'} subTitle={'No Topices List Here'} />
        )
      }
      renderItem={({ item }) => {
        return (
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              navigation.navigate('ChatScreen', { item, activeTab });
            }}
            style={styles.row}
          >
            <LinearGradient
              colors={['#3a7bd5', '#3a3ed5']}
              style={styles.avatar}
            >
              <MaterialIcons name="groups" size={22} color={COLORS.white} />
            </LinearGradient>
            <View>
              <Text style={styles.name}>{item?.title}</Text>
              <Text style={styles.subText}>{item?.total_members} members</Text>
            </View>
          </TouchableOpacity>
        );
      }}
    />
  );

  const { isPending: isTopicAdd, mutate: topicAddMutate } = useMutation({
    mutationFn: ({ groupName }) =>
      apiCallAdmin(
        '/createTopic',
        {
          title: groupName?.groupName,
          id: groupName?.members,
        },
        token,
      ),
    onSuccess: res => {
      setModalVisible(false);
      refetchTopic();
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
    },
    onError: error => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        'Something went wrong';
      Toast.show({
        type: 'error',
        text1: `${message}`,
      });
    },
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={false}
        isImage={false}
        headerTitle={''}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={styles.headerContiner}>
        <Text style={styles.titles}>Company Chat</Text>
      </View>

      {/* Top Bar tab */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.tabItem,
            activeTab === 'Employees' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSearchText('');
            setActiveTab('Employees');
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Employees' && styles.activeTabText,
            ]}
          >
            Employees
          </Text>
          {/* <View style={styles.notificationNumber}>
            <Text style={styles.notificationtext}>3</Text>
          </View> */}
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.tabItem,
            activeTab === 'Chats' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSearchText('');
            setActiveTab('Chats');
          }}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Chats' && styles.activeTabText,
            ]}
          >
            Chats
          </Text>
          {/* <View style={styles.notificationNumber}>
            <Text style={styles.notificationtext}>3</Text>
          </View> */}
        </TouchableOpacity>
        {/* <TouchableOpacity
          activeOpacity={0.8}
          style={[
            styles.tabItem,
            activeTab === 'Topics' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSearchText('');
            setActiveTab('Topics');
          }}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'Topics' && styles.activeTabText,
            ]}>
            Topics
          </Text>
          <View style={styles.notificationNumber}>
            <Text style={styles.notificationtext}>3</Text>
          </View>
        </TouchableOpacity> */}
      </View>
      {/* Search Employee */}
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search employees name..."
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={text => setSearchText(text)}
        />
      </View>
      {/* {isPending && searchListData.length === 0 && <CompanyChat />} */}

      {activeTab === 'Employees' && (
        <>{isPending ? <CompanyChat /> : renderEmployees()}</>
      )}

      {activeTab === 'Chats' && (
        <>{isChatPending ? <CompanyChat /> : renderChats()}</>
      )}

      {activeTab === 'Topics' && renderTopics()}

      {/* Group Data Button */}
      {activeTab === 'Topics' && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => setModalVisible(true)}
          style={styles.floatingButton}
        >
          <Feather name="plus" size={24} color={COLORS.white} />
        </TouchableOpacity>
      )}
      {/* Component Button Add Group */}
      <ContactPickerModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onConfirm={groupName => {
          topicAddMutate({ groupName });
        }}
        isLoading={isTopicAdd}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F7F7F7' },
  header: { backgroundColor: '#3F51B5', padding: 15 },
  headerTitle: { color: '#fff', fontSize: 18, fontWeight: 'bold' },

  tabContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: '#f2f2f2',
  },
  tab: { paddingVertical: 12 },
  activeTab: { borderBottomWidth: 2, borderBottomColor: '#3F51B5' },
  tabText: { fontSize: 16, fontWeight: '600' },

  search: {
    backgroundColor: '#f2f2f2',
    borderRadius: 8,
    padding: 8,
    margin: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 10,
    backgroundColor: COLORS.white,
    marginHorizontal: hp(1.5),
    marginVertical: hp(0.8),
    borderRadius: hp(1),
    elevation: 4.5,
    shadowColor: '#E6E6E6',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 5.2,
    shadowRadius: 5.5,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 50,
    backgroundColor: '#3F51B5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: textFonts.sm.fontSize,
  },
  name: { fontSize: 16, fontFamily: 'Poppins-SemiBold' },
  subText: { color: '#A3A3A3', fontSize: 12 },
  time: { fontSize: 12, color: 'gray' },
  headerContiner: {
    position: 'absolute',
    top: hp(8),
    paddingLeft: hp(1.5),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5F9FC',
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
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: hp(2),
    marginBottom: hp(1),
    backgroundColor: COLORS.white,
    borderRadius: 30,
  },

  searchInput: {
    flex: 1,
    paddingVertical: hp(1.8),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
  },
  notificationNumber: {
    backgroundColor: '#FA5F79',
    height: 20,
    width: 20,
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: -hp(3),
  },
  notificationtext: { color: 'white', fontSize: 12 },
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

  statusDot: status => ({
    width: 13,
    height: 13,
    borderRadius: 50,
    position: 'absolute',
    right: 1,
    bottom: 1,
    backgroundColor: status === 'A' ? 'green' : status === 'I' ? 'red' : 'gray',
  }),
});

export default CompanyChatScreen;
