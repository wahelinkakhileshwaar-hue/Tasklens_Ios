import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Image,
  Modal,
} from 'react-native';
import {COLORS} from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../../utilities/TypoGraphy';
import moment from 'moment';
import {apiCallAdmin} from '../../../utilities/Helpers';
import {useMutation} from '@tanstack/react-query';
import {useAppSelector} from '../../../store/store';
import { useNavigation,useIsFocused } from '@react-navigation/native';
import Toast from 'react-native-toast-message';

const ConfirmPendingRequest = ({route}) => {
  const leaveData = route?.params?.item;
  const navigation = useNavigation();
  const isFocused = useIsFocused();
    const [visible, setVisible] = useState(false);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [hrRemarks, setHrRemarks] = useState('');
  const [status, setStatus] = useState('');

  const {isPending: isLeaveAction, mutate: leaveActionMutate} = useMutation({
    mutationFn: ({status}) =>
      apiCallAdmin(
        '/leaveAction',
        {
          id: leaveData?.id.toString(),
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
      // console.log('Leave Action Error:', error);
    },
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Leave Request'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          marginHorizontal: hp(1.5),
          marginVertical: hp(2),
          paddingBottom: hp(3),
        }}>
             {leaveData?.doc_file && (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setVisible(true);
            }}
            style={{
              alignItems: 'center',
              // marginBottom: hp(2),
              backgroundColor: '#eeeeee',
              padding: hp(1),
              borderRadius: hp(1),
            }}>
            <Image
              source={{uri: leaveData?.doc_file}}
              style={{
                width: 100,
                height: 120,
                borderRadius: hp(1),
              }}
              resizeMode="cover"
            />
          </TouchableOpacity>
        )}
           <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}>
            <View>
        <Text style={styles.title}>Leave Type</Text>
        <Text style={styles.subTitle}>{leaveData.leave_type || 'N/A'}</Text>
        </View>
                  {leaveData?.days === '0.50' && (
          <View style={{backgroundColor:'#FFEBF7',borderRadius:20,paddingHorizontal:10,paddingVertical:3}}>
            <Text style={{color:'#D4007D',fontSize:12,fontFamily:"Poppins-Medium"}}>Half Day</Text>
          </View>
          )}
          </View>
        <View style={styles.dashline} />
        <Text style={styles.title}>Status</Text>
        <Text style={[styles.subTitle,{color:'red'}]}>
          {leaveData.leave_status === 'P' ? 'Pending' : '' || 'N/A'}
        </Text>
        <View style={styles.dashline} />
        <Text style={styles.title}>Leave Duration</Text>
        <Text style={styles.subTitle}>
          {' '}
          {leaveData.start_date
            ? moment(leaveData.start_date).format('DD MMM YYYY')
            : 'N/A'}{' '}
          -{' '}
          {leaveData.end_date
            ? moment(leaveData.end_date).format('DD MMM YYYY')
            : 'N/A'}
        </Text>
        <View style={styles.dashline} />
        <Text style={styles.title}>Applied On</Text>
        <Text style={styles.subTitle}>{leaveData.apply_date || 'N/A'}</Text>
        <View style={styles.dashline} />
        <Text style={styles.title}>Reason</Text>
        <Text style={styles.subTitle}>{leaveData.user_remark || 'N/A'}</Text>
        <View style={styles.dashline} />
        <Text style={styles.title}>Enter Hr Remarks</Text>
        <TextInput
          style={[
            styles.subTitle,
            {
              fontFamily: '',
              backgroundColor: '#eeeeee',
              paddingBottom: hp(3),
              marginTop: hp(1),
              paddingLeft:hp(1.5),
              paddingTop:hp(1),
              fontSize: textFonts.sm.fontSize,
            },
          ]}
          value={hrRemarks}
          onChangeText={e => {
            setHrRemarks(e);
          }}
          placeholder="Enter your remarks"
          placeholderTextColor={COLORS.black}
          multiline
        />
        <View style={[styles.dashline, {marginVertical: ''}]} />
      </ScrollView>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          disabled={isLeaveAction}
          activeOpacity={0.9}
          style={styles.button}
          onPress={() => {
            setStatus('R');
            leaveActionMutate({status: 'R'});
          }}>
          {status === 'R' && isLeaveAction ? (
            <ActivityIndicator size={'small'} color={COLORS.white} />
          ) : (
            <Text
              style={{
                color: 'white',
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Medium',
              }}>
              Rejected
            </Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          disabled={isLeaveAction}
          activeOpacity={0.9}
          style={[styles.button, {backgroundColor: COLORS.green}]}
          onPress={() => {
            setStatus('A');
            leaveActionMutate({status: 'A'});
          }}>
          {status === 'A' && isLeaveAction ? (
            <ActivityIndicator size={'small'} color={COLORS.white} />
          ) : (
            <Text
              style={{
                color: 'white',
                fontSize: textFonts.xs.fontSize,
                fontFamily: 'Poppins-Medium',
              }}>
              Approved
            </Text>
          )}
        </TouchableOpacity>
      </View>
           {visible && (
        <View
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.8)',
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <TouchableOpacity
            style={{
              position: 'absolute',
              top: hp(6),
              right: hp(2),
            }}
            onPress={() => setVisible(false)}>
            <Text
              style={{color: COLORS.white, fontSize: textFonts.lg.fontSize}}>
              ✕
            </Text>
          </TouchableOpacity>
          <Image
            source={{uri: leaveData?.doc_file}}
            style={{
              width: '100%',
              height: '70%',
              borderRadius: hp(1),
            }}
            resizeMode="contain"
          />
        </View>
      )}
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
    paddingBottom:hp(2)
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
});
export default ConfirmPendingRequest;
