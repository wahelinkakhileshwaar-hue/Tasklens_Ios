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
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';

const CustomSelectDropdown = ({
  data,
  selectedValue,
  onSelect,
  placeholder,
  isShift,
  isDepartment,
  onSearch,
  onEndReached,
  loading,
  search,
  isEmployee,
  isAdminTask,
  setSelectedValue,
  isReports,
  isAddProduct,
  isProductFor,
  isTeamAdminTask,
  isEmployeeAssign,
  isAdminEmpShow,
  isReportTo,
}) => {
  const [visible, setVisible] = useState(false);
  const handleSelect = item => {
    onSelect(item);
    setVisible(false);
  };
  
  const duplicateItems = data.filter(
  (item, index, arr) =>
    arr.findIndex(x => x.id === item.id) !== index
);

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
      <Text style={styles.optionText}>
        {isEmployee || isEmployeeAssign
          ? item?.emp_name
          : isProductFor
          ? item?.product_desc
          : item?.name}
      </Text>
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
        style={[
          styles.dropdownButton,
          {
            borderWidth: isTeamAdminTask
              ? 0
              : isProductFor
              ? 1
              : isAddProduct
              ? 0.3
              : isEmployee && isReports
              ? 1.5
              : isEmployee && isAdminTask
              ? 0
              : isEmployee
              ? 1
              : 0.5,
            borderRadius: isTeamAdminTask
              ? 50
              : isEmployee && isReports
              ? 8
              : isEmployee
              ? 5
              : 8,
            paddingVertical: isEmployee && 9,
            gap: isAdminTask ? hp(1) : 0,
            paddingHorizontal: isAdminTask && hp(0.2),
            backgroundColor: isTeamAdminTask
              ? '#F0F0F0'
              : isAdminTask
              ? ''
              : '#fff',
            paddingVertical: isReports && hp(1.5),
            // paddingVertical: isTeamAdminTask && hp(1),
          },
        ]}
        onPress={() => setVisible(true)}
      >
        <Text style={styles.buttonText}>
          <Text
            style={[
              styles.buttonText,
              {
                color:
                  isAdminTask || isAdminEmpShow
                    ? COLORS.white
                    : selectedValue
                    ? COLORS.black
                    : COLORS.subTitle,
              },
            ]}
          >
            {selectedValue
              ? isReportTo
                ? data.find(item => item?.id === selectedValue?.id)?.emp_name ||
                  selectedValue?.name
                : isAdminEmpShow
                ? data.find(item => item?.id === selectedValue?.id)?.emp_name ||
                  selectedValue?.name
                : isEmployee
                ? data.find(item => item?.id === selectedValue)?.emp_name ||
                  selectedValue?.name
                : isEmployeeAssign
                ? data.find(item => item?.id === selectedValue?.id)?.emp_name ||
                  selectedValue?.name
                : isAddProduct
                ? data.find(item => item?.id === selectedValue?.id)?.name ||
                  selectedValue?.name
                : isProductFor
                ? data.find(item => item?.id === selectedValue?.id)
                    ?.product_desc || selectedValue?.product_desc
                : data.find(item => item?.id === selectedValue?.id)?.name ||
                  selectedValue?.name
              : placeholder}
          </Text>
        </Text>
        <TouchableOpacity activeOpacity={0.6} onPress={() => setVisible(true)}>
          <Entypo
            color={isAdminTask ? '#fff' : '#000'}
            size={20}
            name="chevron-down"
          />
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
                <Text style={styles.showTitle}>{placeholder}</Text>
                <TextInput
                  placeholder="Search..."
                  placeholderTextColor="#888"
                  value={search}
                  onChangeText={onSearch}
                  style={styles.searchInput}
                />
                {(isAdminTask || isReports) && (
                  <Text
                    onPress={() => {
                      setVisible(false);
                      isAdminTask ? setSelectedValue(null) : onSelect(null);
                    }}
                    style={{
                      marginHorizontal: hp(1.5),
                      paddingVertical: hp(1),
                      fontFamily: 'Poppins-SemiBold',
                      backgroundColor: '#EDEDED',
                      paddingHorizontal: hp(1),
                      borderRadius: hp(1),
                      elevation: 1,
                    }}
                  >
                    Clear Filter
                  </Text>
                )}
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
                  <View
                    style={{ justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text
                      style={{
                        color: COLORS.black,
                        fontFamily: 'Poppins-SemiBold',
                        fontSize: textFonts.sm.fontSize,
                      }}
                    >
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

export default CustomSelectDropdown;
