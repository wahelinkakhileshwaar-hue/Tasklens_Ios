import React, {useState, useCallback, useEffect} from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  Text,
  TextInput,
  ScrollView,
  Modal,
  FlatList,
  TouchableWithoutFeedback,
  ActivityIndicator,
  KeyboardAvoidingView
} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import MonthPicker from 'react-native-month-year-picker';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import moment from 'moment';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import axios from 'axios';
import {apiCallAdmin} from '../../utilities/Helpers';
import {BaseURLAdmin} from '../../config';
import {useMutation} from '@tanstack/react-query';
import {useQuery} from '@tanstack/react-query';
import {useAppSelector} from '../../store/store';
import useErrorHandler from '../../hooks/useErrorHandler';
import Loader from '../../components/Custom/Loader';
import {NoData} from '../../components/Custom/NoData';
import Toast from 'react-native-toast-message';

const ManageLeaveBalance = ({route}) => {
  const UserId = route?.params?.userId;
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [show, setShow] = useState(false);
  const [date, setDate] = useState(new Date());
  const year = moment(date).format('YYYY');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [focusedId, setFocusedId] = useState(null);
  const [leaveBalances, setLeaveBalances] = useState([]);
  const showPicker = useCallback(value => setShow(value), []);
  const onValueChange = useCallback(
    (event, newDate) => {
      const selectedDate = newDate || date;
      showPicker(false);
      setDate(selectedDate);
    },
    [date, showPicker],
  );

  const handleBalanceChange = (text, id) => {
    setLeaveBalances(prev =>
      prev.map(item =>
        item.id === id ? {...item, curr_year_leave: text} : item,
      ),
    );
  };

  const years = Array.from(
    {length: 10},
    (_, i) => new Date().getFullYear() - i,
  );

  const {isPending: isLeaveUpdate, mutate: leaveUpdateMutate} = useMutation({
    mutationFn: ({}) =>
      apiCallAdmin(
        '/balanceUpdate',
        {
          id: UserId,
          cal_year:moment(date).format('YYYY'),
          leaves: leaveBalances
            .filter(item => item.curr_year_leave !== '') 
            .map(item => ({
              id: item.id,
              balance: item.curr_year_leave,
            })),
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

  const fetchEmployeeInfoData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/leaveBalance?id=${UserId}&cal_year=${year}`,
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
    data: leaveTypeData,
  } = useQuery({
    queryKey: ['leaveTypeData', date],
    queryFn: fetchEmployeeInfoData,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const leaveBalance = leaveTypeData?.data;
  useEffect(() => {
    if (leaveTypeData?.data) {
      setLeaveBalances(
        leaveTypeData.data.map(item => ({
          ...item,
          curr_year_leave: item.curr_year_leave ?? '',
        })),
      );
    }
  }, [leaveTypeData]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Leave Balance'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <View style={styles.headerRow}>
        <Text style={styles.headerText}>Manage Leave Balance</Text>
        <TouchableOpacity
          onPress={() => showPicker(true)}
          style={styles.yearButton}>
          <Text style={styles.yearText}>{moment(date).format('YYYY')}</Text>
        </TouchableOpacity>
      </View>
      {isPending && (
        <Loader isLoading={isPending} />
      )}

      {!isPending && leaveBalance?.length === 0 && (
        <NoData title={'No Data Here'} subTitle={'No Leave Balance Here'} />
      )}

      {!isPending && leaveBalance?.length !== 0 && (
        <KeyboardAvoidingView
                        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                        style={{ flex: 1 }}
                      >
          <ScrollView contentContainerStyle={styles.scrollContent}>
            {leaveBalances.map(item => (
              <View key={item.id} style={styles.leaveRow}>
                <Text style={styles.leaveName}>{item.description}</Text>
                <TextInput
                  style={[
                    styles.leaveInput,
                    focusedId === item.id && styles.leaveInputFocused,
                  ]}
                  value={item.curr_year_leave ?? ''}
                  placeholder="Balance"
                  placeholderTextColor={COLORS.subTitle}
                  keyboardType="numeric"
                  onFocus={() => setFocusedId(item.id)}
                  onBlur={() => setFocusedId(null)}
                  onChangeText={text => handleBalanceChange(text, item.id)}
                  maxLength={3}
                />
              </View>
            ))}
          </ScrollView>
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
                leaveUpdateMutate({});
              }}
              style={[styles.button, {backgroundColor: COLORS.primaryColor}]}>
              <Text
                style={{
                  color: 'white',
                  fontSize: textFonts.xs.fontSize,
                  fontFamily: 'Poppins-Medium',
                }}>
                {isLeaveUpdate ? (
                  <ActivityIndicator size={'small'} color={COLORS.white} />
                ) : (
                  'Update'
                )}
              </Text>
            </TouchableOpacity>
          </View>
       </KeyboardAvoidingView>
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
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(1.5),
    backgroundColor: '#EDFFFE',
  },
  headerText: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
    color: '#248783',
  },
  yearButton: {
    borderWidth: 1.5,
    borderColor: '#248783',
    borderRadius: hp(20),
    paddingHorizontal: hp(2.5),
    paddingVertical: hp(0.8),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.white,
  },
  yearText: {
    color: '#248783',
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  scrollContent: {
    padding: hp(2),
  },
  leaveRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: hp(1.5),
  },
  leaveName: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
    color: '#333',
  },
  updateButton: {
    backgroundColor: COLORS.primaryColor,
    marginHorizontal: hp(1.5),
    marginBottom: hp(1.5),
    borderRadius: hp(1),
    paddingVertical: hp(1.5),
    alignItems: 'center',
  },
  updateText: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  buttonContainer: {
    elevation: 2,
    backgroundColor: '#FAFAFA',
    paddingVertical: hp(1),
    paddingHorizontal: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    marginVertical:hp(2.5),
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
  leaveInput: {
    borderWidth: 1.5,
    borderColor: '#ccc',
    borderRadius: hp(0.8),
    width: hp(10),
    height: 42,
    textAlign: 'center',
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: '#000',
    backgroundColor: '#F9F9F9',
  },
  leaveInputFocused: {
    borderColor: '#248783',
    backgroundColor: '#EDFFFE',
  },
});

export default ManageLeaveBalance;
