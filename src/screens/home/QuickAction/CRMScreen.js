import React, { useEffect, useState, useCallback } from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import {
  heightPercentageToDP,
  heightPercentageToDP as hp,
} from 'react-native-responsive-screen';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import Entypo from 'react-native-vector-icons/Entypo';
import { textFonts } from '../../../utilities/TypoGraphy';
import Feather from 'react-native-vector-icons/Feather';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { BaseURL } from '../../../config';
import { CRMScreenSkeletonLoading } from '../../../components/Custom/SkeletonLoading';
import axios from 'axios';
import { useAppSelector } from '../../../store/store';
import { CRMScreenLeadsSkeletonLoading } from '../../../components/Custom/SkeletonLoading';
import Toast from 'react-native-toast-message';

const CRMScreen = () => {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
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

  const fetchActionCount = async () => {
    const response = await axios.get(`${BaseURL}/actionStatus`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: token ? `Bearer ${token}` : '',
      },
    });
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: actionCountData,
  } = useQuery({
    queryKey: ['actionCountData'],
    queryFn: fetchActionCount,
    gcTime: 0,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const leadsCount = actionCountData?.leadStatusCount;

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={false}
        isImage={false}
        headerTitle={''}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={styles.headerContiner}>
        <Text style={[styles.titles, { fontFamily: 'Poppins-SemiBold' }]}>
          CRM
        </Text>
      </View>

      <View style={styles.leadsCountContainer}>
        <View>
          <Text
            style={{
              color: COLORS.black,
              fontFamily: 'Poppins-SemiBold',
              fontSize: textFonts.sm.fontSize,
            }}
          >
            Leads Summary
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-around',
          }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewLeads', { key: 'N' });
            }}
            style={styles.centerContainer}
          >
            {isPending ? (
              <CRMScreenLeadsSkeletonLoading />
            ) : (
              <Text style={[styles.titleContainer, { color: '#0C79A8' }]}>
                {leadsCount?.New || 0}
              </Text>
            )}
            <Text style={[styles.subTitleContainer, { color: '#0C79A8' }]}>
              New
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewLeads', { key: 'W' });
            }}
            style={styles.centerContainer}
          >
            {isPending ? (
              <CRMScreenLeadsSkeletonLoading />
            ) : (
              <Text
                style={[
                  styles.titleContainer,
                  { color: '#66bf3d', fontSize: textFonts.md.fontSize },
                ]}
              >
                {leadsCount?.Win || 0}
              </Text>
            )}
            <Text style={[styles.subTitleContainer, { color: '#66bf3d' }]}>
              Win
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewLeads', { key: 'L' });
            }}
            style={styles.centerContainer}
          >
            {isPending ? (
              <CRMScreenLeadsSkeletonLoading />
            ) : (
              <Text
                style={[
                  styles.titleContainer,
                  { color: '#cf4112', fontSize: textFonts.md.fontSize },
                ]}
              >
                {leadsCount?.Lost || 0}
              </Text>
            )}
            <Text style={[styles.subTitleContainer, { color: '#cf4112' }]}>
              Loss
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          marginHorizontal: hp(1.5),
          marginVertical: hp(2),
          gap: hp(1),
        }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[COLORS.primaryColor]}
          />
        }
      >
        <Text
          style={[
            styles.timeTitle,
            { fontSize: 15, fontFamily: 'Poppins-SemiBold' },
          ]}
        >
          Manage Actions
        </Text>

        <View style={styles.flexrowContainer}>
          <TouchableOpacity
            disabled={isPending}
            style={[styles.cardContainer, { flex: 1 }]}
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewAction', { status: 'OD' });
            }}
          >
            <View
              style={{
                height: hp(5.5),
                width: hp(5.5),
                backgroundColor: '#fff9f8',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: hp(1.5),
              }}
            >
              <FontAwesome5 name="calendar-check" size={20} color={'#ff5535'} />
            </View>
            <View>
              <Text style={[styles.timeTitle, {}]}>
                {isPending ? (
                  <CRMScreenSkeletonLoading />
                ) : (
                  actionCountData?.overdue || '0'
                )}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.hrsTitle, {}]}>OverDues</Text>
                <Entypo
                  name="chevron-small-right"
                  size={22}
                  color={COLORS.title}
                />
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={isPending}
            style={[styles.cardContainer, { flex: 1 }]}
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewAction', { status: 'TD' });
            }}
          >
            <View
              style={{
                height: hp(5.5),
                width: hp(5.5),
                backgroundColor: '#f2fff6',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: hp(1.5),
              }}
            >
              <FontAwesome5 name="calendar-check" size={20} color={'#43ca74'} />
            </View>
            <View>
              <Text style={[styles.timeTitle, {}]}>
                {isPending ? (
                  <CRMScreenSkeletonLoading />
                ) : (
                  actionCountData?.today || '0'
                )}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.hrsTitle, {}]}>Today Due</Text>
                <Entypo
                  name="chevron-small-right"
                  size={22}
                  color={COLORS.title}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.flexrowContainer}>
          <TouchableOpacity
            disabled={isPending}
            style={[styles.cardContainer, { flex: 1 }]}
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewAction', { status: 'UP' });
            }}
          >
            <View
              style={{
                height: hp(5.5),
                width: hp(5.5),
                backgroundColor: '#ffffef',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: hp(1.5),
              }}
            >
              <MaterialCommunityIcons
                name="calendar-clock"
                size={20}
                color={'#e0e224'}
              />
            </View>
            <View>
              <Text style={[styles.timeTitle, {}]}>
                {isPending ? (
                  <CRMScreenSkeletonLoading />
                ) : (
                  actionCountData?.upcoming || '0'
                )}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.hrsTitle, {}]}>Upcoming Due</Text>
                <Entypo
                  name="chevron-small-right"
                  size={22}
                  color={COLORS.title}
                />
              </View>
            </View>
          </TouchableOpacity>
          <TouchableOpacity
            disabled={isPending}
            style={[styles.cardContainer, { flex: 1 }]}
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewAction', { status: 'AH' });
            }}
          >
            <View
              style={{
                height: hp(5.5),
                width: hp(5.5),
                backgroundColor: '#f1f8ff',
                justifyContent: 'center',
                alignItems: 'center',
                borderRadius: hp(1.5),
              }}
            >
              <FontAwesome5 name="calendar-alt" size={20} color={'#3177b7'} />
            </View>
            <View>
              <Text style={[styles.timeTitle, {}]}>
                {isPending ? (
                  <CRMScreenSkeletonLoading />
                ) : (
                  actionCountData?.actionHistory || '0'
                )}
              </Text>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Text style={[styles.hrsTitle, {}]}>Action History</Text>
                <Entypo
                  name="chevron-small-right"
                  size={22}
                  color={COLORS.title}
                />
              </View>
            </View>
          </TouchableOpacity>
        </View>

        <Text
          style={[
            styles.timeTitle,
            {
              fontSize: 15,
              fontFamily: 'Poppins-SemiBold',
              marginTop: hp(0.5),
            },
          ]}
        >
          Manage Leads & Company & Contacts
        </Text>
        <View
          style={{ flexDirection: 'row', alignItems: 'center', gap: hp(1.2) }}
        >
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewLeads');
            }}
            style={[styles.addContainer, { flex: 1 }]}
          >
            <View style={{ gap: hp(1) }}>
              <View
                style={{
                  height: hp(6),
                  width: hp(6),
                  backgroundColor: '#eefffc',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: hp(1.5),
                }}
              >
                <FontAwesome name="user-plus" size={18} color={'#12c1a6'} />
              </View>
              <View>
                <Text style={[styles.titles, { color: COLORS.black ,fontSize:12}]}>
                  Leads
                </Text>
                <Text
                  style={[
                    styles.titles,
                    {
                      color: COLORS.subTitle,
                      fontFamily: 'Poppins-Light',
                      fontSize: 11,
                    },
                  ]}
                >
                  New lead added
                </Text>
              </View>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              navigation.navigate('ViewContacts');
            }}
            style={[styles.addContainer, { flex: 1 }]}
          >
            <View style={{ gap: hp(1) }}>
              <View
                style={{
                  height: hp(6),
                  width: hp(6),
                  backgroundColor: '#E9F7EF',
                  justifyContent: 'center',
                  alignItems: 'center',
                  borderRadius: hp(1.5),
                }}
              >
                <FontAwesome5
                  name="address-book"
                  size={18}
                  color={COLORS.green}
                />
              </View>
              <View>
                <Text
                  style={[
                    styles.titles,
                    { color: COLORS.black, color: COLORS.black, fontSize: 12 },
                  ]}
                >
                  Company & Contact
                </Text>
                <Text
                  style={[
                    styles.titles,
                    {
                      color: COLORS.subTitle,
                      fontFamily: 'Poppins-Light',
                      fontSize: 11,
                    },
                  ]}
                >
                  New contact add
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  headerContiner: {
    position: 'absolute',
    top: hp(8),
    paddingLeft: hp(1.5),
  },
  titles: {
    color: COLORS.white,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  timeTitle: {
    color: COLORS.black,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-SemiBold',
  },
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1.5),
  },
  cardContainer: {
    flex: 1,
    backgroundColor: COLORS.white,
    borderRadius: hp(1.5),
    paddingHorizontal: hp(2),
    paddingVertical: hp(1.5),
    gap: hp(1.5),
  },
  hrsTitle: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  timeTitle: {
    color: COLORS.black,
    fontFamily: 'Poppins-Bold',
    fontSize: textFonts.sm.fontSize,
  },
  addContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    paddingVertical: hp(1),
    paddingHorizontal: hp(2),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  leadsCountContainer: {
    backgroundColor: COLORS.white,
    borderRadius: hp(1),
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(1.5),
    marginHorizontal: hp(1.5),
    gap: hp(1.5),
    // flexDirection: 'row',
    // justifyContent: 'space-around',
    marginTop: -hp(1),
  },
  centerContainer: { alignItems: 'center', justifyContent: 'center' },
  subTitleContainer: {
    color: COLORS.subTitle,
    fontFamily: 'Poppins-SemiBold',
    fontSize: textFonts.xs.fontSize,
  },
  titleContainer: {
    color: COLORS.black,
    fontFamily: 'Poppins-Bold',
    fontSize: textFonts.sm.fontSize,
  },
});
export default CRMScreen;
