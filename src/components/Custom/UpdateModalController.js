import React, { useRef, useState, useEffect } from 'react';
import { Modal, View, Text, TouchableOpacity } from 'react-native';
import DeviceInfo from 'react-native-device-info';
import { isUpdateRequired } from '../../utilities/Helpers';
import { openAppStoreIOS } from '../../utilities/Helpers';

const UpdateModalController = ({ dashboardData }) => {
  const [showUpdateModal, setShowUpdateModal] = useState(false);
  const denyOnceRef = useRef(false);

  useEffect(() => {
    if (
      denyOnceRef.current || 
      dashboardData?.versions?.length === 0
    ) {
      return;
    }
    const latestVersion = dashboardData?.versions?.[0]?.ios_version;
    if (!latestVersion) return;
    const currentVersion = DeviceInfo.getVersion();
    if (isUpdateRequired(currentVersion, latestVersion)) {
      setShowUpdateModal(true);
    }
  }, [dashboardData]);

  const handleDeny = () => {
    denyOnceRef.current = true; 
    setShowUpdateModal(false);
  };

  return (
    <Modal transparent visible={showUpdateModal} animationType="fade">
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0,0,0,0.5)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
        <View
          style={{
            width: '80%',
            backgroundColor: '#fff',
            borderRadius: 12,
            padding: 20,
            alignItems: 'center',
          }}>
          <Text
            style={{
              fontSize: 15,
              fontFamily: 'Poppins-SemiBold',
              marginBottom: 6,
              color: '#4A494A',
            }}>
            Update Available
          </Text>

          <Text
            style={{
              fontSize: 12,
              textAlign: 'center',
              marginBottom: 20,
              fontFamily: 'Poppins-Regular',
              color: '#8F8D8F',
            }}>
            A new version of the app is available. Please update to continue.
          </Text>

          <View style={{ flexDirection: 'row', gap: 20 }}>
            <TouchableOpacity
              style={{
                padding: 10,
                backgroundColor: '#E7FFE3',
                borderRadius: 50,
                flex: 1,
                alignItems: 'center',
              }}
              onPress={openAppStoreIOS}>
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: 'Poppins-SemiBold',
                  color: '#27A310',
                }}>
                Update
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                padding: 10,
                backgroundColor: '#FFE6E3',
                borderRadius: 50,
                flex: 1,
                alignItems: 'center',
              }}
              onPress={handleDeny}>
              <Text
                style={{
                  fontSize: 12,
                  fontFamily: 'Poppins-SemiBold',
                  color: '#E02812',
                }}>
                Deny
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default UpdateModalController;
