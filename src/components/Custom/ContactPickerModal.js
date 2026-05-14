import React, {useState, useEffect} from 'react';
import {
  Modal,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  PermissionsAndroid,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Image,
} from 'react-native';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {COLORS} from '../../utilities/Colors';
import LinearGradient from 'react-native-linear-gradient';
import {textFonts} from '../../utilities/TypoGraphy';
import {useInfiniteQuery} from '@tanstack/react-query';
import {BaseURLAdmin} from '../../config';
import axios from 'axios';
import {useAppSelector} from '../../store/store';
import {useNavigation, useIsFocused} from '@react-navigation/native';
import Loader from './Loader';
import {NoData} from './NoData';
import useErrorHandler from '../../hooks/useErrorHandler';

const ContactPickerModal = ({visible, onClose, onConfirm, isLoading}) => {
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  let debounceTimer;
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [selectedContacts, setSelectedContacts] = useState([]);
  const [newGroup, setNewGroup] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [searchText, setSearchText] = useState('');

  const fetchEmployeeData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/search?search=${searchText}&page=${pageParam}`,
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
    queryKey: ['searchListData', searchText],
    queryFn: fetchEmployeeData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalCountList;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.searchResults).length;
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
  const searchListData = data?.pages?.flatMap(page => page.searchResults) || [];
  const countData = data?.pages?.[0]?.totalCountList || [];

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (searchText.trim().length > 0) {
        refetch();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  const toggleSelectContact = contact => {
    if (selectedContacts.some(c => c.id === contact.id)) {
      setSelectedContacts(prev => prev.filter(c => c.id !== contact.id));
    } else {
      setSelectedContacts(prev => [...prev, contact]);
    }
  };

  const renderContactItem = ({item}) => {
    const isSelected = selectedContacts.some(c => c.id === item.id);
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        style={[
          styles.contactItem,
          {
            borderColor: isSelected ? '#3a7bd5' : '#eee',
            borderWidth: isSelected ? 1.5 : 0,
          },
        ]}
        onPress={() => toggleSelectContact(item)}>
        <View style={{flexDirection: 'row', alignItems: 'center'}}>
          {item.profile_picture ? (
            <View
              style={{
                height: 50,
                width: 50,
                borderRadius: 50,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: 10,
              }}>
              <Image
                source={{uri: item.profile_picture}}
                style={[styles.avatar, {resizeMode: 'cover'}]}
              />
            </View>
          ) : (
            <LinearGradient
              colors={['#3a7bd5', '#3a3ed5']}
              style={styles.avatar}>
              <Text
                style={{
                  color: COLORS.white,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                }}>
                {item.emp_name?.charAt(0)}
              </Text>
            </LinearGradient>
          )}
          <View>
            <Text style={styles.nameText}>{item.emp_name}</Text>
            {item.mobile && (
              <Text style={styles.numberText}>{item.mobile}</Text>
            )}
          </View>
        </View>

        {isSelected && (
          <Feather name="check-circle" size={22} color={'#3a7bd5'} />
        )}
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={() => {
        onClose();
        setNewGroup(false);
      }}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Header Container */}
          <View style={styles.modalHeader}>
            <TouchableOpacity
              onPress={() => {
                if (newGroup) {
                  setNewGroup(false);
                } else {
                  onClose();
                }
              }}>
              <Text style={[styles.modalTitle, {color: COLORS.errorTextColor}]}>
                {newGroup ? 'Back' : 'Cancel'}
              </Text>
            </TouchableOpacity>
            <View style={{justifyContent: 'center', alignItems: 'center'}}>
              <Text style={[styles.modalTitle, {color: COLORS.black}]}>
                {!newGroup ? 'Add Members' : 'New Topics'}
              </Text>
              {!newGroup && (
                <Text
                  style={{
                    fontSize: 14,
                    color: COLORS.subTitle,
                    fontWeight: '900',
                  }}>
                  {selectedContacts.length} / {countData}
                </Text>
              )}
            </View>
            <TouchableOpacity
              disabled={
                isLoading ||
                (newGroup && selectedContacts?.length === 0
                  ? true
                  : selectedContacts?.length === 0
                  ? true
                  : false)
              }
              activeOpacity={0.9}
              onPress={() => {
                if (newGroup) {
                  const formattedContacts = selectedContacts.map(
                    c =>
                      // name: c.emp_name,
                      // number: c.mobile || '',
                      c.id || '',
                  );
                  onConfirm({
                    groupName: groupName.trim(),
                    members: formattedContacts,
                  });
                  // onClose();
                  setNewGroup(false);
                  setSelectedContacts([]);
                  setGroupName('');
                } else {
                  setNewGroup(true);
                }
              }}>
              {isLoading ? (
                <ActivityIndicator size={'small'} color={COLORS.primaryColor} />
              ) : (
                <Text
                  style={[
                    styles.modalTitle,
                    {
                      color:
                        newGroup && selectedContacts?.length === 0
                          ? '#ccc'
                          : selectedContacts?.length === 0
                          ? COLORS.subTitle
                          : COLORS.primaryColor,
                    },
                  ]}>
                  {newGroup ? 'Create' : 'Next'}
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Create Project Name */}
          {newGroup && (
            <View
              style={{
                marginHorizontal: hp(1.5),
                marginVertical: 10,
                marginTop: 15,
                flexDirection: 'row',
                alignItems: 'center',
                backgroundColor: '#FAFAFA',
                paddingHorizontal: 10,
                paddingVertical: 10,
                borderRadius: 8,
                borderWidth: 0.5,
                borderColor: '#EDEDED',
                gap: hp(1),
              }}>
              <View style={styles.groupIconContainer}>
                <FontAwesome name="group" size={16} color="#969696" />
              </View>
              <TextInput
                placeholder="Enter topics name"
                style={styles.groupInput}
                value={groupName}
                onChangeText={text => setGroupName(text)}
                placeholderTextColor="#999"
                autoFocus={true}
                multiline={true}
              />
            </View>
          )}

          {/* Search Employees Name */}
          {!newGroup && (
            <View style={styles.searchContainer}>
              <Feather
                name="search"
                size={20}
                color="#999"
                style={styles.searchIcon}
              />
              <TextInput
                placeholder="Search name or number"
                value={searchText}
                onChangeText={text => setSearchText(text)}
                style={styles.searchInput}
                placeholderTextColor="#999"
              />
              {searchText.length > 0 && (
                <TouchableOpacity
                  onPress={() => {
                    setSearchText('');
                    // handleSearch('');
                  }}>
                  <Feather
                    name="x-circle"
                    size={20}
                    color="#999"
                    style={styles.clearIcon}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* selected Count Show */}
          {newGroup && (
            <Text
              style={{
                fontSize: 14,
                color: COLORS.subTitle,
                fontFamily: 'Poppins-Medium',
                marginHorizontal: hp(1.5),
              }}>
              MEMBERS: {selectedContacts.length} OF {countData}
            </Text>
          )}

          {/* Selected Flatlist Employee */}
          {newGroup ? (
            <ScrollView
              style={{flex: 1}}
              contentContainerStyle={{
                flexDirection: 'row',
                flexWrap: 'wrap',
                paddingVertical: 10,
                paddingHorizontal: 8,
                gap: hp(3),
                marginBottom: hp(2),
              }}>
              {selectedContacts.map(item => (
                <View key={item.recordID} style={styles.selectedContact}>
                  <TouchableOpacity
                    disabled={isLoading}
                    style={styles.removeIcon}
                    onPress={() =>
                      setSelectedContacts(prev =>
                        prev.filter(c => c.id !== item.id),
                      )
                    }>
                    <Feather name="x" size={14} color="#fff" />
                  </TouchableOpacity>
                  <Text
                    style={{
                      color: '#1F86F0',
                      fontSize: 16,
                      fontWeight: 'bold',
                    }}>
                    {item.emp_name?.charAt(0).toUpperCase()}
                  </Text>
                </View>
              ))}
            </ScrollView>
          ) : (
            <View>
              <FlatList
                horizontal
                data={selectedContacts}
                keyExtractor={item => item.recordID}
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{
                  paddingVertical: 10,
                  paddingHorizontal: 8,
                  gap: hp(2),
                }}
                renderItem={({item}) => (
                  <View style={styles.selectedContact}>
                    <TouchableOpacity
                      style={styles.removeIcon}
                      onPress={() =>
                        setSelectedContacts(prev =>
                          prev.filter(c => c.id !== item.id),
                        )
                      }>
                      <Feather name="x" size={14} color="#fff" />
                    </TouchableOpacity>
                    <Text
                      style={{
                        color: '#1F86F0',
                        fontSize: 16,
                        fontWeight: 'bold',
                      }}>
                      {item.emp_name?.charAt(0).toUpperCase()}
                    </Text>
                  </View>
                )}
              />
            </View>
          )}

          {/* List Flatlist */}
          {!newGroup && (
            <>
              {searchListData?.length === 0 && isPending && (
                <Loader isLoading={isPending} />
              )}
              {searchListData?.length === 0 && !isPending && (
                <NoData subTitle={'NO Employee List'} title={'No Data Here'} />
              )}
              {searchListData?.length !== 0 && !isPending && (
                <FlatList
                  data={searchListData}
                  keyExtractor={item => item.recordID}
                  renderItem={renderContactItem}
                  contentContainerStyle={{paddingBottom: hp(5)}}
                  onEndReached={loadMore}
                  onEndReachedThreshold={0.5}
                  keyboardShouldPersistTaps="handled"
                  ListFooterComponent={() =>
                    isPending || isRefetching ? (
                      <ActivityIndicator
                        size="small"
                        color={COLORS.primaryColor}
                      />
                    ) : null
                  }
                />
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  modalContainer: {
    height: '85%',
    backgroundColor: COLORS.white,
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingBottom: 10,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderColor: '#eee',
  },
  modalTitle: {
    fontSize: 15,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.primaryColor,
  },
  contactItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 10,
    backgroundColor: COLORS.white,
    marginBottom: 8,
    elevation: 1,
    marginHorizontal: hp(1.5),
  },
  avatar: {
    height: 45,
    width: 45,
    borderRadius: 50,
    backgroundColor: COLORS.primaryColor + '30',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  nameText: {fontSize: 15, fontFamily: 'Poppins-SemiBold', color: COLORS.black},
  numberText: {fontSize: 13, color: '#666', fontFamily: 'Poppins-Medium'},
  selectedContact: {
    backgroundColor: '#F0F7FF',
    height: hp(6.5),
    width: hp(6.5),
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },
  confirmButton: {
    margin: 16,
    padding: 14,
    backgroundColor: COLORS.primaryColor,
    borderRadius: 10,
    alignItems: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderRadius: 10,
    marginHorizontal: 12,
    marginVertical: 8,
    paddingHorizontal: 10,
    elevation: 2, // shadow for Android
  },
  searchIcon: {
    marginRight: 6,
  },
  clearIcon: {
    marginLeft: 6,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#000',
    paddingVertical: 12,
  },
  removeIcon: {
    position: 'absolute',
    top: -4,
    right: -4,
    backgroundColor: '#1F86F0',
    borderRadius: 10,
    padding: 2,
  },
  groupInput: {
    color: COLORS.black,
    fontSize: 15,
    fontFamily: 'Poppins-Medium',
    flex: 1,
    flexShrink: 1,
  },
  groupIconContainer: {
    height: hp(6),
    width: hp(6),
    borderRadius: 50,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#EDEDED',
  },
});

export default ContactPickerModal;
