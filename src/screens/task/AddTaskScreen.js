import React, {useState, useEffect} from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Platform,
  Text,
  ToastAndroid,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import Feather from 'react-native-vector-icons/Feather';
import {COLORS} from '../../utilities/Colors';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import CustomTextInput from '../../components/Custom/TextInput';
import Button from '../../components/Custom/Button';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import LablewithAstrick from '../../components/Custom/LableWithAstrick';
import {textFonts} from '../../utilities/TypoGraphy';
import {useAppSelector} from '../../store/store';
import {useMutation} from '@tanstack/react-query';
import apiCall from '../../utilities/Helpers';
import moment from 'moment';
import Toast from 'react-native-toast-message';
import {useQuery} from '@tanstack/react-query';
import axios from 'axios';
import useErrorHandler from '../../hooks/useErrorHandler';
import {BaseURL} from '../../config';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import SelectCustomDropdown from '../../components/Custom/SelectCustomDropdown';

const AddTaskScreen = () => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    startDate: '',
    endDate: '',
    expectedDate: '',
    assignedTo: '',
    status: '',
    priority: '',
    estTime: '',
    activeType: '',
    taskType: '',
    recurringType: '',
  });
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [errors, setErrors] = useState({});
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showDateTimePicker, setShowDateTimePicker] = useState(false);
  const [currentDateField, setCurrentDateField] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      if (currentDateField === 'estTime') {
        setFormData(prev => ({
          ...prev,
          estTime: selectedDate,
        }));
      } else {
        setFormData(prev => ({
          ...prev,
          [currentDateField]: selectedDate,
        }));
      }
    }
    setShowDatePicker(false);
    setShowDateTimePicker(false);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = 'Title is required';
    if (!formData.description.trim())
      newErrors.description = 'Description is required';
     if (formData.activeType === 'T') {
      if (!formData.status) newErrors.status = 'Status is required';
      if (!formData.estTime) newErrors.estTime = 'Estimated time is required';
       }
      if (!formData.startDate) newErrors.startDate = 'start Date is required';
      if (!formData.endDate) newErrors.endDate = 'End Date is required';
      if (!formData.expectedDate)
        newErrors.expectedDate = 'Expected Date is required';

    if (!formData.activeType)
      newErrors.activeType = 'Activity Type is required';
    if (!formData.taskType) newErrors.taskType = 'Task Type is required';
    if (formData.taskType === 'R') {
      if (!formData.recurringType)
        newErrors.recurringType = 'Recurring Type is required';
    } 
    if (!formData.priority) newErrors.priority = 'Priority is required'; 
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (validateForm()) {
      addTaskMutate();
    }
  };

  const {isPending: isAddTask, mutate: addTaskMutate} = useMutation({
    mutationFn: () =>
      apiCall(
        '/task',
        {
          title: formData.title || '',
          description: formData.description || '',
          from_date:
            moment(formData.startDate).format('YYYY-MM-DD HH:mm:ss') || '',
          to_date: moment(formData.endDate).format('YYYY-MM-DD HH:mm:ss') || '',
          due_date:
            moment(formData.expectedDate).format('YYYY-MM-DD HH:mm:ss') || '',
          status: formData.status || '',
          priority: formData.priority || '',
          est_time: moment(formData.estTime).format('HH:mm:ss') || '',
          task_typ: formData.activeType || '',
          task_type: formData.taskType || '',
          // assigned_to: '1',
        },
        token,
      ),
    onSuccess: res => {
      ToastAndroid.show(`${res?.data?.message}`, ToastAndroid.SHORT);
      
      navigation.goBack();
    },
    onError: error => {
      const message =
        error?.response?.data?.message || error?.message || 'Something went wrong';
      ToastAndroid.show(message, ToastAndroid.SHORT);
      console.error(message);
    },
  });

  const formatDate = date => {
    if (!date) return '';
    return date.toLocaleDateString();
  };

  const formatTime = date => {
    if (!date) return '';
    return `${date.getHours()} hrs ${date.getMinutes()} min`;
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle="Add Task"
        isTask={true}
      />
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        <View style={styles.modalContainer}>
          <LablewithAstrick lable="Title" isAstrick={true} />
          <View style={{marginTop: -hp(0.8), marginBottom: hp(0.5)}}>
            <CustomTextInput
              placeholder="Enter Title"
              value={formData.title}
              onchange={val => handleInputChange('title', val)}
              isFocused={false}
              icon={
                <Feather
                  name="edit"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
            />
          </View>
          <ErrorMessage message={errors.title} />

          <View style={styles.flexrowContainer}>
            <View style={{flex: 1}}>
              <LablewithAstrick lable="Activity Type" isAstrick={true} />
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  paddingTop: hp(0.5),
                  paddingBottom: hp(1),
                }}>
                <SelectCustomDropdown
                  data={[
                    {label: 'Event', value: 'E'},
                    {label: 'Task', value: 'T'},
                    {label: 'Reminder', value: 'R'},
                  ]}
                  selectedValue={formData.activeType}
                  onSelect={value =>
                    handleInputChange('activeType', value?.value)
                  }
                  placeholder="Select Type"
                />
              </View>
              <ErrorMessage message={errors.activeType} />
            </View>
            <View style={{flex: 1}}>
              <LablewithAstrick
                lable={
                  formData.activeType === 'T'
                    ? 'Task Type'
                    : formData.activeType === 'E'
                    ? 'Event Type'
                    : formData.activeType === 'R'
                    ? 'Reminder Type'
                    : 'Select Type'
                }
                isAstrick={true}
              />
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  paddingTop: hp(0.5),
                  paddingBottom: hp(1),
                }}>
                <SelectCustomDropdown
                  data={[{label: 'Singal', value: 'S'}]}
                  selectedValue={formData.taskType}
                  onSelect={value =>
                    handleInputChange('taskType', value?.value)
                  }
                  placeholder="Select Type"
                />
              </View>
              <ErrorMessage message={errors.taskType} />
            </View>
          </View>

          <LablewithAstrick
            lable="Start Date"
            // isAstrick={formData.activeType === 'T'}
            isAstrick={true}
          />
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setCurrentDateField('startDate');
              setShowDatePicker(true);
            }}
            style={styles.timeContainer}>
            <Feather
              name="calendar"
              size={18}
              color={COLORS.placeHolderColor}
            />
            {formData.startDate ? (
              <Text style={styles.title}>{formatDate(formData.startDate)}</Text>
            ) : (
              <Text style={[styles.title, {color: COLORS.subTitle}]}>
                {'Select your start date'}
              </Text>
            )}
          </TouchableOpacity>
          <ErrorMessage message={errors.startDate} />

          {/* End Date */}
          <LablewithAstrick
            lable="End Date"
            // isAstrick={formData.activeType === 'T'}
             isAstrick={true}
          />
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setCurrentDateField('endDate');
              setShowDatePicker(true);
            }}
            style={styles.timeContainer}>
            <Feather
              name="calendar"
              size={18}
              color={COLORS.placeHolderColor}
            />
            {formData.endDate ? (
              <Text style={styles.title}>{formatDate(formData.endDate)}</Text>
            ) : (
              <Text style={[styles.title, {color: COLORS.subTitle}]}>
                {'Select your end date'}
              </Text>
            )}
          </TouchableOpacity>
          <ErrorMessage message={errors.endDate} />

          {/* Expected Date */}
          <LablewithAstrick
            lable="Expected Date"
            // isAstrick={formData.activeType === 'T'}
              isAstrick={true}
          />
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setCurrentDateField('expectedDate');
              setShowDatePicker(true);
            }}
            style={styles.timeContainer}>
            <Feather
              name="calendar"
              size={18}
              color={COLORS.placeHolderColor}
            />
            {formData.expectedDate ? (
              <Text style={styles.title}>
                {formatDate(formData.expectedDate)}
              </Text>
            ) : (
              <Text style={[styles.title, {color: COLORS.subTitle}]}>
                {'Select your expected date'}
              </Text>
            )}
          </TouchableOpacity>
          <ErrorMessage message={errors.expectedDate} />

          {formData.activeType === 'T' && (
            <View style={styles.flexrowContainer}>
              <View style={{flex: 1}}>
                <LablewithAstrick lable="Select Status" isAstrick={true} />
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    paddingTop: hp(0.5),
                    paddingBottom: hp(1),
                  }}>
                  <SelectCustomDropdown
                    data={[
                      {label: 'Not Started', value: 'NS'},
                      {label: 'In Progress', value: 'IP'},
                      {label: 'Completed', value: 'CO'},
                      {label: 'On Hold', value: 'OH'},
                    ]}
                    selectedValue={formData.status}
                    onSelect={value =>
                      handleInputChange('status', value?.value)
                    }
                    placeholder="Select Status"
                  />
                </View>
                <ErrorMessage message={errors.status} />
              </View>
            </View>
          )}

          <View style={styles.flexrowContainer}>
            <View style={{flex: 1}}>
              <LablewithAstrick lable="Select Priority" isAstrick={true} />
              <View
                style={{
                  flex: 1,
                  justifyContent: 'center',
                  paddingTop: hp(0.5),
                  paddingBottom: hp(1),
                }}>
                <SelectCustomDropdown
                  data={[
                    {label: 'Low', value: 'L'},
                    {label: 'Medium', value: 'M'},
                    {label: 'High', value: 'H'},
                  ]}
                  selectedValue={formData.priority}
                  onSelect={value =>
                    handleInputChange('priority', value?.value)
                  }
                  placeholder="Select priority"
                />
              </View>

              <ErrorMessage message={errors.priority} />
            </View>
            {formData?.taskType === 'Recurring' && (
              <View style={{flex: 1}}>
                <LablewithAstrick lable="Select Recurring" isAstrick={true} />
                <View
                  style={{
                    flex: 1,
                    justifyContent: 'center',
                    paddingTop: hp(0.5),
                    paddingBottom: hp(1),
                  }}>
                  <SelectCustomDropdown
                    data={[
                      {label: 'Daily', value: 'D'},
                      {label: 'Monthly', value: 'M'},
                      {label: 'Yearly', value: 'Y'},
                    ]}
                    selectedValue={formData.recurringType}
                    onSelect={value =>
                      handleInputChange('recurringType', value?.value)
                    }
                    placeholder="Select Recurring Type"
                  />
                </View>
                <ErrorMessage message={errors.recurringType} />
              </View>
            )}
          </View>

          {formData.activeType === 'T' && (
            <>
              <LablewithAstrick
                lable="Estimated Time"
                isAstrick={formData.activeType === 'T'}
              />
              <CustomTextInput
                placeholder="Enter Time Hours"
                value={formData.estTime}
                onchange={val => handleInputChange('estTime', val)}
                isFocused={false}
                icon={
                  <Feather
                    name="clock"
                    size={18}
                    color={COLORS.placeHolderColor}
                  />
                }
                inputMode={'numeric'}
              />
              <ErrorMessage message={errors.estTime} />
            </>
          )}

          <LablewithAstrick lable="Description" isAstrick={true} />
          <View style={{marginTop: -hp(0.8), marginBottom: hp(0.5)}}>
            <CustomTextInput
              placeholder="Enter Description"
              value={formData.description}
              onchange={val => handleInputChange('description', val)}
              isFocused={false}
              icon={
                <Feather
                  name="file-text"
                  size={18}
                  color={COLORS.placeHolderColor}
                />
              }
            />
          </View>
          <ErrorMessage message={errors.description} />
        </View>
      </ScrollView>
      <View
        style={{
          paddingHorizontal: hp(1.5),
          paddingBottom: hp(1),
          backgroundColor: COLORS.white,
        }}>
        <Button
          title="Create Task"
          onPress={handleSubmit}
          isLoading={isAddTask}
        />
      </View>
      {showDatePicker && (
        <DateTimePicker
          mode="date"
          value={formData[currentDateField] || new Date()}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
          minimumDate={new Date()}
        />
      )}

      {showDateTimePicker && (
        <DateTimePicker
          mode={currentDateField === 'estTime' ? 'time' : 'date'}
          value={formData[currentDateField] || new Date()}
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}
    </View>
  );
};

export default AddTaskScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  scrollContainer: {
    // paddingBottom: hp(4),
  },
  modalContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    // marginHorizontal: hp(1.5),
    padding: hp(2),
    // marginTop: -hp(1),
    // elevation: 1,
  },
  estTimeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: wp(2),
  },
  inputAndroid: {
    borderWidth: hp(0.15),
    borderColor: COLORS.subTitle,
    color: COLORS.black,
    borderRadius: hp(0.9),
    marginTop: hp(0.5),
    marginBottom: hp(2),
    height: hp(6),
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    paddingVertical: hp(1.3),
    borderRadius: hp(0.8),
    paddingHorizontal: 12,
    marginTop: hp(0.5),
    marginBottom: hp(2),
    gap: hp(1),
  },
  title: {
    fontFamily: 'Poppins-Light',
    fontSize: textFonts.sm.fontSize,
    color: COLORS.black,
  },
  flexrowContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: hp(1),
  },
});
