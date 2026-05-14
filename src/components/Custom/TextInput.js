import React, {useState} from 'react';
import {View, TextInput, StyleSheet} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';

const CustomTextInput = ({
  placeholder,
  icon,
  value,
  onchange,
  inputMode,
  onBlur,
  onFocus,
  isFocused,
  isReason,
  isBillingScreen,
  secureTextEntry,
  rightIcon,
  maxLength,
  loginPin,
  isStyle,
}) => {
  return (
    <View
      style={[
        styles.container,
        {
          borderColor: isFocused
            ? COLORS.primaryColor
            : COLORS.placeHolderColor,
          paddingBottom: isReason ? hp(2) : 0,
          marginVertical: isStyle ? 2 : 10,
          borderWidth: isStyle ? 1 : 1.5,
        },
      ]}>
      {icon && <View style={styles.icon}>{icon}</View>}
      <TextInput
        style={[
          styles.input,
          {
            height: hp(5),
            fontFamily: loginPin && 'Poppins-SemiBold',
          },
        ]}
        placeholder={placeholder}
        placeholderTextColor={COLORS.placeHolderColor}
        autoFocus={isFocused}
        value={value}
        onChangeText={onchange}
        inputMode={inputMode}
        onFocus={onFocus}
        onBlur={onBlur}
        maxLength={maxLength}
        multiline={isReason ? true : false}
        secureTextEntry={secureTextEntry}
      />
      {rightIcon && <View style={styles.rightIconWrapper}>{rightIcon}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1.5,
    borderRadius: hp(0.8),
    paddingHorizontal: 12,
    // marginVertical: 10,
  },
  icon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: textFonts.sm.fontSize,
    color: '#000',
    fontFamily: 'Poppins-Light',
  },
  rightIconWrapper: {
    marginLeft: 8,
  },
});

export default CustomTextInput;
