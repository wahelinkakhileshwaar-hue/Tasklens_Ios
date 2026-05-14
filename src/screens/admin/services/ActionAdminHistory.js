import {
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  FlatList,
  ActivityIndicator,
  TextInput,
  Keyboard,
  Modal,
  Image,
  Dimensions,
  TouchableWithoutFeedback,
  Linking,
} from 'react-native';
import React, {useCallback, useEffect, useState} from 'react';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import Entypo from 'react-native-vector-icons/Entypo';
import AddContact from '../../../screens/services/AddContact';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Octicons from 'react-native-vector-icons/Octicons';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FilterModal from '../../../components/Custom/FilterModel';
import Icon from 'react-native-vector-icons/FontAwesome';
import moment from 'moment';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {COLORS} from '../../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {textFonts} from '../../../utilities/TypoGraphy';
import {useQuery} from '@tanstack/react-query';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {BaseURL} from '../../../config';
import {NoData} from '../../../components/Custom/NoData';
import {useAppSelector} from '../../../store/store';
import {openWhatsApp} from '../../../utilities/Helpers';
import Loader from '../../../components/Custom/Loader';
import {getStatusColor} from '../../../utilities/Helpers';
import {getStatusBackgroundColor} from '../../../utilities/Helpers';
import {useInfiniteQuery} from '@tanstack/react-query';
import {openGmail} from '../../../utilities/Helpers';
import Toast from 'react-native-toast-message';
const {width, height} = Dimensions.get('window');

