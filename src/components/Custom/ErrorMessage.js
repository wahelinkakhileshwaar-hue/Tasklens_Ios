// src/components/Custom/ErrorMessage.js
import React from 'react';
import {Text, StyleSheet, View} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
const ErrorMessage = ({message, isCompany}) => {
  if (!message) return null;
  return (
    <View style={[styles.flexrowContainer, {marginBottom: hp(1)}]}>
      <MaterialIcons name="error" size={14} color={COLORS.errorTextColor} />
      <Text style={styles.errorText}>{message}</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  errorText: {
    color: COLORS.errorTextColor,
    fontSize: textFonts.xs.fontSize,
  },
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(0.5),
  },
});

export default ErrorMessage;
