import React, {useEffect} from 'react';
import {StyleSheet, View, Image, Text, StatusBar} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {Welcome} from '../../assets/images';
import FastImage from 'react-native-fast-image';
import {textFonts} from '../../utilities/TypoGraphy';
import {useNavigation} from '@react-navigation/native';

const WelcomeScreen = () => {
  const navigation = useNavigation();

  useEffect(() => {
    setTimeout(() => {
      navigation.reset({
        index: 0,
        routes: [
          {
            name: 'AdminTabNavigation',
            state: {
              routes: [{name: 'DashboardScreen'}],
            },
          },
        ],
      });
    }, 2000);
  }, []);

  return (
    <View style={styles.container}>
      <StatusBar barStyle={'dark-content'} backgroundColor={'#fbfbfb'} />
      <FastImage
        source={Welcome}
        style={styles.gifStyle}
        resizeMode={FastImage.resizeMode.contain}
      />
      <Text style={styles.welcomeText}>Welcome to TaskLens</Text>
      <Text style={styles.subtitle}>Details Submitted SuccessFully !</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fbfbfb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  gifStyle: {
    height: hp(34),
    width: hp(34),
    marginBottom: hp(2),
  },
  welcomeText: {
    fontSize: textFonts.md.fontSize,
    fontFamily: 'Poppins-SemiBold',
    color: COLORS.black,
  },
  subtitle: {
    fontSize: textFonts.md.fontSize,
    fontFamily: 'Poppins-Medium',
    color: COLORS.subTitle,
  },
});

export default WelcomeScreen;
