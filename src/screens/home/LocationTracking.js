import React, {useState, useEffect} from 'react';
import {StyleSheet, View} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import LiveLocationMap from '../../components/LiveLocationMap';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {dummyPath} from '../../utilities/DummyData';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {useAppSelector} from '../../store/store';
import {BaseURLAdmin} from '../../config';
import useErrorHandler from '../../hooks/useErrorHandler';
import {useQuery} from '@tanstack/react-query';
import axios from 'axios';
import moment from 'moment';
import Loader from '../../components/Custom/Loader';

const LocationTracking = ({route}) => {
  const dateShow = route?.params?.selectedDate || '';
  const selectedDateShow = moment(dateShow, 'DD MMM, YYYY').format(
    'YYYY-MM-DD',
  );
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const authData = useAppSelector(state => state.auth.authData);
  const EmpId = authData?.userId;
  const token = authData?.accessToken;
  const fetchEmployeeInfoData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/empInfo?Id=${EmpId}&date=${selectedDateShow}`,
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
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: latLongData,
  } = useQuery({
    queryKey: ['latLongData'],
    queryFn: fetchEmployeeInfoData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);
  const LatLongList = latLongData?.Latlong || [];
  const convertedPathData = LatLongList.map(coord => ({
    latitude: parseFloat(coord.lat),
    longitude: parseFloat(coord.lng),
    datetime: coord?.datetime,
  }));

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Live Location'}
        imageURL={''}
        isTask={true}
      />
      {isPending ? (
        <Loader isLoading={isPending} />
      ) : (
        <LiveLocationMap pathData={convertedPathData} isEmp={true} />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
});
export default LocationTracking;
