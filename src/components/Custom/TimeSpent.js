import React, {useEffect, useState} from 'react';
import {Text} from 'react-native';
import moment from 'moment';

const TimeSpent = ({punchIn}) => {
  const [duration, setDuration] = useState('');

  useEffect(() => {
    if (!punchIn) return;

    const updateDuration = () => {
      const now = moment();
      const start = moment(punchIn);
      const diff = moment.duration(now.diff(start));

      const hours = String(Math.floor(diff.asHours())).padStart(2, '0');
      const minutes = String(diff.minutes()).padStart(2, '0');
      // const seconds = String(diff.seconds()).padStart(2, '0');

      setDuration(`${hours} : ${minutes}`);
    };

    updateDuration(); 
    const interval = setInterval(updateDuration, 1000); // update every second

    return () => clearInterval(interval);
  }, [punchIn]);

  return (
    <Text
      style={{fontSize: 13, color: '#696969', fontFamily: 'Poppins-SemiBold'}}>
      Visit Duration:{' '}
      <Text style={{fontSize: 13, color: 'gray', fontFamily: 'Poppins-Medium'}}>
        {duration}
      </Text>
    </Text>
  );
};

export default TimeSpent;