const ActionAdminHistory = ({route}) => {
  const id = route?.params?.Id;
  const status = route?.params?.status;
  const actionId = route?.params?.actionId;
  const data = route?.params?.data;
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [companyInfo, setCompanyInfo] = useState('');
  const [leadStatus, setLeadStatus] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const isFocused = useIsFocused();
  const [currentPage, setCurrentPage] = useState(1);
  const [viewImage, setViewImage] = useState('');
  const [hasMore, setHasMore] = useState(false);
  let debounceTimer;

  const fetchActionHistroyData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURL}/actionHistory?page=${pageParam}&Id=${id}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );

    return {
      data: response.data?.list_data ?? [],
      nextPage:
        response.data?.list_data?.length === 25 ? pageParam + 1 : undefined, // adjust if your page size is different
    };
  };
  const {
    data: dataList,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isFetching,
    refetch,
    isError,
    error,
    isPending,
  } = useInfiniteQuery({
    queryKey: ['actionhistoryData', id],
    queryFn: fetchActionHistroyData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });
  const contactList = dataList?.pages?.flatMap(page => page.data) || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const renderItem = ({item}) => {
    const openImage = () => {
      if (item.action_img) {
        setViewImage(item?.action_img);
        setModalVisible(true);
      } else {
              Toast.show({
        type: 'error',
        text1:'No image available',
      });
      }
    };
    return (
      <View style={styles.card}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 5,
            }}>
            <MaterialIcons name="task-alt" size={15} color={COLORS.black} />
            <Text
              style={[
                styles.title,
                {
                  color: 'black',
                  fontWeight: '900',
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.sm.fontSize,
                },
              ]}>
              {`${item.schedule_name} planned`}
            </Text>
          </View>

          <TouchableOpacity
            style={{flexDirection: 'row', alignItems: 'center'}}
            onPress={() => {
              if (item.status === 'P') {
                navigation.navigate('AddAdminAction', {
                  actionId: item?.id,
                  id: id,
                  leadStatus: data,
                  item: item,
                });
              }
            }}>
            <Text
              style={[
                styles.title,
                {
                  color:
                    item.status === 'P'
                      ? COLORS.errorTextColor
                      : item.status === 'D'
                      ? COLORS.green
                      : '',
                  fontFamily: 'Poppins-Medium',
                  fontSize: 12,
                },
              ]}>
              {item.status === 'P'
                ? 'Pending'
                : item.status === 'D'
                ? 'Done'
                : '' || 'N/A'}
            </Text>
            {item.status === 'P' && (
              <Entypo
                name="chevron-right"
                size={14}
                color={COLORS.errorTextColor}
              />
            )}
          </TouchableOpacity>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
          <MaterialIcons name="date-range" size={17} color={COLORS.subTitle} />
          <Text
            style={[
              styles.title,
              {
                color: '#242424',
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Medium',
              },
            ]}>
       {item.scheduled_date || 'N/A'}
          </Text>
        </View>
        {item?.actual_type !== null && (
          <>
            <View
              style={{
                borderWidth: 1,
                borderColor: '#e9e9e9',
                // borderStyle: 'dashed',
                marginVertical: 5,
              }}
            />
            <View
              style={{
                // flexDirection: 'row',
                // alignItems: 'center',
                gap: 5,
                // justifyContent: 'space-between',
                backgroundColor: '#d0eed0ff',
                paddingVertical: hp(0.5),
                padding: 10,
                borderRadius: 4,
              }}>
              <View
                style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
                <MaterialIcons name="task-alt" size={15} color={COLORS.black} />

                <Text
                  style={[
                    styles.title,
                    {
                      color: '#242424',
                      fontWeight: '900',
                      fontSize: textFonts.lg.fontSize,
                      fontFamily: 'Poppins-Medium',
                    },
                  ]}>
                  {`Done ${item.actual_name}`}
                </Text>
              </View>

              <View
                style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
                <MaterialIcons
                  name="date-range"
                  size={17}
                  color={COLORS.subTitle}
                />
                <Text
                  style={[
                    styles.title,
                    {
                      color: '#242424',
                      fontSize: textFonts.xs.fontSize,
                      fontFamily: 'Poppins-Medium',
                    },
                  ]}>
                  {item?.actual_date
                    ? moment(item?.actual_date).format('DD MMM YYYY')
                    : 'N/A'}
                </Text>
              </View>
            </View>
          </>
        )}
        <View
          style={{
            borderWidth: 1,
            borderColor: '#e9e9e9',
            // borderStyle: 'dashed',
            marginVertical: 5,
          }}
        />
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
          <Text
            style={[
              styles.title,
              {
                color: '#242424',
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Medium',
              },
            ]}>
            {item.outcome}
          </Text>
        </View>
      </View>
    );
  };

  const openDialer = number => {
    if (number) {
      Linking.openURL(`tel:${number}`);
    } else {
           Toast.show({
        type: 'error',
        text1:'Phone number not available',
      });
    }
  };

      useEffect(()=>{
    if(isFocused){
      refetch();
    }
    },[isFocused])

  return (
    <View style={styles.constainer}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Action History'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isPending && contactList.length === 0 ? (
        <Loader isLoading={isPending} />
      ) : !isPending && contactList?.length === 0 ? (
        <NoData title={'No Data Here'} subTitle={'Here no Action History'} />
      ) : (
        <>
           <View
                    style={{
                      backgroundColor: COLORS.white,
                      paddingVertical: 15,
                      paddingHorizontal: 10,
                      gap: hp(1.2),
                    }}>
                            <Text
              style={{
                color: COLORS.black,
                fontSize: textFonts.sm.fontSize,
                fontFamily: 'Poppins-Bold',
              }}>
              {data?.leadTitle || 'N/A'}
            </Text>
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
                        // marginTop:-hp(2),
                      }}>
                      <View
                        style={{flexDirection: 'row', alignItems: 'center', gap: 6}}>
                        <View
                          style={{
                            paddingHorizontal: 12,
                            paddingVertical: 12,
                            borderRadius: 20,
                            backgroundColor: '#eeebfe',
                          }}>
                          <MaterialCommunityIcons
                            name="office-building-marker-outline"
                            size={20}
                            color={'#9d8dff'}
                          />
                        </View>
                        <View style={{gap: hp(0.3)}}>
                          <Text
                            style={{
                                    color: '#6c6c6c',
                                fontSize: 12,
                      fontFamily: 'Poppins-SemiBold',
                            }}>
                            {data?.name}
                          </Text>
                          <Text
                            style={{
                              color: '#898989',
                              fontSize: 13,
                              fontFamily: 'Poppins-Light',
                            }}>
                            {data?.company_name}
                          </Text>
                        </View>
                      </View>
                      <View
                        style={{
                          borderRadius: 15,
                          paddingHorizontal: 14,
                          paddingVertical: 5,
                          justifyContent: 'center',
                          alignItems: 'center',
                        }}>
                        <Text
                          style={[
                            styles.title,
                            {
                              fontFamily: 'Poppins-Medium',
                              fontSize: 12,
                            },
                          ]}>
                         {data?.product_desc
                    ? data?.product_desc
                    : data?.product || 'N/A'}
                        </Text>
                              <Text
                  style={[
                    styles.title,
                    {
                      fontFamily: 'Poppins-Medium',
                      fontSize: 12,
                      color: '#6c6c6c',
                      marginLeft: 'auto',
                    },
                  ]}>
                  ₹{data?.lead_value || ' 0.00'}
                </Text>
                      </View>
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
                      }}>
                      <View
                        style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
                        {data.phone && (
                          <TouchableOpacity
                            onPress={() => openDialer(data.phone)}
                            style={{
                              height: 32,
                              width: 32,
                              backgroundColor: '#2F1CD9',
                              borderRadius: 20,
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}>
                            <Icon name="phone" size={16} color={'white'} />
                          </TouchableOpacity>
                        )}
                        {data.phone && (
                          <TouchableOpacity
                            onPress={() => openWhatsApp(data.phone)}
                            style={{
                              height: 32,
                              width: 32,
                              backgroundColor: '#54dd1e',
                              borderRadius: 20,
                              justifyContent: 'center',
                              alignItems: 'center',
                            }}>
                            <Icon name="whatsapp" size={16} color="white" />
                          </TouchableOpacity>
                        )}
        
                        {data?.email && (
                          <TouchableOpacity
                            onPress={() => openGmail(data?.email)}
                            style={{
                              // marginLeft: 10,
                              height: 35,
                              width: 35,
                              backgroundColor: '#D9351C',
                              borderRadius: 20,
                              justifyContent: 'center',
                              alignItems: 'center',
                              elevation: 2,
                            }}>
                            <Icon name="envelope" size={16} color="#fff" />
                          </TouchableOpacity>
                        )}
                      </View>
                      <View
                        style={{
                          borderWidth: 1,
                          borderRadius: 15,
                          paddingHorizontal: 14,
                          paddingVertical: 5,
                          justifyContent: 'center',
                          alignItems: 'center',
                          borderColor: getStatusColor(data.status),
                          backgroundColor: getStatusBackgroundColor(data.status),
                        }}>
                        <Text
                          style={[
                            styles.title,
                            {
                              color: getStatusColor(data.status),
                              fontFamily: 'Poppins-Medium',
                              fontSize: 10,
                            },
                          ]}>
                          {data.status === 'N'
                            ? 'New'
                            : data.status === 'L'
                            ? 'Lost'
                            : data.status === 'W'
                            ? 'Win'
                            : data.status === 'C'
                            ? 'Contacted'
                            : 'Qualified' || 'N/A'}
                        </Text>
                      </View>
                    </View>
                  </View>

          <FlatList
            data={contactList}
            keyExtractor={item => item.id.toString()}
            renderItem={renderItem}
            contentContainerStyle={{padding: 10}}
            onEndReached={() => {
              if (hasNextPage && !isFetchingNextPage) {
                fetchNextPage();
              }
            }}
            onEndReachedThreshold={0.9}
            ListFooterComponent={
              isFetchingNextPage ? (
                <ActivityIndicator style={{margin: 20}} />
              ) : null
            }
          />
        </>
      )}

      <Modal visible={modalVisible} transparent={true} animationType="fade">
        <TouchableWithoutFeedback
          onPress={() => {
            setModalVisible(false);
          }}>
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.8)',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <TouchableOpacity
              style={{position: 'absolute', top: 40, right: 20, zIndex: 1}}
              onPress={() => setModalVisible(false)}>
              <Icon name="times" size={30} color="white" />
            </TouchableOpacity>

            <Image
              source={{uri: viewImage}}
              style={{
                width: width,
                height: height,
                resizeMode: 'contain',
              }}
            />
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  constainer: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  contactButtonContainer: {
    height: 55,
    width: 55,
    borderRadius: hp(12),
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    backgroundColor: COLORS.primaryColor,
    bottom: 20,
    right: 20,
  },
  card: {
    backgroundColor: COLORS.white,
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    // elevation: 4,
    marginVertical: 6,
    gap: 4,
  },
  label: {
    color: '#4f4f4f',
    fontFamily: 'Poppins-SemiBold',
    fontSize: 12,
  },
  title: {
    color: COLORS.subTitle,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
  },
  searchInput: {
    backgroundColor: '#fff',
    padding: 10,
    marginHorizontal: 10,
    marginTop: 10,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    // marginTop: 50,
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
  filterContainer: {
    backgroundColor: '#f8f8f8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 20,
    paddingVertical: 13,
    position: 'absolute',
    right: 12,
    top: 11,
  },
});
export default ActionAdminHistory;
