import React from 'react';
import {
  View,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  Image,
} from 'react-native';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS } from '../../utilities/Colors';
import Entypo from 'react-native-vector-icons/Entypo';
import { textFonts } from '../../utilities/TypoGraphy';
import { useAppSelector } from '../../store/store';
import { useNavigation } from '@react-navigation/native';
import LinearGradient from 'react-native-linear-gradient';

const BackgroundScreen = ({
  isHeader,
  isImage,
  headerTitle,
  imageURL,
  isHome,
  isTask,
}) => {
  const navigation = useNavigation();

  return (
    <>
      <StatusBar barStyle="light-content" translucent backgroundColor="transparent" />
      <LinearGradient
        colors={['#3a7bd5', '#3a3ed5']} // ✅ gradient
        style={[
          styles.constiner,
          {
            borderBottomRightRadius: isHome && hp(0.8),
            borderBottomLeftRadius: isHome && hp(0.8),
            height: isTask ? hp(15) : hp(28),
          },
        ]}
      >
        {isHeader && (
          <View style={styles.flexrowContainer}>
            <TouchableOpacity
              style={styles.gobackContainer}
              activeOpacity={0.9}
              onPress={() => {
                navigation.goBack();
              }}
            >
              <Entypo name="chevron-small-left" size={30} color={COLORS.white} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>{headerTitle}</Text>
          </View>
        )}
        {isImage && (
          <View style={styles.imageContainer}>
            <Image source={imageURL} style={[styles.imageStyle, {}]} />
          </View>
        )}
      </LinearGradient>
    </>
  );
};
const styles = StyleSheet.create({
  constiner: {
    height: hp(28),
    backgroundColor: COLORS.primaryColor,
  },
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(0.5),
    marginTop: hp(6),
  },
  headerTitle: {
    fontSize: textFonts.md.fontSize,
    color: COLORS.white,
    fontFamily: 'Poppins-Medium',
  },
  gobackContainer: {
    padding: hp(1.5),
  },
  imageContainer: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  imageStyle: {
    height: 250,
    width: 250,
    tintColor: COLORS.white,
  },
});
export default BackgroundScreen;
