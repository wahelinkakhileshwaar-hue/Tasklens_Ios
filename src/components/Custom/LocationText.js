import React, {useEffect, useState} from 'react';
import {Text, View} from 'react-native';
import Entypo from 'react-native-vector-icons/Entypo';
import {COLORS} from '../../utilities/Colors';

// 🔥 Cache
const geoCache = new Map();

// 🔥 Queue
const queue = [];
let isProcessing = false;

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));

const processQueue = async () => {
  if (isProcessing) return;
  isProcessing = true;

  while (queue.length > 0) {
    const job = queue.shift();
    if (job) {
      await job();
      await delay(1000);
    }
  }

  isProcessing = false;
};

// 🔥 Reverse Geocode
const reverseGeocode = (lat, lng) => {
  const key = `${parseFloat(lat).toFixed(5)},${parseFloat(lng).toFixed(5)}`;

  if (geoCache.has(key)) {
    return Promise.resolve(geoCache.get(key));
  }

  return new Promise(resolve => {
    queue.push(async () => {
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=json`,
          {
            headers: {
              'User-Agent': 'my-react-native-app', // 🔥 REQUIRED
              Accept: 'application/json',
            },
          },
        );

        const text = await res.text();

        // 🔥 DEBUG (important)
        if (!text.startsWith('{')) {
          resolve('Location unavailable');
          return;
        }

        const data = JSON.parse(text);

        const name = data.display_name || 'Unknown location';

        geoCache.set(key, name);
        resolve(name);
      } catch (e) {
        resolve('Location unavailable');
      }
    });

    processQueue();
  });
};

// ✅ Component
const LocationText = ({lat, lng, style, city, state}) => {
  const [name, setName] = useState('');

  useEffect(() => {
    let cancelled = false;

    const fetchLocation = async () => {
      // 🔥 If lat/lng available → use API
      if (lat && lng) {
        const result = await reverseGeocode(lat, lng);
        if (!cancelled) setName(result);
      }
      // 🔥 Fallback (city/state from backend)
      else if (city || state) {
        const fallback = [city, state, 'India'].filter(Boolean).join(', ');
        setName(fallback);
      } else {
        setName('Unknown location');
      }
    };

    fetchLocation();

    return () => {
      cancelled = true;
    };
  }, [lat, lng, city, state]);

  return (
    <View style={{flexDirection: 'row', alignItems: 'center',gap:5}}>
      <Entypo name="location" size={13} color={COLORS.subTitle} />
      <Text style={style}>{name || 'Loading...'}</Text>
    </View>
  );
};

export default LocationText;
