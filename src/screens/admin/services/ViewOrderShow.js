import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {COLORS} from '../../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../../utilities/TypoGraphy';
import Feather from 'react-native-vector-icons/Feather';
import {BaseURLAdmin} from '../../../config';
import axios from 'axios';
import {useQuery} from '@tanstack/react-query';
import {useAppSelector} from '../../../store/store';
import useErrorHandler from '../../../hooks/useErrorHandler';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {NoData} from '../../../components/Custom/NoData';
import Loader from '../../../components/Custom/Loader';
import moment from 'moment';
import {useMutation} from '@tanstack/react-query';
import {apiCallAdmin} from '../../../utilities/Helpers';
import ConfirmationModal from '../../../components/Custom/ConfirmationModal';
import Toast from 'react-native-toast-message';

const ViewOrderShow = ({route}) => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [status, setStatus] = useState('');
  const [isVisible, setIsVisible] = useState(false);
  const selected = route?.params?.item || {};
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [isEdit, setIsEdit] = useState(false);

  const fetchOrderPreviewData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/company-order/${selected?.id}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return response.data;
  };
  const {isPending, isRefetching, isError, error, refetch, data} = useQuery({
    queryKey: ['orderPreviewData'],
    queryFn: fetchOrderPreviewData,
    gcTime: 0,
  });
  const selectedOrder = data?.data;

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const {isPending: isOrderStatus, mutate: OrderStatusMutate} = useMutation({
    mutationFn: ({status}) =>
      apiCallAdmin(
        '/orderStatus',
        {
          client_Id: selected?.client_id,
          status,
          orderId: selected?.id,
        },
        token,
      ),
    onSuccess: res => {
      navigation.goBack();
      Toast.show({
        type: 'success',
        text1: res.data.message,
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
        text1: errMsg,
      });
    },
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`Order #${selected?.id}`}
        isHome={true}
        isTask={true}
      />
      {isPending && <Loader isLoading={isPending} />}

      {!isPending && !selectedOrder ? (
        <View style={{marginTop: hp(2)}}>
          <NoData title={'Order Not Found'} subTitle={'Here Order Not Found'} />
        </View>
      ) : null}

      {!isPending && selectedOrder && (
        <View style={styles.orderContainer}>
          <View style={styles.companyBox}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
              <Text style={styles.companyName}>
                {selectedOrder?.client_name}
              </Text>
              <Text
                style={[
                  styles.companyName,
                  {
                    color:
                      selectedOrder.status === 'A' ||
                      selectedOrder.status === 'D'
                        ? COLORS.green
                        : COLORS.red,
                    fontSize: textFonts.xs.fontSize,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor:
                      selectedOrder.status === 'A' ||
                      selectedOrder.status === 'D'
                        ? COLORS.lightGreenBg
                        : COLORS.lightRedBg,
                    paddingHorizontal: hp(1),
                    borderRadius: 10,
                  },
                ]}>
                {selectedOrder.status === 'P'
                  ? 'Pending'
                  : selectedOrder.status === 'A'
                  ? 'Approved'
                  : selectedOrder.status === 'C'
                  ? 'Cancel'
                  : selectedOrder.status === 'D'
                  ? 'Delivered'
                  : 'N/A'}
              </Text>
            </View>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text style={styles.date}>
                {selectedOrder.orderdate
                  ? moment(selectedOrder.orderdate).format('DD MMM YYYY')
                  : 'N/A'}
              </Text>
              <Text style={styles.amount}>₹ {selectedOrder.totNetAmt}</Text>
            </View>
          </View>
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Items</Text>
            {selectedOrder?.items?.map((item, index) => (
              <View key={index}>
                <View style={styles.itemRow}>
                  <Text
                    style={{
                      color: '#000',
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: 15,
                    }}>
                    {item.name}
                  </Text>
                  <Text
                    style={{
                      color: '#000',
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: 15,
                    }}>
                    ₹ {item.qty * item.rate}
                  </Text>
                </View>

                <Text style={styles.itemQty}>
                  Qty: {item.qty} | Rate: ₹{item.rate}
                </Text>
              </View>
            ))}
          </View>
          <View style={styles.summaryBox}>
            <Text style={styles.companyName}>Summary</Text>
            <View style={styles.divider} />
            <View style={styles.row}>
              <Text>TotTaxableAmt</Text>
              <Text style={[styles.due, {color: 'black'}]}>
                ₹ {selectedOrder.totTaxableAmt}
              </Text>
            </View>
            <View style={styles.row}>
              <Text>Discount</Text>
              <Text>₹ {selectedOrder.totDiscAmt}</Text>
            </View>
            <View style={styles.row}>
              <Text>TotTaxAmt</Text>
              <Text style={styles.bold}>₹ {selectedOrder.totTaxAmt}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.bold}>TotNetAmt</Text>
              <Text style={styles.paid}>₹ {selectedOrder.totNetAmt}</Text>
            </View>
          </View>
          {selectedOrder.status === 'P' && (
            <>
              <TouchableOpacity
                disabled={isOrderStatus}
                activeOpacity={0.9}
                style={[styles.editBtn, isEdit && {backgroundColor: '#28a745'}]}
                onPress={() => {
                  navigation.navigate('AddOrders', {
                    cliendId: selected?.client_id,
                  });
                }}>
                <Feather name="edit-3" size={22} color="white" />
              </TouchableOpacity>
              <View
                style={{
                  backgroundColor: 'white',
                  paddingVertical: hp(1),
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: hp(1.5),
                  paddingHorizontal: hp(2),
                }}>
                <TouchableOpacity
                  disabled={isOrderStatus}
                  activeOpacity={0.9}
                  onPress={() => {
                    setStatus('A');
                    setIsVisible(true);
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.green,
                    borderRadius: hp(1),
                    paddingVertical: hp(1.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      color: 'white',
                      fontFamily: 'Poppins-Medium',
                      fontSize: 13,
                    }}>
                    Approved
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  disabled={isOrderStatus}
                  activeOpacity={0.9}
                  onPress={() => {
                    setStatus('C');
                    setIsVisible(true);
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: COLORS.red,
                    borderRadius: hp(1),
                    paddingVertical: hp(1.5),
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}>
                  <Text
                    style={{
                      color: 'white',
                      fontFamily: 'Poppins-Medium',
                      fontSize: 13,
                    }}>
                    Cancel
                  </Text>
                </TouchableOpacity>
              </View>
            </>
          )}
          {selectedOrder.status === 'A' && (
            <TouchableOpacity
              disabled={isOrderStatus}
              activeOpacity={0.9}
              onPress={() => {
                setStatus('D');
                setIsVisible(true);
              }}
              style={{
                backgroundColor: COLORS.primaryColor,
                borderRadius: hp(1),
                paddingVertical: hp(1.5),
                justifyContent: 'center',
                alignItems: 'center',
                position: 'absolute',
                bottom: hp(1),
                left: 0,
                right: 0,
                marginHorizontal: hp(2),
              }}>
              <Text
                style={{
                  color: 'white',
                  fontFamily: 'Poppins-Medium',
                  fontSize: 13,
                }}>
                Delivered
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      {isVisible && (
        <ConfirmationModal
          visible={isVisible}
          title="Change Status"
          subtitle="Are you sure you want to change status?"
          confirmText="Yes"
          cancelText="No"
          isLoading={isOrderStatus}
          onConfirm={() => {
            OrderStatusMutate({status});
          }}
          onCancel={() => setIsVisible(false)}
        />
      )}
    </View>
  );
};

export const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#EDF6FF',
  },

  tabItem: {
    flex: 1,
    paddingVertical: hp(1.5),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },

  activeTabItem: {
    borderBottomColor: '#3a7bd5',
  },

  activeTabText: {
    color: '#3a7bd5',
    fontFamily: 'Poppins-SemiBold',
  },

  map: {
    flex: 1,
  },

  orderContainer: {
    flex: 1,
    padding: 15,
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  orderTitle: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
  },

  companyBox: {
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#F5F7FA',
    marginBottom: 15,
    rowGap: 5,
  },

  companyName: {
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
  },

  amount: {
    fontSize: 14,
    // marginTop: 5,
    fontFamily: 'Poppins-SemiBold',
  },

  date: {
    color: '#777',
    fontFamily: 'Poppins-Medium',
  },

  section: {
    marginBottom: 15,
  },

  sectionTitle: {
    fontSize: 16,
    marginBottom: 8,
    fontFamily: 'Poppins-SemiBold',
  },

  itemRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },

  itemQty: {
    fontSize: 14,
    color: '#666',
    fontFamily: 'Poppins-Medium',
  },

  summaryBox: {
    padding: 12,
    backgroundColor: '#F9FAFB',
    borderRadius: 8,
    marginBottom: 20,
    rowGap: 5,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 4,
  },

  bold: {
    fontWeight: 'bold',
  },

  paid: {
    color: '#28a745',
    fontWeight: 'bold',
  },

  due: {
    color: '#dc3545',
    fontWeight: 'bold',
  },

  editBtn: {
    backgroundColor: COLORS.primaryColor,
    padding: 14,
    borderRadius: 8,
    alignItems: 'center',
    height: 60,
    width: 60,
    borderRadius: 50,
    justifyContent: 'center',
    position: 'absolute',
    bottom: hp(10),
    right: hp(2),
  },
  backBtn: {
    marginBottom: 10,
  },
  divider: {
    borderBottomWidth: 1.2,
    borderColor: '#eaeaea',
    // marginVertical: 5,
    borderStyle: 'dashed',
  },
});

export default ViewOrderShow;
