import React, {useEffect, useState} from 'react';
import {TouchableOpacity, StyleSheet} from 'react-native';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import {start, stop, subscribe} from 'react-native-rn-voicekit';
import {requestMicPermission} from '../../utilities/Helpers';

const VoiceInputButton = ({
  value = '',
  onChangeText,
  language = 'en-US',
  style,
  iconColor = '#7A7979',
  iconSize = 20,
  color,
}) => {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
  const unsubscribe = subscribe({
    onSpeechStart: () => {
      setIsListening(true);
    },

    onSpeechEnd: () => {
      setIsListening(false);
    },

    onSpeechError: error => {
      setIsListening(false);
    },

    // While speaking
  onSpeechPartialResults: results => {
  if (results?.length) {
    const text = results.join(' ');
    setTranscript(text);
    onChangeText?.(text);
  }
},

    // Final result
    onSpeechResults: results => {
      if (results?.length) {
        const spokenText = results.join(' ');
        setTranscript(spokenText);

        // const newText = value
        //   ? `${value} ${spokenText}`
        //   : spokenText;

        // onChangeText?.(newText);
      }
    },
  });

  return () => unsubscribe?.();
}, [value, onChangeText]);

  const toggleListening = async () => {
    try {
      const granted = await requestMicPermission();

      if (!granted) {
        return;
      }

      if (isListening) {
        await stop();
      } else {
        await start(language);
      }
    } catch (e) {
      // console.log('Voice Exception:', e);
    }
  };

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      style={[styles.voiceButton, style]}
      onPress={toggleListening}>
      <MaterialIcons
        name="keyboard-voice"
        size={iconSize}
        color={isListening ? 'red' : (color || iconColor)}
      />
    </TouchableOpacity>
  );
};

export default VoiceInputButton;

const styles = StyleSheet.create({
  voiceButton: {
    position: 'absolute',
    right: 1,
    top: 25,
    padding: 8,
    backgroundColor: '#FAFAFA',
    borderRightTopRadius: 20,
    borderRadius: 5,
  },
});