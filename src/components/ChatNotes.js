import React, { useState, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Image,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  Platform,
  Modal,
  Dimensions,
  TouchableWithoutFeedback,
  ActivityIndicator,
  Keyboard,
  RefreshControl,
  KeyboardAvoidingView,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Entypo from 'react-native-vector-icons/Entypo';
import { COLORS } from '../utilities/Colors';
import { textFonts } from '../utilities/TypoGraphy';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { Image as Compressor } from 'react-native-compressor';
import ErrorMessage from './Custom/ErrorMessage';
import Share from 'react-native-share';
import { BaseURLAdmin } from '../config';
import axios from 'axios';
import { useAppSelector } from '../store/store';
import { useNavigation } from '@react-navigation/native';
import { useQuery } from '@tanstack/react-query';
import useErrorHandler from '../hooks/useErrorHandler';
import { useMutation } from '@tanstack/react-query';
import { apiCallAdmin } from '../utilities/Helpers';
import Loader from './Custom/Loader';
import moment from 'moment';
import { NoData } from './Custom/NoData';
import Toast from 'react-native-toast-message';

const { width, height } = Dimensions.get('window');

const ChatNotes = ({ userDetails, userStatus }) => {
  const navigation = useNavigation();
  const isFocused = useNavigation();
  const [refreshing, setRefreshing] = useState(false);
  const wait = timeout => {
    return new Promise(resolve => setTimeout(resolve, timeout));
  };
  const onRefresh = useCallback(() => {
    setRefreshing(true);
    refetch();
    wait(2000).then(() => setRefreshing(false));
  }, []);
  const [newNote, setNewNote] = useState('');
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const CompanyId = useAppSelector(state => state.auth.authData?.company_id);
  const [errors, setErrors] = useState('');
  const [showImage, setShowImage] = useState('');

  const sendToWhatsApp = async (text = '') => {
    try {
      const shareOptions = {
        title: 'Send Message',
        message: text,
        social: Share.Social.WHATSAPP,
      };
      await Share.shareSingle(shareOptions);
    } catch (error) {
      Toast.show({
        type: 'error',
        text1: 'Unable to open WhatsApp.',
      });
    }
  };

  const handleSubmit = async () => {
    if (userStatus === 'I') return;
    if (!newNote.trim()) {
      setErrors('Note is mandatory');
      return;
    }
    setErrors('');
    chatNotesMutate({});
  };

  const { isPending: isChatNotes, mutate: chatNotesMutate } = useMutation({
    mutationFn: ({}) =>
      apiCallAdmin(
        '/notes',
        {
          id: userDetails?.id,
          text: newNote,
        },
        token,
      ),
    onSuccess: res => {
      setNewNote('');
      refetch();
    },
    onError: error => {
      let errMsg = '';
      if (error.response && error.response.data) {
        errMsg = error.response.data.message || 'Something went wrong!';
      } else {
        errMsg = error.message || 'Network Error!';
      }
      Toast.show({
        type: 'error',
        text1: `${errMsg}`,
      });
    },
  });

  const fetchNotesData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/noteList?id=${userDetails?.id}`,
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
    data: notesData,
  } = useQuery({
    queryKey: ['notesData'],
    queryFn: fetchNotesData,
    gcTime: 0,
  });

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const renderItem = ({ item }) => {
    return (
      <View style={styles.messageContainer}>
        <View style={styles.headerRow}>
          <View
            style={{ flexDirection: 'row', alignItems: 'center', gap: hp(1) }}
          >
            <View style={styles.avatar(item.name)}>
              <Text style={styles.avatarText}>{item.name[0]}</Text>
            </View>
            <View style={styles.nameTimeRow}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.adminTag}>
                {item.isAdmin === 1
                  ? 'Admin'
                  : item.isAdmin === 0
                  ? 'Employee'
                  : ''}
              </Text>
            </View>
          </View>
          <View style={{ gap: hp(1), alignItems: 'center' }}>
            <Text style={styles.time}>
              {moment(item.sent_at).format('HH:mm A')}
            </Text>
            <TouchableOpacity
              activeOpacity={0.9}
              onPress={() => sendToWhatsApp(item.message)}
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: hp(1),
                marginLeft: 'auto',
              }}
            >
              <Icon
                name="whatsapp"
                size={18}
                color="#25D366"
                style={styles.whatsappIcon}
              />
            </TouchableOpacity>
          </View>
        </View>
        <Text style={styles.messageText}>{item.message}</Text>
      </View>
    );
  };
  return (
    <View style={styles.container}>
        {isPending && <Loader isLoading={isPending} />}

        {!isPending && notesData?.data?.length === 0 ? (
          <View style={{ marginTop: hp(2) }}>
            <NoData
              title={'Notes Not Found'}
              subTitle={'Here Notes Not History'}
            />
          </View>
        ) : null}

        {!isPending && notesData?.data?.length !== 0 && (
          // <View style={{flex:1}}>
          <FlatList
            data={notesData?.data}
            renderItem={renderItem}
            keyExtractor={item => item.id}
            contentContainerStyle={{ padding: 10 }}
            keyboardShouldPersistTaps="handled"
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[COLORS.primaryColor]}
              />
            }
          />
          // </View>
        )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? '90' : undefined}
        style={{ flex: 1 }}
      >
       <View
          style={{
            borderTopColor: '#ccc',
            borderTopWidth: 1,
            gap: hp(1.5),
            paddingHorizontal: hp(1.5),
            paddingVertical: hp(1.5),
            backgroundColor: '#f5f5f5',
            position:'absolute',
            bottom:2,
            left:0,
            right:0,
            paddingBottom: hp(2),
            flexDirection:'row',
            alignItems:'center',
          }}
        >
            <TextInput
              placeholder="Save a note..."
              placeholderTextColor={COLORS.placeHolderColor}
              style={styles.input}
              value={newNote}
              onChangeText={setNewNote}
              // autoFocus={true}
            />
           {error && <ErrorMessage message={errors} />}
            <TouchableOpacity
              activeOpacity={0.7}
              disabled={isChatNotes}
              onPress={() => {
                handleSubmit();
              }}
              style={styles.sendIcon}
            >
              {isChatNotes ? (
                <ActivityIndicator size={'small'} color={COLORS.white} />
              ) : (
                <Icon name="send" size={22} color="white" />
              )}
            </TouchableOpacity>
      </View>
      </KeyboardAvoidingView>

    </View>
  );
};
export default ChatNotes;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  messageContainer: {
    backgroundColor: '#fdfdfd',
    borderRadius: 8,
    padding: 10,
    marginBottom: 5,
    gap: hp(1.5),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  avatar: name => ({
    width: 40,
    height: 40,
    borderRadius: 50,
    backgroundColor: '#189cce',
    alignItems: 'center',
    justifyContent: 'center',
  }),
  avatarText: {
    color: '#fff',
    fontSize: textFonts.sm.fontSize,
    fontFamily: 'Poppins-Medium',
  },
  name: {
    fontFamily: 'Poppins-Medium',
    fontSize: textFonts.xs.fontSize,
  },
  adminTag: {
    color: '#00796B',
    fontSize: 12,
    fontFamily: 'Poppins-Medium',
  },
  time: {
    fontSize: 12,
    color: '#777',
  },
  whatsappIcon: {
    marginRight: 8,
  },
  editIcon: {
    marginRight: 4,
  },
  messageText: {
    fontSize: 13,
    color: '#595959',
    fontFamily: 'Poppins-Medium',
  },
  messageImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  input: {
    flex: 1,
    backgroundColor: '#fff',
    borderRadius: 20,
    paddingHorizontal: 12,
    marginRight: 8,
    height: hp(6),
  },
  previewImage: {
    width: 80,
    height: 80,
    borderRadius: 8,
    alignSelf: 'flex-start',
  },
  sendIcon: {
    backgroundColor: COLORS.primaryColor,
    padding: 13,
    borderRadius: hp(3),
  },
  modalBackground: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.8)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  fullImage: { width, height, resizeMode: 'contain' },
});
