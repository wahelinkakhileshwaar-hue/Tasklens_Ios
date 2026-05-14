import React, { useState, memo } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  TouchableWithoutFeedback,
  TextInput,
} from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import { COLORS } from '../utilities/Colors';
import { textFonts } from '../utilities/TypoGraphy';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useNavigation } from '@react-navigation/native';

const CustomSelectCompanyDropdown = ({
  data,
  selectedValue,
  onSelect,
  placeholder,
  onSearch,
  onEndReached,
  loading,
  search,
  isEmployee,
}) => {
  const navigation = useNavigation();
  const [visible, setVisible] = useState(false);
  const handleSelect = item => {
    onSelect(item);
    setVisible(false);
  };

  const renderFooter = () => {
    if (!loading) return null;
    return (
      <View style={{ paddingVertical: 10, alignItems: 'center' }}>
        <Text style={{ color: COLORS.subTitle, fontSize: 12 }}>
          Loading more...
        </Text>
      </View>
    );
  };

  const RenderItem = React.memo(({ item, index, isEmployee, handleSelect }) => (
    <TouchableOpacity
      // key={item.id}
      activeOpacity={0.8}
      style={styles.optionItem}
      onPress={() => handleSelect(item)}
    >
      <Text style={styles.optionText}>{item?.name}</Text>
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
  ));

  return (
    <>
      <TouchableOpacity
        activeOpacity={0.6}
        style={{
          borderBottomColor: '#2F86A8',
          borderBottomWidth: 0.5,
          color: '#2F86A8',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          paddingVertical: hp(1.5),
        }}
        onPress={() => setVisible(true)}
      >
        <Text
          style={[
            styles.buttonText,
            {
              color: '#2F86A8',
              fontSize: textFonts.sm.fontSize,
              fontFamily: 'Poppons-Medium',
            },
          ]}
        >
          {selectedValue
            ? data.find(item => item?.id === selectedValue.id)?.name ||
              selectedValue?.name
            : placeholder}
        </Text>
        <TouchableOpacity activeOpacity={0.6} onPress={() => setVisible(true)}>
          <Entypo color={'#2F86A8'} size={20} name="chevron-down" />
        </TouchableOpacity>
      </TouchableOpacity>

      <Modal
        transparent
        animationType="fade"
        visible={visible}
        onRequestClose={() => setVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setVisible(false)}>
          <View style={styles.modalBackground}>
            <TouchableWithoutFeedback>
              <View style={styles.modalContainer}>
                <View
                  style={{
                    flexDirection: 'row',
                    // alignItems: 'center',
                    justifyContent: 'space-between',
                  }}
                >
                  <Text style={styles.showTitle}>{'Company List'}</Text>
                  <TouchableOpacity
                    onPress={() => {
                      navigation.replace('AddCompanyLeads', {
                        companyName: search,
                      });
                      setVisible(false);
                    }}
                    style={{ marginRight: hp(1.5) }}
                  >
                    <Text
                      style={{
                        color: COLORS.primaryColor,
                        fontFamily: 'Poppins-SemiBold',
                        fontSize: textFonts.sm.fontSize,
                      }}
                    >
                      + Add
                    </Text>
                  </TouchableOpacity>
                </View>

                <TextInput
                  placeholder="Search..."
                  placeholderTextColor="#888"
                  value={search}
                  onChangeText={onSearch}
                  style={styles.searchInput}
                />
                <FlatList
                  data={data}
                  keyExtractor={item => item?.id?.toString()}
                  renderItem={({ item, index }) => (
                    <RenderItem
                      item={item}
                      index={index}
                      isEmployee={isEmployee}
                      handleSelect={handleSelect}
                    />
                  )}
                  onEndReached={onEndReached}
                  onEndReachedThreshold={0.5}
                  ListFooterComponent={renderFooter}
                />
                {data?.length === 0 && (
                  <TouchableOpacity
                    onPress={() => {
                      navigation.replace('AddCompanyLeads', {
                        companyName: search,
                      });
                      setVisible(false);
                    }}
                    style={{ justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text
                      style={{
                        color: COLORS.black,
                        fontFamily: 'Poppins-SemiBold',
                        fontSize: textFonts.sm.fontSize,
                      }}
                    >
                      + Add Company
                    </Text>
                  </TouchableOpacity>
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
    borderWidth: 0.5,
    borderColor: COLORS.subTitle,
    padding: 11,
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
    width: '95%',
    borderRadius: 10,
    paddingVertical: 10,
    maxHeight: '80%',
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
  searchInput: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 6,
    marginHorizontal: 10,
    marginBottom: 10,
    paddingHorizontal: 10,
    paddingVertical: 12,
    color: '#000',
    fontSize: 14,
  },
});

export default CustomSelectCompanyDropdown;
