import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapView, {
  PROVIDER_GOOGLE,
  Marker,
  Polyline,
  Callout,
} from 'react-native-maps';
import { NoData } from './Custom/NoData';
import moment from 'moment';

const LiveLocationMap = ({ pathData = [], isEmpInfo, isEmp }) => {
  const mapRef = useRef(null);
  const sortedPath = pathData.map(p => ({
    latitude: parseFloat(p.lat ?? p.latitude),
    longitude: parseFloat(p.lng ?? p.longitude),
    datetime: moment(p.datetime, 'YYYY-MM-DD hh:mm A').toDate(),
  }));
  // .sort((a, b) => a.datetime - b.datetime);

  // console.log('Sorted Path Before Sorting:', pathData?.datetime);

  const cleanedPath = sortedPath.filter((point, index, arr) => {
    if (index === 0) return true;
    const prev = arr[index - 1];
    return (
      point.latitude !== prev.latitude || point.longitude !== prev.longitude
    );
  });

  function distanceMeters(p1, p2) {
    const R = 6371000;
    const dLat = ((p2.latitude - p1.latitude) * Math.PI) / 180;
    const dLon = ((p2.longitude - p1.longitude) * Math.PI) / 180;
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos((p1.latitude * Math.PI) / 180) *
        Math.cos((p2.latitude * Math.PI) / 180) *
        Math.sin(dLon / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  const filteredPath = cleanedPath.filter((point, index, arr) => {
    if (index === 0) return true;
    return distanceMeters(point, arr[index - 1]) > 1;
  });

  const filteredVisitPath = pathData.filter(
    item => item.type === 'Contact' || item.type === 'Lead',
  );

  // Convert lat/lng to numbers and sort by datetime
  // const sortedPath = pathData
  // .map(p => ({
  //   latitude: parseFloat(p.lat),
  //   longitude: parseFloat(p.lng),
  //   datetime: p.datetime,
  // }))
  // .filter((point, index, self) =>
  //   index === 0 || point.latitude !== self[index - 1].latitude || point.longitude !== self[index - 1].longitude
  // );

  const currentLocation = sortedPath[sortedPath.length - 1];

  const getMapCenter = () => {
    if (currentLocation) {
      return {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.005,
        longitudeDelta: 0.005,
      };
    } else if (sortedPath.length > 0) {
      return {
        latitude: sortedPath[0].latitude,
        longitude: sortedPath[0].longitude,
        latitudeDelta: 0.05,
        longitudeDelta: 0.05,
      };
    } else {
      return {
        latitude: 28.6139,
        longitude: 77.209,
        latitudeDelta: 0.2,
        longitudeDelta: 0.2,
      };
    }
  };

  // useEffect(() => {
  //   if (mapRef.current && sortedPath.length > 0) {
  //     const center = getMapCenter();
  //     setTimeout(() => {
  //       mapRef.current.animateToRegion(center, 1000);
  //     }, 500);
  //   }
  // }, [pathData]);

  useEffect(() => {
    try {
      if (!mapRef.current || !sortedPath || sortedPath.length === 0) return;
      const center = getMapCenter();
      const timeout = setTimeout(() => {
        if (
          mapRef.current &&
          typeof mapRef.current.animateToRegion === 'function'
        ) {
          mapRef.current.animateToRegion(center, 1000);
        }
      }, 800);
      return () => clearTimeout(timeout);
    } catch (error) {
      console.warn('Map animation skipped:', error?.message);
    }
  }, [sortedPath]);

  if (!pathData || pathData.length === 0) {
    return (
      <View
        style={{
          justifyContent: 'center',
          alignItems: 'center',
          marginTop: 20,
        }}
      >
        <NoData
          title="No Location Here"
          subTitle="No location data available yet."
        />
      </View>
    );
  }

  return (
    <View
      style={[
        styles.mapContainer,
        { height: isEmpInfo ? '60%' : isEmp ? '100%' : '60%' },
      ]}
    >
      <MapView
        ref={mapRef}
        // provider={PROVIDER_GOOGLE}
        style={StyleSheet.absoluteFillObject}
        showsUserLocation={true}
        initialRegion={getMapCenter()}
      >
        {sortedPath.length > 1 && (
          <Polyline
            coordinates={filteredPath}
            strokeColor="#0e11fb"
            strokeWidth={3}
          />
        )}

        {filteredVisitPath.map((item, index) => (
          <Marker
            key={index}
            coordinate={{
              latitude: item.latitude,
              longitude: item.longitude,
              timestamp: item.timestamp,
            }}
            pinColor="#D611AF"
          >
            <Callout>
              <View style={{ width: 200 }}>
                <Text>Lat: {item.latitude}</Text>
                <Text>Long: {item.longitude}</Text>
                <Text>Time: {item.datetime}</Text>
                <Text>Name: {item.name ? item.name : 'Customer Check In'}</Text>
              </View>
            </Callout>
          </Marker>
        ))}

        {sortedPath.length > 0 && (
          <Marker
            coordinate={sortedPath[0]}
            title="Start Location"
            description={`Start: ${moment(
              sortedPath[0].datetime,
              'YYYY-MM-DD HH:mm:ss',
            ).format('HH:mm A')}`}
            pinColor="green"
          />
        )}

        {sortedPath.length > 1 && (
          <Marker
            coordinate={sortedPath[sortedPath.length - 1]}
            title="End Location"
            description={`End: ${moment(
              sortedPath[sortedPath.length - 1].datetime,
              'YYYY-MM-DD HH:mm:ss',
            ).format('HH:mm A')}`}
            pinColor="red"
          />
        )}
      </MapView>
    </View>
  );
};

const styles = StyleSheet.create({
  mapContainer: {
    width: '100%',
    height: '60%',
  },
});

export default LiveLocationMap;
