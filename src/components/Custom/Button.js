import React from 'react';
import {TouchableOpacity, Text, ActivityIndicator, StyleSheet} from 'react-native';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';

const Button = ({title, isLoading,onPress}) => {
  return (
    <TouchableOpacity style={styles.container} activeOpacity={0.9} onPress={onPress} disabled={isLoading}>
      {isLoading ? (
        <ActivityIndicator size={'small'} color={COLORS.white} />
      ) : (
        <Text style={styles.buttonText}>{title}</Text>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  container: {
    height: hp(6.5),
    width: '100%',
    backgroundColor: COLORS.buttonBackgroundColor,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(3),
    marginTop:hp(1),
  },
  buttonText: {
    fontSize: textFonts.sm.fontSize,
    color: COLORS.white,
    fontFamily:'Poppins-Medium'
  },
});

export default Button;
