import React from 'react';
import {StyleSheet, View, Text, Image} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {NoDatas} from '../../assets/images';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';


export const NoData = ({title, subTitle}) => {
  return (
    <View style={{justifyContent: 'center', alignItems: 'center',}}>
      <View style={styles.container}>
        {/* <Image
          source={NoDatas}
          style={{
            height: hp(25),
            width: hp(30),
            marginBottom: hp(2),
            resizeMode: 'contain',
          }}
        /> */}
        <Text style={styles.titles}>{title}</Text>
        <Text style={styles.subTitle}>{subTitle}</Text>
      </View>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    justifyContent: 'center',
    alignItems: 'center',
    marginTop:hp(5)
  },
  titles: {
    color: COLORS.black,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  subTitle: {
    color: COLORS.subTitle,
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Light',
  },
});
