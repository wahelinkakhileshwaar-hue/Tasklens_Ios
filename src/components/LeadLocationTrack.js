// TrackScreen.js
import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import { COLORS } from '../utilities/Colors';
import { textFonts } from '../utilities/TypoGraphy';
import DateTimePicker from '@react-native-community/datetimepicker';
import moment from 'moment';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import LiveLocationMap from './LiveLocationMap';
import { useAppSelector } from '../store/store';
import { BaseURL, BaseURLAdmin } from '../config';
import { useQuery } from '@tanstack/react-query';
import useErrorHandler from '../hooks/useErrorHandler';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { reporter } from '../../metro.config';
import axios from 'axios';
import Loader from './Custom/Loader';
import { NoData } from './Custom/NoData';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import DateTimePickerModal from './Custom/DateTimePickerModal';

const LeadLocationTrack = ({ dateOfJoin, EmpId, presentDate }) => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [view, setView] = useState('Summary');
  const formatDate = moment(date).format('YYYY-MM-DD');
  const authData = useAppSelector(state => state.auth.authData);
  const token = authData?.accessToken;
  const handleDateChange = (event, selectedDate) => {
    if (event?.type === 'set' && selectedDate) {
      setDate(selectedDate);
    }
    setShowDatePicker(false);
  };

  const renderItem = ({ item }) => {
    switch (item.type) {
      case 'punchin':
        return (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('EmployeeVisitLocation', {
                visitData: {
                  punch_in: item?.time,
                  checkin_lat: item?.lat,
                  checkin_lng: item?.lng,
                  sub_type: item?.sub_type,
                  image: item?.image,
                },
              });
            }}
            style={styles.row}
          >
            <View style={styles.timeline}>
              <View style={styles.iconWrapperGreen}>
                <Feather name="user-check" size={15} color="white" />
              </View>
              <View style={[styles.line, { backgroundColor: '#46AB46' }]} />
            </View>
            <View style={[styles.card, styles.rowBetween]}>
              <Text style={styles.action}>Punch In</Text>
              <Text style={[styles.time, { fontFamily: 'Poppins-SemiBold' }]}>
                {item.time}
              </Text>
            </View>
          </TouchableOpacity>
        );

      case 'punchout':
        return (
          <View style={styles.row}>
            <View style={styles.timeline}>
              <View style={[styles.line, { backgroundColor: '#BA1C1E' }]} />
              <View style={styles.iconWrapperRed}>
                <MaterialIcons name="logout" size={15} color="white" />
              </View>
            </View>
            <View style={[styles.card, styles.rowBetween]}>
              <Text style={styles.action}>Punch Out</Text>
              <Text style={[styles.time, { fontFamily: 'Poppins-SemiBold' }]}>
                {item.time}
              </Text>
            </View>
          </View>
        );

      case 'lead':
        return (
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.row}
            onPress={() => {
              navigation.navigate('EmployeeVisitLocation', {
                visitData: {
                  punch_in: item?.time,
                  checkin_lat: item?.lat,
                  checkin_lng: item?.lng,
                  sub_type: item?.sub_type,
                  checkout_lat: item?.checkout_lat,
                  checkout_lng: item?.checkout_lng,
                  punch_out: item?.checkout_dt,
                  image: item?.image,
                },
              });
            }}
          >
            <View style={styles.timeline}>
              <View style={styles.iconWrapperBlue}>
                <FontAwesome name="users" size={15} color="white" />
              </View>
              <View style={[styles.line, { backgroundColor: '#173BB0' }]} />
            </View>
            <View style={[styles.card, styles.rowBetween, { gap: hp(0.5) }]}>
              {item?.contactName ? (
                <>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: hp(0.5),
                    }}
                  >
                    <MaterialIcons
                      name="business"
                      size={20}
                      color={COLORS.primaryColor}
                    />
                    <Text
                      style={{
                        color: COLORS.black,
                        fontFamily: 'Poppins-SemiBold',
                      }}
                    >
                      {`${item.contactName}`}
                    </Text>
                        <View style={{ marginLeft: 'auto' }}>
                      {item.visitStatus === 1 ? (
                        <Text style={{fontSize:17}}>😇</Text>
                      ) : (
                        <Text style={{fontSize:17}}>😞</Text>
                      )}
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: hp(0.5),
                    }}
                  >
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: hp(0.5),
                      }}
                    >
                      <FontAwesome5
                        name="user-alt"
                        size={14}
                        color={COLORS.primaryColor}
                      />
                      <Text style={styles.action}>
                        {item.name ? ` ${item.name}` : ''}{' '}
                      </Text>
                    </View>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: hp(0.5),
                      }}
                    >
                      <FontAwesome5
                        name="box-open"
                        size={14}
                        color={COLORS.primaryColor}
                      />
                      {item.product ? (
                        <Text
                          style={{ fontSize: 12, color: '#666' }}
                        >{`${item.product}`}</Text>
                      ) : null}
                    </View>
                  </View>
                </>
              ) : (
                <View>
                  <Text
                    style={{
                      color: COLORS.black,
                      fontFamily: 'Poppins-SemiBold',
                    }}
                  >
                    Customer Check-In
                  </Text>
                </View>
              )}
              {item.remarks && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(0.5),
                  }}
                >
                  <FontAwesome5
                    name="user-edit"
                    size={14}
                    color={COLORS.primaryColor}
                  />
                  {item.remarks && (
                    <Text style={[styles.time]}>{item.remarks}</Text>
                  )}
                </View>
              )}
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
                    gap: hp(1),
                  }}
                >
                  <Feather
                    name="corner-up-right"
                    size={15}
                    color={COLORS.green}
                  />
                  <Text
                    style={[styles.time, { fontFamily: 'Poppins-SemiBold' }]}
                  >
                    {item.time}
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
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                  }}
                >
                  <Feather
                    name="corner-up-left"
                    size={15}
                    color={COLORS.errorTextColor}
                  />
                  <Text
                    style={[styles.time, { fontFamily: 'Poppins-SemiBold' }]}
                  >
                    {item.checkout_dt}
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        );

      case 'contact':
        return (
          <TouchableOpacity
            activeOpacity={0.9}
            style={[styles.row]}
            onPress={() => {
              navigation.navigate('EmployeeVisitLocation', {
                visitData: {
                  punch_in: item?.time,
                  checkin_lat: item?.lat,
                  checkin_lng: item?.lng,
                  sub_type: item?.sub_type,
                  checkout_lat: item?.checkout_lat,
                  checkout_lng: item?.checkout_lng,
                  punch_out: item?.checkout_dt,
                  image: item?.image,
                },
              });
            }}
          >
            <View style={styles.timeline}>
              <View style={styles.iconWrapperBlue}>
                <FontAwesome name="users" size={15} color="white" />
              </View>
              <View style={[styles.line, { backgroundColor: '#173BB0' }]} />
            </View>
            <View style={[styles.card, styles.rowBetween, { gap: hp(0.5) }]}>
              {item.contactName ? (
                <>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: hp(0.5),
                    }}
                  >
                    <MaterialIcons
                      name="business"
                      size={20}
                      color={COLORS.primaryColor}
                    />
                    <Text
                      style={{
                        color: COLORS.black,
                        fontFamily: 'Poppins-SemiBold',
                      }}
                    >
                      {`${item.contactName}`}
                    </Text>
                    <View style={{ marginLeft: 'auto' }}>
                      {item.visitStatus === 1 ? (
                        <Text style={{fontSize:17}}>😇</Text>
                      ) : (
                        <Text style={{fontSize:17}}>😞</Text>
                      )}
                    </View>
                  </View>
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: hp(0.5),
                    }}
                  >
                    <FontAwesome5
                      name="user-alt"
                      size={14}
                      color={COLORS.primaryColor}
                    />
                    <Text style={styles.action}>
                      {item.name ? ` ${item.name}` : ''}{' '}
                    </Text>
                    {item.product ? (
                      <Text style={styles.subText}>
                        {`Product:${item.product}`}
                      </Text>
                    ) : null}
                  </View>
                </>
              ) : (
                <View>
                  <Text
                    style={{
                      color: COLORS.black,
                      fontFamily: 'Poppins-SemiBold',
                    }}
                  >
                    Customer Check-In
                  </Text>
                </View>
              )}
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}
              >
                <FontAwesome5
                  name="user-edit"
                  size={14}
                  color={COLORS.primaryColor}
                />
                {item.remarks && (
                  <Text style={[styles.time]}>{item.remarks}</Text>
                )}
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
                    gap: hp(1),
                  }}
                >
                  <Feather
                    name="corner-up-right"
                    size={15}
                    color={COLORS.green}
                  />
                  <Text
                    style={[styles.time, { fontFamily: 'Poppins-SemiBold' }]}
                  >
                    {item.time}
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
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                  }}
                >
                  <Feather
                    name="corner-up-left"
                    size={15}
                    color={COLORS.errorTextColor}
                  />
                  <Text
                    style={[styles.time, { fontFamily: 'Poppins-SemiBold' }]}
                  >
                    {item.checkout_dt}
                  </Text>
                </View>
              </View>
            </View>
          </TouchableOpacity>
        );

      default:
        return null;
    }
  };

  const fetchEmployeeInfoData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/empInfo?Id=${EmpId}&date=${formatDate}`,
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
    queryKey: ['latLongData', formatDate],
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

  useEffect(() => {
    if (presentDate) {
      const dateObj = moment(presentDate, 'DD MMM, YYYY').toDate();
      setDate(dateObj);
    }
  }, [presentDate]);

  const fetchTrackDetailData = async () => {
    const response = await axios.get(
      `${BaseURL}/trackDetail?id=${EmpId}&date=${formatDate}`,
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
    isPending: isTrackPending,
    isRefetching: isTrackRefetching,
    isError: isTrackError,
    error: trackError,
    refetch: trackRefetch,
    data: TrackData,
  } = useQuery({
    queryKey: ['TrackData', formatDate],
    queryFn: fetchTrackDetailData,
    gcTime: 0,
  });

  const timelineData =
    TrackData?.TrackDetails?.map((item, index) => {
      let type = '';
      let action = '';
      let extra = {};
      let product = '';
      let name = '';
      let lat = '';
      let lng = '';
      let sub_type = '';
      let remarks = '';
      let contactName = '';
      let checkout_lat = '';
      let checkout_lng = '';
      let checkout_dt = '';
      let image = '';
      let visitStatus = '';

      switch (item.type) {
        case 'Punch In':
          type = 'punchin';
          action = 'Punch In';
          lat = item?.lat || '';
          lng = item?.lng || '';
          break;

        case 'Punch Out':
          type = 'punchout';
          action = 'Punch Out';
          break;

        case 'Lead':
          type = 'lead';
          action = item.sub_type;
          product = item.product || null;
          name = item.name || '';
          lat = item?.lat || '';
          lng = item?.lng || '';
          sub_type = item?.sub_type || '';
          remarks = item?.remarks || '';
          contactName = item?.contact_name || '';
          checkout_lat = item?.checkout_lat;
          checkout_lng = item?.checkout_lng;
          checkout_dt = item?.checkout_dt;
          image = item?.image || '';
          visitStatus = item?.visit_status || '';
          break;

        case 'Contact':
          type = 'contact';
          action = item.sub_type;
          product = item.product || null;
          name = item.name || '';
          lat = item?.lat || '';
          lng = item?.lng || '';
          sub_type = item?.sub_type || '';
          remarks = item?.remarks || '';
          contactName = item?.contact_name || '';
          checkout_lat = item?.checkout_lat;
          checkout_lng = item?.checkout_lng;
          checkout_dt = item?.checkout_dt;
          image = item?.image || '';
          visitStatus = item?.visit_status || '';
          break;

        default:
          type = 'other';
          action = item.type;
      }

      return {
        id: `${item.type}-${index}`,
        type,
        action,
        name,
        product,
        lat,
        lng,
        remarks,
        sub_type,
        contactName,
        checkout_lat,
        checkout_lng,
        image,
        visitStatus,
        checkout_dt: item.checkout_dt
          ? moment(item.checkout_dt, 'YYYY-MM-DD hh:mm A').format('hh:mm A')
          : '--:--',
        time: item.date_tm
          ? moment(item.date_tm, 'YYYY-MM-DD hh:mm A').format('hh:mm A')
          : '--:--',
        ...extra,
      };
    }) || [];

  const fetchTrackMapData = async () => {
    const response = await axios.get(
      `${BaseURL}/trackMap?id=${EmpId}&date=${formatDate}`,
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
    isPending: isTrackMapPending,
    isRefetching: isTrackMapRefetching,
    isError: isTrackMapError,
    error: trackMapError,
    refetch: trackRefetchMap,
    data: TrackMap,
  } = useQuery({
    queryKey: ['TrackMap', formatDate],
    queryFn: fetchTrackMapData,
    gcTime: 0,
  });
  const latlongPathData = (TrackMap?.TrackDetails || [])
    .filter(
      coord =>
        coord?.lat &&
        coord?.lng &&
        !isNaN(parseFloat(coord.lat)) &&
        !isNaN(parseFloat(coord.lng)),
    )
    .map(coord => ({
      latitude: parseFloat(coord.lat),
      longitude: parseFloat(coord.lng),
      datetime: coord.date_tm,
      type: coord.type,
      subType: coord.sub_type,
      name: coord.name,
    }));

  return (
    <View style={styles.container}>
      <View style={styles.attedanceDateContainer}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
          }}
        >
          <Feather name="info" size={22} color={COLORS.yellow} />
          <Text style={styles.attedanceText}>Leads Track For</Text>
        </View>
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            setShowDatePicker(true);
          }}
          style={styles.dateTimePicker}
        >
          <Feather name="calendar" size={18} color={COLORS.placeHolderColor} />
          <Text
            style={[
              styles.title,
              { fontFamily: 'Poppins-Medium', fontSize: 12 },
            ]}
          >
            {formatDate}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Tabs */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}
      >
        <TouchableOpacity
          //   disabled={isAllMarkPresent || userStatus === 'I'}
          activeOpacity={0.9}
          onPress={() => {
            setView('Summary');
            trackRefetch();
          }}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            gap: hp(0.5),
            flex: 1,
            paddingVertical: hp(0.8),
            backgroundColor: view === 'Summary' ? '#F5FCFF' : '#fff',
            borderColor: view === 'Summary' ? '#0DA7DE' : '#fff',
            borderBottomWidth: 1,
          }}
        >
          <Entypo name={'location'} size={16} color={'#339dbf'} />
          <Text style={styles.tabTitle}>Summary</Text>
        </TouchableOpacity>

        <TouchableOpacity
          //   disabled={userStatus === 'I'}
          activeOpacity={0.9}
          onPress={() => {
            setView('PlayBack');
            trackRefetch();
          }}
          style={{
            alignItems: 'center',
            justifyContent: 'center',
            gap: hp(0.5),
            flex: 1,
            paddingVertical: hp(0.8),
            backgroundColor: view === 'PlayBack' ? '#F5FCFF' : '#fff',
            borderColor: view === 'PlayBack' ? '#0DA7DE' : '#fff',
            borderBottomWidth: 1,
          }}
        >
          <FontAwesome5 name={'location-arrow'} size={16} color={'#339dbf'} />
          <Text style={styles.tabTitle}>Playback</Text>
        </TouchableOpacity>
      </View>

      {view === 'Summary' && (
        <>
          {!isTrackPending && timelineData?.length === 0 && (
            <NoData title={'No Data Here'} subTitle={'No Track List'} />
          )}
          {isTrackPending && timelineData?.length === 0 ? (
            <Loader isLoading={isTrackPending} />
          ) : (
            <>
              <FlatList
                data={timelineData}
                keyExtractor={item => item.id}
                renderItem={renderItem}
                contentContainerStyle={{ paddingBottom: 100, paddingTop: 10 }}
              />
              <View style={styles.footer}>
                <View style={styles.footerBox}>
                  <Text style={styles.footerValue}>
                    {TrackData?.totalVisits || 0}
                  </Text>
                  <Text style={styles.footerLabel}>Completed</Text>
                </View>
                <View style={styles.footerBox}>
                  <Text style={styles.footerValue}>
                    {`${TrackMap?.totalDistance || 0} km`}
                  </Text>
                  <Text style={styles.footerLabel}>Distance</Text>
                </View>
              </View>
            </>
          )}
        </>
      )}

      {view === 'PlayBack' && (
        <View style={{ flex: 1 }}>
          <LiveLocationMap pathData={latlongPathData} isEmp={true} />
        </View>
      )}

      {showDatePicker && (
        <DateTimePickerModal
          mode={'date'}
          visible={showDatePicker}
          onClose={() => setShowDatePicker(false)}
          selectedDate={date || new Date()}
          onChange={handleDateChange}
          maximumDate={new Date()}
          minimumDate={dateOfJoin ? new Date(dateOfJoin) : undefined}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F2F2F2' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 15,
    backgroundColor: '#1E88E5',
  },
  headerTitle: { fontSize: 18, color: '#fff', fontWeight: '600' },
  headerDate: { fontSize: 14, color: '#fff' },
  tabs: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderColor: '#ccc',
    backgroundColor: '#f8f8f8',
  },
  tabText: {
    flex: 1,
    padding: 12,
    textAlign: 'center',
    color: '#666',
    fontWeight: '500',
  },
  activeTab: {
    borderBottomWidth: 2,
    borderColor: '#1E88E5',
    color: '#1E88E5',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: hp(0.8),
  },
  timeline: { alignItems: 'center', width: 40 },
  line: {
    flex: 1,
    width: 2,
    backgroundColor: '#ddd',
    marginTop: 5,
  },
  card: {
    flex: 1,
    padding: 10,
    backgroundColor: '#fff',
    borderRadius: 6,
    // elevation: 2,
  },
  title: { fontSize: 17, fontFamily: 'Poppins-SemiBold', color: '#333' },
  subtitle: {
    fontSize: 14,
    color: '#555',
    marginTop: 2,
    fontFamily: 'Poppins-Medium',
  },
  location: {
    fontSize: 12,
    color: '#777',
    marginTop: 4,
    fontFamily: 'Poppins-Medium',
  },
  duration: {
    fontSize: 12,
    color: '#999',
    marginTop: 6,
    fontFamily: 'Poppins-SemiBold',
  },
  action: { fontSize: 12, fontWeight: '600', color: '#666' },
  time: { fontSize: 13, color: '#666' },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    borderTopWidth: 1,
    borderColor: '#EBEBEB',
    padding: 10,
    backgroundColor: '#FAFAFA',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingBottom: hp(2.5),
  },
  footerBox: { alignItems: 'center' },
  footerValue: {
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
    color: '#1E88E5',
  },
  footerLabel: {
    fontSize: 14,
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
  },
  attedanceText: {
    color: COLORS.yellow,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.sm.fontSize,
  },
  attedanceDateContainer: {
    backgroundColor: '#fffeed',
    paddingHorizontal: hp(2),
    paddingVertical: hp(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: hp(1.5),
  },
  dateTimePicker: {
    borderWidth: 1,
    borderColor: COLORS.yellow,
    borderRadius: hp(20),
    paddingHorizontal: hp(2.5),
    paddingVertical: hp(1),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'white',
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
  tabTitle: {
    color: '#339dbf',
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.xs.fontSize,
  },
  iconWrapperGreen: {
    height: hp(3.5),
    width: hp(3.5),
    backgroundColor: '#46AB46',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperBlue: {
    height: hp(3.5),
    width: hp(3.5),
    backgroundColor: '#173BB0',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconWrapperRed: {
    height: hp(3.5),
    width: hp(3.5),
    backgroundColor: '#BA1C1E',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default LeadLocationTrack;
