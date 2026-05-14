import React, { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import Entypo from 'react-native-vector-icons/Entypo';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { COLORS } from '../../../utilities/Colors';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { useNavigation } from '@react-navigation/native';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';

const data = [
  { id: 1, title: 'Shifts', icon: 'access-time', color: '#FF914D', type: 'S' },
  {
    id: 2,
    title: 'Departments',
    icon: 'apartment',
    color: '#28C76F',
    type: 'D',
  },
  { id: 3, title: 'Leaves', icon: 'event-note', color: '#EA5455', type: 'L' },
  { id: 4, title: 'Designations', icon: 'person', color: '#00CFE8', type: 'R' },
  {
    id: 5,
    title: 'Holiday',
    icon: 'holiday-village',
    color: '#B60BDE',
    type: 'H',
  },
  {
    id: 6,
    title: 'Permissions',
    icon: 'playlist-add-check-circle',
    color: '#000',
    type: 'P',
  },
  {
    id: 7,
    title: 'Add Product',
    icon: 'add',
    color: '#4E3FE0',
    type: 'A',
  },
];

const ProfileSettings = () => {
  const navigation = useNavigation();

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Settings'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          navigation.navigate('ContactUs');
        }}
        style={{
          position: 'absolute',
          right: 10,
          top: hp(8),
          flexDirection: 'row',
          gap: 3,
          alignItems: 'center',
        }}
      >
        <Ionicons name="call" color={COLORS.white} size={14} />
        <Text style={{ color: COLORS.white, fontFamily: 'Poppins-Medium' }}>
          Help Us
        </Text>
      </TouchableOpacity>

      <View style={{ padding: 16 }}>
        {data.map(item => (
          <View key={item.id} style={styles.card}>
            <TouchableOpacity
              onPress={() => {
                if (item?.type === 'P') {
                  navigation.navigate('PermissionSettings', { item });
                } else if (item?.type === 'A') {
                  navigation.navigate('ViewProducts');
                } else {
                  navigation.navigate('AdminShiftDeptDesignationScreen', {
                    item,
                  });
                }
              }}
              activeOpacity={0.8}
              style={styles.row}
            >
              <View style={[styles.iconBox, { backgroundColor: item.color }]}>
                <Icon name={item.icon} size={20} color={'#fff'} />
              </View>
              <Text style={styles.title}>{item.title}</Text>
              <Entypo
                name={'chevron-right'}
                size={24}
                color={COLORS.subTitle}
              />
            </TouchableOpacity>
          </View>
        ))}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  card: {
    backgroundColor: '#F9FAFB',
    borderRadius: 12,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 1,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
  },
  iconBox: {
    height: 35,
    width: 35,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  title: {
    flex: 1,
    fontSize: 15,
    fontFamily: 'Poppins-Medium',
    color: COLORS.black,
  },
  content: {
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#eee',
  },
  contentText: {
    fontSize: 13,
    color: COLORS.subTitle,
    fontFamily: 'Poppins-Regular',
  },
});

export default ProfileSettings;
