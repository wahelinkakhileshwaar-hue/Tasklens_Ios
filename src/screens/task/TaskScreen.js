import React, { useState, useCallback, useEffect, useMemo } from 'react';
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
  TextInput
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Feather from 'react-native-vector-icons/Feather';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { textFonts } from '../../utilities/TypoGraphy';
import TaskConfirmationModal from '../../components/Custom/TaskConfirmationModal';
import { AllFILTERS, getStatusStyle } from '../../utilities/Helpers';
import { useQuery } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAppSelector } from '../../store/store';
import axios from 'axios';
import useErrorHandler from '../../hooks/useErrorHandler';
import { BaseURL } from '../../config';
import { TaskSkeleton } from '../../components/Custom/SkeletonLoading';
import { NoData } from '../../components/Custom/NoData';
import { FILTERS } from '../../utilities/Helpers';
import apiCall from '../../utilities/Helpers';
import { useMutation } from '@tanstack/react-query';
import FilterModal from '../../components/Custom/FilterModel';
import { useInfiniteQuery } from '@tanstack/react-query';
import moment from 'moment';
import { CountTaskSkeletion } from '../../components/Custom/SkeletonLoading';
import QuickTaskModal from '../../components/QuickTaskModal';
import Entypo from 'react-native-vector-icons/Entypo';
import Toast from 'react-native-toast-message';
import { BaseURLAdmin } from '../../config';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';

const filterColors = {
  T: COLORS.green,
  O: COLORS.errorTextColor,
  U: '#ffbe17',
};

const sectionShortMap = {
  Today: 'Td',
  Tomorrow: 'Tm',
  Upcoming: 'Up',
  Completed: 'Co',
};

