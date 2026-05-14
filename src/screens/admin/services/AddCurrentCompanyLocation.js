import React, { useState, useEffect, useRef } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { COLORS } from '../../../utilities/Colors';
import MapView, { Marker } from 'react-native-maps';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import Geolocation from '@react-native-community/geolocation';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useNavigation } from '@react-navigation/native';

const AddCurrentCompanyLocation = ({
  initialLocation,
  onSave,
  onClose,
  hideCancel = true,
  lat,
  lng,
  isBranch,
}) => {
  const mapRef = useRef(null);
  const [location, setLocation] = useState({
    latitude: isBranch ? (lat ? parseFloat(lat) : 28.6139) : 28.6139,
    longitude: isBranch ? (lng ? parseFloat(lng) : 77.209) : 77.209,
  });
  const onDragEnd = e => {
    const { latitude, longitude } = e.nativeEvent.coordinate;
    setLocation({
      latitude,
      longitude,
    });
  };

  const getCurrentLocation = () => {
    Geolocation.getCurrentPosition(
      position => {
        const { latitude, longitude } = position.coords;

        const newLocation = {
          latitude,
          longitude,
        };

        // Update marker
        setLocation(newLocation);

        // Move map camera smoothly
        mapRef.current?.animateToRegion(
          {
            latitude,
            longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          },
          1000, // animation duration
        );
      },
      error => {
        // console.log(error);
        Alert.alert('Error', 'Unable to fetch current location');
      },
      {
        enableHighAccuracy: true,
        timeout: 15000,
        maximumAge: 10000,
      },
    );
  };

  return (
    <View style={styles.conatiner}>
      <View style={styles.mapContainer}>
        <MapView
          ref={mapRef}
          style={styles.map}
          initialRegion={{
            latitude: location.latitude,
            longitude: location.longitude,
            latitudeDelta: 0.01,
            longitudeDelta: 0.01,
          }}
        >
          <Marker
            draggable
            coordinate={location}
            onDragEnd={onDragEnd}
            title={isBranch ? 'Branch Location' : 'Company Location'}
          />
        </MapView>
        <View style={styles.bottomBox}>
          <Text
            style={{
              fontSize: 12,
              color: '#777',
              textAlign: 'center',
              marginBottom: 6,
            }}
          >
            Tap and hold the pin, then move it to update the location
          </Text>
          <Text style={styles.locationText}>
            Lat: {location?.latitude?.toFixed(6)} • Lng:{' '}
            {location?.longitude?.toFixed(6)}
          </Text>
          <TouchableOpacity
            activeOpacity={0.9}
            style={styles.saveBtn}
            onPress={() => {
              onSave(location);
              onClose();
            }}
          >
            <Text style={styles.saveText}>Save Location</Text>
          </TouchableOpacity>
        </View>
      </View>
      <TouchableOpacity
        style={styles.currentLocationBtn}
        onPress={getCurrentLocation}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name={'my-location'}
          size={24}
          color={COLORS.primaryColor}
        />
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.arrowBack}
        onPress={() => {
          onClose();
        }}
        activeOpacity={0.8}
      >
        <MaterialIcons
          name={'keyboard-arrow-left'}
          size={24}
          color={COLORS.primaryColor}
        />
      </TouchableOpacity>
    </View>
  );
};
const styles = StyleSheet.create({
  conatiner: {
    flex: 1,
    backgroundColor: COLORS.white,
  },
  mapContainer: {
    flex: 1,
  },

  map: {
    flex: 1,
  },

  bottomBox: {
    padding: 15,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderColor: '#ddd',
  },

  locationText: {
    fontFamily: 'Poppins-Medium',
    fontSize: 13,
    color: '#333',
    textAlign: 'center',
    marginBottom: 12,
  },

  saveBtn: {
    marginTop: 4,
    backgroundColor: COLORS.primaryColor,
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },

  saveText: {
    color: '#fff',
    fontSize: 13,
    fontFamily: 'Poppins-SemiBold',
  },
  orderContainer: {
    paddingHorizontal: hp(1.5),
  },

  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  currentLocationBtn: {
    position: 'absolute',
    right: 15,
    top: 50,
    backgroundColor: COLORS.white,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
  arrowBack: {
    position: 'absolute',
    left: 15,
    top: 50,
    backgroundColor: COLORS.white,
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 2,
  },
});
export default AddCurrentCompanyLocation;
