import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  View,
  FlatList,
  Text,
  TextInput,
  TouchableOpacity,
  Keyboard,
  Image,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import axios from 'axios';
import { BaseURLAdmin } from '../../config';
import useErrorHandler from '../../hooks/useErrorHandler';
import Ionicons from 'react-native-vector-icons/Ionicons';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import FilterModal from '../../components/Custom/FilterModel';
import { employeeFilters } from '../../utilities/DummyData';
import Octicons from 'react-native-vector-icons/Octicons';
import { NoData } from '../../components/Custom/NoData';
import Loader from '../../components/Custom/Loader';
import { textFonts } from '../../utilities/TypoGraphy';
import { useAppSelector } from '../../store/store';
import { useInfiniteQuery } from '@tanstack/react-query';
import Entypo from 'react-native-vector-icons/Entypo';
import Feather from 'react-native-vector-icons/Feather';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {
  Menu,
  MenuOptions,
  MenuOption,
  MenuTrigger,
} from 'react-native-popup-menu';
import { useMutation } from '@tanstack/react-query';
import MapView, { Marker } from 'react-native-maps';
import LocationText from '../../components/Custom/LocationText';
import { apiCallAdmin } from '../../utilities/Helpers';
import Toast from 'react-native-toast-message';
import { branchFilters } from '../../utilities/DummyData';

