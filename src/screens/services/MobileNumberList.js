import React, { useEffect, useState } from 'react';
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
import Contacts from 'react-native-contacts';
import { COLORS } from '../../utilities/Colors';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';

const MobileNumberList = ({ navigation, route }) => {
  const isEmployee = route?.params?.isEmployee;
  const [contacts, setContacts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filteredContacts, setFilteredContacts] = useState([]);

  useEffect(() => {
    requestContactsPermission();
  }, []);

  const requestContactsPermission = async () => {
    try {
      if (Platform.OS === 'ios') {
        let permission;
        try {
          permission = await Contacts.checkPermission();
        } catch (error) {}
        if (permission === 'undefined') {
          const newPermission = await Contacts.requestPermission();
          if (newPermission === 'authorized') {
            await loadContacts();
          } else {
            Alert.alert(
              'Permission Denied',
              'You must allow contact access to use this feature.',
            );
          }
        } else if (permission === 'authorized') {
          await loadContacts();
        } else {
          Alert.alert(
            'Permission Denied',
            'You have denied access. Please enable it in Settings.',
          );
        }
      } else {
        // Android
        const granted = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
          {
            title: 'Contacts Permission',
            message: 'This app would like to access your contacts.',
            buttonPositive: 'Allow',
          },
        );

        if (granted === PermissionsAndroid.RESULTS.GRANTED) {
          await loadContacts();
        } else {
          Alert.alert('Permission Denied', 'Contacts access was denied.');
        }
      }
    } catch (err) {
      // Fallback: try loading contacts once — getAll may still fail if not allowed
      try {
        await loadContacts();
      } catch (e) {}
    }
  };

  const loadContacts = () => {
    return Contacts.getAll()
      .then(contactsList => {
        // Normalize and guard
        const safeList = Array.isArray(contactsList) ? contactsList : [];
        setContacts(safeList);
        setFilteredContacts(safeList);
      })
      .catch(error => {
        setContacts([]);
        setFilteredContacts([]);
        throw error;
      });
  };

  const onSelectNumber = (contactName, number, email) => {
    if (route.params?.onNumberSelected) {
      route.params.onNumberSelected({ contactName, number, email });
    }
    if (isEmployee) {
      navigation.replace('AddEmployee', { contactName, number, email });
    } else {
      navigation.replace('AddContact', { contactName, number, email });
    }
  };

  const handleSearch = text => {
    setSearchQuery(text);

    if (text.trim() === '') {
      setFilteredContacts(contacts);
    } else {
      const filtered = contacts.filter(contact => {
        const name = (
          contact.displayName ||
          `${contact.givenName || ''} ${contact.familyName || ''}`
        ).toLowerCase();
        const needle = text.toLowerCase();
        const phoneMatch = Array.isArray(contact.phoneNumbers)
          ? contact.phoneNumbers.some(num => {
              const number = (num.number || '').replace(/\s/g, '');
              return number.includes(text.replace(/\s/g, ''));
            })
          : false;

        return name.includes(needle) || phoneMatch;
      });
      setFilteredContacts(filtered);
    }
  };

  const renderItem = ({ item }) => {
    return (
      <View style={styles.contactItem}>
        <Text style={styles.nameText}>
          {item.displayName ||
            `${item.givenName || ''} ${item.familyName || ''}`}
        </Text>

        {Array.isArray(item.phoneNumbers) &&
          item.phoneNumbers.map((num, index) => {
            const number = num?.number || '';
            return (
              <TouchableOpacity
                key={`p-${index}`}
                onPress={() =>
                  onSelectNumber(
                    item.displayName || `${item.givenName || ''}`,
                    number,
                    Array.isArray(item.emailAddresses) &&
                      item.emailAddresses.length > 0
                      ? item.emailAddresses[0].email
                      : '',
                  )
                }
              >
                <Text style={styles.numberText}>{number}</Text>
              </TouchableOpacity>
            );
          })}

        {Array.isArray(item.emailAddresses) &&
          item.emailAddresses.map((email, index) => (
            <TouchableOpacity
              key={`e-${index}`}
              onPress={() =>
                onSelectNumber(
                  item.displayName || `${item.givenName || ''}`,
                  email.email,
                  Array.isArray(item.phoneNumbers) &&
                    item.phoneNumbers.length > 0
                    ? item.phoneNumbers[0].number
                    : '',
                )
              }
            >
              <Text style={styles.numberText}>{email.email}</Text>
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
        keyExtractor={(item, index) =>
          item.recordID ?? `${item.displayName ?? 'contact'}-${index}`
        }
        renderItem={renderItem}
        contentContainerStyle={{ padding: 12 }}
        ListEmptyComponent={() => (
          <View style={{ padding: 16, alignItems: 'center' }}>
            <Text style={{ color: COLORS.black }}>No contacts found.</Text>
            <Text
              style={{ color: COLORS.black, marginTop: 6, textAlign: 'center' }}
            >
              Make sure you've granted Contacts permission (Settings {'>'} App{' '}
              {'>'} Permissions) or that your device/simulator has saved
              contacts.
            </Text>
          </View>
        )}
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
