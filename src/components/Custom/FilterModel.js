import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Pressable,
  ScrollView,
} from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import {textFonts} from '../../utilities/TypoGraphy';

const FilterModal = ({
  visible,
  onClose,
  onSelect,
  data,
  isEmployeeFilter,
  isShiftFilter,
}) => {
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={visible}
      onRequestClose={onClose}>
      <Pressable style={styles.overlay} onPress={onClose}>
        <View style={styles.bottomSheet}>
          <View style={styles.header}>
            <Text style={styles.title}>Select Filter</Text>
            <TouchableOpacity onPress={onClose}>
              <Entypo name="cross" size={20} color="#000" />
            </TouchableOpacity>
          </View>

          <ScrollView contentContainerStyle={styles.optionsContainer}>
            {data.map(item => {
              const label = isEmployeeFilter
                ? item.dep_name
                : isShiftFilter
                ? item.shift_name
                : item.label;
              return (
                <TouchableOpacity
                  key={item.id || item.value}
                  style={styles.chip}
                  onPress={() => {
                    onSelect(item);
                    onClose();
                  }}>
                  <Text style={styles.chipText}>{label}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      </Pressable>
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
    padding: 20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    maxHeight: '60%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000',
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 2,
  },
  chip: {
    backgroundColor: '#eaf6ff',
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#1e72b6',
    margin: 4,
    marginBottom: 10,
  },
  chipText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
    color: '#3272a6',
  },
});

export default FilterModal;
