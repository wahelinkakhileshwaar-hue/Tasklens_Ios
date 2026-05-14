import React, {useState, useCallback, useEffect} from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import axios from 'axios';
import moment from 'moment';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {COLORS} from '../../../utilities/Colors';
import {textFonts} from '../../../utilities/TypoGraphy';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {useQuery} from '@tanstack/react-query';
import {BaseURL} from '../../../config';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../../../store/store';
import Loader from '../../../components/Custom/Loader';
import {NoData} from '../../../components/Custom/NoData';

const HolidayListScreen = () => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [refreshing, setRefreshing] = useState(false);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    setTimeout(() => {
      refetch();
      setRefreshing(false);
    }, 500);
  }, []);

  const fetchHolidayData = async () => {
    const response = await axios.get(`${BaseURL}/holidays`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + token || '',
      },
    });
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: holidayData,
  } = useQuery({
    queryKey: ['holidayData'],
    queryFn: fetchHolidayData,
    gcTime: 0,
  });

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const renderItem = ({item, index}) => (
    <View key={index} style={styles.card}>
      <View style={styles.dateSection}>
        <View
          style={{
            height: hp(6),
            width: hp(6),
            backgroundColor: '#e7f9ff',
            borderRadius: hp(15),
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <Ionicons name="calendar" size={20} color={COLORS.primaryColor} />
        </View>
        <View>
          {item.description ? (
            <Text style={styles.holidayName} numberOfLines={5}>
              {item.description}
            </Text>
          ) : null}
          <Text style={styles.description}>{item.holiday_type}</Text>
        </View>
      </View>
      <Text style={styles.dateText}>{item.holiday}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`🎉 Holiday List ${new Date().getFullYear()}`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {!isPending && holidayData?.data.length === 0 ? (
        <NoData title={'No Data Here'} subTitle={'No holidays Here'} />
      ) : null}

      {isPending && <Loader isLoading={isPending} />}

      {!isPending && holidayData?.data.length > 0 && (
        <FlatList
          data={holidayData?.data}
          keyExtractor={item => item?.id}
          renderItem={renderItem}
          contentContainerStyle={{
            paddingBottom: 20,
            marginHorizontal: hp(1),
            marginTop: hp(1.5),
          }}
          // refreshControl={
          //   <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          // }
        />
      )}
    </View>
  );
};

export default HolidayListScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  header: {
    fontSize: textFonts.lg.fontSize,
    fontFamily: 'Poppins-Medium',
    marginBottom: 16,
    color: COLORS.white,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: hp(0.6),
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.5),
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 0.5,
  },
  dateSection: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: hp(1),
  },
  dateText: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
    // marginLeft: 8,
    color: COLORS.primaryColor,
  },
  holidayName: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
    color: '#333',
    paddingRight: hp(5),
  },
  description: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
    color: '#666',
    paddingRight: hp(8),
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
});
