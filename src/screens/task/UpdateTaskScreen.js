import React, { useState } from 'react';
import {
  StyleSheet,
  TextInput,
  View,
  Text,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Image,
  Modal,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import moment from 'moment';
import { useMutation } from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import { useAppSelector } from '../../store/store';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';
import Entypo from 'react-native-vector-icons/Entypo';

const STATUS_OPTIONS = ['Mark Complete', 'Mark On Hold'];
const PRIORITY_OPTIONS = ['High', 'Medium', 'Low'];

const UpdateTaskScreen = ({ route, navigation }) => {
  const itemDetails = route?.params?.item;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [title, setTitle] = useState(itemDetails.title);
  const [remarks, setRemarks] = useState(itemDetails?.remarks);
  const [openModal, setOpenModal] = useState(false);
  const [priority, setPriority] = useState(
    itemDetails.priority === 'H'
      ? 'High'
      : itemDetails.priority === 'M'
      ? 'Medium'
      : 'Low',
  );
  const [taskType, setTaskType] = useState(
    itemDetails.task_typ === 'E'
      ? 'Event'
      : itemDetails.task_typ === 'R'
      ? 'Reminder'
      : 'Task',
  );
  const [status, setStatus] = useState(
    itemDetails.status === 'OH'
      ? 'Mark On Hold'
      : itemDetails.status === 'CO'
      ? 'Mark Complete'
      : '',
  );
  const [startDate, setStartDate] = useState(
    itemDetails?.from_date
      ? moment(itemDetails.from_date, 'YYYY-MM-DD hh:mm A').toDate()
      : new Date(),
  );
  const [endDate, setEndDate] = useState(
    itemDetails?.to_date
      ? moment(itemDetails.to_date, 'YYYY-MM-DD hh:mm A').toDate()
      : new Date(),
  );
  const [dueDate, setDueDate] = useState(new Date(itemDetails.due_date));
  const [currentField, setCurrentField] = useState(null);
  const [showPicker, setShowPicker] = useState(false);
  const [isPickingTime, setIsPickingTime] = useState(false);

  const formatDate = date =>
    moment(date, 'YYYY-MM-DD hh:mm A').format('DD MMM, YYYY hh:mm A');

  const handleDateChange = (event, selected) => {
    if (event.type === 'dismissed') {
      setShowPicker(false);
      setIsPickingTime(false);
      return;
    }

    if (!isPickingTime) {
      if (currentField === 'start') setStartDate(selected);
      if (currentField === 'end') setEndDate(selected);
      if (currentField === 'due') setDueDate(selected);

      setIsPickingTime(true);
      setShowPicker(true);
    } else {
      if (currentField === 'start') {
        const updated = new Date(startDate);
        updated.setHours(selected.getHours());
        updated.setMinutes(selected.getMinutes());
        setStartDate(updated);
      }
      if (currentField === 'end') {
        const updated = new Date(endDate);
        updated.setHours(selected.getHours());
        updated.setMinutes(selected.getMinutes());
        setEndDate(updated);
      }
      if (currentField === 'due') {
        const updated = new Date(dueDate);
        updated.setHours(selected.getHours());
        updated.setMinutes(selected.getMinutes());
        setDueDate(updated);
      }

      setIsPickingTime(false);
      setShowPicker(false);
    }
  };

  const buildPayload = () => ({
    id: itemDetails.id,
    title,
    priority: priority === 'High' ? 'H' : priority === 'Medium' ? 'M' : 'L',
    status:
      status === 'Mark Complete'
        ? 'CO'
        : status === 'Mark On Hold'
        ? 'OH'
        : 'NS',
    // task_typ: itemDetails.task_typ,
    from_date: moment(startDate).format('YYYY-MM-DD hh:mm:ss'),
    to_date: moment(endDate).format('YYYY-MM-DD hh:mm:ss'),
    remarks: remarks || '',
  });

  const { mutate: updateTask, isPending } = useMutation({
    mutationFn: () => apiCall('/taskUpdate', buildPayload(), token),
    onSuccess: res => {
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
      navigation.goBack();
    },
    onError: err => {
      Toast.show({
        type: 'error',
        text1: 'Update failed',
      });
    },
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader
        isImage={false}
        headerTitle={`Update ${
          itemDetails?.task_typ === 'R'
            ? 'Reminder'
            : itemDetails?.task_typ === 'T'
            ? 'Task'
            : 'Event'
        }`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <View style={{ padding: 10 }}>
          <Text
            style={{
              backgroundColor: '#f0f0f0',
              padding: 8,
              borderRadius: 5,
              fontSize: 16,
            }}
          >
            {itemDetails?.emp_name
              ? `Assigned To : ${itemDetails?.emp_name}`
              : itemDetails?.assigned_to
              ? `Assigned To : ${itemDetails?.assigned_to}`
              : 'Assigned To: Not Available'}
          </Text>
          <Text
            style={{
              backgroundColor: '#f0f0f0',
              padding: 8,
              borderRadius: 5,
              fontSize: 16,
            }}
          >
            {itemDetails?.assign_by_name
              ? `Assigned By : ${itemDetails?.assign_by_name}`
              : itemDetails?.assigned_by_name
              ? `Assigned By : ${itemDetails?.assigned_by_name}`
              : 'Assigned By: Not Available'}
          </Text>
        </View>
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{}}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.form}>
            <TextInput
              style={[
                styles.input,
                {
                  marginTop: 10,
                  borderWidth: 0,
                  fontSize: textFonts.xl.fontSize,
                  borderRadius: 0,
                  textAlignVertical: 'top',
                  backgroundColor: '#F0F0F0',
                  fontFamily: 'Poppins-SemiBold',
                },
              ]}
              placeholder={`I want add a ${taskType}`}
              placeholderTextColor={COLORS.subTitle}
              value={title}
              onChangeText={setTitle}
              multiline
              maxLength={150}
            />

            <View style={{ flexDirection: 'row', flexWrap: 'wrap' }}>
              {(taskType === 'Event' ||
                taskType === 'Reminder' ||
                taskType === 'Task') && (
                <View>
                  <TouchableOpacity
                    onPress={() => {
                      setCurrentField('start');
                      setShowPicker(true);
                    }}
                  >
                    <Text
                      style={[
                        styles.input,
                        {
                          paddingHorizontal: hp(1.5),
                          paddingVertical: hp(1),
                          borderRadius: 15,
                        },
                      ]}
                    >
                      Start {formatDate(startDate)}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {(taskType === 'Event' || taskType === 'Task') && (
                <>
                  <TouchableOpacity
                    onPress={() => {
                      setCurrentField('end');
                      setShowPicker(true);
                    }}
                  >
                    <Text
                      style={[
                        styles.input,
                        {
                          paddingHorizontal: hp(1.5),
                          paddingVertical: hp(1),
                          borderRadius: 15,
                        },
                      ]}
                    >
                      End {formatDate(endDate)}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            <Text style={styles.label}>Priority</Text>
            <View style={styles.row}>
              {PRIORITY_OPTIONS.map(p => (
                <TouchableOpacity
                  key={p}
                  style={[
                    styles.optionBtn,
                    priority === p && styles.activeOptionBtn,
                  ]}
                  onPress={() => setPriority(p)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      priority === p && styles.activeOptionText,
                    ]}
                  >
                    {p}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Status</Text>
            <View style={styles.row}>
              {STATUS_OPTIONS.map(s => (
                <TouchableOpacity
                  key={s}
                  style={[
                    styles.optionBtn,
                    status === s && styles.activeOptionBtn,
                  ]}
                  onPress={() => setStatus(s)}
                >
                  <Text
                    style={[
                      styles.optionText,
                      status === s && styles.activeOptionText,
                    ]}
                  >
                    {s}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <Text style={styles.label}>Remarks</Text>
            <TextInput
              style={[
                styles.input,
                {
                  marginTop: 10,
                  borderWidth: 0,
                  fontSize: textFonts.sm.fontSize,
                  borderRadius: 4,
                  height: hp(10),
                  textAlignVertical: 'top',
                  fontFamily: 'Poppins-SemiBold',
                  backgroundColor: '#F0F0F0',
                },
              ]}
              placeholder={`Enter Remarks`}
              placeholderTextColor={COLORS.subTitle}
              value={remarks}
              onChangeText={text => setRemarks(text)}
              multiline
            />

            {itemDetails?.task_img && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  setOpenModal(true);
                }}
              >
                <Image
                  source={{ uri: itemDetails?.task_img }}
                  style={{
                    height: hp(20),
                    width: '100%',
                    marginTop: hp(3),
                    borderRadius: hp(1.5),
                  }}
                  resizeMode="cover"
                />
              </TouchableOpacity>
            )}
          </View>
        </ScrollView>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.saveBtn}
          onPress={updateTask}
        >
          <Text style={styles.saveBtnText}>
            {isPending ? (
              <ActivityIndicator size={'small'} color={COLORS.white} />
            ) : (
              'Update Task'
            )}
          </Text>
        </TouchableOpacity>
      </KeyboardAvoidingView>

      {showPicker && (
        <DateTimePickerModal
          mode={isPickingTime ? 'time' : 'date'}
          visible={showPicker}
          onClose={() => setShowPicker(false)}
          selectedDate={
            currentField === 'start'
              ? startDate
              : currentField === 'end'
              ? endDate
              : dueDate
          }
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {openModal && (
        <Modal
          transparent={true}
          animationType="fade"
          onRequestClose={() => setOpenModal(false)}
        >
          <View
            style={{
              flex: 1,
              backgroundColor: 'rgba(0,0,0,0.7)',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <TouchableOpacity
              onPress={() => setOpenModal(false)}
              style={{
                position: 'absolute',
                top: 60,
                right: 20,
                zIndex: 2,
              }}
            >
              <Entypo name="cross" size={28} color="#fff" />
            </TouchableOpacity>

            <Image
              source={{ uri: itemDetails?.task_img }}
              style={{
                height: '85%',
                width: '100%',
                borderRadius: hp(1.5),
              }}
              resizeMode="contain"
            />
          </View>
        </Modal>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  form: { padding: 16 },
  label: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.black,
    marginTop: 15,
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 30,
    padding: 12,
    marginTop: 18,
    fontSize: 13,
    backgroundColor: '#FCFCFC',
  },
  row: {
    flexDirection: 'row',
    gap: 10,
    flexWrap: 'wrap',
    marginTop: 8,
  },
  optionBtn: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  activeOptionBtn: {
    backgroundColor: COLORS.primaryColor + '20',
    borderColor: COLORS.primaryColor,
  },
  optionText: {
    fontSize: 13,
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
  },
  activeOptionText: {
    color: COLORS.primaryColor,
    fontFamily: 'Poppins-Medium',
  },
  saveBtn: {
    marginHorizontal: hp(1.5),
    marginVertical: hp(2.5),
    backgroundColor: COLORS.primaryColor,
    borderRadius: hp(3),
    paddingVertical: hp(2),
    alignItems: 'center',
  },
  saveBtnText: { color: '#fff', fontSize: 15, fontWeight: '600' },
});

export default UpdateTaskScreen;
