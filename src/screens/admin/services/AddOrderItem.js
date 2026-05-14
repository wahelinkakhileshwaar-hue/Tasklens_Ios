import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';

import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {COLORS} from '../../../utilities/Colors';
import {useNavigation, useRoute} from '@react-navigation/native';
import {useInfiniteQuery, useQuery} from '@tanstack/react-query';
import {BaseURLAdmin} from '../../../config';
import axios from 'axios';
import {useAppDispatch, useAppSelector} from '../../../store/store';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import CustomSelectDropdown from '../../../components/Custom/CustomSelectDropDown';
import {addOrderItem} from '../../../store/auth/authSlice';
import Toast from 'react-native-toast-message';

const AddOrderItem = () => { 
  const navigation = useNavigation();
  const route = useRoute();
  const editItem = route.params?.editItem;
  const itemID = editItem?.productId;
  const cliendId = route?.params?.cliendId;
  const [product, setProduct] = useState(null);
  const dispatch = useAppDispatch();
  const [qty, setQty] = useState('');
  const [rate, setRate] = useState('');
  const [discount, setDiscount] = useState('');
  const [tax, setTax] = useState('');
  const [searchProduct, setSearchProduct] = useState('');
  const token = useAppSelector(state => state.auth.authData?.accessToken);

  useEffect(() => {
    if (editItem) {
      setQty(String(editItem.qty));
      setRate(String(editItem.rate));
      setTax({
        id: editItem.tax,
        name: editItem?.taxName,
        gst_id: editItem?.gst_id,
      });
      setDiscount(String(editItem.discount ?? ''));
      setProduct({
        product_desc: editItem?.name,
        id: editItem?.productId,
      });
    }
  }, [editItem]);

  const calculateAmount = () => {
    const q = Number(qty || 0);
    const r = Number(rate || 0);
    const d = Number(discount || 0);
    const t = Number(tax?.id || 0);
    const subTotal = q * r;
    const afterDiscount = subTotal - d;
    const finalBase = afterDiscount > 0 ? afterDiscount : 0;
    const taxAmount = (finalBase * t) / 100;
    return finalBase + taxAmount;
  };

  const onSave = () => {
    if (!product || !qty || !rate) {
        Toast.show({
                type: 'error',
                text1: 'Please fill all required fields.',
              });
      return;
    }
    const amount = calculateAmount();
    const newItem = {
      productId: product?.id,
      name: product?.product_desc || product?.product_desc,
      qty: Number(qty),
      rate: Number(rate),
      tax: Number(tax.id || 0),
      gst_id: tax?.gst_id,
      amount: amount,
      discount: discount,
      taxName: tax.name,
    };
    dispatch(
      addOrderItem({
        clientId: cliendId,
        item: newItem,
      }),
    );
    navigation.goBack();
  };

  const fetchproductData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/productList?page=${pageParam}&search=${searchProduct}&status_filter=${'A'}`,
      {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token || ''}`,
        },
      },
    );
    return response.data;
  };
  const {
    data: productsData,
    isPending,
    isRefetching: isRefetchingProduct,
    fetchNextPage: fetchNextPageProduct,
    hasNextPage: hasNextPageProduct,
    isFetchingNextPage: isFetchingNextPageProduct,
    refetch: refetchProduct,
    isError: isErrorProduct,
    error: iserror,
  } = useInfiniteQuery({
    queryKey: ['productData', searchProduct],
    queryFn: fetchproductData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalProducts;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.data).length;
      if (loadedItems < totalItems) {
        return currentPage + 1;
      }
      return undefined;
    },
    gcTime: 0,
    keepPreviousData: true,
  });
  const loadMoreProduct = () => {
    if (hasNextPageProduct) {
      fetchNextPageProduct();
    }
  };
  const productListData = productsData?.pages?.flatMap(page => page.data) || [];

  const fetchGstTaxData = async ({}) => {
    const response = await axios.get(`${BaseURLAdmin}/gstList`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token || ''}`,
      },
    });
    return response.data.data;
  };
  const {
    data,
    isPending: isPendingGst,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    error,
  } = useQuery({
    queryKey: ['gstData'],
    queryFn: fetchGstTaxData,
    gcTime: 0,
    keepPreviousData: true,
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader
        isImage={false}
        headerTitle={itemID ? 'Update Item' : 'Add Item'}
        isHome
        isTask
      />

      <ScrollView style={{padding: 15}}>
        <Text style={[styles.label, {marginBottom: hp(0.5)}]}>Product *</Text>
        <CustomSelectDropdown
          data={productListData || []}
          selectedValue={product}
          onSelect={item => {
            setProduct(item);
            setRate(item?.rate);
          }}
          placeholder="Select Product"
          isProductFor={true}
        />

        <Text style={styles.label}>Quantity *</Text>
        <TextInput
          style={styles.input}
          placeholder="Enter Quantity"
          placeholderTextColor={COLORS.placeHolderColor}
          keyboardType="numeric"
          value={qty}
          onChangeText={setQty}
        />
        <View
          style={{flexDirection: 'row', alignItems: 'center', gap: hp(0.5)}}>
          <View style={{flex: 1}}>
            <Text style={styles.label}>Rate *</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Rate"
              keyboardType="numeric"
              placeholderTextColor={COLORS.placeHolderColor}
              value={rate}
              onChangeText={setRate}
            />
          </View>
          <View style={{flex: 1}}>
            <Text style={[styles.label, {}]}>Discount</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter Discount"
              keyboardType="numeric"
              placeholderTextColor={COLORS.placeHolderColor}
              value={discount}
              onChangeText={setDiscount}
            />
          </View>
        </View>
        <Text style={[styles.label, {marginBottom: hp(0.5)}]}>Tax (%)</Text>
        <CustomSelectDropdown
          data={data || []}
          selectedValue={tax}
          onSelect={item => {
            setTax(item);
          }}
          placeholder="Select Tax"
        />
      </ScrollView>

      <TouchableOpacity style={styles.saveBtn} onPress={onSave}>
        <Text style={styles.saveText}>{itemID ? 'Update Item' : 'Save'}</Text>
      </TouchableOpacity>
    </View>
  );
};

export default AddOrderItem;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },

  label: {
    marginTop: 12,
    fontSize: 14,
    color: '#444',
  },

  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 10,
    marginTop: 5,
  },

  saveBtn: {
    backgroundColor: COLORS.primaryColor,
    padding: 15,
    margin: 10,
    borderRadius: 10,
  },

  saveText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
});
