import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  FlatList,
  ScrollView,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { COLORS } from '../../../utilities/Colors';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Entypo from 'react-native-vector-icons/Entypo';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import useErrorHandler from '../../../hooks/useErrorHandler';
import axios from 'axios';
import { useAppDispatch, useAppSelector } from '../../../store/store';
import { BaseURLAdmin } from '../../../config';
import { useInfiniteQuery } from '@tanstack/react-query';
import CustomSelectDropdown from '../../../components/Custom/CustomSelectDropDown';
import { useRoute } from '@react-navigation/native';
import { removeOrderItem } from '../../../store/auth/authSlice';
import moment from 'moment';
import { apiCallAdmin } from '../../../utilities/Helpers';
import { useMutation } from '@tanstack/react-query';
import { clearOrder } from '../../../store/auth/authSlice';
import { useQuery } from '@tanstack/react-query';
import { addOrderItem } from '../../../store/auth/authSlice';
import Toast from 'react-native-toast-message';
import DateTimePickerModal from '../../../components/Custom/DateTimePickerModal';
const AddOrders = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const dispatch = useAppDispatch();
  const route = useRoute();
  const cliendId = route?.params?.cliendId;
  const [date, setDate] = useState(new Date());
  const [deleteItem, setDeleteItem] = useState([]);

  const [showPicker, setShowPicker] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [productId, setProductId] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const items =
    useAppSelector(state => state.auth?.itemsByClient?.[cliendId]) || [];

  const filteredItems = items;

  const subTotal = filteredItems.reduce((sum, i) => {
    const base = i.qty * i.rate - Number(i.discount || 0);
    return sum + (base > 0 ? base : 0);
  }, 0);
  const grossTotal = filteredItems?.reduce(
    (sum, item) => sum + item.qty * item.rate,
    0,
  );
  const taxAmount = filteredItems.reduce((sum, item) => {
    const base = item.qty * item.rate - Number(item.discount || 0);
    const validBase = base > 0 ? base : 0;
    const tax = (validBase * Number(item.tax || 0)) / 100;
    return sum + tax;
  }, 0);
  const discountTotal = filteredItems?.reduce(
    (sum, item) => sum + Number(item.discount),
    0,
  );
  const total = subTotal + taxAmount;
  const onDateChange = (event, selectedDate) => {
    setShowPicker(false);
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const fetchOrderPreviewData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/company-order/${cliendId}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return response.data;
  };
  const { isPending, isRefetching, refetch, data } = useQuery({
    queryKey: ['orderPreviewData'],
    queryFn: fetchOrderPreviewData,
    gcTime: 0,
  });
  const selectedOrder = data?.data;

  const fetchCompanyData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/crmCompanyList?page=${pageParam}&search=${searchText.trim()}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + (token || ''),
        },
      },
    );
    return {
      data: response.data.data,
      nextPage: response.data.data.length > 0 ? pageParam + 1 : undefined,
    };
  };
  const {
    data: companyList,
    fetchNextPage: fetchNextCompanyList,
    hasNextPage: hasNextPageCompany,
    isFetchingNextPage: isFetchingNextPageCompany,
    isFetching: isFetchingCompany,
    refetch: refetchCompany,
    isError,
    error,
    isPending: isPendingCompany,
  } = useInfiniteQuery({
    queryKey: ['companyData', searchText.trim()],
    queryFn: fetchCompanyData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (cliendId) {
      setProductId({ id: cliendId });
    }
  }, [cliendId]);

  const loadMoreProduct = () => {
    if (hasNextPageCompany && !isFetchingNextPageCompany) {
      fetchNextCompanyList();
    }
  };

  const companyData = companyList?.pages.flatMap(page => page.data) || [];

  const handleDelete = item => {
    Alert.alert('Delete Item', `Remove ${item.name}?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          // If this item exists on server (has dtl_id), add to delete list
          if (item.dtl_id) {
            setDeleteItem(prev => [...prev, item.dtl_id]);
            dispatch(
              removeOrderItem({ clientId: cliendId, dtl_id: item.dtl_id }),
            );
          } else {
            // For unsaved items, remove by productId
            dispatch(
              removeOrderItem({
                clientId: cliendId,
                productId: item.productId,
              }),
            );
          }
        },
      },
    ]);
  };

  const renderItem = ({ item, index }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          navigation.navigate('AddOrderItem', {
            editItem: item,
            cliendId,
          });
        }}
        style={styles.itemRow}
      >
        <View>
          <Text style={styles.itemName}>
            {index + 1}. {item.name}
          </Text>

          <Text style={styles.itemDetails}>
            Qty: {item.qty} | Rate: ₹{item.rate} | Tax: {item.tax}%
          </Text>
        </View>

        <Text style={styles.itemAmount}>₹ {item.amount}</Text>

        <TouchableOpacity
          onPress={() => handleDelete(item)}
          style={styles.deleteBtn}
        >
          <Entypo name="cross" size={15} color={'red'} />
        </TouchableOpacity>
      </TouchableOpacity>
    );
  };

  const { isPending: isAddOrder, mutate: AddOrderMutate } = useMutation({
    mutationFn: () =>
      apiCallAdmin(
        '/compOrder',
        {
          client_id: cliendId || productId?.id,
          items: filteredItems,
          orderdate: moment(date).format('YYYY-MM-DD'),
          totTaxableAmt: grossTotal,
          totDiscAmt: discountTotal,
          totTaxAmt: taxAmount,
          totNetAmt: total,
          orderId: selectedOrder?.head_id || '',
          deleteItem: deleteItem.filter(Boolean).map(id => ({ dtl_id: id })),
        },
        token,
      ),
    onSuccess: res => {
      dispatch(clearOrder(cliendId));
      setDeleteItem([]);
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

  useEffect(() => {
    if (!selectedOrder || !selectedOrder.items) return;
    setDate(new Date(selectedOrder.orderdate));
    setProductId({
      id: selectedOrder.client_id,
      name: selectedOrder.client_name,
    });
    dispatch(clearOrder(cliendId));
    selectedOrder.items.forEach(item => {
      dispatch(
        addOrderItem({
          clientId: cliendId,
          item: {
            dtl_id: item.dtl_id,
            productId: item.productId,
            name: item.name,
            qty: item.qty,
            rate: item.rate,
            discount: item.discount,
            tax: item.tax,
            amount: item.amount,
            taxableAmt: item.taxableAmt,
            taxName: item.taxName,
            gst_id: item.gst_id,
          },
        }),
      );
    });
  }, [selectedOrder]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={selectedOrder?.head_id ? `Update Order` : `Add Order`}
        isHome={true}
        isTask={true}
      />
      <TouchableOpacity
        style={styles.dateBox}
        onPress={() => setShowPicker(true)}
      >
        <Ionicons
          name="calendar-outline"
          size={22}
          color={COLORS.primaryColor}
        />
        <Text style={styles.dateText}>
          {date ? moment(date).format('DD MMM YYYY') : 'N/A'}
        </Text>
      </TouchableOpacity>

      {showPicker && (
        <DateTimePickerModal
          visible={showPicker}
          onClose={() => setShowPicker(false)}
          selectedDate={date || new Date()}
          minimumDate={new Date(2024, 0, 1)}
          maximumDate={
            new Date(new Date().setFullYear(new Date().getFullYear() + 1))
          }
          onChange={onDateChange}
        />
      )}
      <ScrollView contentContainerStyle={{ paddingHorizontal: 14 }}>
        <Text style={styles.label}>Customer *</Text>
        <CustomSelectDropdown
          data={companyData}
          selectedValue={productId}
          onSelect={item => setProductId(item)}
          placeholder="Select Option"
          isShift={false}
          isDepartment={false}
          onSearch={setSearchText}
          onEndReached={loadMoreProduct}
          loading={isPendingCompany}
          search={searchText}
          // isProductFor={true}
        />

        <View style={styles.itemHeader}>
          <Text style={styles.sectionTitle}>Items *</Text>
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => {
              navigation.navigate('AddOrderItem', { cliendId });
            }}
          >
            <Text style={styles.addBtnText}>+ Add</Text>
          </TouchableOpacity>
        </View>
        <FlatList
          data={items}
          renderItem={renderItem}
          keyExtractor={(item, index) =>
            item.dtl_id
              ? `dtl_${item.dtl_id}`
              : `tmp_${item.productId}_${index}`
          }
          ListEmptyComponent={
            <Text style={styles.emptyText}>No items added</Text>
          }
        />
        <View style={styles.summaryBox}>
          <View style={styles.row}>
            <Text style={styles.summaryText}>Gross Total</Text>
            <Text style={styles.summaryText}>₹ {grossTotal?.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.summaryText}>Discount</Text>
            <Text style={styles.discountInput}>{discountTotal || 0}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.totalText}>Tax-Amount</Text>
            <Text style={styles.totalText}>₹ {taxAmount?.toFixed(2)}</Text>
          </View>
          <View style={styles.row}>
            <Text style={styles.totalText}>Net-Amount</Text>
            <Text style={styles.totalText}>₹ {total?.toFixed(2)}</Text>
          </View>
        </View>
      </ScrollView>
      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.saveBtn}
        onPress={() => {
          if (items.length === 0) {
            Toast.show({
              type: 'error',
              text1: 'Please add items to the order.',
            });
            return;
          }
          if (!productId) {
            Toast.show({
              type: 'error',
              text1: 'Please select company name',
            });
            return;
          }
          AddOrderMutate();
        }}
      >
        {isAddOrder ? (
          <ActivityIndicator size={'small'} color={'white'} />
        ) : (
          <Text style={styles.saveText}>
            {selectedOrder?.head_id ? `Update Order` : `Save Order`}
          </Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default AddOrders;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  label: {
    fontSize: 14,
    color: '#444',
    marginTop: 12,
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    marginTop: 5,
  },

  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
  },

  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 10,
  },

  addBtn: {
    backgroundColor: COLORS.primaryColor,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 6,
  },

  addBtnText: {
    color: '#fff',
    fontWeight: '600',
  },

  itemRow: {
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },

  itemName: {
    fontWeight: '600',
  },

  itemDetails: {
    fontSize: 12,
    color: '#666',
    marginTop: 3,
  },

  itemAmount: {
    textAlign: 'right',
    fontWeight: '600',
  },

  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginVertical: 20,
  },

  summaryBox: {
    marginTop: 20,
    borderTopWidth: 1,
    borderColor: '#eee',
    paddingTop: 10,
  },

  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: 6,
  },

  summaryText: {
    fontSize: 14,
  },

  totalText: {
    fontSize: 16,
    fontWeight: '700',
  },

  discountInput: {
    textAlign: 'right',
  },

  saveBtn: {
    backgroundColor: COLORS.primaryColor,
    padding: 14,
    borderRadius: 10,
    marginHorizontal: 10,
    marginBottom: 10,
  },

  saveText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
    fontSize: 13,
  },
  dateBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.primaryColor,
    backgroundColor: '#F3F7FF',
    padding: 12,
    borderRadius: 8,
    marginTop: 5,
    marginHorizontal: 5,
  },

  dateText: {
    fontSize: 14,
    color: '#333',
  },
  deletedItem: {
    backgroundColor: '#F5F5F5',
    opacity: 0.6,
  },

  strikeText: {
    textDecorationLine: 'line-through',
    color: '#999',
  },
  deleteBtn: {
    borderWidth: 1.5,
    borderColor: 'red',
    padding: 2,
    borderRadius: 20,
  },
});
