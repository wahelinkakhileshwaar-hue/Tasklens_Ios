import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  Alert,
} from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import Button from './Button';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import moment from 'moment';
import DateTimePicker from '@react-native-community/datetimepicker';
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';
import DateTimePickerModal from './DateTimePickerModal';
import useCurrentLocation from '../../hooks/useCurrentLocation';

const FilterPunchModal = ({
  visible,
  onClose,
  onSelect,
  data,
  isPunch,
  isPending,
  onPress,   
  checkInTime,
}) => {
  const [selectedShift, setSelectedShift] = useState(null);
  const [selectedTime, setSelectedTime] = useState(new Date());
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const {coords, getLocation} = useCurrentLocation();

const confirmSelection = async () => {
  try {
    setLoading(true);
    const location = await getLocation();
    if (!selectedShift) {
      setError('Please select a shift.');
      setLoading(false);
      return;
    }
    if (!selectedTime) {
      setError('Please select a time.');
      setLoading(false);
      return;
    }
    setError('');
    await onPress({
      shift: selectedShift,
      time: selectedTime,
      latitude: location?.latitude,
      longitude: location?.longitude,
    });
    onSelect({
      shift: selectedShift,
      time: selectedTime,
      latitude: location?.latitude,
      longitude: location?.longitude,
    });
    setLoading(false);  
  } catch (err) {
    // console.log('Punch Error:', err);
    setLoading(false);
  }
};

  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}
    >
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.bottomSheet}>
          {/* Header */}
          <View style={styles.headerRow}>
            <Text style={styles.title}>Select Shift & Time</Text>
            <TouchableOpacity onPress={onClose}>
              <Entypo name="cross" size={22} color="#000" />
            </TouchableOpacity>
          </View>

          {/* Shift Options */}
          <View style={styles.shiftWrap}>
            {data.map(item => (
              <TouchableOpacity
                key={item.id}
                onPress={() => setSelectedShift(item.id)}
                style={[
                  styles.optionCard,
                  {
                    backgroundColor:
                      selectedShift === item.id ? COLORS.lightGreenBg : '#fff',
                    borderColor:
                      selectedShift === item.id
                        ? COLORS.green
                        : COLORS.darkGray,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.optionText,
                    {
                      color:
                        selectedShift === item.id
                          ? COLORS.green
                          : COLORS.darkGray,
                    },
                  ]}
                >
                  {item.shift_name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {error !== '' && (
            <Text
              style={{
                color: COLORS.errorTextColor,
                fontFamily: 'Poppins-Light',
                fontSize: textFonts.xs.fontSize,
                marginBottom: hp(0.5),
              }}
            >
              {error}
            </Text>
          )}

          {/* Time Picker Button */}
          <TouchableOpacity
            onPress={() => setShowTimePicker(true)}
            style={styles.timeButton}
          >
            <Text style={styles.timeButtonText}>
              {moment(selectedTime).format('HH:mm A')}
            </Text>
          </TouchableOpacity>

          {/* Confirm Button */}
          <View style={{}}>
            <Button
              onPress={confirmSelection}
              title={'Confirm'}
              isLoading={isPending || loading}
              disabled={!selectedShift}
            />
          </View>
        </View>
      </Pressable>

      {showTimePicker && (
        <DateTimePickerModal
          mode={'time'}
          visible={showTimePicker}
          onClose={() => setShowTimePicker(false)}
          selectedDate={selectedTime}
          onChange={(event, date) => {
            if (!checkInTime) {
              setSelectedTime(date);
              setShowTimePicker(false);
              return;
            }
            const checkIn = moment(checkInTime, 'YYYY-MM-DD HH:mm:ss').toDate();
            const checkOut = new Date(checkIn);
            checkOut.setHours(date.getHours());
            checkOut.setMinutes(date.getMinutes());
            checkOut.setSeconds(0);
            if (checkOut <= checkIn) {
              Alert.alert(
                'Invalid Time',
                'CheckOut time must be after CheckIn time.',
              );
            } else {
              setSelectedTime(checkOut);
            }
            setShowTimePicker(false);
          }}
          minimumDate={new Date()}
        />
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.3)',
  },
  bottomSheet: {
    backgroundColor: 'white',
    padding: hp(2),
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: hp(2),
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000',
  },
  shiftWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: hp(1.5),
    marginBottom: hp(2),
  },
  optionCard: {
    paddingVertical: hp(0.8),
    paddingHorizontal: hp(2),
    borderWidth: 1,
    borderRadius: hp(20),
  },
  optionText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  timeButton: {
    padding: hp(1),
    borderWidth: 1,
    borderRadius: hp(10),
    borderColor: COLORS.darkGray,
    alignItems: 'center',
    marginBottom: hp(2),
  },
  timeButtonText: {
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
    color: '#000',
  },
});

export default FilterPunchModal;
