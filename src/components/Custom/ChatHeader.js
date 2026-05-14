// ChatHeader.js

import React, {useState, useEffect} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import Icon from 'react-native-vector-icons/Ionicons';

import {COLORS} from '../../utilities/Colors';
import Entypo from 'react-native-vector-icons/Entypo';
import {heightPercentageToDP as hp} from 'react-native-responsive-screen';
import FontAwesome from 'react-native-vector-icons/FontAwesome';

const {width, height} = Dimensions.get('window');

export default function ChatHeader({
  onBack,
  onCall,
  onVideoCall,
  onInfo,
  name,
  time,
}) {
  const [isOpenImage, setIsOpenImage] = useState(false);
  return (
    <View>
    <View  style={styles.header}>
      <TouchableOpacity onPress={onBack}>
        <Entypo name="chevron-small-left" size={30} color={COLORS.white} />
      </TouchableOpacity>

      <View style={styles.userInfo}>
        {name.profile_picture ? (
          <TouchableOpacity
            activeOpacity={0.9}
            onPress={() => {
              setIsOpenImage(true);
            }}
            style={{
              height: 50,
              width: 50,
              borderRadius: 50,
              justifyContent: 'center',
              alignItems: 'center',
              marginRight: 10,
            }}>
            <Image
              source={{uri: name.profile_picture}}
              style={[styles.avatar, {resizeMode: 'cover'}]}
            />
          </TouchableOpacity>
        ) : (
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{name?.emp_name.charAt(0)}</Text>
          </View>
        )}

        <View>
          <Text style={styles.username}>{name?.emp_name}</Text>
          <Text style={styles.status}>{time}</Text>
        </View>
      </View>

      <View style={styles.icons}>
        <TouchableOpacity onPress={onCall}>
          <Icon name="call" size={22} color="#fff" style={styles.icon} />
        </TouchableOpacity>
        {/* <TouchableOpacity onPress={onVideoCall}>
          <Icon name="videocam" size={22} color="#fff" style={styles.icon} />
        </TouchableOpacity> */}
        <TouchableOpacity onPress={onInfo}>
          <Icon
            name="information-circle"
            size={22}
            color="#fff"
            style={styles.icon}
          />
        </TouchableOpacity>
      </View>

      <Modal visible={isOpenImage} transparent animationType="fade">
        <TouchableWithoutFeedback onPress={() => setIsOpenImage(false)}>
          <View style={styles.modalBackground}>
            <TouchableOpacity
              style={{position: 'absolute', top: hp(7), right: 10}}
              onPress={() => setModalVisible(false)}>
              <FontAwesome name="times" size={28} color="white" />
            </TouchableOpacity>
            <Image
              source={{uri: name?.profile_picture}}
              style={styles.fullImage}
            />
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    height: hp(14),
    borderBottomRightRadius: hp(0.8),
    borderBottomLeftRadius: hp(0.8),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#3a3ed5',
    paddingTop:hp(3)
  },
  userInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginLeft: 5,
  },
  avatar: {
    width: 50,
    height: 50,
    borderRadius: 100,
    backgroundColor: '#6ea8fe',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  avatarText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  username: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  status: {
    color: '#dcdfff',
    fontSize: 12,
  },
  icons: {
    flexDirection: 'row',
  },
  icon: {
    marginHorizontal: 5,
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: {width, height, resizeMode: 'contain'},
});
