import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
} from 'react-native';
import {COLORS} from '../../../utilities/Colors';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {useInfiniteQuery} from '@tanstack/react-query';
import {BaseURLAdmin} from '../../../config';
import axios from 'axios';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {useAppSelector} from '../../../store/store';
import {NoData} from '../../../components/Custom/NoData';
import Loader from '../../../components/Custom/Loader';
import Feather from 'react-native-vector-icons/Feather';
import useErrorHandler from '../../../hooks/useErrorHandler';

const ViewProducts = () => {
  const naviagtion = useNavigation();
  const [searchText, setSearchText] = useState('');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const isFocused = useIsFocused();

  const fetchproductData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/productList?page=${pageParam}&search=${searchText}`,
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
    queryKey: ['productData', searchText],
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
  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', naviagtion);
    }
  }, [isError, error, isFocused]);

  const productListData = data?.pages?.flatMap(page => page.data) || [];

  const renderItem = ({item}) => {
   return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.card}
      onPress={() => {
        naviagtion.navigate('AddProducts', {item});
      }}>
      <View style={{flex: 1}}>
        <Text style={styles.productName}>{item.product_desc}</Text>
        <Text style={styles.details}>Price: ₹{item.rate}</Text>
        <Text style={styles.details}>UOM: {item.uom || 'N/A'}</Text>
      </View>
      <View>
        <Text
          style={[
            styles.status,
            item.status === 'A' ? styles.active : styles.inactive,
          ]}>
          {item.status === 'A' ? 'Active' : 'In-Active'}
        </Text>
      </View>
    </TouchableOpacity>
  );
}

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`View Products`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search product name..."
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity activeOpacity={0.9} style={styles.filterContainer}>
          <Feather name="search" size={16} color={COLORS.subTitle} />
        </TouchableOpacity>
      </View>

      {isPending && <Loader isLoading={isPending} />}
      {productListData.length === 0 && !isPending && (
        <NoData title={'No Data Here'} subTitle={'No Product List Here'} />
      )}
      {productListData.length > 0 && !isPending && (
        <FlatList
          data={productListData}
          keyExtractor={item => item.id.toString()}
          renderItem={renderItem}
          contentContainerStyle={{padding: hp(1.5), paddingBottom: hp(1)}}
          onEndReached={loadMore}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          onEndReachedThreshold={0.5}
          ListFooterComponent={() =>
            isPending || isRefetching ? (
              <ActivityIndicator size="small" color={COLORS.primaryColor} />
            ) : null
          }
        />
      )}

      <TouchableOpacity
        activeOpacity={0.9}
        style={styles.fab}
        onPress={() => naviagtion.navigate('AddProducts')}>
        <MaterialIcons name={'add'} size={25} color={COLORS.white} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  card: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
    // padding: 16,
    paddingVertical:8,
    paddingHorizontal:8,
    marginBottom: 12,
    borderRadius: 10,
    elevation: 3,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 4,
    shadowOffset: {width: 0, height: 2},
  },
  productName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    fontFamily: 'Poppins-SemiBold',
  },
  details: {
    fontSize: 13,
    color: '#666',
    marginBottom: 2,
    fontFamily: 'Poppins-Medium',
  },
  status: {
    fontSize: 13,
    fontFamily:"Poppins-Medium",
    // fontWeight: 'bold',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
    textAlign: 'center',
    overflow: 'hidden',
  },
  active: {
    backgroundColor: '#F2FFF2',
    color: '#30B830',
  },
  inactive: {
    backgroundColor: '#fdecea',
    color: '#d9534f',
  },
  fab: {
    position: 'absolute',
    bottom: 24,
    right: 24,
    backgroundColor: COLORS.primaryColor,
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: {width: 0, height: 3},
  },
  fabText: {
    fontSize: 30,
    color: '#fff',
    fontWeight: 'bold',
    marginTop: -2,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
    marginHorizontal: hp(1.5),
    marginTop: hp(2),
    marginBottom: hp(1),
  },
  searchInput: {
    flex: 1,
    paddingVertical: hp(1.6),
    paddingHorizontal: hp(1.5),
    fontSize: hp(1.7),
    color: COLORS.black,
  },
  filterContainer: {
    padding: hp(1.6),
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ViewProducts;