const TaskScreen = ({ route }) => {
  const UpcomingCount = route?.params?.UpcomingCount || null;
  const navigation = useNavigation();
  const isFocused = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [selected, setSelected] = useState('');
  const [search, setSearch] = useState('');
  const [searchTask, setSearchTask] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [showQuickModal, setShowQuickModal] = useState(false);
  const [activeSection, setActiveSection] = useState('Td');
  const [modalVisible, setModalVisible] = useState(false);
  const [taskId, setTaskId] = useState(0);
  const [currentTaskStatus, setCurrentTaskStatus] = useState('');
  const [taskStatus, setTaskStatus] = useState('');
  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );

  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchTaskListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/taskList?page=${pageParam}&task_status=${activeSection}&emp_id=${selected || ''}&search=${searchTask}`,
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
    queryKey: ['data', activeSection,searchTask,selected],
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
    if (isFocused && UpcomingCount) {
      refetch();
      setActiveSection(UpcomingCount);
    }
  }, [isFocused, UpcomingCount]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const taskData = data?.pages?.flatMap(page => page.data) || [];

  useFocusEffect(
    useCallback(() => {
      refetch();
    }, []),
  );

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const getPriorityColor = priority => {
    switch (priority) {
      case 'H':
        return '#FF4C4C';
      case 'M':
        return '#3D5EA8';
      case 'L':
        return '#4CAF50';
      default:
        return '#ccc';
    }
  };

  const { isPending: isChangeTaskStatus, mutate: changeTaskStatusMutate } =
    useMutation({
      mutationFn: () =>
        apiCall(
          '/taskStatus',
          {
            Id: taskId || '',
            endT: currentTaskStatus,
          },
          token,
        ),
      onSuccess: res => {
        Toast.show({
          type: 'success',
          text1: `${res?.data?.message}`,
        });
        setModalVisible(false);
        refetch();
      },
      onError: error => {
        const message =
          error?.response?.data?.msg ||
          error?.message ||
          'Something went wrong';
        Toast.show({
          type: 'error',
          text1: `${message}`,
        });
        setModalVisible(false);
      },
    });

    const fetchEmployeeListData = async ({pageParam = 1, queryKey}) => {
    const [_key, search, token] = queryKey;
    const response = await axios.get(
      `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${search}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );

    return {
      data: response.data?.data ?? [],
      nextPage: response.data?.data?.length > 0 ? pageParam + 1 : undefined,
    };
  };
  const {
    data: EmployeeData,
    isLoading: isEmployeeLoading,
    fetchNextPage: fetchNextPageEmployee,
    hasNextPage: hasNextPageEmployee,
    isFetchingNextPage: isFetchingNextPageEmployee,
  } = useInfiniteQuery({
    queryKey: ['EmployeeData', search, token], // include token too
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const loadMores = () => {
    if (hasNextPageEmployee && !isFetchingNextPageEmployee) {
      fetchNextPageEmployee();
    }
  };
  const employeeData = EmployeeData?.pages?.flatMap(page => page.data) || [];  

  const renderItem = ({ item }) => {
    const isOverdue =
      activeSection === 'Td' &&
      moment(item.from_date).isBefore(moment(), 'day');
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        disabled={item.status === 'CO'}
        onPress={() => {
          navigation.navigate('UpdateTaskScreen', { item: item });
        }}
        key={item.id}
        style={[
          styles.cardContainer,
          {
            backgroundColor: isOverdue && '#FCFAFA',
            borderWidth: isOverdue ? 0.5 : 0.5,
            borderColor: isOverdue ? '#FF9191' : COLORS.subTitle,
          },
        ]}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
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
            ]}
          >
            {item.priority === 'H'
              ? 'High'
              : item.priority === 'L'
              ? 'Low'
              : item.priority === 'M'
              ? 'Medium'
              : ''}
          </Text>

          {isOverdue && (
            <Text
              style={{
                color: COLORS.errorTextColor,
                fontFamily: 'Poppins-SemiBold',
                fontSize: 14,
              }}
            >
              OverDue
            </Text>
          )}
        </View>

        <View style={styles.dashLine} />
        <View
          style={[
            styles.headerRow,
            {
              borderLeftWidth: 2,
              borderLeftColor: getPriorityColor(item.priority),
            },
          ]}
        >
          <View style={{ flex: 1, marginLeft: hp(1.5) }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'flex-start',
                flexWrap: 'wrap',
                flex: 1,
                justifyContent: 'space-between',
              }}
            >
              <Text
                style={[
                  styles.title,
                  {
                    flexShrink: 1,
                    flexWrap: 'wrap',
                    textDecorationLine:
                      item.status === 'CO' || item.status === 'OH'
                        ? 'line-through'
                        : 'none',
                    color:
                      item.status === 'CO' || item.status === 'OH'
                        ? '#808080'
                        : '#000',
                  },
                ]}
              >
                {item.title}
              </Text>

              {item.status === 'CO' && (
                <Text
                  style={[
                    styles.title,
                    {
                      flexShrink: 1,
                      flexWrap: 'wrap',
                      color: COLORS.green,
                      fontSize: textFonts.xs.fontSize,
                    },
                  ]}
                >
                  {item.status === 'CO' ? 'Completed' : ''}
                </Text>
              )}
              {item.status === 'OH' && (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    style={[
                      styles.title,
                      {
                        flexShrink: 1,
                        flexWrap: 'wrap',
                        color: COLORS.subTitle,
                        fontSize: textFonts.xs.fontSize,
                      },
                    ]}
                  >
                    {item.status === 'OH' ? 'On Hold' : ''}
                  </Text>
                  <Entypo
                    name="chevron-small-right"
                    size={20}
                    color={COLORS.subTitle}
                  />
                </View>
              )}

              {item.status === 'NS' && (
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Text
                    style={[
                      styles.title,
                      {
                        flexShrink: 1,
                        flexWrap: 'wrap',
                        color: COLORS.errorTextColor,
                        fontSize: textFonts.xs.fontSize,
                      },
                    ]}
                  >
                    {item.status === 'NS' ? 'Pending' : ''}
                  </Text>
                  <Entypo
                    name="chevron-small-right"
                    size={20}
                    color={COLORS.errorTextColor}
                  />
                </View>
              )}
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoText}>
                {item.from_date
                  ? moment(item.from_date).format('DD MMM YYYY HH:mm A')
                  : 'N/A'}
              </Text>
              {item.to_date && (
                <Text style={styles.infoText}>
                  {' --'}{' '}
                  {item.to_date
                    ? moment(item.to_date).format('DD MMM YYYY HH:mm A')
                    : 'N/A'}
                </Text>
              )}
            </View>
          </View>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            paddingTop: hp(1),
          }}
        >

 <View style={styles.tagRow}>
            <Feather name="user" size={15} color={COLORS.subTitle} />
            <Text style={styles.tag}>
              {item.assigned_to}
            </Text>
          </View>

          <View style={styles.tagRow}>
            <MaterialIcons name="task-alt" size={16} color={COLORS.subTitle} />
            <Text style={styles.tag}>
              {item.task_typ === 'T'
                ? 'Task'
                : item.task_typ === 'E'
                ? 'Event'
                : item.task_typ === 'R'
                ? 'Reminder'
                : 'N/A'}
            </Text>
          </View>
          {item.due_date && (
            <Text style={styles.infoText}>
              Due Date :{' '}
              {item.due_date
                ? moment(item.due_date).format('DD MMM YYYY')
                : 'N/A'}
            </Text>
          )}
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={false}
        isImage={false}
        headerTitle={false}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={styles.headerContiner}>
        <Text style={[styles.titles, { fontFamily: 'Poppins-SemiBold' }]}>
          Tasks
        </Text>
      </View>

    {AccountType === 'T' &&
 <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => setShowDatePicker(true)}
        style={[
          styles.notificationContniners,
          {flexDirection: 'row', alignItems: 'center'},
        ]}>
        <CustomSelectDropdown
          data={employeeData}
          selectedValue={selected}
          onSelect={item => setSelected(item.id)}
          placeholder="All Staff"
          isShift={false}
          isDepartment={false}
          onSearch={setSearch}
          onEndReached={loadMores}
          loading={isFetchingNextPageEmployee}
          search={search}
          isEmployee={true}
          isAdminTask={true}
          setSelectedValue={setSelected}
        />
      </TouchableOpacity>
}


      <View style={styles.tabContainer}>
        {['Today', 'Tomorrow', 'Upcoming', 'Completed'].map(section => {
          const sectionKey = sectionShortMap[section];
          const isActive = activeSection === sectionKey;
          return (
            <TouchableOpacity
              key={section}
              style={[styles.tab, isActive && styles.activeTab]}
              onPress={() => setActiveSection(sectionKey)}
            >
              <Text style={[styles.tabText, isActive && styles.activeTabText]}>
                {section}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>


  <View style={styles.searchBarContainer}>
         <TextInput
           style={styles.searchInput}
           placeholder="Search tasks or employee name..."
           placeholderTextColor={COLORS.subTitle}
           value={searchTask}
           onChangeText={setSearchTask}
         />
         <TouchableOpacity activeOpacity={0.9} style={styles.filterContainer}>
           <Feather name="search" size={16} color={COLORS.subTitle} />
         </TouchableOpacity>
       </View>

      {isLoading && <TaskSkeleton />}
      {!isLoading && taskData.length === 0 && (
        <View style={styles.emptyContainer}>
          <NoData title="No Data Here" subTitle="No task Here" />
        </View>
      )}
      {!isLoading && taskData.length > 0 && (
        <FlatList
          data={taskData}
          renderItem={renderItem}
          keyExtractor={item => item.id.toString()}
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
          contentContainerStyle={{ paddingVertical: hp(1) }}
        />
      )}

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          setShowQuickModal(true);
        }}
        style={[
          styles.floatingButton,
          {
            backgroundColor: COLORS.primaryColor,
          },
        ]}
      >
        <Feather name="plus" size={24} color={COLORS.white} />
      </TouchableOpacity>

      {modalVisible && (
        <TaskConfirmationModal
          visible={modalVisible}
          title="Confirm Status"
          subtitle="Are you sure you want to Change your Status?"
          confirmText={taskStatus === 'NS' ? 'Completed' : ''}
          cancelText="Start"
          onConfirm={() => {
            if (taskId) {
              changeTaskStatusMutate();
            }
          }}
          isMarkResolved={true}
          isLoading={isChangeTaskStatus}
          onCancel={() => setModalVisible(false)}
          status={taskStatus}
        />
      )}

      {showQuickModal && (
        <QuickTaskModal
          modalVisible={showQuickModal}
          setModalVisible={setShowQuickModal}
          onclose={() => setShowQuickModal(false)}
          refetch={refetch}
        />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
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
  headerContiner: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    position: 'absolute',
    top: hp(8),
    marginHorizontal: hp(1),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  flexrowContainer: {
    gap: hp(2),
  },
  filterContaioner: {
    backgroundColor: COLORS.white,
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  filterMoreContaioner: {
    backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(15),
    paddingVertical: hp(1.2),
    paddingHorizontal: hp(1.2),
  },
  textTitle: {
    color: COLORS.black,
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.sm.textFonts,
  },
  filterScroll: {
    marginHorizontal: hp(1),
    marginVertical: hp(2),
    backgroundColor: COLORS.white,
    paddingVertical: hp(2),
    borderRadius: hp(1),
    alignItems: 'center',
    justifyContent: 'space-between',
    flexDirection: 'row',
    paddingHorizontal: hp(1.5),
  },
  cardContainer: {
    backgroundColor: COLORS.white,
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.5),
    borderRadius: hp(1),
    marginHorizontal: hp(1.5),
    marginVertical: hp(0.8),
    rowGap: hp(1),
    elevation: 0,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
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
  infoRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    // justifyContent: 'space-between',
    rowGap: hp(0.5),
  },
  infoText: {
    fontSize: 12,
    fontFamily: 'Poppins-Light',
    color: '#9C9C9C',
  },
  dashLine: {
    borderWidth: 0.3,
    borderRadius: 1,
    borderColor: '#EDEDED',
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
  dotIndicator: {
    position: 'absolute',
    top: 6,
    right: 5,
    height: 8,
    width: 8,
    borderRadius: hp(15),
    backgroundColor: COLORS.primaryColor,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: hp(2),
    paddingVertical: hp(2),
    backgroundColor: COLORS.white,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
    elevation: 1,
  },
  sectionTitle: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.black,
  },
  sectionCount: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.primaryColor,
  },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F5FCFF',
  },
  tab: {
    flex: 1,
    paddingVertical: 14,
    justifyContent: 'center',
    alignItems: 'center',
  },
  activeTab: {
    flex: 1,
    borderBottomColor: COLORS.primaryColor,
    borderBottomWidth: 2,
    paddingVertical: 14,
  },
  tabText: {
    fontSize: 13,
    color: '#757575',
    fontFamily: 'Poppins-SemiBold',
  },
  activeTabText: {
    fontSize: textFonts.xs.fontSize,
    color: '#1E778F',
    fontFamily: 'Poppins-SemiBold',
  },
  emptyContainer: {
    marginTop: 20,
    alignItems: 'center',
  },
   notificationContniners: {
    // height: hp(4.5),
    paddingHorizontal: hp(1.5),
    // borderRadius: hp(10),
    // backgroundColor: COLORS.white,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    right: hp(1.5),
    top: hp(7),
  },
    searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginHorizontal: hp(1.5),
    marginTop: hp(2),
    marginBottom: hp(1),
  },
  searchInput: {
    flex: 1,
    paddingVertical: hp(1.6),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
  },
   filterContainer: {
    padding: hp(1.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
});
export default TaskScreen;
