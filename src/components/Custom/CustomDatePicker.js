import React, { useState, useEffect } from 'react';
import {
  View,
  Modal,
  TouchableOpacity,
  Text,
  StyleSheet,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { COLORS } from '../../utilities/Colors';
import moment from 'moment';

const CustomDatePicker = ({
  value,
  onChange,
  minimumDate,
  maximumDate,
  mode = 'date',
  display = 'spinner',
  confirmText = 'Done',
  cancelText = 'Cancel',
  placeholder,
  customBackgroundColor,
}) => {
  const [showPicker, setShowPicker] = useState(false);

  /* ---------------- Safe Date Function ---------------- */
  const getValidDate = (date) => {
    if (!date) return new Date();
    const d = new Date(date);
    return isNaN(d.getTime()) ? new Date() : d;
  };

  const [tempDate, setTempDate] = useState(getValidDate(value));

  /* ---------------- Sync when value changes ---------------- */
  useEffect(() => {
    setTempDate(getValidDate(value));
  }, [value]);

  /* ---------------- Handlers ---------------- */

  const handleConfirm = () => {
    setShowPicker(false);
    onChange(tempDate);
  };

  const handleCancel = () => {
    setTempDate(getValidDate(value));
    setShowPicker(false);
  };

  const handleChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowPicker(false);
      if (selectedDate) {
        onChange(selectedDate);
      }
    } else {
      if (selectedDate) {
        setTempDate(selectedDate);
      }
    }
  };

  /* ---------------- Display Text ---------------- */

  const displayText =
    value && !isNaN(new Date(value).getTime())
      ? moment(value).format('YYYY-MM-DD')
      : placeholder || 'Select Date';

  return (
    <View>
      {/* Trigger Button */}
      <TouchableOpacity
        onPress={() => setShowPicker(true)}
        style={[
          styles.triggerButton,
          { backgroundColor: customBackgroundColor || '#eee' },
        ]}
      >
        <Text style={styles.triggerText}>{displayText}</Text>
      </TouchableOpacity>

      {/* ---------------- iOS Modal Picker ---------------- */}
      {Platform.OS === 'ios' && (
        <Modal
          transparent
          visible={showPicker}
          animationType="fade"
          onRequestClose={handleCancel}
        >
          <View style={styles.modalContainer}>
            <View style={styles.pickerContainer}>
              <DateTimePicker
                value={tempDate}
                mode={mode}
                display={display}
                onChange={handleChange}
                minimumDate={minimumDate}
                maximumDate={maximumDate}
                themeVariant="light"
              />

              <View style={styles.buttonRow}>
                <TouchableOpacity
                  onPress={handleCancel}
                  style={styles.actionBtn}
                >
                  <Text style={styles.cancelText}>{cancelText}</Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleConfirm}
                  style={styles.actionBtn}
                >
                  <Text style={styles.doneText}>{confirmText}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </Modal>
      )}

      {/* ---------------- Android Native Picker ---------------- */}
      {Platform.OS === 'android' && showPicker && (
        <DateTimePicker
          value={getValidDate(value)}
          mode={mode}
          display="default"
          onChange={handleChange}
          minimumDate={minimumDate}
          maximumDate={maximumDate}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  triggerButton: {
    paddingVertical: hp(1.2),
    paddingHorizontal: 15,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.subTitle,
  },
  triggerText: {
    fontSize: 16,
    color: '#333',
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pickerContainer: {
    backgroundColor: '#fff',
    borderRadius: 15,
    padding: 15,
    width: '80%',
    alignItems: 'center',
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
  actionBtn: {
    flex: 1,
    padding: 10,
    alignItems: 'center',
  },
  cancelText: {
    color: '#999',
    fontSize: 16,
  },
  doneText: {
    color: '#007AFF',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default CustomDatePicker;
