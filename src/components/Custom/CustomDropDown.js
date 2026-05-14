import React, {useRef, useEffect, useState} from 'react';
import {
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Text,
  InteractionManager,
    View,
} from 'react-native';
import {Dropdown} from 'react-native-element-dropdown';
import MaterialCommunityIcons from 'react-native-vector-icons/MaterialCommunityIcons';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {BaseURL} from '../../config';
import {useIsFetching, useQuery} from '@tanstack/react-query';
import {useAppSelector} from '../../store/store';
import useErrorHandler from '../../hooks/useErrorHandler';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import {COLORS} from '../../utilities/Colors';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';

const CustomDropDown = ({
  data = [],
  setData,
  value,
  onChange,
  labelField = 'label',
  valueField = 'value',
  placeholder = 'Select Option',
  searchPlaceholder = 'Search...',
  act,
  searchText,
  setSearchText,
  page,
  setPage,
  extraParams = {},
  style,
  inputSearchStyle,
  itemTextStyle,
  itemContainerStyle,
  disabled,
  type,
  isEmployee,
}) => {
  const onEndReachedCalledDuringMomentum = useRef(false);
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const dropdownRef = useRef(null);

  const fetchListData = async () => {
    let url = `${BaseURL}/${act}?search=${searchText.trim()}`;
    if (act !== 'find-lead-for') {
      url += `&page=${page}`;
    }
    const response = await axios.get(url, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + (token || ''),
      },
    });

    return response.data;
  };

  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: ListingData,
  } = useQuery({
    queryKey: ['ListingData', act, page, searchText],
    queryFn: fetchListData,
    gcTime: 0,
    enabled: isFocused,
  });
  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (isFocused) {
      refetch();
    }
  }, [isFocused]);

  useEffect(() => {
    if (ListingData?.data) {
      const newData = ListingData?.data;
      if (page > 1) {
        const uniqueData = newData.filter(
          item => !data.some(existing => existing.id === item.id),
        );
        setData(prev => [...prev, ...uniqueData]);
      } else {
        setData(newData);
      }
    }
  }, [ListingData?.data]);

  return (
    <Dropdown
      ref={dropdownRef} 
      mode="modal"
      disable={disabled}
      style={[styles.dropdown, style]}
      containerStyle={{
        backgroundColor: '#fff',
        borderRadius: 10,
        paddingVertical: 10,
        maxHeight: '80%',
          paddingHorizontal:10,
      }}
      placeholderStyle={styles.placeholderStyle}
      selectedTextStyle={styles.selectedTextStyle}
      inputSearchStyle={inputSearchStyle || styles.inputSearchStyle}
      iconStyle={styles.iconStyle}
      itemTextStyle={itemTextStyle || styles.listStyle}
      itemContainerStyle={itemContainerStyle || styles.itemContainerStyle}
      data={data}
      search
      flatListProps={{
        onMomentumScrollBegin: () => {
          onEndReachedCalledDuringMomentum.current = false;
        },
        onEndReached: () => {
          if (!onEndReachedCalledDuringMomentum?.current) {
            setPage(prev => prev + 1);
            onEndReachedCalledDuringMomentum.current = true;
          }
        },
        onEndReachedThreshold: 0.5,
        ListFooterComponent: () => {
          return (
            <>
              {isPending && <ActivityIndicator style={{margin: 10}} />}

              {type === 'contact' && (
                <TouchableOpacity
                  style={{
                    borderRadius: 6,
                    paddingVertical: hp(1),
                    justifyContent: 'center',
                    alignItems: 'center',
                    margin: 10,
                  }}
                  activeOpacity={0.9}
                  onPress={() => {
                    dropdownRef.current?.close()
                    if (isEmployee) {
                      navigation.navigate('AddContact', {
                        contactName: searchText,
                      });
                    } else {
                      navigation.navigate('AddAdminContact', {
                        contactName: searchText,
                      });
                    }
                  }}>
                  <Text
                    style={{
                      color: COLORS.primaryColor,
                      fontFamily: 'Poppins-SemiBold',
                      fontSize: 14,
                    }}>
                    + Add Contact
                  </Text>
                </TouchableOpacity>
              )}
            </>
          );
        },
      }}
      labelField={labelField}
      valueField={valueField}
      placeholder={placeholder}
      searchPlaceholder={searchPlaceholder}
      value={value}
      onFocus={() => {
        setPage(1); // always reset to page 1
        refetch(); // fetch fresh from page 1
      }}
      onChangeText={txt => {
        setSearchText(txt);
        // setPage(1);
        // refetch();
      }}
      onChange={onChange}
      renderRightIcon={() => (
        <MaterialCommunityIcons name="chevron-down" size={25} />
      )}
          renderItem={item => {
        if (type === 'contact') {
          return (
            <TouchableOpacity
              onPress={() => {
                onChange(item); // ✅ Select value
                dropdownRef.current?.close(); // ✅ Close dropdown
              }}
              style={[
                styles.contactItem,
                {
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  paddingHorizontal: hp(1),
                },
              ]}>
              <View>
                <Text style={styles.contactName}>{item.cont_name}</Text>
                <Text style={styles.contactSub}>
                  {item.comp_name || 'No Company'}
                </Text>
              </View>
              <Text style={styles.contactSub}>{item.phone}</Text>
            </TouchableOpacity>
          );
        }
        return <Text style={styles.listStyle}>{item[labelField]}</Text>;
      }}
      renderSelectedItem={item => {
        if (type === 'contact') {
          return (
            <Text style={styles.selectedTextStyle}>
              {item.cont_name} - {item.mobile_no}
            </Text>
          );
        }
        return (
          <TouchableOpacity
            onPress={() => {
              onChange(item); // ✅ Select value
              dropdownRef.current?.close(); // ✅ Close dropdown
            }}>
            <Text style={styles.selectedTextStyle}>{item[labelField]}</Text>
          </TouchableOpacity>
        );
      }}
    />
  );
};

const styles = StyleSheet.create({
  dropdown: {
    paddingVertical: 8,
    borderColor: COLORS.subTitle,
    borderWidth: 1,
    borderRadius: 5,
    paddingHorizontal: 10,
  },
  placeholderStyle: {
    fontSize: 14,
    color: '#999',
  },
  selectedTextStyle: {
    fontSize: 14,
    color: '#000',
  },
  inputSearchStyle: {
    color: COLORS.black,
    borderColor: 'black',
    borderRadius: 6,
  },
  iconStyle: {
    width: 25,
    height: 25,
  },
  listStyle: {
    fontSize: textFonts.sm.fontSize,
    color: COLORS.black,
    fontFamily: 'Poppins-Medium',
    // backgroundColor:'red',
    paddingVertical:10
  },
  itemContainerStyle: {
    borderBottomWidth: 0.5,
    borderBottomColor: 'rgba(0,0,0,0.1)',
    borderRadius: 12,
  },
    contactItem: {
    paddingVertical: 8,
    paddingHorizontal: 5,
  },
  contactName: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.black,
  },
  contactSub: {
    fontSize: 12,
    color: '#666',
    marginTop: 2,
  },
  addBtn: {
    borderRadius: 6,
    paddingVertical: hp(1),
    justifyContent: 'center',
    alignItems: 'center',
    margin: 10,
  },
  addText: {
    color: COLORS.primaryColor,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 14,
  },
});

export default CustomDropDown;