const ViewBranches = ({ route }) => {
  const mapRef = useRef(null);
  const [showFilterModal, setShowFilterModal] = useState(false);
  const [searchText, setSearchText] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('');
  const [branchId, setBranchId] = useState('');
  const [inActiveModalVisibles, setInActiveModalVisibles] = useState(false);
  const [branchStatus, setBranchStatus] = useState('');
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [track, setTrack] = useState(true);
  const [viewType, setViewType] = useState('list');
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [refreshing, setRefreshing] = useState(false);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);

  const fetchBranchData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURLAdmin}/branches?search=${searchText}&status=${selectedFilter}&page=${pageParam}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return {
      data: response.data.data ?? [],
      next_page: response.data.data?.length > 0 ? pageParam + 1 : undefined,
    };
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
    queryKey: ['branchListData', searchText, selectedFilter],
    queryFn: fetchBranchData,
    getNextPageParam: lastPage => lastPage.next_page,
    gcTime: 0,
    keepPreviousData: true,
  });
  const loadMore = () => {
    if (hasNextPage) {
      fetchNextPage();
    }
  };
  const branchListData = data?.pages?.flatMap(page => page.data) || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (searchText.trim().length > 0 || selectedFilter) {
        refetch();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  useEffect(() => {
    if (isFocused && (searchText.trim().length > 0 || selectedFilter)) {
      refetch();
    }
  }, [selectedFilter, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    if (viewType === 'map' && mapRef.current && branchListData.length > 0) {
      const coordinates = branchListData
        .filter(item => item.latitude && item.longitude)
        .map(item => ({
          latitude: parseFloat(item.latitude),
          longitude: parseFloat(item.longitude),
        }));
      if (coordinates.length > 0) {
        mapRef.current.fitToCoordinates(coordinates, {
          edgePadding: {
            top: 80,
            right: 80,
            bottom: 80,
            left: 80,
          },
          animated: true,
        });
      }
    }
  }, [viewType, branchListData]);

  const { isPending: isBranchUpdate, mutate } = useMutation({
    mutationFn: () =>
      apiCallAdmin(
        '/branch/status',
        {
          status:
            inActiveModalVisibles === true
              ? branchStatus === 'A'
                ? 'I'
                : 'A'
              : '',
          id: branchId,
        },
        token,
      ),
    onSuccess: res => {
      setInActiveModalVisibles(false);
      refetch();
               Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
    },
    onError: error => {
      setInActiveModalVisibles(false);
      const responseMsg = error?.response?.data?.message || 'Failed to update';
      Toast.show({
        type: 'error',
        text1: `${responseMsg}`,
      });
    },
  });

  const EmployeeCard = ({ item }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          if (item.latitude && item.longitude) {
            setViewType('map');
            setTimeout(() => {
              mapRef.current?.animateToRegion({
                latitude: parseFloat(item.latitude),
                longitude: parseFloat(item.longitude),
                latitudeDelta: 0.01,
                longitudeDelta: 0.01,
              });
            }, 500);
          }
        }}
        style={{
          backgroundColor: COLORS.white,
          padding: hp(1.5),
          borderRadius: hp(1),
          gap: hp(1),
          elevation: 1,
          marginHorizontal: hp(1.5),
        }}
      >
        <TouchableOpacity
          onPress={() => {
            if (item.latitude && item.longitude) {
              setViewType('map');
              setTimeout(() => {
                mapRef.current?.animateToRegion({
                  latitude: parseFloat(item.latitude),
                  longitude: parseFloat(item.longitude),
                  latitudeDelta: 0.01,
                  longitudeDelta: 0.01,
                });
              }, 500);
            }
          }}
          activeOpacity={0.9}
          style={{
            flexDirection: 'row',
            gap: hp(1),
          }}
        >
          <View style={{ flex: 1 }}>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <FontAwesome name="bank" size={13} color={COLORS.subTitle} />
                <Text
                  style={[
                    styles.title,
                    {
                      color: '#242424',
                      fontSize: textFonts.sm.fontSize,
                      fontFamily: 'Poppins-SemiBold',
                    },
                  ]}
                >
                  {item?.branch_name}
                </Text>
              </View>
              <TouchableOpacity activeOpacity={0.9}>
                <Menu>
                  <MenuTrigger
                    customStyles={{
                      TriggerTouchableComponent: TouchableOpacity,
                      triggerTouchable: { activeOpacity: 1 },
                    }}
                  >
                    <Entypo
                      name="dots-three-vertical"
                      size={16}
                      color={COLORS.primaryColor}
                      style={{ paddingBottom: hp(1), paddingLeft: hp(1) }}
                    />
                  </MenuTrigger>

                  <MenuOptions
                    activeOpacity={0.9}
                    optionsContainerStyle={{
                      borderRadius: 8,
                      paddingVertical: 1,
                      marginTop: 10,
                    }}
                  >
                    {item?.status === 'A' && (
                      <>
                        <MenuOption
                          onSelect={() => {
                            navigation.navigate('AddBranch', {
                              branchData: item,
                            });
                          }}
                        >
                          <Text
                            style={{
                              color: 'red',
                              paddingHorizontal: 10,
                              paddingVertical: 5,
                              fontFamily: 'Poppins-SemiBold',
                              fontSize: textFonts.sm.fontSize,
                            }}
                          >
                            Edit
                          </Text>
                        </MenuOption>
                        <View
                          style={{
                            borderBottomWidth: 1,
                            borderStyle: 'dashed',
                            borderColor: '#ccc',
                            marginHorizontal: 8,
                          }}
                        />
                      </>
                    )}
                    <MenuOption
                      activeOpacity={0.9}
                      onSelect={() => {
                        setBranchId(item?.id);
                        setBranchStatus(item?.status);
                        setInActiveModalVisibles(true);
                      }}
                    >
                      <Text
                        style={{
                          color: COLORS.subTitle,
                          padding: 10,
                          fontFamily: 'Poppins-SemiBold',
                          fontSize: textFonts.sm.fontSize,
                          paddingHorizontal: 10,
                          paddingVertical: 5,
                        }}
                      >
                        {item.status === 'A' ? 'Mark In-Active' : 'Mark Active'}
                      </Text>
                    </MenuOption>
                  </MenuOptions>
                </Menu>
              </TouchableOpacity>
            </View>
            <View
              style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
            >
              <FontAwesome name="building" size={13} color={COLORS.subTitle} />
              <Text
                style={[
                  styles.title,
                  {
                    color: '#a0a0a0',
                    fontSize: 11,
                    fontFamily: 'Poppins-Medium',
                  },
                ]}
              >
                {item?.company_name ? item?.company_name : 'N/A'}
              </Text>
            </View>
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}
            >
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <FontAwesome name="user" size={13} color={COLORS.subTitle} />
                <Text
                  style={[
                    styles.title,
                    {
                      color: '#a0a0a0',
                      fontSize: 12,
                      fontFamily: 'Poppins-Medium',
                    },
                  ]}
                >
                  {item?.manager_name || 'N/A'}
                </Text>
              </View>
              <View
                style={{ flexDirection: 'row', alignItems: 'center', gap: 5 }}
              >
                <FontAwesome name="list-ul" size={13} color={COLORS.subTitle} />
                <Text
                  style={[
                    styles.title,
                    {
                      color: item?.status === 'A' ? '#28a745' : '#dc3545',
                      fontSize: 12,
                      fontFamily: 'Poppins-Medium',
                    },
                  ]}
                >
                  {item?.status === 'A' ? 'Active' : 'In-Active' || 'N/A'}
                </Text>
              </View>
            </View>
          </View>
        </TouchableOpacity>
        <View
          style={{
            borderTopWidth: 0.5,
            borderTopColor: '#E3E3E3',
            marginVertical: hp(0.5),
          }}
        />
        <LocationText
          lat={item?.latitude}
          lng={item?.longitude}
          city={item?.city}
          state={item?.state}
          style={{
            color: '#757474',
            fontSize: 12,
            fontFamily: 'Poppins-Light',
          }}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Branch Master'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search branch name..."
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={setSearchText}
          onFocus={() => setViewType('list')}
        />
        <TouchableOpacity
          onPress={() => {
            Keyboard.dismiss();
            setShowFilterModal(true);
          }}
          style={styles.filterContainer}
        >
          <Ionicons name="filter" size={14} color={'red'} />
          {(selectedFilter === 'A' || selectedFilter === 'I') && (
            <View style={styles.dotBadge}>
              <Octicons name="dot-fill" size={16} color={'#FFC300'} />
            </View>
          )}
        </TouchableOpacity>
      </View>
      {!isPending && branchListData?.length !== 0 && (
        <>
          {viewType === 'map' && (
            <MapView style={{ height: 300 }} ref={mapRef}>
              {branchListData
                .filter(item => item.latitude && item.longitude)
                .map(item => (
                  <Marker
                    key={item.id}
                    coordinate={{
                      latitude: parseFloat(item.latitude),
                      longitude: parseFloat(item.longitude),
                    }}
                    title={item.branch_name}
                    tracksViewChanges={!track}
                    description={item.company_name}
                  ></Marker>
                ))}
            </MapView>
          )}

          <View style={styles.toggleBar}>
            <TouchableOpacity
              onPress={() => setViewType(viewType === 'list' ? 'map' : 'list')}
              style={styles.toggleBtn}
            >
              <Text style={styles.toggleText}>
                {viewType === 'list' ? 'Map View' : 'List View'}
              </Text>
              <Ionicons
                name={viewType === 'list' ? 'map' : 'list'}
                size={18}
                color="#575757"
                style={{ marginLeft: 6 }}
              />
            </TouchableOpacity>
          </View>
        </>
      )}

      {!isPending && branchListData?.length === 0 ? (
        <NoData
          title={'No Branches Found'}
          subTitle={'Here no branches available'}
        />
      ) : null}

      <View style={{ marginTop: hp(2) }}>
        {isPending && branchListData?.length === 0 ? (
          <>
            <Loader isLoading={isPending} />
          </>
        ) : (
          <FlatList
            data={branchListData}
            keyExtractor={item => item?.id?.toString()}
            renderItem={({ item }) => <EmployeeCard item={item} />}
            contentContainerStyle={{
              gap: hp(1.5),
              paddingBottom: viewType === 'map' ? hp(60) : hp(25),
            }}
            onEndReached={loadMore}
            onEndReachedThreshold={0.5}
            keyboardShouldPersistTaps="handled"
            ListFooterComponent={() =>
              isPending || isRefetching ? (
                <ActivityIndicator size="small" color={COLORS.primaryColor} />
              ) : null
            }
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[COLORS.primaryColor]}
              />
            }
          />
        )}
      </View>
      {showFilterModal && (
        <FilterModal
          data={branchFilters}
          visible={showFilterModal}
          onClose={() => setShowFilterModal(false)}
          onSelect={value => {
            if (value.value !== 'ALL') {
              setSelectedFilter(value.value);
            } else {
              setSelectedFilter('');
            }
          }}
        />
      )}

      {!isPending && (
        <TouchableOpacity
          style={{
            gap: hp(0.3),
            height: hp(8),
            width: hp(8),
            justifyContent: 'center',
            alignItems: 'center',
            flexDirection: 'row',
            borderRadius: hp(5),
            paddingVertical: hp(1),
            paddingHorizontal: hp(2),
            position: 'absolute',
            bottom: 35,
            right: 12,
            backgroundColor: COLORS.primaryColor,
          }}
          activeOpacity={0.9}
          onPress={() => {
            navigation.navigate('AddBranch');
          }}
        >
          <Feather name="plus" size={22} color={COLORS.white} />
        </TouchableOpacity>
      )}

      {inActiveModalVisibles && (
        <ConfirmationModal
          visible={inActiveModalVisibles}
          title={`Confirm ${branchStatus === 'A' ? 'In-Active' : 'Active'}`}
          subtitle={`Are you sure you want to ${
            branchStatus === 'A' ? 'In-Active' : 'Active'
          } this branch?`}
          confirmText={branchStatus === 'A' ? 'Mark In-Active' : 'Mark Active'}
          cancelText="Cancel"
          onConfirm={() => {
            mutate({});
          }}
          onCancel={() => {
            setBranchId('');
            setInActiveModalVisibles(false);
          }}
          isLoading={isBranchUpdate}
        />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  filterContainer: {
    backgroundColor: '#f8f8f8',
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 6,
    paddingHorizontal: 20,
    paddingVertical: 16,
    position: 'absolute',
    right: 12,
    bottom: 2,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 10,
    marginTop: hp(2),
    backgroundColor: COLORS.white,
    borderRadius: 8,
    borderColor: '#ccc',
    borderWidth: 1,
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
  dotBadge: {
    position: 'absolute',
    right: 7,
    top: 7,
  },

  toggleBar: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 10,
    backgroundColor: '#F5F5F5',
    elevation: 0,
  },
  toggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: '#E3F2FD',
    borderRadius: 20,
  },
  toggleText: { fontSize: 14, fontWeight: '600', color: '#1976D2' },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginHorizontal: 10,
    marginVertical: 6,
    backgroundColor: '#fff',
    borderRadius: 12,
    elevation: 2,
  },
  avatar: { width: 48, height: 48, borderRadius: 24, marginRight: 12 },
  name: { fontSize: 16, fontWeight: '600', color: '#222' },
  subtitle: { fontSize: 13, color: '#666', marginTop: 2 },
  markerAvatar: {
    width: 35,
    height: 35,
    borderRadius: 20,
    borderWidth: 2,
    borderColor: '#1976D2',
  },
  avatarFallback: {
    width: hp(6),
    height: hp(6),
    borderRadius: hp(3),
    backgroundColor: '#026d94',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: hp(2),
    fontWeight: 'bold',
  },
});

export default ViewBranches;
