import React from 'react';
import { StyleSheet, View, Text } from 'react-native';
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';

const LablewithAstrick = ({ lable, isAstrick, isAddEmp }) => {
  return (
    <View style={styles.flexrowContainer}>
      <Text
        style={[
          styles.title,
          {
            color: isAddEmp ? '#4A4A4A' : COLORS.black,
            fontSize: isAddEmp ? 12 : textFonts.xs.fontSize
          },
        ]}>
        {lable}
      </Text>
      {isAstrick && <Text style={styles.astrick}>*</Text>}
    </View>
  );
};
const styles = StyleSheet.create({
  flexrowContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    color: '#4A4A4A',
    fontFamily: 'Poppins-Medium',
    fontSize: 13,
  },
  astrick: {
    color: COLORS.errorTextColor,
    fontSize: textFonts.xs.fontSize,
    marginBottom: 'auto',
  },
});
export default LablewithAstrick;
