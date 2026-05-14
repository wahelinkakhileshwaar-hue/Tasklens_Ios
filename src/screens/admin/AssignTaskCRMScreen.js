import React, {useState, useCallback, useEffect, useMemo} from 'react';
import {
  View,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
  Text,
  FlatList,
  RefreshControl,
  Keyboard,
  ActivityIndicator,
  TextInput,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {useNavigation, useFocusEffect} from '@react-navigation/native';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {textFonts} from '../../utilities/TypoGraphy';
import TaskConfirmationModal from '../../components/Custom/TaskConfirmationModal';
import {AllFILTERS, getStatusStyle} from '../../utilities/Helpers';
import {useQuery} from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {useAppSelector} from '../../store/store';
import axios from 'axios';
import useErrorHandler from '../../hooks/useErrorHandler';
import {BaseURL, BaseURLAdmin} from '../../config';
import {TaskSkeleton} from '../../components/Custom/SkeletonLoading';
import {NoData} from '../../components/Custom/NoData';
import {FILTERS} from '../../utilities/Helpers';
import apiCall from '../../utilities/Helpers';
import {useMutation} from '@tanstack/react-query';
import FilterModal from '../../components/Custom/FilterModel';
import {useInfiniteQuery} from '@tanstack/react-query';
import moment from 'moment';
import {CountTaskSkeletion} from '../../components/Custom/SkeletonLoading';
import QuickTaskModal from '../../components/QuickTaskModal';
import Entypo from 'react-native-vector-icons/Entypo';
import Loader from '../../components/Custom/Loader';
import {getStatusBackgroundColor} from '../../utilities/Helpers';
import {getStatusColor} from '../../utilities/Helpers';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import {openWhatsApp} from '../../utilities/Helpers';
import {openGmail} from '../../utilities/Helpers';
import Icon from 'react-native-vector-icons/FontAwesome';
import {apiCallAdmin} from '../../utilities/Helpers';
import Toast from 'react-native-toast-message';

const AssignTaskCRMScreen = ({route}) => {
  const userId = route?.params?.id;
  const [activeTab, setActiveTab] = useState('Tasks');
  const [search, setSearch] = useState('');
  const navigation = useNavigation();
  const isFocused = useNavigation();
  const [show, setShow] = useState(false);
  const [date, setDate] = useState(new Date());
  const year = moment(date).format('YYYY');
  const [selectedIds, setSelectedIds] = useState([]);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const years = Array.from(
    {length: 10},
    (_, i) => new Date().getFullYear() - i,
  );
  const showPicker = useCallback(value => setShow(value), []);

  const fetchTaskListData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/inctvempTask?page=${pageParam}&search=${search}&type=${
        activeTab === 'Tasks' ? 'T' : 'L'
      }&id=${userId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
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
    queryKey: ['data', search, activeTab],
    queryFn: fetchTaskListData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.Total_rows ?? 0;
      const currentPage = lastPage?.page ?? 1;
      const pageSize = lastPage?.pageSize ?? 25;
      const totalPages = Math.ceil(total / pageSize);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const taskData = data?.pages?.flatMap(page => page.data) || [];
  const leadsData = data?.pages?.flatMap(page => page.data) || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const {isPending: isAssignUpdate, mutate: assignUpdateMutate} = useMutation({
    mutationFn: ({}) =>
      apiCallAdmin(
        '/assignTl',
        {
          assignid: userId,
          data: selectedIds,
          type: activeTab === 'Tasks' ? 'T' : 'L',
        },
        token,
      ),
    onSuccess: res => {
      navigation.goBack();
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

  const toggleSelect = id => {
    setSelectedIds(prev =>
      prev.includes(id) ? prev.filter(itemId => itemId !== id) : [...prev, id],
    );
  };

  const allSelected =
    selectedIds.length === taskData.length && taskData.length > 0;

  const toggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(taskData.map(item => item.id));
    }
  };

  const renderItem = ({item}) => {
    const isSelected = selectedIds.includes(item.id);
    return (
      <TouchableOpacity
        onPress={() => {
          toggleSelect(item.id);
        }}
        activeOpacity={0.9}
        key={item.id}
        style={[
          styles.cardContainer,
          {
            backgroundColor: isSelected ? '#EDFBFF' : 'white',
            borderWidth: isSelected ? 1.5 : 0,
            borderColor: isSelected ? COLORS.primaryColor : COLORS.subTitle,
            elevation: 1.5,
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 2},
            shadowOpacity: 0.25,
            shadowRadius: 1,
          },
        ]}>
        <View style={[styles.headerRow, {}]}>
          <View style={{flex: 1}}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                flex: 1,
                justifyContent: 'space-between',
              }}>
              <Text
                style={[
                  styles.title,
                  {
                    flexShrink: 1,
                    flexWrap: 'wrap',
                    color: item.status === 'OH' ? '#808080' : '#000',
                  },
                ]}>
                {item.title}
              </Text>
              <TouchableOpacity
                onPress={() => toggleSelect(item.id)}
                style={[
                  styles.circle,
                  {borderColor: isSelected ? COLORS.primaryColor : '#ccc'},
                ]}>
                {isSelected && <View style={styles.innerCircle} />}
              </TouchableOpacity>
            </View>
            <View style={styles.infoRow}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}>
                <Entypo name="stopwatch" size={12} color={COLORS.subTitle} />
                <Text style={styles.infoText}>
                  {item.from_date
                    ? moment(item.from_date).format('HH:mm A')
                    : 'N/A'}
                </Text>
                {item.to_date && (
                  <Text style={styles.infoText}>
                    {'- '}
                    {item.to_date
                      ? moment(item.to_date).format('HH:mm A')
                      : 'N/A'}
                  </Text>
                )}
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(0.5),
                }}>
                <Entypo name="calendar" size={12} color={COLORS.subTitle} />
                <Text style={styles.infoText}>
                  {item.from_date
                    ? moment(item.from_date).format('MMM DD, YYYY')
                    : 'N/A'}
                </Text>
                {item.to_date && (
                  <Text style={styles.infoText}>
                    {'- '}
                    {item.to_date
                      ? moment(item.to_date).format('MMM DD, YYYY')
                      : 'N/A'}
                  </Text>
                )}
              </View>
            </View>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: hp(1),
          }}>
          <View style={styles.tagRow}>
            <View
              style={{
                backgroundColor:
                  item.task_typ === 'T'
                    ? '#FFF2EB'
                    : item.task_typ === 'E'
                    ? '#FFFDED'
                    : item.task_typ === 'R'
                    ? '#FFEBFB'
                    : '#000',
                borderRadius: hp(1.5),
                paddingHorizontal: hp(1.5),
                paddingVertical: hp(0.3),
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              <Text
                style={[
                  styles.tag,
                  {
                    color:
                      item.task_typ === 'T'
                        ? '#B34F17'
                        : item.task_typ === 'E'
                        ? '#BFA72C'
                        : item.task_typ === 'R'
                        ? '#B0208C'
                        : '#000',
                  },
                ]}>
                {item.task_typ === 'T'
                  ? 'Task'
                  : item.task_typ === 'E'
                  ? 'Event'
                  : item.task_typ === 'R'
                  ? 'Reminder'
                  : 'N/A'}
              </Text>
            </View>
          </View>
          <View
            style={{
              backgroundColor:
                item.priority === 'H'
                  ? '#FFF2F2'
                  : item.priority === 'L'
                  ? '#F2FFF2'
                  : item.priority === 'M'
                  ? '#EDF3FF'
                  : '#000',
              borderRadius: hp(1.5),
              paddingHorizontal: hp(1.5),
              paddingVertical: hp(0.3),
              justifyContent: 'center',
              alignItems: 'center',
            }}>
            <Text
              style={[
                styles.tag,
                {
                  color:
                    item.priority === 'H'
                      ? '#FF7070'
                      : item.priority === 'L'
                      ? '#4CA64D'
                      : item.priority === 'M'
                      ? '#3D5EA8'
                      : '#000',
                  fontFamily: 'Poppins-Medium',
                },
              ]}>
              {item.priority === 'H'
                ? 'High'
                : item.priority === 'L'
                ? 'Low'
                : item.priority === 'M'
                ? 'Medium'
                : ''}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  const renderLeadsItem = ({item}) => {
    const isSelected = selectedIds.includes(item.id);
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
    return (
      <View
        style={[
          styles.card,
          {
            backgroundColor: isSelected ? '#EDFBFF' : 'white',
            borderWidth: isSelected ? 1.5 : 0,
            borderColor: isSelected ? COLORS.primaryColor : COLORS.subTitle,
          },
        ]}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
            <Feather name="user" size={18} color={COLORS.subTitle} />
            <Text
              style={{
                color: COLORS.black,
                fontSize: 16,
                fontFamily: 'Poppins-SemiBold',
              }}>
              {item.contact_name}
            </Text>
          </View>

          <TouchableOpacity
            onPress={() => toggleSelect(item.id)}
            style={[
              styles.circle,
              {borderColor: isSelected ? COLORS.primaryColor : '#ccc'},
            ]}>
            {isSelected && <View style={styles.innerCircle} />}
          </TouchableOpacity>
        </View>
        <View style={{flexDirection: 'row', alignItems: 'center', gap: 5}}>
          <FontAwesome5 name="building" size={18} color={COLORS.subTitle} />
          <Text
            style={{
              fontSize: 14,
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
            }}>
            {item.company_name || 'XYZ'}
          </Text>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 5,
            paddingRight: hp(2),
          }}>
          <MaterialIcons name="event-note" size={17} color={COLORS.subTitle} />
          <Text
            style={{
              fontSize: 13,
              color: COLORS.black,
              fontFamily: 'Poppins-Medium',
            }}>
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
          }}>
          <View style={{flexDirection: 'row', alignItems: 'center', gap: 10}}>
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
                }}>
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
                }}>
                <Icon name="whatsapp" size={16} color="white" />
              </TouchableOpacity>
            )}
            {item?.email && (
              <TouchableOpacity
                onPress={() => openGmail(item?.email)}
                style={{
                  height: 35,
                  width: 35,
                  backgroundColor: '#fff',
                  borderRadius: 20,
                  justifyContent: 'center',
                  alignItems: 'center',
                  elevation: 2,
                }}>
                <Icon name="envelope" size={16} color="#ff5b3b" />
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
              borderColor: getStatusColor(item.status),
              backgroundColor: getStatusBackgroundColor(item.status),
            }}>
            <Text
              style={[
                styles.title,
                {
                  color: getStatusColor(item.status),
                  fontFamily: 'Poppins-Medium',
                  fontSize: 10,
                },
              ]}>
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
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`Assign ${activeTab}`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => showPicker(true)}
        style={styles.yearButton}>
        <Text style={styles.yearText}>{moment(date).format('YYYY')}</Text>
      </TouchableOpacity>

      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === 'Tasks' && styles.activeTabItem,
          ]}
          onPress={() => {
            setActiveTab('Tasks');
          }}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'Tasks' && styles.activeTabText,
            ]}>
            Tasks
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[
            styles.tabItem,
            activeTab === 'Leads' && styles.activeTabItem,
          ]}
          onPress={() => {
            setSelectedIds([]), setSearch('');
            setActiveTab('Leads');
          }}>
          <Text
            style={[
              styles.tabText,
              activeTab === 'Leads' && styles.activeTabText,
            ]}>
            Leads
          </Text>
        </TouchableOpacity>
      </View>

      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
        }}>
        <View style={[styles.searchBarContainer, {flex: 1.8}]}>
          <TextInput
            style={styles.searchInput}
            placeholder={
              activeTab === 'Tasks' ? 'Search Task,' : 'Search Leads'
            }
            placeholderTextColor={COLORS.subTitle}
            value={search}
            onChangeText={text => setSearch(text)}
          />
          <TouchableOpacity activeOpacity={0.9} style={styles.filterContainer}>
            <Feather name="search" size={16} color={COLORS.subTitle} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            toggleSelectAll();
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: hp(1),
            backgroundColor: allSelected ? '#EDFBFF' : '#F7F7F7',
            paddingVertical: hp(1.5),
            marginTop: hp(1),
            flex: 1,
            borderRadius: 8,
            paddingHorizontal: hp(1),
            marginHorizontal: hp(1.5),
          }}>
          <Text
            style={[
              styles.tag,
              {
                color: allSelected ? COLORS.primaryColor : '#6E6E6E',
              },
            ]}>
            {activeTab === 'Tasks' ? 'Select All' : 'Select All'}
          </Text>
          <TouchableOpacity
            onPress={toggleSelectAll}
            style={[
              styles.circle,
              {borderColor: allSelected ? COLORS.primaryColor : '#ccc'},
            ]}>
            {allSelected && <View style={styles.innerCircle} />}
          </TouchableOpacity>
        </TouchableOpacity>
      </View>

      {isLoading && <Loader isLoading={isLoading} />}
      {!isLoading && taskData.length === 0 && (
        <View style={styles.emptyContainer}>
          <NoData title="No Data Here" subTitle="No task Here" />
        </View>
      )}
      {!isLoading && taskData.length > 0 && (
        <>
          <FlatList
            data={activeTab === 'Tasks' ? taskData : leadsData}
            renderItem={activeTab === 'Tasks' ? renderItem : renderLeadsItem}
            keyExtractor={item => item.id.toString()}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            ListFooterComponent={() =>
              isLoading || isRefetching ? (
                <ActivityIndicator size="small" color={COLORS.primaryColor} />
              ) : null
            }
            contentContainerStyle={{paddingBottom: hp(1)}}
          />
          <View style={styles.buttonContainer}>
            <TouchableOpacity
              onPress={() => {
                navigation.goBack();
              }}
              activeOpacity={0.9}
              style={styles.button}>
              <Text
                style={{
                  color: COLORS.subTitle,
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Medium',
                }}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => {
                assignUpdateMutate({});
              }}
              style={[styles.button, {backgroundColor: COLORS.primaryColor}]}>
              <Text
                style={{
                  color: 'white',
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Medium',
                }}>
                {isAssignUpdate ? (
                  <ActivityIndicator size={'small'} color={COLORS.white} />
                ) : (
                  'Assign'
                )}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {show && (
        <Modal
          transparent
          onRequestClose={() => setShow(false)}
          animationType="fade">
          <TouchableWithoutFeedback onPress={() => setShow(false)}>
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: 'rgba(0,0,0,0.3)',
              }}>
              <View
                style={{
                  backgroundColor: 'white',
                  borderRadius: 10,
                  padding: 20,
                  width: '60%',
                  maxHeight: 300,
                }}>
                <Text
                  style={{
                    color: COLORS.subTitle,
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.sm.fontSize,
                  }}>
                  Select Year
                </Text>
                <FlatList
                  data={years}
                  keyExtractor={item => item.toString()}
                  renderItem={({item}) => (
                    <TouchableOpacity
                      style={{
                        borderBottomWidth: 0.5,
                        borderBottomColor: '#EDEDED',
                      }}
                      onPress={() => {
                        setDate(new Date(item, 0));
                        setShow(false);
                      }}>
                      <Text
                        style={{
                          fontSize: 18,
                          padding: 10,
                          fontFamily: 'Poppins-Medium',
                        }}>
                        {item}
                      </Text>
                    </TouchableOpacity>
                  )}
                />
              </View>
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#f5feff',
  },
  tabItem: {
    flex: 1,
    paddingVertical: hp(2.3),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabItem: {
    borderBottomColor: '#17b2ce',
  },
  tabText: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    textAlign: 'center',
  },
  activeTabText: {
    color: '#17b2ce',
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  menuSubTitle: {
    color: COLORS.subTitle,
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 20,
    borderColor: '#ccc',
    borderWidth: 1,
    marginLeft: hp(1.5),
    marginVertical: hp(0.5),
    justifyContent: 'space-between',
  },
  searchInput: {
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
    flex: 1,
  },
  filterContainer: {
    paddingRight: hp(1),
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardContainer: {
    backgroundColor: COLORS.white,
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.5),
    borderRadius: hp(1.5),
    marginHorizontal: hp(1.5),
    marginVertical: hp(0.8),
    rowGap: hp(1),
  },
  tagRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
  tag: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
  },
  showTag: {
    paddingHorizontal: hp(1),
    paddingVertical: hp(0.5),
    borderWidth: 0.5,
    borderRadius: 8,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
    alignSelf: 'flex-start',
  },
  infoText: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    color: '#9C9C9C',
  },
  title: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
  },
  description: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.placeHolderColor,
    fontFamily: 'Poppins-Light',
  },
  buttonContainer: {
    elevation: 2,
    backgroundColor: '#FAFAFA',
    paddingVertical: hp(1),
    paddingHorizontal: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
  },
  button: {
    paddingVertical: hp(1.8),
    paddingHorizontal: hp(1.5),
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 1,
    flex: 1,
    borderRadius: hp(4),
  },
  dashLine: {
    borderWidth: 0.3,
    borderRadius: 1,
    borderColor: '#EDEDED',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: hp(1),
    // justifyContent: 'space-between',
    rowGap: hp(0.8),
  },
  circle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    justifyContent: 'center',
    alignItems: 'center',
    // marginRight: 8,
  },
  innerCircle: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: COLORS.primaryColor,
  },
  card: {
    backgroundColor: '#ffffff',
    borderRadius: 6,
    paddingHorizontal: 10,
    paddingVertical: 10,
    elevation: 4,
    marginVertical: 6,
    gap: 8,
    marginHorizontal: hp(1.5),
  },
  yearButton: {
    borderRadius: hp(20),
    paddingHorizontal: hp(3),
    paddingVertical: hp(0.8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    position: 'absolute',
    right: 10,
    top: hp(7),
  },
  yearText: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
});

export default AssignTaskCRMScreen;
