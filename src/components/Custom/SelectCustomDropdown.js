import React, {useState} from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
} from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import {COLORS} from '../../utilities/Colors';
import {textFonts} from '../../utilities/TypoGraphy';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';

const SelectCustomDropdown = ({
  data,
  selectedValue,
  onSelect,
  placeholder,
  isShift,
  isDepartment,
  isYear,
  isContact,
  isAddEmp,
}) => {
  const [visible, setVisible] = useState(false);
  const handleSelect = item => {
    onSelect(item);
    setVisible(false);
  };
  return (
    <>
      <TouchableOpacity
        activeOpacity={0.6}
        style={[
          styles.dropdownButton,
          {
            paddingVertical: isYear && hp(0.8),
            borderRadius: isYear ? hp(30) : 8,
            borderWidth: isYear ? 0 : isContact ? 0.5 : isAddEmp ? 1 : 1.5,
          },
        ]}
        onPress={() => setVisible(true)}>
        <Text style={styles.buttonText}>
          <Text
            style={[
              styles.buttonText,
              {
                fontFamily: isYear && 'Poppins-SemiBold',
                color: isYear && COLORS.primaryColor,
              },
            ]}>
            {selectedValue
              ? isDepartment
                ? data?.find(item => item.id === selectedValue)?.dep_name
                : isShift
                ? data?.find(item => item.id === selectedValue)?.shift_name
                : data?.find(item => item.value === selectedValue)?.label
              : placeholder}
          </Text>
        </Text>
        <TouchableOpacity activeOpacity={0.6} onPress={() => setVisible(true)}>
          {isYear ? (
            <Entypo
              color={COLORS.primaryColor}
              size={18}
              name="calendar"
              style={{paddingLeft: 10}}
            />
          ) : (
            <Entypo color="#000" size={20} name="chevron-down" />
          )}
        </TouchableOpacity>
      </TouchableOpacity>

      <Modal
        transparent
        animationType="fade"
        visible={visible}
        onRequestClose={() => setVisible(false)}>
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.modalBackground}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <Text style={styles.showTitle}>{placeholder}</Text>
                <FlatList
                  data={data}
                  keyExtractor={item => (item?.id || item?.value)?.toString()}
                  renderItem={({item, index}) => (
                    <TouchableOpacity
                      activeOpacity={0.8}
                      style={styles.optionItem}
                      onPress={() => handleSelect(item)}>
                      {item.label && (
                        <Text style={styles.optionText}>{item.label}</Text>
                      )}
                      {isShift && (
                        <Text style={styles.optionText}>{item.shift_name}</Text>
                      )}
                      {isDepartment && (
                        <Text style={styles.optionText}>{item.dep_name}</Text>
                      )}

                      {index !== data.length - 1 && (
                        <View
                          style={{
                            borderBottomWidth: 0.5,
                            borderBottomColor: '#ccc',
                            paddingTop: hp(1),
                          }}
                        />
                      )}
                    </TouchableOpacity>
                  )}
                />
                {data?.length === 0 && (
                  <View
                    style={{justifyContent: 'center', alignItems: 'center'}}>
                    <Text
                      style={{
                        color: COLORS.black,
                        fontFamily: 'Poppins-SemiBold',
                        fontSize: textFonts.sm.fontSize,
                      }}>
                      NO Data Here
                    </Text>
                  </View>
                )}
              </View>
            </TouchableWithoutFeedback>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  dropdownButton: {
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    padding: 12,
    borderRadius: 8,
    backgroundColor: '#fff',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  buttonText: {
    color: '#333',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.4)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    backgroundColor: '#fff',
    width: '90%',
    borderRadius: 10,
    paddingVertical: 10,
    maxHeight: '70%',
  },
  optionItem: {
    paddingVertical: hp(0.8),
    paddingHorizontal: 12,
  },
  optionText: {
    fontSize: textFonts.sm.fontSize,
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
  },
  showTitle: {
    color: COLORS.subTitle,
    fontSize: textFonts.md.fontSize,
    fontFamily: 'Poppins-SemiBold',
    paddingLeft: hp(1.5),
    paddingBottom: hp(1),
  },
});

export default SelectCustomDropdown;
