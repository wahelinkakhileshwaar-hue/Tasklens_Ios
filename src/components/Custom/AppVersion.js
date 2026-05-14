import React from 'react';
import {View, Text} from 'react-native';
import DeviceInfo from 'react-native-device-info';

export const AppVersion = () => {
  const appVersion = DeviceInfo.getVersion();
  return (
    <Text
      style={{color: '#a7a7a7', fontFamily: 'Poppins-Medium', fontSize: 11}}>
      App Version:{' '}
      <Text style={{color: '#000', fontFamily: 'Poppins-Medium', fontSize: 13}}>
        {appVersion}
      </Text>
    </Text>
  );
};
