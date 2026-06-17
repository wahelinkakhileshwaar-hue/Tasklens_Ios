import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  TouchableOpacity,
  TextInput,
  Text,
  ScrollView,
} from 'react-native';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { styles } from './AllStyles/styles';
import { menuItems } from '../../utilities/DummyData';
import { useNavigation } from '@react-navigation/native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import AntDesign from 'react-native-vector-icons/AntDesign';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import LinearGradient from 'react-native-linear-gradient';
import { useAppSelector } from '../../store/store';

const AllReports = () => {
  const navigation = useNavigation();
  const accountType = useAppSelector(state => state.auth.authData.account_type);

  const filteredMenuItems = menuItems.filter(item => {
    if (item.key === 'branch' || item.key === 'deviceStatus') {
      return accountType === 'A';
    }
    return true;
  });

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'All Reports'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <ScrollView
        contentContainerStyle={{ paddingBottom: hp(2) }}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.contentContainer}>
          {filteredMenuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              activeOpacity={0.9}
              onPress={() =>
                navigation.navigate(item.navigation, {
                  label: item.label,
                  key: item.key,
                })
              }
            >
              <View style={styles.menuItem}>
                <View style={styles.menuLeft}>
                  <View
                    style={{
                      backgroundColor: 'white',
                      padding: hp(1.8),
                      borderRadius: hp(1.5),
                      shadowColor: '#000',
                      shadowOpacity: 0.1,
                      shadowRadius: 5,
                      elevation: 3,
                    }}
                  >
                    <Icon name={item.icon} size={17} color={'#1fe9b5'} />
                  </View>
                  <View style={{ paddingRight: hp(4) }}>
                    <Text style={styles.menuLabel}>{item.label}</Text>
                    <Text numberOfLines={2} style={styles.menuSubTitle}>
                      {item.subTitle}
                    </Text>
                  </View>
                </View>

                <Icon name="chevron-right" size={12} color="#888" />
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
};
export default AllReports;
