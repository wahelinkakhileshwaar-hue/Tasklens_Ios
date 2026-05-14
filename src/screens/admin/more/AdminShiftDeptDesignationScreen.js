import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Modal,
  TextInput,
  Platform,
  SafeAreaView,
  ScrollView,
  Alert,
  TouchableWithoutFeedback,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import Entypo from 'react-native-vector-icons/Entypo';
import { styles } from './styles';
import ConfirmationModal from '../../../components/Custom/ConfirmationModal';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { useMutation } from '@tanstack/react-query';
import { useQuery } from '@tanstack/react-query';
import { apiCallAdmin } from '../../../utilities/Helpers';
import { useAppSelector } from '../../../store/store';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { BaseURLAdmin } from '../../../config';
import moment from 'moment';
import Loader from '../../../components/Custom/Loader';
import { NoData } from '../../../components/Custom/NoData';
import { textFonts } from '../../../utilities/TypoGraphy';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { isPastDate } from '../../../utilities/Helpers';
import DateTimePickerModal from '../../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';

const formatTime = date => {
  const d = new Date(date);
  let hours = d.getHours();
  const minutes = d.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';
  hours = hours % 12;
  hours = hours ? hours : 12; // 0 becomes 12
  const hh = String(hours).padStart(2, '0');
  const mm = String(minutes).padStart(2, '0');
  return `${hh}:${mm} ${ampm}`;
};

const formatTimes = date => {
  const d = new Date(date);
  const h = String(d.getHours()).padStart(2, '0');
  const m = String(d.getMinutes()).padStart(2, '0');
  const s = String(d.getSeconds()).padStart(2, '0');
  return `${h}:${m}:${s}`;
};

