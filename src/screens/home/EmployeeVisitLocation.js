import React, { useRef } from 'react';
import { View, StyleSheet, Image } from 'react-native';
import MapView, { PROVIDER_GOOGLE, Marker } from 'react-native-maps';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp} from 'react-native-responsive-screen';
import { visitIterationBody } from 'typescript';

const EmployeeVisitLocation = ({ route }) => {
  const mapRef = useRef(null);
  const visitData = route?.params?.visitData || {};
  const sub_type = visitData?.sub_type;

  const checkInPoint = visitData.checkin_lat
    ? {
        latitude: parseFloat(visitData.checkin_lat),
        longitude: parseFloat(visitData.checkin_lng),
        datetime: visitData.punch_in,
      }
    : null;

  const checkOutPoint = visitData.checkout_lat
    ? {
        latitude: parseFloat(visitData.checkout_lat),
        longitude: parseFloat(visitData.checkout_lng),
        datetime: visitData.punch_out,
      }
    : null;

  const getMapCenter = () => {
    if (checkInPoint) {
      return {
        latitude: checkInPoint.latitude,
        longitude: checkInPoint.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
    if (checkOutPoint) {
      return {
        latitude: checkOutPoint.latitude,
        longitude: checkOutPoint.longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    }
    return {
      latitude: 20.5937,
      longitude: 78.9629,
      latitudeDelta: 10,
      longitudeDelta: 10,
    };
  };

  return (
    <View style={{ flex: 1 }}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Visit Location'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <View style={{ flex: 1 }}>
        <MapView
          ref={mapRef}
          // provider={PROVIDER_GOOGLE}

          style={StyleSheet.absoluteFillObject}
          showsUserLocation={true}
          initialRegion={getMapCenter()}
        >
          {/* ✅ Show only Check-In marker */}
          {checkInPoint && (
            <Marker
              coordinate={{
                latitude: checkInPoint.latitude,
                longitude: checkInPoint.longitude,
              }}
              title="Check-In"
              description={checkInPoint.datetime}
              pinColor="green"
            />
          )}

          {checkOutPoint && (
            <Marker
              coordinate={{
                latitude: checkOutPoint.latitude,
                longitude: checkOutPoint.longitude,
              }}
              title="Check-Out"
              description={checkOutPoint.datetime}
              pinColor="red"
            />
          )}

          {/* {(checkInPoint && sub_type === 'End') && (
            <Marker
              coordinate={{
                latitude: checkInPoint.latitude,
                longitude: checkInPoint.longitude,
              }}
              title="Check-Out"
              description={checkInPoint.datetime}
              pinColor="green"
            />
          )} */}
        </MapView>
      </View>
      {visitData?.image && (
        <Image
          source={{ uri: visitData?.image }}
          resizeMode="contain"
          style={{height:'45%', width:'100%',backgroundColor:'#6d966c'}}
        />
      )}
    </View>
  );
};

export default EmployeeVisitLocation;
