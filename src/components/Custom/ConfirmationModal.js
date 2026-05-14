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
import {COLORS} from '../../utilities/Colors'; // your color constants
import {textFonts} from '../../utilities/TypoGraphy';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';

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
            <Text style={styles.subtitle}>{subtitle}</Text>

            <View style={styles.buttonRow}>
              <TouchableOpacity style={styles.cancelButton} onPress={onCancel}>
                <Text style={styles.cancelText}>{cancelText}</Text>
              </TouchableOpacity>

              <View style={styles.verticalDivider} />

              <TouchableOpacity
                style={styles.confirmButton}
                onPress={onConfirm}>
                {isLoading ? (
                  <ActivityIndicator
                    size={'small'}
                    color={COLORS.primaryColor}
                  />
                ) : (
                  <Text
                    style={[
                      styles.confirmText,
                      {
                        color: isMarkResolved
                          ? COLORS.green
                          : COLORS.errorTextColor,
                      },
                    ]}>
                    {confirmText}
                  </Text>
                )}
              </TouchableOpacity>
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
    borderTopWidth: hp(0.07),
    borderColor: '#ebebeb',
  },
  cancelButton: {
    // flex: 1,
    width: '50%',
    paddingVertical: 10,
    // paddingRight: 10,
    borderRadius: 8,
    alignItems: 'center',
  },
  confirmButton: {
    // flex: 1,
    paddingVertical: 10,
    width: '50%',
    // paddingLeft: 10,
    borderRadius: 8,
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
    width: hp(0.07),
    height: '70%',
    backgroundColor: '#ebebeb',
    marginHorizontal: 8,
  },
});
