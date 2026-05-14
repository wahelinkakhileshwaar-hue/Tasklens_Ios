import React, {useState, useEffect} from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  Image,
  TouchableOpacity,
  Linking,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {COLORS} from '../../utilities/Colors';
import {inviteList} from '../../utilities/DummyData';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';
import Feather from 'react-native-vector-icons/Feather';
import {useInfiniteQuery} from '@tanstack/react-query';
import {BaseURLAdmin} from '../../config';
import axios from 'axios';
import {useAppSelector} from '../../store/store';
import Loader from '../../components/Custom/Loader';
import {NoData} from '../../components/Custom/NoData';
import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import Toast from 'react-native-toast-message';

const InviteEmployee = () => {
  const [searchText, setSearchText] = useState('');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  let debounceTimer;
  // const generateOTP = () => {
  //   return Math.floor(100000 + Math.random() * 900000).toString();
  // };

  const handleInvite = (contact, name, email, password) => {
    const appLink =
      'https://play.google.com/store/apps/details?id=com.tasklens&pcampaignid=web_share';
    const message = `👋 Hello ${name},
    
Welcome to *TaskLens*! 🎉

Here are your login details:
📧 *Email:* ${email}
🔑 *Password:* ${password}

Click the link below to download the app and get started:
⬇️ ${appLink}

Need help? We're here for you.

– Team TaskLens`;
    const whatsappURL = `whatsapp://send?phone=${contact}&text=${encodeURIComponent(
      message,
    )}`;

    Linking.openURL(whatsappURL).catch(err => {
      console.error('Error launching WhatsApp:', err);
      Toast.show({
        type: 'error',
        text1: 'WhatsApp not installed',
        text2: 'Please install WhatsApp to send the invitation.',
      });
    }
    )
  };

  useEffect(() => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      if (searchText.trim().length > 0 || '') {
        refetch();
      }
    }, 500);
    return () => clearTimeout(debounceTimer);
  }, [searchText]);

  const fetchLeaveData = async ({pageParam = 1}) => {
    const response = await axios.get(
      `${BaseURLAdmin}/inviteEmp?page=${pageParam}&search=${searchText}`,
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
    queryKey: ['invitedEmployeeData', searchText],
    queryFn: fetchLeaveData,
    getNextPageParam: (lastPage, pages) => {
      const currentPage = lastPage.page;
      const totalItems = lastPage.totalRecords;
      const pageSize = lastPage.page_size;
      const loadedItems = pages.flatMap(p => p.empData).length;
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
  const invitedEmployeeData = data?.pages?.flatMap(page => page.empData) || [];

  const renderItem = ({item}) => {
    return (
      <View style={styles.itemContainer}>
        <View style={{flexDirection: 'row'}}>
          {item.profile_picture ? (
            <Image source={{uri: item.profile_picture}} style={styles.avatar} />
          ) : (
            <View style={styles.avatarFallback}>
              <Text style={styles.avatarText}>{item.emp_name.charAt(0)}</Text>
            </View>
          )}
          <View style={{marginTop: 'auto', marginLeft: -12}}>
            {item.status === 'A' ? (
              <Ionicons
                name="checkmark-circle"
                size={15}
                color={COLORS.green}
              />
            ) : (
              <Entypo
                name="circle-with-cross"
                size={15}
                color={COLORS.errorTextColor}
              />
            )}
          </View>
        </View>

        <View style={{flex: 1, marginLeft: hp(1)}}>
          <Text style={styles.nameText}>{item.emp_name}</Text>
          <Text style={styles.contactText}>{item.mobile}</Text>
        </View>
        {item.status === 'A' && (
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.inviteButton}
            onPress={() =>
              handleInvite(
                item.mobile,
                item.emp_name,
                item.email,
                item.password,
              )
            }>
            <Text style={styles.inviteButtonText}>Invite</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Invite Employee'}
        imageURL={''}
        isTask={true}
      />
      <View style={styles.searchBarContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search employees name..."
          placeholderTextColor={COLORS.subTitle}
          value={searchText}
          onChangeText={setSearchText}
        />
        <TouchableOpacity style={styles.filterContainer}>
          <Feather name="search" size={16} color={COLORS.subTitle} />
        </TouchableOpacity>
      </View>

      {!isPending && invitedEmployeeData?.length === 0 ? (
        <View style={{marginTop: hp(2)}}>
          <NoData
            title={'No Employee Found'}
            subTitle={'Here no Employee History'}
          />
        </View>
      ) : null}

      <View style={{marginTop: hp(1)}}>
        {isPending && invitedEmployeeData?.length === 0 ? (
          <View style={{marginTop: hp(3)}}>
            <Loader isLoading={isPending} />
          </View>
        ) : (
          <FlatList
            data={invitedEmployeeData}
            keyExtractor={item => item.id}
            renderItem={renderItem}
            contentContainerStyle={{padding: hp(1.5), paddingBottom: hp(20)}}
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
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  itemContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.white,
    padding: hp(1.5),
    borderRadius: hp(1),
    marginBottom: hp(1.5),
    elevation: 1,
  },
  avatar: {
    width: hp(6),
    height: hp(6),
    borderRadius: hp(3),
  },
  avatarFallback: {
    width: hp(6),
    height: hp(6),
    borderRadius: hp(3),
    backgroundColor: '#e0e0e0',
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarText: {
    color: COLORS.white,
    fontSize: hp(2),
    fontWeight: 'bold',
  },
  nameText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
  },
  contactText: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.subTitle,
    // marginTop: hp(0.5),
  },
  inviteButton: {
    backgroundColor: COLORS.primaryColor,
    paddingVertical: hp(0.5),
    paddingHorizontal: hp(1.5),
    borderRadius: hp(10),
  },
  inviteButtonText: {
    color: COLORS.white,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  searchBarContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: hp(1.5),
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
});

export default InviteEmployee;
