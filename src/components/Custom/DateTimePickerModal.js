import React from 'react';
import {
  Modal,
  View,
  StyleSheet,
  TouchableOpacity,
  Text,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';

export default function DateTimePickerModal({
  visible,
  onClose,
  selectedDate,
  onChange,
  minimumDate,
  mode,
  maximumDate,
}) {
  return (
    <>
      {Platform.OS === 'ios' && (
        <Modal
          visible={visible}
          transparent
          animationType="fade"
          // ÷onRequestClose={onClose}
          >
          <View style={styles.overlay}>
            <View style={styles.modalBox}>
              <Text style={styles.title}>Select Date</Text>

              <View style={styles.pickerWrapper}>
                <DateTimePicker
                  mode={mode || "date"}
                  value={selectedDate}
                  display="spinner"
                  maximumDate={maximumDate}
                  minimumDate={minimumDate}
                  onChange={onChange}
                  themeVariant="light" // 👈 forces light theme
                />
              </View>

              <TouchableOpacity style={styles.doneButton} onPress={onClose}>
                <Text style={styles.doneText}>Done</Text>
              </TouchableOpacity>
            </View>
          </View>
        </Modal>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalBox: {
    backgroundColor: '#fff',
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 15,
    width: '85%',
    alignItems: 'center',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
  },
  pickerWrapper: {
    backgroundColor: '#fff', // 👈 ensures visibility in dark mode
    borderRadius: 10,
    width: '100%',
    overflow: 'hidden',
  },
  doneButton: {
    backgroundColor: '#2563eb',
    paddingVertical: 10,
    paddingHorizontal: 25,
    borderRadius: 8,
    marginTop: 15,
  },
  doneText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});
