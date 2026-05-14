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
  Modal,
  RefreshControl,
} from 'react-native';
import React, { useCallback, useEffect, useState } from 'react';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Entypo from 'react-native-vector-icons/Entypo';
import AddContact from './AddAdminContact';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Octicons from 'react-native-vector-icons/Octicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FilterModal from '../../../components/Custom/FilterModel';
import Icon from 'react-native-vector-icons/FontAwesome';
import { filterss } from '../../../utilities/Helpers';
import { NoData } from '../../../components/Custom/NoData';
import Loader from '../../../components/Custom/Loader';
import { useQuery } from '@tanstack/react-query';
import { BaseURL, BaseURLAdmin } from '../../../config';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { openWhatsApp } from '../../../utilities/Helpers';
import { openGmail } from '../../../utilities/Helpers';
import { getStatusBackgroundColor } from '../../../utilities/Helpers';
import { getStatusColor } from '../../../utilities/Helpers';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { COLORS } from '../../../utilities/Colors';
import { useAppSelector } from '../../../store/store';
import { textFonts } from '../../../utilities/TypoGraphy';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import moment from 'moment';
import Feather from 'react-native-vector-icons/Feather';
import { useInfiniteQuery } from '@tanstack/react-query';
import Toast from 'react-native-toast-message';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const ViewAdminLeads = ({ route }) => {
  const navigation = useNavigation();
  const FilterKey = route?.params?.key;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const isFocused = useIsFocused();
  const [showActionId, setShowActionId] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [showAction, setShowAction] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState('');
  const [searchText, setSearchText] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);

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
      refetch();
    }
  }, [currentPage, isFocused]);

  useEffect(() => {
    if (FilterKey) {
      setSelectedFilter(FilterKey);
    }
  }, [FilterKey]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      setCurrentPage(1);
      refetch();
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  const fetchLeadsData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/leadList?page=${pageParam}&search=${searchText.trim()}&check_status=${selectedFilter}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );
    return {
      leadStatusList: response.data.leadStatusList,
      data: response.data.list_data,
      nextPage:
        response.data.list_data.length === 25 ? pageParam + 1 : undefined,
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
    queryKey: ['leadsData', selectedFilter, searchText.trim()],
    queryFn: fetchLeadsData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const leadList = data?.pages.flatMap(page => page.data) || [];
  const leadStatusList = data?.pages?.[0]?.leadStatusList || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const renderItem = ({ item }) => {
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
    return (
      <View style={styles.card}>
        <Text
          numberOfLines={2}
          style={{
            color: COLORS.black,
            fontSize: 14,
            fontFamily: 'Poppins-Bold',
          }}
        >
          {item.leadTitle || 'N/A'}
        </Text>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <MaterialIcons
              name="contact-phone"
              size={17}
              color={COLORS.subTitle}
            />
            <Text
              style={{
                color: COLORS.black,
                fontSize: 13,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item.name}
            </Text>
          </View>
          <View
            style={{
              borderWidth: 1,
              borderRadius: 15,
              paddingHorizontal: 14,
              paddingVertical: 5,
              justifyContent: 'center',
              alignItems: 'center',
              borderColor: getStatusColor(item.status),
              backgroundColor: getStatusBackgroundColor(item.status),
            }}
          >
            <Text
              style={[
                styles.title,
                {
                  color: getStatusColor(item.status),
                  fontFamily: 'Poppins-Medium',
                  fontSize: 8,
                },
              ]}
            >
              {item.status === 'N'
                ? 'New'
                : item.status === 'L'
                ? 'Lost'
                : item.status === 'W'
                ? 'Win'
                : item.status === 'C'
                ? 'Contacted'
                : 'Qualified' || 'N/A'}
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
          <TouchableOpacity
            onPress={() => {
              navigation.navigate('ViewCompanyDetails', {
                companyId: item.company_id,
                companyName: item.company_name,
                companyDetails: item,
              });
            }}
            style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
          >
            <FontAwesome5 name="building" size={17} color={COLORS.subTitle} />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.black,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item.company_name}
            </Text>
          </TouchableOpacity>

          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <FontAwesome name="users" size={17} color={COLORS.subTitle} />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.black,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item?.emp_name ? item.emp_name.split(' ')[0] : 'NA'}
            </Text>
          </View>
        </View>
        {(item.product_desc || item.lead_value) && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
              // justifyContent: 'space-between',
            }}
          >
            <Entypo name="shopping-bag" size={17} color={COLORS.subTitle} />
            <Text
              style={{
                fontSize: 13,
                color: COLORS.black,
                fontFamily: 'Poppins-Medium',
              }}
            >
              {item.product_desc || 'N/A'} (₹{item.lead_value})
            </Text>
          </View>
        )}

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingRight: hp(2),
          }}
        >
          <MaterialIcons name="event-note" size={17} color={COLORS.subTitle} />
          <Text
            style={{
              fontSize: 13,
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
            }}
          >
            {item.notes}
          </Text>
        </View>

        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            // borderStyle: 'dashed',
            marginTop: 5,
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
                  backgroundColor: '#54dd1e',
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
                  backgroundColor: '#54dd1e',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              >
                <Icon name="whatsapp" size={16} color="white" />
              </TouchableOpacity>
            )}
            {item?.email && (
              <TouchableOpacity
                onPress={() => openGmail(item?.email)}
                style={{
                  // marginLeft: 10,
                  height: 35,
                  width: 35,
                  backgroundColor: '#ffeee8',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                  elevation: 2,
                }}
              >
                <Icon name="envelope" size={16} color="#ff5b3b" />
              </TouchableOpacity>
            )}
          </View>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
            {item?.status !== 'W' && item?.status !== 'L' && (
              <TouchableOpacity
                style={{
                  flexDirection: 'row',
                  gap: 2,
                  alignItems: 'center',
                  backgroundColor: '#e3f7ff',
                  paddingHorizontal: 12,
                  paddingVertical: 8,
                  borderRadius: 30,
                }}
                onPress={() => {
                  navigation.navigate('AddAdminLeads', { item });
                }}
              >
                <Text
                  style={{
                    color: COLORS.primaryColor,
                    fontSize: hp(1.5),
                    fontFamily: 'Poppins-Medium',
                  }}
                >
                  Edit
                </Text>
                {/* <Entypo
              name="chevron-small-right"
              size={20}
              color={COLORS.primaryColor}
            /> */}
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                gap: 2,
                alignItems: 'center',
                backgroundColor: '#e3f7ff',
                paddingHorizontal: 12,
                paddingVertical: 8,
                borderRadius: 30,
              }}
              onPress={() => {
                navigation.navigate('ActionAdminHistory', {
                  Id: item?.id,
                  status: item.status,
                  actionId: item?.action_id,
                  data: item,
                });
              }}
            >
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontSize: hp(1.5),
                  fontFamily: 'Poppins-Medium',
                }}
              >
                Action History
              </Text>
              {/* <Entypo
              name="chevron-small-right"
              size={20}
              color={COLORS.primaryColor}
            /> */}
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
        headerTitle={'View Leads'}
        imageURL={''}
        isHome={true}
        isTask={true}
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
        style={{
          position: 'absolute',
          right: 10,
          top: hp(8),
          flexDirection: 'row',
          gap: hp(0.5),
          alignItems: 'center',
        }}
      >
        <View style={{}}>
          <Text
            style={{
              color: COLORS.white,
              fontFamily: 'Poppins-SemiBold',
              fontSize: textFonts.sm.fontSize,
            }}
          >
            {selectedFilter === 'N'
              ? 'New'
              : selectedFilter === 'W'
              ? 'Win'
              : selectedFilter === 'L'
              ? 'Lost'
              : selectedFilter === 'Q'
              ? 'Qualified'
              : selectedFilter === 'C'
              ? 'Contacted'
              : 'All Leads'}
          </Text>
        </View>
        <Feather name="filter" size={16} color={'white'} />
      </TouchableOpacity>

      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search by company, Leads Type or Source"
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity style={styles.filterContainer}>
          <Feather name="search" size={15} color={'black'} />
        </TouchableOpacity>
      </View>

      {showFilterModal && (
        <FilterModal
          data={leadStatusList}
          visible={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          onSelect={value => {
            setSelectedFilter(value.value);
          }}
        />
      )}

      {isPending && leadList.length === 0 ? (
        <Loader isLoading={isPending} />
      ) : !isPending && leadList?.length === 0 ? (
        <NoData title={'No Data Here'} subTitle={'No Leads Here'} />
      ) : (
        <FlatList
          data={leadList}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{ padding: 10 }}
          onEndReached={() => {
            if (hasNextPage && !isFetchingNextPage) {
              fetchNextPage();
            }
          }}
          onEndReachedThreshold={0.9}
          ListFooterComponent={
            isFetchingNextPage && <ActivityIndicator style={{ margin: 20 }} />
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
        activeOpacity={0.8}
        style={styles.contactButtonContainer}
        onPress={() => {
          navigation.navigate('AddAdminLeads');
        }}
      >
        <Entypo name="plus" size={20} color={'white'} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  constainer: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  contactButtonContainer: {
    // height: 55,
    // width: 55,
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
    elevation: 4,
    marginVertical: 6,
    gap: 5,
  },
  label: {
    color: '#4f4f4f',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
  title: {
    color: COLORS.subTitle,
    fontSize: 12,
  },
  emptyContainer: {
    flex: 1,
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
    paddingVertical: hp(1.8),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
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
});
export default ViewAdminLeads;
