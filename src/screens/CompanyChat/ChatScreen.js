import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  Image,
  PermissionsAndroid,
  Platform,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  Alert,
  Linking,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
  KeyboardAvoidingView,
} from 'react-native';
import LinearGradient from 'react-native-linear-gradient';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Ionicons from 'react-native-vector-icons/Ionicons';
import MaterialIcons from 'react-native-vector-icons/MaterialIcons';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import ChatHeader from '../../components/Custom/ChatHeader';
import MessageInputBar from '../../components/Custom/MessageInputBar';
import io from 'socket.io-client';
import { COLORS } from '../../utilities/Colors';
import { textFonts } from '../../utilities/TypoGraphy';
import { useAppSelector } from '../../store/store';
import { BaseURLAdmin } from '../../config';
import { useQuery } from '@tanstack/react-query';
import { useInfiniteQuery } from '@tanstack/react-query';
import useErrorHandler from '../../hooks/useErrorHandler';
import axios from 'axios';
import Loader from '../../components/Custom/Loader';
import Icon from 'react-native-vector-icons/FontAwesome';
import { Image as Compressor } from 'react-native-compressor';
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get('window');

const ChatScreen = ({ route }) => {
  const userInfo = route?.params?.item;
  const toId = useAppSelector(state => state.auth.authData);
  const activeTab = route?.params?.activeTab;
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [messages, setMessages] = useState([]);
  const socketRef = useRef(null);
  const flatListRef = useRef(null);
  const [isOpenImage, setIsOpenImage] = useState(false);
  const [showImage, setShowImage] = useState('');

  useEffect(() => {
    socketRef.current = io('https://field.tasklens.in', {
      transports: ['websocket'],
      reconnection: true,
      forceNew: false,
    });

    socketRef.current.on('connect', () => {
      console.log('SOCKET CONNECTED:', socketRef.current.id);

      socketRef.current.emit('register', toId?.userId);

      console.log('REGISTER SENT:', toId?.userId);
    });

    socketRef.current.on('receive_message', msg => {
      console.log('MESSAGE RECEIVED:', msg);

      setMessages(prev => {
        const exists = prev.some(
          item => item.messageId === msg.messageId,
        );

        if (exists) {
          return prev;
        }

        return [...prev, msg];
      });
    });

    socketRef.current.on('message_deleted', ({messageId}) => {
      setMessages(prev =>
        prev.filter(msg => msg.messageId !== messageId),
      );
    });

    socketRef.current.on('disconnect', reason => {
      console.log('SOCKET DISCONNECTED:', reason);
    });

    socketRef.current.on('connect_error', err => {
      console.log('SOCKET ERROR:', err);
    });

    return () => {
      if (socketRef.current) {
        socketRef.current.off('connect');
        socketRef.current.off('receive_message');
        socketRef.current.off('message_deleted');
        socketRef.current.off('disconnect');
        socketRef.current.off('connect_error');

        socketRef.current.disconnect();
      }
    };
  }, [toId?.userId]);

  const generateMessageId = () =>
    Math.floor(Math.random() * 1e11)
      .toString()
      .padStart(11, '0');

  const sendMessage = text => {
    if (!text || text.trim() === '') return;
    const newMessage = {
      messageId: generateMessageId(),
      id: toId?.userId,
      touserId: userInfo?.id || '',
      company_id: toId?.company_id,
      text,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      topic_id: userInfo?.topic_id || '',
    };
    setMessages(prev => [...prev, newMessage]);
    socketRef.current?.emit('send_message', newMessage);
  };

  const uploadImage = async uri => {
    try {
      const formData = new FormData();
      formData.append('file', {
        uri,
        type: 'image/jpeg', // adjust if needed
        name: `chat_${Date.now()}.jpg`,
      });
      const response = await axios.post(
        `https://field.tasklens.in/upload`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data',
            authorization: 'Bearer ' + (token || ''),
          },
        },
      );
      const data = response?.data;
      if (data?.fileUrl) {
        return data.fileUrl;
      } else {
        throw new Error('Upload failed');
      }
    } catch (err) {
      Toast.show({
        type: 'error',
        text1: 'Image upload failed',
      });
      return null;
    }
  };

  const sendImage = async ({ uri, caption }) => {
    const tempId = generateMessageId();
    const newMessage = {
      messageId: tempId,
      id: toId?.userId,
      touserId: userInfo?.id || '',
      image: uri,
      caption,
      time: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      topic_id: userInfo?.topic_id || '',
      company_id: toId?.company_id,
    };
    setMessages(prev => [...prev, newMessage]);
    try {
      // const compressedUri = await Compressor.compress(uri, {
      //   compressionMethod: 'manual',
      //   maxWidth: 1000,
      //   quality: 0.8,
      //   checkOrientation: false,
      // });
      // console.log(compressedUri, 'compatresdUri');
      const httpUrl = await uploadImage(uri);
      if (!httpUrl) throw new Error('Upload failed');
      setMessages(prev =>
        prev.map(msg =>
          msg.messageId === tempId
            ? { ...msg, image: httpUrl, uploading: false }
            : msg,
        ),
      );
      socketRef.current?.emit('send_message', {
        ...newMessage,
        image: httpUrl,
      });
    } catch (error) {
      setMessages(prev =>
        prev.map(msg =>
          msg.messageId === tempId
            ? { ...msg, uploading: false, failed: true }
            : msg,
        ),
      );
      Toast.show({
        type: 'error',
        text1: 'Image upload failed',
      });
    }
  };

  const handleDeleteMessage = messageId => {
    Alert.alert(
      'Delete Message',
      'Are you sure you want to delete this message?',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            setMessages(prev =>
              prev.filter(msg => msg.messageId !== messageId),
            );
            // If you also want to notify the server
            socketRef.current?.emit('delete_message', { messageId });
          },
        },
      ],
    );
  };

  useEffect(() => {
    socketRef.current?.on('message_deleted', ({ messageId }) => {
      setMessages(prev => prev.filter(msg => msg.messageId !== messageId));
    });
    socketRef.current?.on('delete_error', ({ messageId, error }) => {
      Alert.alert('Delete Failed', error);
    });
    return () => {
      socketRef.current?.off('message_deleted');
      socketRef.current?.off('delete_error');
    };
  }, []);

  const renderMessage = ({ item }) => {
    const senderId = item.msg_from ?? item.id;
    const isSent = senderId === toId?.userId;
    return (
      <TouchableOpacity
        activeOpacity={0.9}
        onLongPress={() => handleDeleteMessage(item.messageId)}
        style={[styles.messageRow, {}]}
      >
        <LinearGradient
          colors={isSent ? ['#3a7bd5', '#3a3ed5'] : ['#fff', '#fff']}
          style={[
            styles.sent,
            {
              marginLeft: isSent && 'auto',
              marginRight: !isSent && 'auto',
            },
          ]}
        >
          <View style={[styles.messageBubble, {}]}>
            {!item.image && item.text && (
              <Text style={[styles.msgText, !isSent && { color: '#000' }]}>
                {item.text}
              </Text>
            )}
            {item.image && (
              <TouchableOpacity
                activeOpacity={0.9}
                onPress={() => {
                  setShowImage(item.image);
                  setIsOpenImage(true);
                }}
              >
                <Image source={{ uri: item.image }} style={styles.imageMsg} />
                <Text style={[styles.msgText, !isSent && { color: '#000' }]}>
                  {item.text}
                </Text>
              </TouchableOpacity>
            )}
            <View style={styles.meta}>
              <Text
                style={[
                  styles.timeText,
                  {
                    color: !isSent ? 'red' : 'white',
                    fontFamily: 'Poppins-Medium',
                  },
                ]}
              >
                {item.time}
              </Text>
              {item.seen === 1 ? (
                <Ionicons
                  name="checkmark-done-outline"
                  size={16}
                  color={'#2B8AFC'}
                />
              ) : (
                <Ionicons name="checkmark" size={16} color={'#fff'} />
              )}
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  const fetchChatData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/internalChat?id=${toId?.userId}&touserId=${userInfo?.id}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: 'Bearer ' + token || '',
        },
      },
    );
    return response.data;
  };
  const {
    isPending,
    isRefetching,
    isError,
    error,
    refetch,
    data: chatData,
  } = useQuery({
    queryKey: ['chatData'],
    queryFn: fetchChatData,
    gcTime: 0,
    enabled: true, // run once on mount
    staleTime: Infinity, // never refetch automatically
    refetchOnWindowFocus: false, // prevent refetch on focus
    refetchOnReconnect: false,
  });

  useEffect(() => {
    if (chatData?.data) {
      setMessages(chatData.data);
    }
  }, [chatData]);

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  useEffect(() => {
    if (messages.length > 0) {
      flatListRef.current?.scrollToEnd({ animated: true });
    }
  }, [messages]);

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      keyboardVerticalOffset={0}
    >
      <View style={styles.container}>
        <ChatHeader
          onBack={() => navigation.goBack()}
          name={activeTab === 'Topics' ? userInfo?.title : userInfo}
          onCall={() => {
            if (activeTab === 'Employees' || activeTab === 'Chats') {
              if (userInfo?.mobile) {
                Linking.openURL(`tel:${userInfo.mobile}`);
              } else {
                Toast.show({
                  type: 'error',
                  text1: 'Mobile number not available',
                });
              }
            }
          }}
        />

        {isPending && <Loader isLoading={isPending} />}

        {!isPending && (
          <FlatList
            ref={flatListRef}
            data={messages}
            keyExtractor={item => item.messageId}
            renderItem={renderMessage}
            showsVerticalScrollIndicator={true}
            contentContainerStyle={{ padding: 10 }}
          />
        )}

        <MessageInputBar onSend={sendMessage} onImagePicked={sendImage} />

        <Modal visible={isOpenImage} transparent animationType="fade">
          <TouchableWithoutFeedback onPress={() => setIsOpenImage(false)}>
            <View style={styles.modalBackground}>
              <TouchableOpacity
                style={{ position: 'absolute', top: hp(8), right: hp(2) }}
                onPress={() => setModalVisible(false)}
              >
                <Icon name="times" size={28} color="white" />
              </TouchableOpacity>
              <Image source={{ uri: showImage }} style={styles.fullImage} />
            </View>
          </TouchableWithoutFeedback>
        </Modal>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#EDEDED' },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  avatarText: { color: '#fff', fontWeight: 'bold' },
  messageRow: { marginVertical: 4 },
  sent: {
    borderRadius: 10,
    paddingHorizontal: 5,
  },
  messageBubble: { padding: 4 },
  msgText: { color: 'white' },
  imageMsg: { width: 200, height: 150, borderRadius: 8, marginVertical: 4 },
  audioBubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#3a7bd5',
    padding: 8,
    borderRadius: 8,
    marginTop: 4,
  },
  meta: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 },
  timeText: { fontSize: 10, color: 'white' },
  inviteContainer: {
    backgroundColor: '#FCFCFC',
    marginHorizontal: hp(2.5),
    padding: hp(2),
    marginVertical: hp(2.5),
    borderRadius: hp(1),
    justifyContent: 'center',
    alignItems: 'center',
    rowGap: hp(0.8),
  },
  groupContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: hp(4),
    backgroundColor: '#EBEBEB',
    height: hp(6),
    width: hp(6),
  },
  flexContainer: { flexDirection: 'row', alignItems: 'center', gap: hp(1) },
  flexButtonContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(2),
    marginTop: hp(0.5),
  },
  rejectContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: hp(4),
    paddingHorizontal: hp(3.5),
    paddingVertical: hp(0.5),
    borderColor: '#C43131',
    backgroundColor: '#FFF0F0',
  },
  acceptContainer: {
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: hp(4),
    paddingHorizontal: hp(3.5),
    paddingVertical: hp(0.5),
    backgroundColor: '#EDFFF4',
    borderColor: '#167537',
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: { width, height, resizeMode: 'contain' },
});

export default ChatScreen;