const AdminShiftDeptDesignationScreen = ({ route }) => {
  const Type = route?.params?.item;
  const isFocused = useIsFocused();
  const naviagtion = useNavigation();
  const [activeTab, setActiveTab] = useState(Type?.title || '');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [shifts, setShifts] = useState();
  const [departments, setDepartments] = useState();
  const [leaves, setLeaves] = useState();
  const [designations, setDesignations] = useState();
  const [listId, setListId] = useState(null);
  const [modalVisible, setModalVisible] = useState(false);
  const [name, setName] = useState('');
  const [days, setDays] = useState('');
  const [level, setLevel] = useState('');
  const [showStartPicker, setShowStartPicker] = useState(false);
  const [showEndPicker, setShowEndPicker] = useState(false);
  const [startTime, setStartTime] = useState(new Date().setHours(9, 0, 0, 0));
  const [endTime, setEndTime] = useState(new Date().setHours(17, 0, 0, 0));
  const [punchMode, setPunchMode] = useState('any');
  const [holidayList, setHolidayList] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);
  const [toleranceMinutes, setToleranceMinutes] = useState('');
  const [modalVisibles, setModalVisibles] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState({
    title: '',
    subtitle: '',
    onConfirm: null,
  });

  const openAddModal = () => {
    // reset form
    setName('');
    setDays('');
    setLevel('');
    setStartTime(new Date().setHours(9, 0, 0, 0));
    setEndTime(new Date().setHours(17, 0, 0, 0));
    setModalVisible(true);
  };

  const closeModal = () => setModalVisible(false);

  const showConfirm = (title, onConfirm) => {
    setConfirmConfig({ title, onConfirm });
    setModalVisibles(true);
  };

  const addItem = () => {
    let payload = {};
    if (activeTab === 'Shifts') {
      if (!name.trim())
        return Toast.show({
          type: 'error',
          text1: 'Shift name is required',
        });
      payload = {
        type: 'S',
        ...(listId && {
          id: listId,
        }),
        shift_name: name.trim(),
        shift_type: punchMode === 'any' ? 'O' : 'S',
        ...(punchMode === 'tolerance' && {
          start_tm: formatTimes(startTime),
          end_tm: formatTimes(endTime),
          tolerance_tm: Number(toleranceMinutes),
        }),
      };
    } else if (activeTab === 'Departments') {
      if (!name.trim()) return;
      Toast.show({
        type: 'error',
        text1: 'Department name is required',
      });
      payload = {
        type: 'D',
        ...(listId && {
          id: listId,
        }),
        dep_name: name.trim(),
      };
    } else if (activeTab === 'Leaves') {
      if (!name.trim()) return;
      Toast.show({
        type: 'error',
        text1: 'Leave type is required',
      });
      payload = {
        type: 'L',
        ...(listId && {
          id: listId,
        }),
        leave_nm: name.trim(),
        days: Number(days),
      };
    } else if (activeTab === 'Designations') {
      if (!name.trim()) return;
      Toast.show({
        type: 'error',
        text1: 'Designation title is required',
      });
      payload = {
        type: 'R',
        ...(listId && {
          id: listId,
        }),
        d_name: name.trim(),
      };
    } else if (activeTab === 'Holiday') {
      payload = {
        type: 'H',
        holidayIds: selectedIds,
      };
    }
    masterDeytailsMutation(payload);
  };

  const deleteItem = id => {
    setListId(id);
    showConfirm('Delete item', () => {
      if (activeTab === 'Shifts')
        setShifts(prev => prev.filter(i => i.id !== id));
      if (activeTab === 'Departments')
        setDepartments(prev => prev.filter(i => i.id !== id));
      if (activeTab === 'Leaves')
        setLeaves(prev => prev.filter(i => i.id !== id));
      if (activeTab === 'Designations')
        setDesignations(prev => prev.filter(i => i.id !== id));
    });
  };

  const fetchMasterData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/masterList?type=${Type?.type}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    setHolidayList(response?.data?.holidays);
    updateSelectedIds(response?.data?.holidays);
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: masterData,
  } = useQuery({
    queryKey: ['masterData'],
    queryFn: fetchMasterData,
    gcTime: 0,
  });

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', naviagtion);
    }
  }, [isError, error, isFocused]);

  const updateSelectedIds = list => {
    setSelectedIds(list?.filter(i => i.selected === 'Y').map(i => i.id));
  };

  const toggleHolidaySelection = id => {
    setHolidayList(prev => {
      const updated = prev.map(item =>
        item.id === id
          ? { ...item, selected: item.selected === 'Y' ? 'N' : 'Y' }
          : item,
      );
      updateSelectedIds(updated);
      return updated;
    });
  };

  // const toggleSelectAll = () => {
  //   setHolidayList(prev => {
  //     const allSelected =
  //       prev.length > 0 && prev.every(i => i.selected === 'Y');
  //     const updated = prev.map(i => ({
  //       ...i,
  //       selected: allSelected ? 'N' : 'Y',
  //     }));
  //     updateSelectedIds(updated);
  //     return updated;
  //   });
  // };

  const toggleSelectAll = () => {
    setHolidayList(prev => {
      // ✅ check only future/today holidays
      const futureHolidays = prev.filter(i => !isPastDate(i.holiday));

      const allFutureSelected =
        futureHolidays.length > 0 &&
        futureHolidays.every(i => i.selected === 'Y');

      const updated = prev.map(i => {
        if (isPastDate(i.holiday)) {
          return i; // ❌ don't change past holidays
        }
        return {
          ...i,
          selected: allFutureSelected ? 'N' : 'Y',
        };
      });

      updateSelectedIds(updated);
      return updated;
    });
  };

  const { isPending: isMasterPending, mutate: masterDeytailsMutation } =
    useMutation({
      mutationFn: payload => apiCallAdmin('/addMasters', payload, token),
      onSuccess: res => {
        refetch();
        closeModal();
      },
      onError: error => {
        const message =
          error?.response?.data?.message ||
          error?.message ||
          'Something went wrong';
      },
    });

  const {
    isPending: isDeleteMasterPending,
    mutate: deleteMasterDeytailsMutation,
  } = useMutation({
    mutationFn: () =>
      apiCallAdmin(
        '/deleteMasters',
        {
          type: Type?.type,
          id: listId,
        },
        token,
      ),
    onSuccess: res => {
      refetch();
      setModalVisibles(false);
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

  const renderItem = ({ item }) => {
    if (activeTab === 'Shifts') {
      return (
        <View style={styles.itemRow}>
          <View>
            <Text style={styles.itemTitle}>{item.shift_name}</Text>
            <Text style={styles.itemSub}>
              {item.start_tm
                ? `${moment(item.start_tm, 'HH:mm:ss').format(
                    'h:mm A',
                  )} — ${moment(item.end_tm, 'HH:mm:ss').format('h:mm A')}`
                : 'Punch any time'}
            </Text>
          </View>
          <View style={styles.itemActions}>
            <TouchableOpacity
              style={styles.editContainer}
              onPress={() => {
                setListId(item?.id);
                setName(item.shift_name);
                setStartTime(
                  item.start_tm ? parseTimeToDate(item.start_tm) : new Date(),
                );
                setEndTime(
                  item.end_tm ? parseTimeToDate(item.end_tm) : new Date(),
                );
                setModalVisible(true);
              }}
            >
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => deleteItem(item.id)}
              style={styles.deleteContainer}
            >
              <Text style={[styles.actionText, { color: '#e53935' }]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
    if (activeTab === 'Departments') {
      return (
        <View style={styles.itemRow}>
          <View>
            <Text style={styles.itemTitle}>{item.dep_name}</Text>
          </View>
          <View style={styles.itemActions}>
            <TouchableOpacity
              style={styles.editContainer}
              onPress={() => {
                setListId(item?.id);
                setName(item.dep_name);
                setModalVisible(true);
              }}
            >
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteContainer}
              onPress={() => deleteItem(item.id)}
            >
              <Text style={[styles.actionText, { color: '#e53935' }]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
    if (activeTab === 'Leaves') {
      return (
        <View style={styles.itemRow}>
          <View>
            <Text style={styles.itemTitle}>{item.description}</Text>
            {/* <Text style={styles.itemSub}>{item.days || 0} days</Text> */}
          </View>
          <View style={styles.itemActions}>
            <TouchableOpacity
              style={styles.editContainer}
              onPress={() => {
                setListId(item?.id);
                setName(item.description);
                setDays(String(item.days || 0));
                setModalVisible(true);
              }}
            >
              <Text style={styles.actionText}>Edit</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.deleteContainer}
              onPress={() => deleteItem(item.id)}
            >
              <Text style={[styles.actionText, { color: '#e53935' }]}>
                Delete
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      );
    }
    if (activeTab === 'Holiday') {
      const isSelected = item.selected === 'Y';
      const past = isPastDate(item.holiday);
      return (
        <TouchableOpacity
          disabled={past}
          activeOpacity={past ? 1 : 0.9}
          style={[styles.itemRow, isSelected && { backgroundColor: '#E6F7FF' }]}
          onPress={() => {
            toggleHolidaySelection(item.id);
          }}
        >
          <View>
            <Text style={styles.itemTitle}>{item.description}</Text>
            <Text style={styles.itemSub}>
              {moment(item.holiday, 'DD-MMM-YYYY').format('DD MMM YYYY')}
            </Text>
          </View>
          <View
            style={{
              height: 20,
              width: 20,
              borderRadius: 4,
              borderWidth: 1,
              borderColor: '#1890FF',
              backgroundColor: isSelected ? '#1890FF' : '#fff',
            }}
          >
            {isSelected && (
              <Text style={{ color: '#fff', fontSize: 14 }}>✓</Text>
            )}
          </View>
        </TouchableOpacity>
      );
    }

    return (
      <View style={styles.itemRow}>
        <View>
          <Text style={styles.itemTitle}>{item.d_name}</Text>
        </View>
        <View style={styles.itemActions}>
          <TouchableOpacity
            style={styles.editContainer}
            onPress={() => {
              setListId(item?.id);
              setName(item.d_name);
              setModalVisible(true);
            }}
          >
            <Text style={styles.actionText}>Edit</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deleteContainer}
            onPress={() => deleteItem(item.id)}
          >
            <Text style={[styles.actionText, { color: '#e53935' }]}>
              Delete
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

  function parseTimeToDate(timeStr) {
    // timeStr like "HH:MM"
    const parts = String(timeStr).split(':');
    const d = new Date();
    d.setHours(Number(parts[0] || 0), Number(parts[1] || 0), 0, 0);
    return d;
  }

  // const allSelected =
  //   holidayList?.length > 0 && holidayList.every(i => i.selected === 'Y');

  const allSelected =
    holidayList.filter(i => !isPastDate(i.holiday)).length > 0 &&
    holidayList
      .filter(i => !isPastDate(i.holiday))
      .every(i => i.selected === 'Y');

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`${Type?.title || 'Admin'} Settings`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {activeTab === 'Holiday' && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            toggleSelectAll();
          }}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: allSelected ? '#EDFBFF' : '#FAFAFA',
            paddingVertical: hp(1.5),
            justifyContent: 'space-between',
            paddingHorizontal: hp(1.5),
          }}
        >
          <Text style={{ fontFamily: 'Poppins-Medium' }}>
            Total Holidays: {selectedIds?.length}{' '}
          </Text>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}>
            <Text
              style={[
                {
                  color: allSelected ? COLORS.primaryColor : '#6E6E6E',
                  fontFamily: 'Poppins-Medium',
                },
              ]}
            >
              Select All
            </Text>
            <TouchableOpacity onPress={toggleSelectAll} style={[]}>
              <View
                style={{
                  height: 20,
                  width: 20,
                  borderRadius: 4,
                  borderWidth: 1,
                  borderColor: '#1890FF',
                  justifyContent: 'center',
                  alignItems: 'center',
                  backgroundColor: allSelected ? '#1890FF' : '#fff',
                }}
              >
                {allSelected && (
                  <Text style={{ color: '#fff', fontSize: 14 }}>✓</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      )}

      {isPending && <Loader isLoading={isPending} />}
      {!isPending &&
        (masterData?.shift >= 0 ||
          masterData?.Deparment >= 0 ||
          masterData?.Leave >= 0 ||
          masterData?.Designation > 0 ||
          masterData?.holidays >= 0) && (
          <View style={styles.listWrap}>
            <FlatList
              data={
                activeTab === 'Shifts'
                  ? masterData?.shift
                  : activeTab === 'Departments'
                  ? masterData?.Deparment
                  : activeTab === 'Leaves'
                  ? masterData?.Leave
                  : activeTab === 'Designations'
                  ? masterData?.Designation
                  : holidayList
              }
              keyExtractor={item => item.id}
              contentContainerStyle={{ paddingBottom: 10 }}
              ListEmptyComponent={
                <NoData title={'No Data Here'} subTitle={'No Item Here'} />
              }
              renderItem={renderItem}
            />
          </View>
        )}

      {activeTab !== 'Holiday' && (
        <TouchableOpacity style={styles.fab} onPress={openAddModal}>
          <Text style={styles.fabText}>+</Text>
        </TouchableOpacity>
      )}

      {activeTab === 'Holiday' && (
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={() => {
            addItem();
          }}
          style={{
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: COLORS.primaryColor,
            paddingVertical: hp(2),
            borderRadius: hp(3),
            marginHorizontal: hp(1.5),
            marginBottom: hp(4),
          }}
        >
          {isMasterPending ? (
            <ActivityIndicator size={'small'} color={COLORS.white} />
          ) : (
            <Text
              style={{
                color: COLORS.white,
                fontFamily: 'Poppins-SemiBold',
                fontSize: textFonts.xs.fontSize,
              }}
            >
              Proceed
            </Text>
          )}
        </TouchableOpacity>
      )}

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={{ flex: 1 }}
        >
          <TouchableWithoutFeedback onPress={() => setModalVisible(false)}>
            <View style={styles.modalBackdrop}>
              <View style={styles.modalCard}>
                <ScrollView keyboardShouldPersistTaps="handled">
                  <View
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      marginBottom: 2,
                    }}
                  >
                    <Text style={styles.modalTitle}>
                      Add {activeTab.slice(0, -1)}
                    </Text>
                    <TouchableOpacity
                      style={{
                        backgroundColor: '#FFF1F0',
                        borderRadius: 50,
                        justifyContent: 'center',
                        alignItems: 'center',
                        paddingHorizontal: 4,
                        paddingVertical: 4,
                        borderWidth: 0.5,
                        borderColor: COLORS.errorTextColor,
                      }}
                      onPress={closeModal}
                    >
                      <Entypo
                        name="cross"
                        size={15}
                        color={COLORS.errorTextColor}
                      />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.label}>
                    {activeTab === 'Shifts'
                      ? 'Shift Name'
                      : activeTab === 'Departments'
                      ? 'Department Name'
                      : activeTab === 'Leaves'
                      ? 'Leave Type'
                      : 'Designation Title'}
                  </Text>
                  <TextInput
                    value={name}
                    onChangeText={setName}
                    placeholderTextColor={COLORS.subTitle}
                    placeholder={
                      activeTab === 'Shifts' ? 'e.g. Morning' : 'Enter name'
                    }
                    style={styles.input}
                  />

                  {activeTab === 'Shifts' && (
                    <>
                      <Text style={styles.label}>Punch Option</Text>
                      <View
                        style={{ flexDirection: 'row', gap: 12, marginTop: 8 }}
                      >
                        {/* Punch Any Time */}
                        <TouchableOpacity
                          style={[
                            styles.toggleBox,
                            punchMode === 'any' && styles.toggleBoxActive,
                          ]}
                          onPress={() => setPunchMode('any')}
                        >
                          <View style={styles.toggleContent}>
                            <View style={styles.circleOuter}>
                              {punchMode === 'any' && (
                                <View style={styles.circleInner} />
                              )}
                            </View>
                            <Text
                              style={[
                                styles.optionText,
                                punchMode === 'any' && styles.optionTextActive,
                              ]}
                            >
                              Punch Any Time
                            </Text>
                          </View>
                        </TouchableOpacity>

                        <TouchableOpacity
                          style={[
                            styles.toggleBox,
                            punchMode === 'tolerance' && styles.toggleBoxActive,
                          ]}
                          onPress={() => setPunchMode('tolerance')}
                        >
                          <View style={styles.toggleContent}>
                            <View style={styles.circleOuter}>
                              {punchMode === 'tolerance' && (
                                <View style={styles.circleInner} />
                              )}
                            </View>
                            <Text
                              style={[
                                styles.optionText,
                                punchMode === 'tolerance' &&
                                  styles.optionTextActive,
                              ]}
                            >
                              Punch Tolerance
                            </Text>
                          </View>
                        </TouchableOpacity>
                      </View>

                      {punchMode === 'tolerance' && (
                        <>
                          <Text style={styles.label}>Tolerance Minutes</Text>
                          <TextInput
                            value={toleranceMinutes}
                            onChangeText={setToleranceMinutes}
                            placeholder="e.g. 10"
                            style={styles.input}
                            keyboardType="numeric"
                          />
                        </>
                      )}
                    </>
                  )}

                  {punchMode === 'tolerance' && (
                    <>
                      {activeTab === 'Shifts' && (
                        <View
                          style={{
                            flexDirection: 'row',
                            alignItems: 'center',
                            gap: 10,
                          }}
                        >
                          <View style={{ flex: 1 }}>
                            <Text style={styles.label}>Start Time</Text>
                            <TouchableOpacity
                              style={styles.timeBtn}
                              onPress={() => setShowStartPicker(true)}
                            >
                              <Text style={styles.timeBtnText}>
                                {formatTime(startTime)}
                              </Text>
                            </TouchableOpacity>
                            {showStartPicker && (
                              <DateTimePickerModal
                                mode={'time'}
                                visible={showStartPicker}
                                onClose={() => setShowStartPicker(false)}
                                selectedDate={new Date(startTime)}
                                onChange={(e, d) => {
                                  setShowStartPicker(Platform.OS === 'ios');
                                  if (d) setStartTime(d);
                                }}
                              />
                            )}
                          </View>
                          <View style={{ flex: 1 }}>
                            <Text style={styles.label}>End Time</Text>
                            <TouchableOpacity
                              style={styles.timeBtn}
                              onPress={() => setShowEndPicker(true)}
                            >
                              <Text style={styles.timeBtnText}>
                                {formatTime(endTime)}
                              </Text>
                            </TouchableOpacity>
                            {showEndPicker && (
                              <DateTimePickerModal
                                mode={'time'}
                                visible={showEndPicker}
                                onClose={() => setShowEndPicker(false)}
                                selectedDate={new Date(endTime)}
                                onChange={(e, d) => {
                                  setShowStartPicker(Platform.OS === 'ios');
                                  if (d) setEndTime(d);
                                }}
                              />
                            )}
                          </View>
                        </View>
                      )}
                    </>
                  )}

                  {/* {activeTab === 'Leaves' && (
                  <>
                    <Text style={styles.label}>Max Days</Text>
                    <TextInput
                      value={days}
                      onChangeText={setDays}
                      placeholder="e.g. 21"
                      style={styles.input}
                      keyboardType="numeric"
                    />
                  </>
                )} */}

                  <View style={styles.modalActions}>
                    <TouchableOpacity
                      style={[
                        styles.btn,
                        {
                          backgroundColor: COLORS.primaryColor,
                          borderRadius: hp(3),
                          marginBottom: hp(2),
                        },
                      ]}
                      onPress={addItem}
                    >
                      {isMasterPending ? (
                        <ActivityIndicator
                          size={'small'}
                          color={COLORS.white}
                        />
                      ) : (
                        <Text
                          style={{
                            color: '#fff',
                            fontFamily: 'Poppins-Medium',
                          }}
                        >
                          Add
                        </Text>
                      )}
                    </TouchableOpacity>
                  </View>
                </ScrollView>
              </View>
            </View>
          </TouchableWithoutFeedback>
        </KeyboardAvoidingView>
      </Modal>

      <ConfirmationModal
        visible={modalVisibles}
        title={confirmConfig.title}
        subtitle={`Are you sure you want to delete ${Type?.title}`}
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={() => {
          deleteMasterDeytailsMutation();
        }}
        onCancel={() => setModalVisibles(false)}
        isLoading={isDeleteMasterPending}
      />
    </View>
  );
};

export default AdminShiftDeptDesignationScreen;
