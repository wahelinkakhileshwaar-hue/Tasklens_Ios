// components/ConfirmationModal.tsx

import React from 'react';
import {
  Modal,
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TouchableWithoutFeedback,
  ActivityIndicator,
} from 'react-native';
import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import Entypo from 'react-native-vector-icons/Entypo';

const ConfirmationModal = ({
  visible,
  title,
  subtitle,
  confirmText = 'Yes',
  cancelText = 'Cancel',
  onConfirm,
  onCancel,
  isMarkResolved,
  isLoading,
  status,
}) => {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onCancel}>
      <TouchableWithoutFeedback onPress={onCancel}>
        <View style={styles.backdrop}>
          <View style={styles.modalContainer}>
            <Text style={styles.title}>{title}</Text>
            <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
              <Entypo name="cross" size={17} color={COLORS.black} />
            </TouchableOpacity>
            <Text style={styles.subtitle}>{subtitle}</Text>
            <View style={styles.buttonRow}>
              {/* {status === 'NS' && (
                <>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={[
                      styles.confirmButton,
                      {backgroundColor: COLORS.primaryColor},
                    ]}
                    onPress={onConfirm}>
                    {isLoading ? (
                      <ActivityIndicator size={'small'} color={COLORS.white} />
                    ) : (
                      <Text
                        style={[
                          styles.confirmText,
                          {
                            color: COLORS.white,
                          },
                        ]}>
                        {confirmText}
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              )} */}

              {status === 'NS' && (
                <>
                  <TouchableOpacity
                    activeOpacity={0.9}
                    style={styles.confirmButton}
                    onPress={onConfirm}>
                    {isLoading ? (
                      <ActivityIndicator size={'small'} color={COLORS.white} />
                    ) : (
                      <Text
                        style={[
                          styles.confirmText,
                          {
                            color: COLORS.white,
                          },
                        ]}>
                        {confirmText}
                      </Text>
                    )}
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};

export default ConfirmationModal;

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: 'white',
    borderRadius: 16,
    paddingHorizontal: 20,
    paddingVertical: hp(2),
    alignItems: 'center',
    elevation: 10,
  },
  title: {
    fontSize: 18,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 10,
    color: COLORS.black,
  },
  subtitle: {
    fontSize: 14,
    textAlign: 'center',
    color: COLORS.gray,
    marginBottom: 20,
    fontFamily: 'Poppins-Light',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    // width: '100%',
    // borderTopWidth: hp(0.05),
    // borderColor: '#ccc',
  },
  cancelButton: {
    position: 'absolute',
    right: 12,
    top: 10,
    // flex: 1,
    // paddingVertical: 10,
    // marginRight: 10,
    // borderRadius: 8,
    // backgroundColor: COLORS.lightGray,
    // alignItems: 'center',
  },
  confirmButton: {
    flex: 1,
    paddingVertical: 10,
    // marginLeft: 10,
    borderRadius: 8,
    backgroundColor: COLORS.green,
    alignItems: 'center',
  },
  cancelText: {
    color: COLORS.black,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  confirmText: {
    color: COLORS.errorTextColor,
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  verticalDivider: {
    width: hp(0.05),
    height: '80%',
    backgroundColor: '#ccc',
    marginHorizontal: 8,
  },
});
