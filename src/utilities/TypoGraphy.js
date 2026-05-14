import { Dimensions, StyleSheet } from "react-native";
import { RFPercentage, RFValue } from "react-native-responsive-fontsize";

const fontScale = Dimensions.get('window').fontScale;
export const textFonts = StyleSheet.create({
    xs:{
        fontSize:RFValue(0.016,fontScale),
        includeFontPadding:false,
    },
    sm:{
        fontSize:RFValue(0.018,fontScale),
        includeFontPadding:false,
    },
    md:{
        fontSize:RFValue(0.020,fontScale),
        includeFontPadding:false,
    },
    lg:{
        fontSize:RFValue(0.022,fontScale),
        includeFontPadding:false,
    },
    xl:{
        fontSize:RFValue(0.024,fontScale),
        includeFontPadding:false,
    },
    '2xl':{
        fontSize:RFValue(0.027,fontScale),
        includeFontPadding:false,
    },
});