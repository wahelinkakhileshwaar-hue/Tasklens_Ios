import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Switch,
  Alert,
  ActivityIndicator,
  Platform,
  KeyboardAvoidingView
} from 'react-native';
import { Picker } from '@react-native-picker/picker';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../../utilities/TypoGraphy';
import { useInfiniteQuery } from '@tanstack/react-query';
import { BaseURLAdmin } from '../../../config';
import axios from 'axios';
import { useAppSelector } from '../../../store/store';
import CustomSelectDropdown from '../../../components/Custom/CustomSelectDropDown';
import { useMutation } from '@tanstack/react-query';
import { apiCallAdmin } from '../../../utilities/Helpers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import useErrorHandler from '../../../hooks/useErrorHandler';
import Toast from 'react-native-toast-message';

const AddProducts = ({ route }) => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const productAdd = route?.params?.item;
  const [activeTab, setActiveTab] = useState('Product');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [searchText, setSearchText] = useState('');
  const [selected, setSelected] = useState('');
  const [form, setForm] = useState({
    name: '',
    price: '',
    currency: 'USD',
    uom: '',
    isActive: true,
  });

  const switchSizeGteIos26 = { width: 63, height: 28 };
  const switchSizeLteIos18 = { width: 51, height: 31 };

  const switchSize =
    Platform.OS === 'ios' && parseInt(Platform.Version, 10) >= 26
      ? switchSizeGteIos26
      : switchSizeLteIos18;

  useEffect(() => {
    if (productAdd) {
      const item = productAdd;
      setForm({
        name: item?.product_desc || '',
        price: item?.rate?.toString() || '',
        isActive: item?.status === 'A',
      });
      setSelected({
        id: item?.uom || '',
        name: item?.name || '',
      });
      setActiveTab(item?.product_type === 'P' ? 'Product' : 'Service');
    }
  }, [productAdd]);

  const { isPending: isAddProduct, mutate: AddProductMutate } = useMutation({
    mutationFn: ({}) =>
      apiCallAdmin(
        productAdd?.id ? '/productUpdate' : '/productAdd',
        {
          type: activeTab === 'Product' ? 'P' : 'S',
          rate: form?.price,
          desc: form?.name,
          uom: selected.id,
          status: form?.isActive === false ? 'I' : 'A',
          id: productAdd?.id,
        },
        token,
      ),
    onSuccess: res => {
  Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
      setSelected('');
      setForm({
        name: '',
        price: '',
        uom: '',
        isActive: false,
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

  const handleSubmit = () => {
    if (!form.name || !form.price || !selected?.id) {
          Toast.show({
        type: 'error',
        text1: 'Please fill all required fields', 
      });
      return;
    }
    AddProductMutate({});
  };

  const fetchUOMData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/uomList?page=${pageParam}&search=${searchText}`,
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
    data,
    isPending,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
    isError,
    error,
  } = useInfiniteQuery({
    queryKey: ['AddData', searchText],
    queryFn: fetchUOMData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalUom;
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
  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const umoListData = data?.pages?.flatMap(page => page.data) || [];

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={
          productAdd?.id ? `Update ${activeTab}` : `Add ${activeTab}`
        }
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={styles.tabRow}>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'Product' && styles.tabActive,
          ]}
          onPress={() => setActiveTab('Product')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Product' && styles.tabTextActive,
            ]}
          >
            Product
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tabButton,
            activeTab === 'Service' && styles.tabActive,
          ]}
          onPress={() => setActiveTab('Service')}
        >
          <Text
            style={[
              styles.tabText,
              activeTab === 'Service' && styles.tabTextActive,
            ]}
          >
            Service
          </Text>
        </TouchableOpacity>
      </View>
   <KeyboardAvoidingView
                  behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                  style={{ flex: 1 }}
                >
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ padding: 16 }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Basic Information</Text>

          <Text style={styles.label}>
            {activeTab} Name <Text style={{ color: 'red' }}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholderTextColor={COLORS.subTitle}
            placeholder={`Enter ${activeTab.toLowerCase()} name`}
            value={form.name}
            onChangeText={text => setForm({ ...form, name: text })}
          />

          <Text style={styles.label}>
            Price <Text style={{ color: 'red' }}>*</Text>
          </Text>
          <TextInput
            style={styles.input}
            placeholderTextColor={COLORS.subTitle}
            placeholder="0.00"
            keyboardType="numeric"
            value={form.price}
            onChangeText={text => setForm({ ...form, price: text })}
          />
        </View>

        {/* Additional Details */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Additional Details</Text>

          <Text style={styles.label}>
            Unit of Measure (UOM) <Text style={{ color: 'red' }}>*</Text>
          </Text>
          <View style={styles.pickerWrapper}>
            <CustomSelectDropdown
              data={umoListData}
              selectedValue={selected}
              // onSelect={item => setSelected(item.id)}
              onSelect={item => setSelected({ id: item.id, name: item.name })}
              placeholder={'Select UOM'}
              isShift={false}
              isDepartment={false}
              onSearch={setSearchText}
              onEndReached={loadMore}
              loading={isFetchingNextPage}
              search={searchText}
              // isEmployee={true}
              isAddProduct={true}
            />
          </View>

          <View style={{ flexDirection: 'row', alignItems: 'center', marginTop: 8,justifyContent:'space-between' }}>
            <Text style={[styles.label, { marginBottom: 0 }]}>
              Is Active <Text style={{ color: 'red' }}>*</Text>
            </Text>

            <Switch
              value={form.isActive}
              onValueChange={value => setForm({ ...form, isActive: value })}
              style={{
                backgroundColor: 'red',
                borderRadius: 20,
                ...switchSize,
              }}
              trackColor={{ false: '#dcdcdc', true: '#30b31e' }}
              thumbColor={false ? '#ffffff' : '#f4f3f4'}
              ios_backgroundColor="red"
            />
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Preview</Text>
          <Text style={styles.previewText}>
            Product Name: {form.name || 'N/A'}
          </Text>
          <Text style={styles.previewText}>
            Price: {form.price ? `₹${form.price}` : '₹0.00'}
          </Text>
          <Text style={styles.previewText}>UOM: {selected?.name || 'N/A'}</Text>
          <Text style={styles.previewText}>
            Status: {form.isActive ? 'Active' : 'Inactive'}
          </Text>
        </View>
      </ScrollView>

      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.submitBtn}
        onPress={handleSubmit}
      >
        {isAddProduct ? (
          <ActivityIndicator name={'small'} color={COLORS.white} />
        ) : (
          <Text style={styles.submitText}>Save {activeTab}</Text>
        )}
      </TouchableOpacity>
</KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  tabRow: {
    flexDirection: 'row',
    backgroundColor: '#f5feff',
    overflow: 'hidden',
  },
  tabButton: {
    flex: 1,
    paddingVertical: hp(2),
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  tabActive: {
    borderBottomColor: '#17b2ce',
  },
  tabText: {
    fontSize: 14,
    fontFamily: 'Poppins-Medium',
    color: '#555',
  },
  tabTextActive: {
    color: '#17b2ce',
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.xs.fontSize,
  },
  card: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
  },
  cardTitle: {
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 12,
    color: COLORS.primaryColor,
  },
  label: {
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
    // fontWeight: '500',
    marginBottom: 6,
    color: '#333',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 14,
  },
  pickerWrapper: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 16,
  },
  submitBtn: {
    backgroundColor: COLORS.primaryColor,
    paddingVertical: 14,
    borderRadius: hp(3),
    alignItems: 'center',
    marginHorizontal: hp(1.5),
    marginVertical: hp(2.5),
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  previewText: {
    fontSize: 13,
    marginVertical: 4,
    color: '#333',
    fontFamily: 'Poppins-Medium',
  },
});

export default AddProducts;
