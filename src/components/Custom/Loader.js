import React from 'react';
import {View, Text, ActivityIndicator, StyleSheet} from 'react-native';
import {COLORS} from '../../utilities/Colors';

const Loader = ({isLoading}) => {
  return (
    <>
    {isLoading && (
    <View style={styles.container}>
      <ActivityIndicator size={'large'} color={COLORS.primaryColor} />
    </View>
    )}
    </>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
export default Loader;
