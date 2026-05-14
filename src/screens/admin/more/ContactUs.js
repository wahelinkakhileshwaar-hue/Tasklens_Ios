// TalkToUsScreen.js
import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
  KeyboardAvoidingView
} from 'react-native';
import { COLORS } from '../../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { useAppSelector } from '../../../store/store';
import { useMutation } from '@tanstack/react-query';
import { apiCallAdmin } from '../../../utilities/Helpers';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import Feather from 'react-native-vector-icons/Feather';
import CheckBox from 'react-native-check-box';
import Toast from 'react-native-toast-message';

const ContactUs = () => {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    employees: '',
    features: [],
  });
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [callingCode, setCallingCode] = useState('91');

  const featuresList = [
    { label: 'Attendance & Leave', value: 'attendance' },
    { label: 'Location Tracking', value: 'location_tracking' },
    { label: 'Task Management', value: 'task' },
    { label: 'Track KMs & Meetings (CRM Lite)', value: 'track_meetings' },
  ];

  const toggleFeature = feature => {
    setForm(prev => {
      const exists = prev.features.includes(feature);
      return {
        ...prev,
        features: exists
          ? prev.features.filter(f => f !== feature)
          : [...prev.features, feature],
      };
    });
  };

  const { isPending: isAddContactUs, mutate: ContactUsMutate } = useMutation({
    mutationFn: ({}) =>
      apiCallAdmin(
        '/contactUs',
        {
          name: form?.name,
          phone: form?.phone,
          employees: form?.employees,
          features: form?.features,
        },
        token,
      ),
    onSuccess: res => {
      navigation.goBack();
      Toast.show({
        type: 'success',
        text1: `${res?.data?.message}`,
      });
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

  const handleSubmit = () => {
    if (!form.name || !form.phone) {
      Toast.show({
        type: 'error',
        text1: 'Please fill all required fields',
      });
      return;
    }
    ContactUsMutate({});
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Contact us'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <TouchableOpacity
        activeOpacity={0.9}
        onPress={() => {
          Linking.canOpenURL(`tel:${9041818149}`).then(supported => {
            if (supported) {
              Linking.openURL(`tel:${9041818149}`);
            } else {
              console.warn('Phone call not supported on this device');
            }
          });
        }}
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          position: 'absolute',
          right: 10,
          top: hp(8),
          gap: 4,
        }}
      >
        <Feather name="phone-call" size={16} color={COLORS.white} />
        <Text style={{ fontFamily: 'Poppins-Medium', color: COLORS.white }}>
          9041818149
        </Text>
      </TouchableOpacity>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ padding: 16 }}
        >
          <Text style={styles.label}>Your Name *</Text>
          <TextInput
            style={styles.input}
            placeholderTextColor={COLORS.subTitle}
            placeholder="Enter your name"
            value={form.name}
            onChangeText={text => setForm({ ...form, name: text })}
          />

          <Text style={styles.label}>Your Phone Number *</Text>
          <View style={styles.phoneContainer}>
            <View style={styles.countryCode}>
              <Text>+{callingCode}</Text>
            </View>
            <TextInput
              style={styles.phoneInput}
              placeholder="Enter phone number"
              placeholderTextColor={COLORS.subTitle}
              keyboardType="phone-pad"
              value={form.phone}
              onChangeText={text => setForm({ ...form, phone: text })}
              maxLength={10}
            />
          </View>

          <Text style={styles.label}>Number of Employees</Text>
          <TextInput
            style={styles.input}
            placeholder="Enter number"
            placeholderTextColor={COLORS.subTitle}
            keyboardType="numeric"
            value={form.employees}
            onChangeText={text => setForm({ ...form, employees: text })}
          />

          <Text style={styles.label}>What features are you interested in?</Text>
          {featuresList.map((feature, index) => (
            <View key={index} style={styles.checkboxRow}>
              <CheckBox
                isChecked={form.features.includes(feature.value)}
                onClick={() => toggleFeature(feature.value)}
                checkBoxColor={COLORS.primaryColor}
                keyboardShouldPersistTaps="handled"
                style={{ marginHorizontal: hp(1), marginVertical: hp(0.5) }}
              />

              <Text style={styles.checkboxText}>{feature.label}</Text>
            </View>
          ))}
        </ScrollView>
        <TouchableOpacity
          activeOpacity={0.9}
          style={styles.button}
          onPress={handleSubmit}
        >
          {isAddContactUs ? (
            <ActivityIndicator size={'small'} color={COLORS.white} />
          ) : (
            <Text style={styles.buttonText}>Get Callback</Text>
          )}
        </TouchableOpacity>
      </KeyboardAvoidingView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  label: {
    fontSize: 14,
    marginBottom: 6,
    color: '#333',
    fontFamily: 'Poppins-Medium',
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
  },
  phoneContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 16,
  },
  countryCode: {
    paddingHorizontal: 12,
    borderRightWidth: 1,
    borderRightColor: '#ddd',
    justifyContent: 'center',
    alignItems: 'center',
  },
  phoneInput: {
    flex: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    fontFamily: 'Poppins-Light',
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  checkboxText: {
    fontSize: 14,
    color: '#333',
  },
  button: {
    backgroundColor: COLORS.primaryColor,
    paddingVertical: 16,
    borderRadius: hp(3),
    alignItems: 'center',
    marginHorizontal: hp(1.5),
    marginVertical: hp(3),
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
    fontSize: 16,
  },
});

export default ContactUs;
