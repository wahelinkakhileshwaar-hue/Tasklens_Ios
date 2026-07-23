import React, { useState, useRef, useEffect } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Platform,
  TouchableWithoutFeedback,
  Keyboard,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../utilities/Colors';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { textFonts } from '../utilities/TypoGraphy';
import CheckBox from 'react-native-check-box';
import ErrorMessage from './Custom/ErrorMessage';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../utilities/Helpers';
import { useAppSelector } from '../store/store';
import moment from 'moment';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import notifee, {
  AndroidImportance,
  TriggerType,
  AuthorizationStatus,
} from '@notifee/react-native';
import DateTimePickerModal from './Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../config';
import axios from 'axios';
import useErrorHandler from '../hooks/useErrorHandler';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import CustomSelectDropdown from './Custom/CustomSelectDropDown';
import { Image as CompressorImage } from 'react-native-compressor';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { launchCamera } from 'react-native-image-picker';
import AntDesign from 'react-native-vector-icons/AntDesign';
import { BaseURL } from '../config';
import VoiceInputButton from './Custom/VoiceInputButton';

const QuickTaskModal = ({
  modalVisible,
  setModalVisible,
  onclose,
  refetch,
}) => {
  const inputRef = useRef(null);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedType, setSelectedType] = useState('Reminder');
  const [text, setText] = useState('');
  const [priority, setPriority] = useState('High');
  const [errors, setErrors] = useState({});
  const [isAddTask, setIsAddTask] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [isPickingTime, setIsPickingTime] = useState(false);
  const [showPriorityOptions, setShowPriorityOptions] = useState(false);
  const [currentDateField, setCurrentDateField] = useState(null);
  const [compressedImageUri, setCompressedImageUri] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const account_Type = useAppSelector(
    state => state.auth.authData?.account_type,
  );

  const [formDataState, setFormDataState] = useState({
    reminderDate: new Date(),
    reminderTime: new Date(),
    startDate: new Date(),
    endDate: new Date(),
    dueDate: new Date(),
    taskTime: new Date(),
    eventTime: new Date(),
  });

  const handleDateChange = (event, selected) => {
    if (event.type === 'dismissed') {
      setShowDatePicker(false);
      setIsPickingTime(false);
      return;
    }

    if (!isPickingTime && currentDateField === 'reminderDate') {
      setFormDataState(prev => ({
        ...prev,
        reminderDate: selected,
      }));
      setIsPickingTime(true);
      setShowDatePicker(true);
    } else if (isPickingTime && currentDateField === 'reminderDate') {
      setFormDataState(prev => {
        const selectedDate = new Date(prev.reminderDate);
        selectedDate.setHours(selected.getHours());
        selectedDate.setMinutes(selected.getMinutes());
        return {
          ...prev,
          reminderDate: selectedDate,
          reminderTime: selected,
        };
      });
      setShowDatePicker(false);
      setIsPickingTime(false);
    }

    // ---------- START DATE ----------
    else if (!isPickingTime && currentDateField === 'startDate') {
      setFormDataState(prev => {
        let updated = { ...prev, startDate: selected };

        // ✅ Auto-adjust endDate if it's earlier than new startDate
        if (prev.endDate && new Date(prev.endDate) < selected) {
          updated.endDate = selected;
        }
        return updated;
      });
      setIsPickingTime(true);
      setShowDatePicker(true);
    } else if (isPickingTime && currentDateField === 'startDate') {
      setFormDataState(prev => {
        const date = new Date(prev.startDate);
        date.setHours(selected.getHours());
        date.setMinutes(selected.getMinutes());

        let updated = { ...prev, startDate: date };

        // ✅ Auto-adjust endDate if it's earlier than new startDate
        if (prev.endDate && new Date(prev.endDate) < date) {
          updated.endDate = date;
        }
        return updated;
      });
      setShowDatePicker(false);
      setIsPickingTime(false);
    }

    // ---------- END DATE ----------
    else if (!isPickingTime && currentDateField === 'endDate') {
      setFormDataState(prev => {
        // ❌ Reject if endDate < startDate
        if (prev.startDate && selected < new Date(prev.startDate)) {
          return prev; // ignore update
        }
        return { ...prev, endDate: selected };
      });
      setIsPickingTime(true);
      setShowDatePicker(true);
    } else if (isPickingTime && currentDateField === 'endDate') {
      setFormDataState(prev => {
        const date = new Date(prev.endDate);
        date.setHours(selected.getHours());
        date.setMinutes(selected.getMinutes());

        // ❌ Reject if endDate < startDate
        if (prev.startDate && date < new Date(prev.startDate)) {
          return prev; // ignore update
        }
        return { ...prev, endDate: date };
      });
      setShowDatePicker(false);
      setIsPickingTime(false);
    }

    // ---------- DEFAULT ----------
    else {
      setFormDataState(prev => ({
        ...prev,
        [currentDateField]: selected,
      }));
      setShowDatePicker(false);
      setIsPickingTime(false);
    }
  };

  const validateForm = () => {
    const newErrors = {};
    if (!text.trim()) {
      newErrors.text = 'Text is required';
    }

    if (formDataState.startDate && formDataState.endDate) {
      const start = new Date(formDataState.startDate);
      const end = new Date(formDataState.endDate);

      if (isNaN(start.getTime()) || isNaN(end.getTime())) {
        newErrors.date = 'Invalid date(s) selected';
      }
      // ✅ check both date and time
      else if (start.getTime() > end.getTime()) {
        newErrors.date = 'End date & time must be later than start date & time';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  useEffect(() => {
    if (modalVisible && inputRef.current) {
      setTimeout(() => inputRef.current.focus(), 150);
    }
  }, [modalVisible]);

  const buildPayload = () => {
    const payload = new FormData();
    if (compressedImageUri?.uri) {
      payload.append('file', {
        uri: compressedImageUri?.uri,
        type: compressedImageUri?.type,
        name: compressedImageUri?.name,
      });
    }

    payload.append('title', text || '');
    payload.append(
      'priority',
      priority === 'High' ? 'H' : priority === 'Medium' ? 'M' : 'L',
    );
    payload.append('id', selectedId || '');

    const isValidDate = date =>
      date && date instanceof Date && !isNaN(date.getTime());

    // ---------------- REMINDER ----------------
    if (selectedType === 'Reminder') {
      if (
        isValidDate(formDataState.reminderDate) &&
        isValidDate(formDataState.reminderTime)
      ) {
        const combined = new Date(formDataState.reminderDate);
        combined.setHours(formDataState.reminderTime.getHours());
        combined.setMinutes(formDataState.reminderTime.getMinutes());
        combined.setSeconds(0);

        payload.append(
          'from_date',
          moment(combined).format('YYYY-MM-DD HH:mm:ss'),
        );
      }
      payload.append('task_typ', 'R');
    }

    // ---------------- TASK ----------------
    if (selectedType === 'Task') {
      if (isValidDate(formDataState.startDate)) {
        payload.append(
          'from_date',
          moment(formDataState.startDate).format('YYYY-MM-DD HH:mm:ss'),
        );
      }
      if (isValidDate(formDataState.endDate)) {
        payload.append(
          'to_date',
          moment(formDataState.endDate).format('YYYY-MM-DD HH:mm:ss'),
        );
      }
      payload.append('task_typ', 'T');
    }

    // ---------------- EVENT ----------------
    if (selectedType === 'Event') {
      if (isValidDate(formDataState.startDate)) {
        payload.append(
          'from_date',
          moment(formDataState.startDate).format('YYYY-MM-DD HH:mm:ss'),
        );
      }
      if (isValidDate(formDataState.endDate)) {
        payload.append(
          'to_date',
          moment(formDataState.endDate).format('YYYY-MM-DD HH:mm:ss'),
        );
      }
      payload.append('task_typ', 'E');
    }

    return payload;
  };
  const payload = buildPayload();
  const addTaskMutate = async () => {
    setIsAddTask(true);
    try {
      const res = await axios.post(`${BaseURL}/task`, payload, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      setIsAddTask(false);
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
      if (selectedType === 'Reminder') {
        const reminderDate = formDataState.reminderDate;
        if (reminderDate) {
          await scheduleLocalNotification(
            'Reminder',
            text || 'Don’t forget your reminder!',
            reminderDate,
          );
        }
      }
      if (selectedType === 'Task') {
        const startDate = formDataState.startDate;
        if (startDate) {
          await scheduleLocalNotification(
            'Task',
            text || 'Task is Starting!',
            startDate,
          );
        }
      }
      if (selectedType === 'Event') {
        const startDate = formDataState.startDate;
        if (startDate) {
          await scheduleLocalNotification(
            'Event',
            text || 'Event is starting!',
            startDate,
          );
        }
      }
      onclose();
      refetch();
    } catch (error) {
      setIsAddTask(false);
      const message =
        error?.response?.data?.message || error?.message || 'Upload failed';
      Toast.show({
        type: 'success',
        text1: `${message}`,
      });
    }
  };

  const handleSend = () => {
    if (!validateForm()) return;
    const payload = buildPayload();
    addTaskMutate(payload);
  };

  const renderDynamicFields = () => {
    const renderFieldBox = (label, value, onPress) => (
      <TouchableOpacity onPress={onPress} style={styles.fieldBox}>
        <Text style={value ? styles.selectedText : styles.fieldOption}>
          {value
            ? `${label} ${formatDate(value)} ${formatTime(value)}`
            : `Select ${label}`}
        </Text>
      </TouchableOpacity>
    );

    switch (selectedType) {
      case 'Reminder':
        return (
          <View style={styles.fieldGroupRow}>
            {renderFieldBox('', formDataState.reminderDate, () => {
              setCurrentDateField('reminderDate');
              setShowDatePicker(true);
            })}
          </View>
        );
      case 'Task':
        return (
          <View style={styles.fieldGroupColumn}>
            {renderFieldBox('', formDataState.startDate, () => {
              setCurrentDateField('startDate');
              setShowDatePicker(true);
            })}
            <Text style={{ textAlign: 'center' }}>To</Text>
            {renderFieldBox('', formDataState.endDate, () => {
              setCurrentDateField('endDate');
              setShowDatePicker(true);
            })}
            {/* {renderFieldBox('Due', formDataState.dueDate, () => {
              setCurrentDateField('dueDate');
              setShowDatePicker(true);
            })} */}
          </View>
        );
      case 'Event':
        return (
          <View style={styles.fieldGroupColumn}>
            {renderFieldBox('', formDataState.startDate, () => {
              setCurrentDateField('startDate');
              setShowDatePicker(true);
            })}
            <Text style={{ textAlign: 'center' }}>To</Text>
            {renderFieldBox('', formDataState.endDate, () => {
              setCurrentDateField('endDate');
              setShowDatePicker(true);
            })}
          </View>
        );
      default:
        return null;
    }
  };

  // const formatDate = date => {
  //   return new Date(date).toLocaleDateString('en-IN', {
  //     day: '2-digit',
  //     month: 'short',
  //     year: 'numeric',
  //   });
  // };

  const formatDate = date => {
    const d = new Date(date);
    const day = d.getDate().toString().padStart(2, '0');
    const month = d.toLocaleString('en-IN', { month: 'short' });
    const year = d.getFullYear();
    return ` ${day} , ${month} , ${year}`;
  };

  const formatTime = date => {
    return new Date(date).toLocaleTimeString('en-IN', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const requestNotificationPermission = async () => {
    try {
      const settings = await notifee.requestPermission();
      return settings.authorizationStatus === AuthorizationStatus.AUTHORIZED;
    } catch (err) {
      // console.error('Permission request error:', err);
      return false;
    }
  };

  const scheduleLocalNotification = async (title, description, date) => {
    try {
      if (!date || !(date instanceof Date) || isNaN(date.getTime())) return;

      const timestamp = date.getTime();
      if (timestamp <= Date.now()) return;

      // ✅ Ask permission first
      const granted = await requestNotificationPermission();
      if (!granted) {
        return;
      }

      const channelId = await notifee.createChannel({
        id: 'reminders',
        name: 'Task & Event Reminders',
        importance: AndroidImportance.HIGH,
      });

      const trigger = {
        type: TriggerType.TIMESTAMP,
        timestamp,
      };

      await notifee.createTriggerNotification(
        {
          title,
          body: description || 'You have something scheduled!',
          android: {
            channelId,
            pressAction: { id: 'default' },
          },
          ios: { sound: 'default' },
        },
        trigger,
      );
    } catch (err) {
      console.error('Error scheduling notification:', err);
    }
  };

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    let url = `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${search}`;
    if (account_Type === 'T') {
      url += `&type=T`;
    }
    const response = await axios.get(
      url, // Team Lead List Data show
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
    data,
    isLoading,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch: refetchReports,
    isError: isErrorReports,
    error: errorReports,
  } = useInfiniteQuery({
    queryKey: ['data', search, token],
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => lastPage.nextPage,
    enabled: account_Type !== 'E' && account_Type !== 'H',
  });
  useEffect(() => {
    if (isFocused) {
      refetchReports();
    }
  }, [isFocused]);
  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };
  const employeeData = data?.pages?.flatMap(page => page.data) || [];

  const openCamera = async () => {
    try {
      if (Platform.OS === 'android') {
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.CAMERA,
        );
        if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
          Toast.show({
            type: 'error',
            text1: 'Camera permission denied',
          });
          return;
        }
      }
      launchCamera(
        {
          mediaType: 'photo',
          cameraType: 'back', // Only 'back' or 'front', not 'back' || 'front'
          quality: 1,
        },
        async response => {
          if (response.didCancel || response.errorCode) {
            return;
          }
          const asset = response.assets?.[0];
          if (!asset || !asset.uri || !asset.fileName || !asset.type) {
            Toast.show({
              type: 'error',
              text1: 'Failed to get image details',
            });
            return;
          }
          const compressedUri = await CompressorImage.compress(asset.uri, {
            compressionMethod: 'auto',
            quality: 0.7,
          });
          const imageObject = {
            name: asset.fileName,
            type: asset.type,
            uri: compressedUri,
          };
          setCompressedImageUri(imageObject);
        },
      );
    } catch (err) {}
  };

  return (
    <Modal
      visible={modalVisible}
      animationType="slide"
      transparent
      onRequestClose={onclose}
    >
      <TouchableWithoutFeedback>
        <View style={styles.overlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
            style={styles.modalContainer}
          >
            <TouchableOpacity
              onPress={onclose}
              activeOpacity={0.9}
              style={{
                height: 30,
                width: 30,
                borderRadius: 50,
                justifyContent: 'center',
                alignItems: 'center',
                position: 'absolute',
                right: 5,
                top: -28,
              }}
            >
              <Entypo name={'cross'} color={COLORS.white} size={20} />
            </TouchableOpacity>

            <View style={styles.typeSwitchRow}>
              {['Reminder', 'Task', 'Event'].map(type => (
                <TouchableOpacity
                  key={type}
                  onPress={() => setSelectedType(type)}
                  style={[
                    styles.typeButton,
                    selectedType === type && styles.activeType,
                    {
                      flex: 1,
                      justifyContent: 'center',
                      alignItems: 'center',
                      paddingVertical: 10,
                      // borderTopEndRadius:5,
                      borderTopLeftRadius: 10,
                      flexDirection: 'row',
                      gap: hp(0.5),
                    },
                  ]}
                >
                  <Text
                    style={{
                      color: selectedType === type ? '#2991FF' : 'Black',
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: textFonts.xs.fontSize,
                    }}
                  >
                    {type}
                  </Text>
                  {type === 'Event' ? (
                    <MaterialIcons
                      name={'event-available'}
                      color={selectedType === type ? '#2991FF' : 'Black'}
                      size={18}
                    />
                  ) : type === 'Reminder' ? (
                    <MaterialIcons
                      name={'notification-add'}
                      color={selectedType === type ? '#2991FF' : 'Black'}
                      size={18}
                    />
                  ) : (
                    <MaterialIcons
                      name={'add-task'}
                      color={selectedType === type ? '#2991FF' : 'Black'}
                      size={18}
                    />
                  )}
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.suggestionRow}>{renderDynamicFields()}</View>

            {(account_Type === 'A' || account_Type === 'T') && (
              <>
                <CustomSelectDropdown
                  data={employeeData}
                  selectedValue={selectedId}
                  onSelect={item => setSelectedId(item.id)}
                  placeholder={'Select Employee'}
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearch}
                  onEndReached={loadMore}
                  loading={isFetchingNextPage}
                  search={search}
                  isEmployee={true}
                  isTeamAdminTask={true}
                />
              </>
            )}

            <TouchableOpacity
              activeOpacity={0.7}
              style={{
                height: hp(7),
                width: hp(11),
                borderWidth: 1,
                borderRadius: 12,
                borderStyle: 'dashed',
                borderColor: '#BDBDBD',
                justifyContent: 'center',
                alignItems: 'center',
                backgroundColor: COLORS.backgroundColor,
              }}
              onPress={openCamera}
            >
              {compressedImageUri ? (
                <Image
                  source={{ uri: compressedImageUri?.uri }}
                  style={{
                    width: '100%',
                    height: '100%',
                    borderRadius: 12,
                    resizeMode: 'contain',
                  }}
                />
              ) : (
                <View>
                  <FontAwesome5
                    name="images"
                    size={20}
                    color={COLORS.subTitle}
                  />
                </View>
              )}

              {compressedImageUri && (
                <TouchableOpacity
                  onPress={() => {
                    setCompressedImageUri(null);
                  }}
                  style={{
                    backgroundColor: '#fef2f2',
                    borderRadius: 50,
                    padding: 5,
                    position: 'absolute',
                    top: -10,
                    right: -13,
                  }}
                >
                  <Entypo
                    name="cross"
                    size={16}
                    color={COLORS.errorTextColor}
                  />
                </TouchableOpacity>
              )}
            </TouchableOpacity>

            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: COLORS.white,
                borderRadius: hp(10),
                borderColor: '#ccc',
                borderWidth: 1,
              }}
            >
              <TextInput
                ref={inputRef}
                placeholder={`I want to add a ${selectedType.toLowerCase()}...`}
                value={text}
                onChangeText={setText}
                style={[
                  ,
                  {
                    flex: 1,
                    paddingVertical: hp(1.6),
                    paddingLeft: hp(1),
                    fontSize: hp(1.7),
                    color: COLORS.black,
                    paddingLeft: hp(6),
                  },
                ]}
                placeholderTextColor={COLORS.subTitle}
                maxLength={250}
              />
              <VoiceInputButton
                value={text}
                onChangeText={text => setText(text)}
                style={{
                  left: 2,
                  top: 1,
                  borderRadius: 20,
                  height: hp(5),
                  width: hp(5),
                  justifyContent: 'center',
                  alignItems: 'center',
                }}
              />
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setShowPriorityOptions(prev => !prev)}
                style={{
                  paddingVertical: hp(1.5),
                  paddingHorizontal: hp(1),
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderTopRightRadius: 20,
                  borderBottomRightRadius: 20,
                }}
              >
                <Text
                  style={{
                    color: COLORS.primaryColor,
                    fontFamily: 'Poppins-Medium',
                    fontSize: textFonts.xs.fontSize,
                  }}
                >
                  Priority
                </Text>
              </TouchableOpacity>
            </View>

            <ErrorMessage message={errors?.text} />
            {showPriorityOptions && (
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 5,
                }}
              >
                {['High', 'Medium', 'Low'].map(p => {
                  const getColors = p => {
                    switch (p) {
                      case 'High':
                        return {
                          border: 'red',
                          bg: 'rgba(255,0,0,0.1)',
                          text: 'red',
                        };
                      case 'Medium':
                        return {
                          border: 'orange',
                          bg: 'rgba(255,165,0,0.1)',
                          text: 'orange',
                        };
                      case 'Low':
                        return {
                          border: 'blue',
                          bg: 'rgba(0,0,255,0.1)',
                          text: 'blue',
                        };
                      default:
                        return {
                          border: '#ccc',
                          bg: '#fff',
                          text: COLORS.subTitle,
                        };
                    }
                  };
                  const colors = getColors(p);
                  return (
                    <TouchableOpacity
                      key={p}
                      style={[
                        styles.priorityOptionRow,
                        {
                          borderColor: priority === p ? colors.border : '#ccc',
                          backgroundColor: priority === p ? colors.bg : '#fff',
                          borderWidth: 1,
                          borderRadius: 20,
                          paddingVertical: 7,
                          paddingHorizontal: 5,
                          marginBottom: 10,
                          flexDirection: 'row',
                          alignItems: 'center',
                          justifyContent: 'center',
                        },
                      ]}
                      onPress={() => setPriority(p)}
                      activeOpacity={0.8}
                    >
                      <Text
                        style={{
                          color: priority === p ? colors.text : COLORS.subTitle,
                          fontSize: 13,
                          fontFamily:
                            priority === p
                              ? 'Poppins-SemiBold'
                              : 'Poppins-Medium',
                        }}
                      >
                        {p}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={handleSend}
              style={{
                backgroundColor: COLORS.primaryColor,
                borderRadius: hp(3),
                height: 50,
                justifyContent: 'center',
                alignItems: 'center',
                marginBottom: 20,
              }}
            >
              {isAddTask ? (
                <ActivityIndicator size={'small'} color={COLORS.white} />
              ) : (
                <Text
                  style={{
                    color: 'white',
                    fontSize: 14,
                    fontFamily: 'Poppins-Medium',
                  }}
                >
                  Add {selectedType.toLowerCase()}
                </Text>
              )}
            </TouchableOpacity>

            {showDatePicker && (
              <DateTimePickerModal
                mode={isPickingTime ? 'time' : 'date'}
                visible={showDatePicker}
                onClose={() => setShowDatePicker(false)}
                selectedDate={formDataState[currentDateField] || new Date()}
                onChange={handleDateChange}
                minimumDate={new Date()}
              />
            )}
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

const styles = {
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
  },
  modalContainer: {
    backgroundColor: '#fff',
    paddingHorizontal: 5,
    paddingTop: 16,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    gap: 20,
  },
  typeSwitchRow: {
    flexDirection: 'row',
    gap: 5,
    marginBottom: 5,
  },
  typeButton: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    backgroundColor: '#FAFAFA',
    borderRadius: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#EDEDED',
  },
  activeType: {
    backgroundColor: '#E3F1FF',
    borderRadius: 2,
    borderBottomWidth: 1,
    borderBottomColor: '#2991FF',
  },
  suggestionRow: {
    // flexDirection: 'row',
    // justifyContent: 'space-between',
  },
  suggestion: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    backgroundColor: '#f0f0f0',
    borderRadius: 50,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 50,
    paddingHorizontal: 8,
  },
  priorityLabel: {
    color: '#007bff',
  },
  flexInput: {
    borderRadius: 50,
    // flex: 1,
    height: 50,

    borderWidth: 1,
    borderColor: COLORS.subTitle,
    // textAlignVertical: 'top',
    padding: 10,
  },
  sendIcon: {},
  inlinePriorityOptions: {},
  priorityOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    backgroundColor: '#fafafa',
    borderRadius: 50,
  },
  suggestionRow: {
    // flexDirection: 'row',
    // flexWrap: 'wrap',
    // gap: 8,
  },
  suggestionBox: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    backgroundColor: '#F0F0F0',
    borderRadius: 10,
    marginBottom: 8,
  },
  suggestionBox: {
    backgroundColor: '#f2f2f2',
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
  },
  suggestionText: {
    fontSize: 14,
    color: '#333',
  },
  priorityOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    fontFamily: 'Poppins-Medium',
    flex: 1,
  },

  fieldBox: {
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 50,
    marginVertical: 5,
    // marginRight: 4,
    backgroundColor: '#F0F0F0',
  },

  fieldOption: {
    color: COLORS.subTitle,
    fontSize: 11,
  },

  selectedText: {
    color: COLORS.black,
    fontSize: 11,
    fontFamily: 'Poppins-Medium',
  },

  fieldGroupRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },

  fieldGroupColumn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    // flexWrap: 'wrap',
    gap: 2,
  },
};

export default QuickTaskModal;
