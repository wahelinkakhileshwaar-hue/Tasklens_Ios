import React, {useState} from 'react';
import {View, TouchableOpacity, Text, StyleSheet, Animated} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import {useNavigation} from '@react-navigation/native';

const FloatingActions = ({}) => {
  const [open, setOpen] = useState(false);
  const navigation = useNavigation();
  return (
    <View style={styles.container}>
      {open && (
        <>
          <View style={[styles.actionRow, {bottom: hp(17),right:hp(2)}]}>
            <Text style={styles.label}>Camera</Text>
            <TouchableOpacity
              style={styles.smallFab}
              onPress={() =>
                navigation.navigate('AddContactViaScan', {isScanImage: true})
              }>
              <Icon name="photo-camera" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={[styles.actionRow, {bottom: hp(9)}]}>
            <Text style={styles.label}>Gallery</Text>
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('AddContactViaScan', {isScanImage: false})
              }
              style={[styles.smallFab, {backgroundColor: '#7C4DFF'}]}>
              <Icon name="image" size={24} color="#fff" />
            </TouchableOpacity>
          </View>

          <View style={[styles.actionRow, {bottom: hp(24), right: hp(6)}]}>
            <Text style={styles.label}>Create Contact</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate('AddContact')}
              style={[styles.smallFab, {backgroundColor: '#7C4DFF'}]}>
              <Icon name="person-add" size={24} color="#fff" />
            </TouchableOpacity>
          </View>
        </>
      )}

      <TouchableOpacity style={styles.mainFab} onPress={() => setOpen(!open)}>
        <Icon name={open ? 'close' : 'add'} size={30} color="#fff" />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    right: 20,
    bottom: 30,
  },

  actionRow: {
    position: 'absolute',
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
  },

  label: {
    backgroundColor: '#fff',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 50,
    marginRight: 10,
    elevation: 4,
    fontFamily: 'Poppins-SemiBold',
    fontSize: 10,
    color: '#000',
  },

  smallFab: {
    width: 58,
    height: 58,
    borderRadius: 28,
    backgroundColor: '#FF4081',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 6,
  },

  mainFab: {
    width: 65,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#2196F3',
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 8,
  },
});

export default FloatingActions;
