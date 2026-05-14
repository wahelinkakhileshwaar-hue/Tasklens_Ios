import React, {useEffect, useState} from 'react';
import {
  StyleSheet,
  View,
  Text,
  FlatList,
  TouchableOpacity,
  PermissionsAndroid,
  Platform,
  Alert,
  TextInput,
} from 'react-native';
import Contacts from 'react-native-contacts/src/NativeContacts';
import {COLORS} from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {textFonts} from '../../utilities/TypoGraphy';
import { request, PERMISSIONS, RESULTS } from 'react-native-permissions';

const MobileNumberList = ({navigation, route}) => {
  const [contacts, setContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredContacts, setFilteredContacts] = useState([]);

  useEffect(() => {
    requestContactsPermission();
  }, []);

  const requestContactsPermission = async () => {
  if (Platform.OS === 'ios') {
    const result = await request(PERMISSIONS.IOS.CONTACTS);
    if (result === RESULTS.GRANTED) {
      loadContacts();
    } else {
      Alert.alert('Permission Denied', 'Cannot access contacts without permission.');
    }
  } else {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
      {
        title: 'Contacts Permission',
        message: 'This app would like to access your contacts.',
        buttonPositive: 'Allow',
      },
    );
    if (granted === PermissionsAndroid.RESULTS.GRANTED) {
      loadContacts();
    } else {
      Alert.alert('Permission Denied', 'Cannot access contacts without permission.');
    }
  }
};


  const loadContacts = () => {
    Contacts.getAll()
      .then(contactsList => {
        setContacts(contactsList);
        setFilteredContacts(contactsList);
      })
      .catch(error => {
      });
  };

  const onSelectNumber = (contactName, number, email) => {
    if (route.params?.onNumberSelected) {
      route.params.onNumberSelected({contactName, number, email});
    }
    navigation.replace('AddContact', {contactName, number, email});
  };

  const handleSearch = text => {
    setSearchQuery(text);

    if (text.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(
        contact =>
          (contact.givenName &&
            contact.givenName.toLowerCase().includes(text.toLowerCase())) ||
          contact.phoneNumbers.some(num =>
            num.number.replace(/\s/g, '').includes(text.replace(/\s/g, '')),
          ),
      );
      setFilteredContacts(filtered);
    }
  };

  const renderItem = ({item}) => {
    return (
      <View style={styles.contactItem}>
        <Text style={styles.nameText}>{item.displayName}</Text>
        {item.phoneNumbers.map((num, index) => (
          <TouchableOpacity
            key={index}
            onPress={() =>
              onSelectNumber(
                item.displayName,
                num.number,
                item.emailAddresses.length > 0
                  ? item.emailAddresses[0].email
                  : '',
              )
            }>
            <Text style={styles.numberText}>{num.number}</Text>
            {/* <Text style={styles.numberText}>{item.emailAddresses}</Text> */}
          </TouchableOpacity>
        ))}
        {item.emailAddresses.map((email, index) => (
          <TouchableOpacity
            key={index}
            onPress={() =>
              onSelectNumber(
                item.displayName,
                email.email,
                item.phoneNumbers.length > 0 ? item.phoneNumbers[0].number : '',
                // item.emailAddresses.length > 0 ? item.emailAddresses[0].email : ''
              )
            }>
            <Text style={styles.numberText}>{email.email}</Text>
            {/* <Text style={styles.numberText}>{item.emailAddresses}</Text> */}
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Select Mobile Number'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      <TextInput
        placeholder="Search contact by name or number"
        placeholderTextColor={COLORS.black}
        style={styles.searchInput}
        value={searchQuery}
        onChangeText={handleSearch}
      />

      <FlatList
        data={filteredContacts}
        keyExtractor={item => item.recordID}
        renderItem={renderItem}
        contentContainerStyle={{padding: 12}}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.backgroundColor,
  },
  searchInput: {
    margin: 12,
    backgroundColor: COLORS.white,
    paddingHorizontal: hp(1.5),
    paddingVertical: hp(2),
    borderRadius: hp(1),
    fontSize: textFonts.sm.fontSize,
    color: COLORS.black,
    // elevation: 1,
  },
  contactItem: {
    marginBottom: 12,
    backgroundColor: COLORS.white,
    paddingVertical: hp(1),
    paddingHorizontal: hp(2),
    borderRadius: hp(1),
  },
  nameText: {
    fontSize: textFonts.xs.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  numberText: {
    fontSize: textFonts.xs.fontSize,
    color: COLORS.primaryColor,
    marginTop: 2,
  },
});

export default MobileNumberList;
