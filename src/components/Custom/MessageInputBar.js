import React, { useState } from 'react';
import {
  View,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  PermissionsAndroid,
  Platform,
  Text,
  Image,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import EmojiSelector from 'react-native-emoji-selector';
import { launchImageLibrary } from 'react-native-image-picker';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';

const MessageInputBar = ({ onSend, onImagePicked }) => {
  const [message, setMessage] = useState('');
  const [showEmoji, setShowEmoji] = useState(false);
  const [imageUri, setImageUri] = useState(null);
  const [showImageModal, setShowImageModal] = useState(false);

  // Pick Image
  const handlePickImage = async () => {
    const result = await launchImageLibrary({ mediaType: 'photo' });
    if (!result.didCancel && result.assets?.length > 0) {
      setImageUri(result.assets[0].uri);
      setShowImageModal(true);
    }
  };

  const cancelImageSelection = () => {
    setImageUri(null);
    setShowImageModal(false);
  };

  const sendImage = () => {
    onImagePicked({ uri: imageUri, caption: message });
    setImageUri(null);
    setShowImageModal(false);
    setMessage('');
  };

  const toggleEmoji = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      setShowEmoji(prev => !prev);
    }, 100);
  };

  const handleSend = () => {
    if (message.trim()) {
      onSend(message);
      setMessage('');
    }
  };

  return (
    <View style={{ backgroundColor: '#fff',    paddingHorizontal: hp(1.5),
    paddingVertical: hp(1.5), }}>
      {showImageModal && (
        <View style={styles.modalContent}>
          <TouchableOpacity
            onPress={cancelImageSelection}
            style={styles.closeButton}
          >
            <Icon name="close" size={16} color="#fff" />
          </TouchableOpacity>
          <Image source={{ uri: imageUri }} style={styles.imagePreview} />
        </View>
      )}

      <View style={[styles.row, { paddingTop: showImageModal && 0 }]}>
        <View style={styles.inputContainer}>
          <TextInput
            placeholder="Type a message..."
            value={message}
            placeholderTextColor={COLORS.subTitle}
            onChangeText={text => setMessage(text)}
            onFocus={() => setShowEmoji(false)}
            style={styles.input}
          />
        </View>

        {message.trim().length === 0 && !showImageModal ? (
          <View style={styles.iconRow}>
            <TouchableOpacity onPress={handlePickImage}>
              <Icon
                name="paperclip"
                size={25}
                color={COLORS.primaryColor}
                style={styles.icon}
              />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleEmoji}>
              <Icon
                name="emoticon-outline"
                size={25}
                color={COLORS.primaryColor}
                style={styles.icon}
              />
            </TouchableOpacity>
          </View>
        ) : showImageModal ? (
          <TouchableOpacity onPress={sendImage} style={styles.sendButton}>
            <Icon name="send" size={22} color="#fff" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity onPress={handleSend} style={styles.sendButton}>
            <Icon name="send" size={22} color="#fff" />
          </TouchableOpacity>
        )}
      </View>

      {showEmoji && (
        <View style={{ height: 300 }}>
          <EmojiSelector
            onEmojiSelected={emoji => setMessage(prev => prev + emoji)}
            showSearchBar={false}
            showTabs={true}
            columns={8}
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    padding: 10,
    backgroundColor: '#fff',
    alignItems: 'center',
  },
  inputContainer: {
    flex: 1,
    backgroundColor: '#f3f3f3',
    borderRadius: 24,
    paddingHorizontal: 15,
    paddingVertical: 4,
    borderColor: '#ccc',
    borderWidth: 1,
    marginRight: 8,
  },
  input: {
    fontSize: 13,
    color: 'black',
    height: hp(5),
  },
  recordingBox: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff0f0',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderColor: 'red',
    borderWidth: 1,
    marginRight: 8,
  },
  recordingTime: {
    fontSize: 14,
    marginLeft: 10,
    color: 'red',
    fontWeight: 'bold',
  },
  iconRow: { flexDirection: 'row', alignItems: 'center' },
  icon: { marginLeft: 8 },
  sendButton: {
    backgroundColor: COLORS.primaryColor,
    height: 45,
    width: 45,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 100,
    marginLeft: 8,
  },
  modalContent: {
    paddingVertical: 10,
    paddingTop: 20,
    backgroundColor: '#fff',
  },
  closeButton: {
    position: 'absolute',
    top: 8,
    left: 80,
    backgroundColor: 'red',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  imagePreview: {
    width: 90,
    height: 90,
    resizeMode: 'contain',
    borderRadius: 15,
  },
});

export default MessageInputBar;
