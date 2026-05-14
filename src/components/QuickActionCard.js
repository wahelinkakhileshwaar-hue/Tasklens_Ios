import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
} from 'react-native';
import {
  heightPercentageToDP as hp,
  widthPercentageToDP as wp,
} from 'react-native-responsive-screen';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import Fontisto from 'react-native-vector-icons/Fontisto';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import {useNavigation} from '@react-navigation/native';
import {COLORS} from '../utilities/Colors';
import {useAppSelector} from '../store/store';
import Toast from 'react-native-toast-message';

const QuickActionCount = ({item}) => {
  const navigation = useNavigation();

  const IconComponent =
    item.lib === 'Feather'
      ? Feather
      : item.lib === 'FontAwesome5'
      ? FontAwesome5
      : item.lib === 'Fontisto'
      ? Fontisto
      : MaterialIcons;

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={styles.cardContainer}
      onPress={() => {
          navigation.navigate(item.screen);
      }}>
      <View style={styles.card}>
        <View
          style={{
            backgroundColor: item.color,
            height: hp(5.5),
            width: hp(5.5),
            borderRadius: hp(1.5),
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <IconComponent
            name={item.icon}
            size={24}
            color={item.iconColor || '#333'}
          />
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            marginTop: hp(1),
          }}>
          <Text style={styles.cardTitle}>{item.title}</Text>
          <Entypo name="chevron-small-right" size={16} color={COLORS.black} />
        </View>
        <Text style={styles.cardSubTitle}>{item.subTitle}</Text>
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  cardContainer: {
    flex: 1,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 10,
    paddingVertical: hp(1.5),
    paddingHorizontal: hp(1.2),
    justifyContent: 'center',
    // height: hp(18),
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 1,
  },
  cardTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  cardSubTitle: {
    fontSize: 12,
    color: '#999',
    marginTop: hp(0.5),
  },
});

export default QuickActionCount;
