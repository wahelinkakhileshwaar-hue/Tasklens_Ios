import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
  TouchableWithoutFeedback,
  Image,
  Modal,
} from 'react-native';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../../utilities/TypoGraphy';
import moment from 'moment';
import apiCall, { apiCallAdmin } from '../../../utilities/Helpers';
import { useMutation } from '@tanstack/react-query';
import { useAppSelector } from '../../../store/store';
import ErrorMessage from '../../../components/Custom/ErrorMessage';
import Toast from 'react-native-toast-message';
import Icon from 'react-native-vector-icons/Ionicons';

const ConfirmExpensesPendingRequest = ({ route, navigation }) => {
  const expensesData = route?.params?.item;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [updatedAmount, setUpdatedAmount] = useState(
    expensesData?.exp_amount?.toString() || '',
  );
  const [hrRemarks, setHrRemarks] = useState('');
  const [status, setStatus] = useState('');
  const [error, setError] = useState('');
  const [visible, setVisible] = useState(false);

  const { isPending: isExpensesAction, mutate: expensesActionMutate } =
    useMutation({
      mutationFn: ({ status }) =>
        apiCallAdmin(
          '/expensesAction',
          {
            id: expensesData?.id.toString(),
            exp_amount: updatedAmount,
            hr_remark: hrRemarks.toString(),
            status: status,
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
        let errMsg = '';
        if (error.response && error.response.data) {
          errMsg = error.response.data.message || 'Something went wrong!';
        } else {
          errMsg = error.message || 'Network Error!';
        }
        Toast.show({
          type: 'error',
          text1: `${errMsg}`,
        });
      },
    });

  const handleApprove = () => {
    if (Number(updatedAmount) <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }
    setError(''); // Clear any previous error
    setStatus('A');
    expensesActionMutate({ status: 'A' });
  };

  const handleReject = () => {
    if (Number(updatedAmount) <= 0) {
      setError('Amount must be greater than zero.');
      return;
    }
    setError(''); // Clear any previous error
    setStatus('R');
    expensesActionMutate({ status: 'R' });
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Expenses Request'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 40 : 0}
      >
        <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              marginHorizontal: hp(1.5),
              marginVertical: hp(2),
              paddingBottom: hp(3),
            }}
          >
            {expensesData?.docs && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => setVisible(true)}
              >
                <Image
                  source={{ uri: expensesData?.docs }}
                  resizeMode="contain"
                  style={{
                    width: '100%',
                    height: hp(15),
                    borderRadius: hp(1),
                    backgroundColor: '#f0f0f0',
                    marginBottom: hp(1),
                  }}
                />
              </TouchableOpacity>
            )}

            <Text style={styles.title}>Expenses Type</Text>
            <Text style={styles.subTitle}>{expensesData.exp_type}</Text>
            <View style={styles.dashline} />
            <Text style={styles.title}>Status</Text>
            <Text style={[styles.subTitle, { color: 'red' }]}>
              {expensesData.status === 'P' ? 'Pending' : ''}
            </Text>
            <View style={styles.dashline} />
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View>
                <Text style={styles.title}>Claim Date</Text>
                <Text style={styles.subTitle}>
                  {expensesData.exp_dt
                    ? moment(expensesData.exp_dt).format('DD MMM YYYY')
                    : 'N/A'}
                </Text>
              </View>
              {expensesData.personal_vehical && (
                <View>
                  <Text style={styles.title}>Personal Vehical</Text>
                  <Text style={styles.subTitle}>
                    {expensesData.personal_vehical === 'y' ? 'Yes' : 'No'}
                  </Text>
                </View>
              )}
            </View>
            <View style={styles.dashline} />
            <Text style={styles.title}>Reason</Text>
            <Text style={styles.subTitle}>{expensesData.remarks || 'N/A'}</Text>
            <View style={styles.dashline} />
            {expensesData.from_dt && (
              <>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                    justifyContent: 'space-between',
                  }}
                >
                  <View>
                    <Text style={styles.title}>From Date</Text>
                    <Text style={styles.subTitle}>
                      {moment(expensesData.from_dt).format('DD,MMM,YYYY') ||
                        'N/A'}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.title}>To Date</Text>
                    <Text style={styles.subTitle}>
                      {moment(expensesData.to_dt).format('DD,MMM,YYYY') ||
                        'N/A'}
                    </Text>
                  </View>
                </View>
                <View style={styles.dashline} />
              </>
            )}
            {expensesData.from_city && (
              <>
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                    justifyContent: 'space-between',
                  }}
                >
                  <View>
                    <Text style={styles.title}>From City</Text>
                    <Text style={styles.subTitle}>
                      {expensesData.from_city || 'N/A'}
                    </Text>
                  </View>
                  <View>
                    <Text style={styles.title}>To City</Text>
                    <Text style={styles.subTitle}>
                      {expensesData.to_city || 'N/A'}
                    </Text>
                  </View>
                </View>
                <View style={styles.dashline} />
              </>
            )}
            <Text style={styles.title}>Enter Approved Amount</Text>
            <TextInput
              style={[
                styles.subTitle,
                {
                  backgroundColor: '#eeeeee',
                  paddingBottom: hp(3),
                  marginTop: hp(1),
                  fontSize: textFonts.sm.fontSize,
                  borderRadius: 4,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                },
              ]}
              value={updatedAmount}
              onChangeText={txt => {
                // Remove the error message when user starts typing
                setError('');
                setUpdatedAmount(txt);
              }}
              placeholder="Enter approved amount"
              placeholderTextColor={COLORS.black}
              keyboardType="numeric"
            />
            <View style={[styles.dashline, { marginVertical: '' }]} />
            {error ? <ErrorMessage message={error} /> : null}

            <Text style={styles.title}>Enter Hr Remarks</Text>
            <TextInput
              style={[
                styles.subTitle,
                {
                  backgroundColor: '#eeeeee',
                  paddingBottom: hp(4),
                  marginTop: hp(1),
                  fontSize: textFonts.sm.fontSize,
                  borderRadius: 4,
                  paddingHorizontal: 10,
                  paddingVertical: 5,
                },
              ]}
              value={hrRemarks}
              onChangeText={e => {
                setHrRemarks(e);
              }}
              placeholder="Enter your remarks"
              placeholderTextColor={COLORS.black}
            />
            <View style={[styles.dashline, { marginVertical: '' }]} />
          </ScrollView>
        </TouchableWithoutFeedback>
      </KeyboardAvoidingView>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          disabled={isExpensesAction}
          onPress={handleReject}
          activeOpacity={0.9}
          style={styles.button}
        >
          {status === 'R' && isExpensesAction ? (
            <ActivityIndicator size={'small'} color={COLORS.white} />
          ) : (
            <Text
              style={{
                color: 'white',
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Medium',
              }}
            >
              Rejected
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          disabled={isExpensesAction}
          onPress={handleApprove}
          activeOpacity={0.9}
          style={[styles.button, { backgroundColor: COLORS.green }]}
        >
          {status === 'A' && isExpensesAction ? (
            <ActivityIndicator size={'small'} color={COLORS.white} />
          ) : (
            <Text
              style={{
                color: 'white',
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Medium',
              }}
            >
              Approved
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <Modal visible={visible} transparent={true} animationType="fade">
        <View style={styles.modalContainer}>
          {/* Close Button */}
          <TouchableOpacity
            style={styles.closeBtn}
            onPress={() => setVisible(false)}
          >
            <Icon name="close" size={30} color="#fff" />
          </TouchableOpacity>

          {/* Full Screen Image */}
          <Image
            source={{ uri: expensesData?.docs }}
            style={styles.fullImage}
            resizeMode="contain"
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  title: {
    color: COLORS.subTitle,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
  subTitle: {
    color: COLORS.black,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  dashline: {
    borderBottomColor: '#eeeeee',
    borderBottomWidth: 0.5,
    marginVertical: hp(0.5),
    marginBottom: hp(2),
  },
  buttonContainer: {
    elevation: 2,
    backgroundColor: 'white',
    paddingVertical: hp(1),
    paddingHorizontal: hp(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    paddingBottom: hp(3.5),
  },
  button: {
    paddingVertical: hp(2),
    paddingHorizontal: hp(2),
    backgroundColor: COLORS.errorTextColor,
    justifyContent: 'center',
    alignItems: 'center',
    flex: 1,
    borderRadius: hp(1.5),
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {
    width: '100%',
    height: '80%',
  },
  closeBtn: {
    position: 'absolute',
    top: 40,
    right: 20,
    zIndex: 10,
    padding: 10,
  },
});

export default ConfirmExpensesPendingRequest;
