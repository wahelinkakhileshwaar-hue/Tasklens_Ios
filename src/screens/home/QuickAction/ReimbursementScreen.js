import React, { useState, useEffect, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Image,
} from 'react-native';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../../utilities/TypoGraphy';
import Feather from 'react-native-vector-icons/Feather';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Fontisto from 'react-native-vector-icons/Fontisto';
import DateTimePicker from '@react-native-community/datetimepicker';
import { NoData } from '../../../components/Custom/NoData';
import { useInfiniteQuery } from '@tanstack/react-query';
import { useAppSelector } from '../../../store/store';
import Loader from '../../../components/Custom/Loader';
import { BaseURL } from '../../../config';
import useErrorHandler from '../../../hooks/useErrorHandler';
import axios from 'axios';
import moment from 'moment';
import DateTimePickerModal from '../../../components/Custom/DateTimePickerModal';
import Ionicons from 'react-native-vector-icons/Ionicons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { ProfilePicture } from '../../../assets/images';
import ImagePreviewModal from '../../../components/Custom/ImagePreviewModal';
const FILTERS = [
  { label: 'All', value: '' },
  { label: 'Pending', value: 'P' },
  { label: 'Approved', value: 'A' },
  { label: 'Rejected', value: 'R' },
];

const ReimbursementScreen = () => {
  const navigation = useNavigation();
  const [selectedFilter, setSelectedFilter] = useState('');
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showImage, setShowImage] = useState(false);
  const [imageShow, setImageShow] = useState(null);
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [refreshing, setRefreshing] = useState(false);

  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const [formData, setFormData] = useState({
    date: '',
  });
  const ExpensesDate = formData.date
    ? moment(formData.date).format('YYYY/MM/DD')
    : '';
  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      setFormData(prev => ({ ...prev, date: selectedDate }));
    }
    setShowDatePicker(false);
  };

  const fetchExpensesData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/claimList?page=${pageParam}&check_status=${selectedFilter}&check_by_dt=${ExpensesDate}`,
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
    queryKey: ['expensesListingData', selectedFilter, ExpensesDate],
    queryFn: fetchExpensesData,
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
    enabled: !!token,
  });

  const errorHandler = useErrorHandler();

  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [selectedFilter, isFocused]);

  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };

  const expensesListingData =
    data?.pages?.flatMap(page => page.list_data) || [];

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

    return (
      <Text style={[styles.statusText, { color, marginLeft: 'auto' }]}>
        {label}
      </Text>
    );
  };

  const renderItem = ({ item }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          if (item.status === 'P') {
            navigation.navigate('AddReimbursementScreen', { item });
          }
        }}
        key={item.id}
        style={styles.card}
      >
        <View style={styles.row}>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                if (item?.docs) {
                  setShowImage(true);
                  setImageShow(item?.docs);
                } else {
                }
              }}
            >
              {item?.docs && (
                <Image
                  source={{ uri: item?.docs }}
                  style={styles.profileImage}
                />
              )}
              {!item?.docs && (
                <View
                  style={[
                    styles.profileImage,
                    {
                      justifyContent: 'center',
                      alignItems: 'center',
                      backgroundColor: '#E0E0E0',
                    },
                  ]}
                >
                  <Ionicons name={'documents'} color={'#737373'} size={22} />
                </View>
              )}
            </TouchableOpacity>
            <View>
              <Text style={[styles.label, { marginBottom: hp(0.3) }]}>
                Claim Date
              </Text>
              <Text style={styles.value}>
                {item.exp_dt
                  ? moment(item.exp_dt).format('DD MMM YYYY')
                  : 'N/A'}
              </Text>
            </View>
          </View>
          <View style={{ gap: hp(0.3) }}>
            {renderStatus(item.status)}
            {item.status === 'A' && (
              <Text style={styles.value}>
                {item.approve_dt
                  ? moment(item.approve_dt).format('DD MMM YYYY')
                  : 'N/A'}
              </Text>
            )}
            {item.status === 'R' && (
              <Text style={styles.value}>
                {item.reject_dt
                  ? moment(item.reject_dt).format('DD MMM YYYY')
                  : 'N/A'}
              </Text>
            )}
          </View>
        </View>
        <Text style={[styles.value, { marginTop: 10 }]}>
          ReMarks: <Text style={styles.label}>{item?.remarks || 'N/A'}</Text>
        </Text>
        <View
          style={{
            borderBottomWidth: 0.5,
            borderBottomColor: COLORS.subTitle,
            // borderStyle: 'dashed',
            marginVertical: 10,
          }}
        />
        <View
          style={[
            styles.infoRow,
            { backgroundColor: item?.status === 'A' && '#F3FFF2' },
          ]}
        >
          <View style={styles.infoBlock}>
            <Text style={styles.label}>Type</Text>
            <Text style={styles.value}>{item.name}</Text>
          </View>
          {(item.status === 'A' || item.status === 'R') && (
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{'Travel'}</Text>
              <Text style={styles.value}>{item.travel_loc || 'N/A'}</Text>
            </View>
          )}
          {item?.status === 'P' && (
            <View style={styles.infoBlock}>
              <Text style={styles.label}>{'Travel Location'}</Text>
              <Text style={styles.value}>{item.travel_loc || 'N/A'}</Text>
            </View>
          )}
          <View style={styles.infoBlock}>
            <Text style={styles.label}>Amount</Text>
            <Text style={[styles.value]}>{Math.floor(item.exp_amount)}</Text>
          </View>
          {item?.status !== 'P' && (
            <View style={styles.infoBlock}>
              <Text style={styles.label}>
                {item?.status === 'R' ? 'Rejected By' : 'Approved By'}
              </Text>
              <Text style={styles.value}>{item.approve_by || 'N/A'}</Text>
            </View>
          )}
        </View>
        {(item.status === 'A' || item.status === 'R') && (
          <>
            <Text style={[styles.value, { marginVertical: 10 }]}>
              Approved Remarks:{' '}
              <Text style={styles.label}>{item?.hr_remark || 'N/A'}</Text>
            </Text>
          </>
        )}
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Expenses History'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setShowDatePicker(true)}
        style={styles.notificationContniner}
      >
        <Fontisto name="date" size={16} color={COLORS.primaryColor} />
      </TouchableOpacity>
      {formData.date && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            setFormData(prev => ({
              ...prev,
              date: '',
            }));
            refetch();
          }}
          style={styles.notificationContniner}
        >
          <FontAwesome5 name="calendar-times" size={18} color="red" />
        </TouchableOpacity>
      )}

      <View style={styles.filterScroll}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{}}
        >
          <View style={[styles.flexrowContainer, { gap: hp(2) }]}>
            {FILTERS.map(filter => {
              const isSelected = selectedFilter === filter.value;
              return (
                <TouchableOpacity
                  key={filter.value}
                  activeOpacity={0.9}
                  onPress={() => setSelectedFilter(filter.value)}
                  style={[
                    styles.filterContaioner,
                    isSelected && { backgroundColor: COLORS.primaryColor },
                  ]}
                >
                  <Text
                    style={[
                      styles.textTitle,
                      isSelected && { color: COLORS.white },
                    ]}
                  >
                    {filter.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>
      </View>

      {!isLoading && expensesListingData.length === 0 && (
        <NoData title={'No Data Here'} subTitle={'No Expenses Histroy'} />
      )}

      {isLoading && expensesListingData.length === 0 ? (
        <Loader isLoading={isLoading} />
      ) : (
        <FlatList
          data={expensesListingData}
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

      {showDatePicker && (
        <DateTimePickerModal
          mode={'date'}
          visible={showDatePicker}
          onClose={() => setShowDatePicker(false)}
          selectedDate={formData.date ? new Date(formData.date) : new Date()}
          minimumDate={new Date(2000, 0, 1)}
          maximumDate={new Date()}
          onChange={handleDateChange}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
        />
      )}

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          navigation.navigate('AddReimbursementScreen');
        }}
        style={styles.floatingButton}
      >
        <Feather name="plus" size={24} color={COLORS.white} />
      </TouchableOpacity>

      <ImagePreviewModal
        visible={showImage}
        imageUrl={imageShow}
        onClose={() => setShowImage(false)}
      />
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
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
  filterScroll: {
    marginHorizontal: hp(1.5),
    marginVertical: hp(2),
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
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  notificationContniner: {
    height: hp(4),
    width: hp(4),
    borderRadius: hp(0.9),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: hp(7),
    right: hp(1.5),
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
  profileImage: {
    height: 50,
    width: 70,
    borderRadius: 5,
  },
});
export default ReimbursementScreen;
