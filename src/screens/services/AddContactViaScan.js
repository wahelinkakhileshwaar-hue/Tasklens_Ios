import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Image,
  Modal,
  Alert,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
// import MlkitOcr from 'react-native-mlkit-ocr';
import ImageCropPicker from 'react-native-image-crop-picker';
import { launchImageLibrary } from 'react-native-image-picker';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import Button from '../../components/Custom/Button';
import { useAppSelector } from '../../store/store';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { useInfiniteQuery } from '@tanstack/react-query';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';
import AddCurrentCompanyLocation from '../../screens/admin/services/AddCurrentCompanyLocation';
import axios from 'axios';
import { textFonts } from '../../utilities/TypoGraphy';
import { BaseURL } from '../../config';
import { COLORS } from '../../utilities/Colors';
import ConfirmationModal from '../../components/Custom/ConfirmationModal';
import useCurrentLocation from '../../hooks/useCurrentLocation';
import Toast from 'react-native-toast-message';
import { BaseURLAdmin } from '../../config';
import TextRecognition from '@react-native-ml-kit/text-recognition';
import { designationKeywords, companyKeywords } from '../../utilities/Helpers';
import ImageResizer from '@bam.tech/react-native-image-resizer';

const AddContactViaScan = ({ route }) => {
  const { isScanImage } = route.params || {};
  const [imagePicker, setImagePicker] = useState(null);
  const [loading, setLoading] = useState(false);
  const [contactLoading, setConatctLoading] = useState(false);
  const [cardData, setCardData] = useState(null);
  const [searchCountry, setSearchCountry] = useState('');
  const [search, setSearch] = useState('');
  const isFocused = useIsFocused();
  const navigation = useNavigation();
  const [errors, setErrors] = useState({});
  const [selected, setSelected] = useState('');
  const [modalVisible, setModalVisible] = useState(false);
  const [searchEmployee, setSearchEmployee] = useState('');
  const { coords, getLocation } = useCurrentLocation();
  const [isCheckInLoading, setIsCheckInLoading] = useState(false);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [visibleLocation, setVisibleLocation] = useState(false);
  const [selectedAssign, setSelectedAssign] = useState(null);
  const [form, setForm] = useState({
    lat: '',
    lng: '',
  });
  const accountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );
  const [selectedCountry, setSelectedCountry] = useState({
    id: '101',
    name: 'India',
  });

  const openCameraAndUpload = async () => {
    try {
      const image = await ImageCropPicker.openCamera({
        includeBase64: false,
        cropping: false,

        // Optimization
        compressImageQuality: 0.8, // 50% quality
        compressImageMaxWidth: 1280,
        compressImageMaxHeight: 1280,
        mediaType: 'photo',
      });

      const imagePath = image.path.startsWith('file://')
        ? image.path
        : `file://${image.path}`;
      setImagePicker(imagePath);
      scanCard(imagePath, image.mime);
    } catch (error) {
      // console.log('Camera Error:', error);
    }
  };

  const openGalleryAndUpload = async () => {
    try {
      const image = await ImageCropPicker.openPicker({
        mediaType: 'photo',

        // Optimization
        compressImageQuality: 0.5,
        compressImageMaxWidth: 1280,
        compressImageMaxHeight: 1280,
      });

      const imagePath = image.path.startsWith('file://')
        ? image.path
        : `file://${image.path}`;

      setImagePicker(imagePath);
      scanCard(imagePath, image.mime);
    } catch (error) {
      // console.log('Gallery Error:', error);
    }
  };

  const scanCard = async imageUri => {
    try {
      setLoading(true);

      const rotations = [0, 90, 180, 270];

      let bestText = '';
      let bestResult = null;

      for (const angle of rotations) {
        try {
          let imageToScan = imageUri;

          if (angle !== 0) {
            const rotatedImage = await ImageResizer.createResizedImage(
              imageUri,
              1280,
              1280,
              'JPEG',
              90,
              angle,
            );

            imageToScan = rotatedImage.uri;
          }

          const result = await TextRecognition.recognize(imageToScan);

          console.log(
            `OCR Angle ${angle}:`,
            result?.text?.length || 0,
            'characters',
          );

          if (result?.text && result.text.length > bestText.length) {
            bestText = result.text;
            bestResult = result;
          }
        } catch (e) {
          console.log(`Rotation ${angle} failed`, e);
        }
      }

      console.log('BEST OCR RESULT =>', bestResult);

      const extractedData = extractBusinessCardData(bestText);

      setCardData(extractedData);

      const currentCoords = await getLocation(setIsCheckInLoading);

      setForm(prev => ({
        ...prev,
        lat: currentCoords?.latitude?.toString(),
        lng: currentCoords?.longitude?.toString(),
      }));
    } catch (error) {
      console.log('OCR Error => ', error);
    } finally {
      setLoading(false);
    }
  };

const extractBusinessCardData = text => {
  const lines = text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean);

  const normalizedText = text
    .replace(/\s*@\s*/g, '@')
    .replace(/\s*\.\s*/g, '.');

  // ── Helpers defined FIRST (fixes hoisting bug) ──────────────────────────
  const isPhone   = line => /(?:\+?\d[\d\s-]{7,})/.test(line);
  const isEmail   = line => line.includes('@');
  const isWebsite = line => /(www\.|\.com|\.in|\.org|\.net|\.io|\.tech)/i.test(line);

 const isLikelyPersonName = line => {
  const cleaned = cleanName(line);
  if (!cleaned) return false;
  const words = cleaned.split(/\s+/);
  return (
    /^[A-Za-z.\s]+$/.test(cleaned) &&
    words.length >= 1 &&      // allow single names
    words.length <= 4 &&
    cleaned.length >= 3 &&
    !cleaned.includes('@')
  );
};

  // ── Email ────────────────────────────────────────────────────────────────
  const email =
    normalizedText.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i)?.[0] || '';

  // ── Website (added .tech) ────────────────────────────────────────────────
  const website =
    text.match(/(https?:\/\/)?(www\.)?[a-z0-9-]+\.(com|in|net|org|io|co|tech)/i)?.[0] || '';

  const extractMobileNumber = text => {
  const lines = text.split('\n');
  for (const line of lines) {
    // Skip email lines
    if (line.includes('@')) continue;
    const digits = line.replace(/\D/g, '');
    // India number with country code
    if (digits.length >= 12 && digits.startsWith('91')) {
      const mobile = digits.slice(-10);
      if (/^[6-9]\d{9}$/.test(mobile)) {
        return mobile;
      }
    }
    // Direct 10-digit number
    const match = digits.match(/[6-9]\d{9}/);
    if (match) {
      return match[0];
    }
  }
  return '';
};

  // ── Phone ────────────────────────────────────────────────────────────────
  const mobileMatches =
  text.match(/(?:\+?\d{1,3}[\s-]*)?(?:0)?[6-9]\d{9}/g) || [];
  const mobileNumber = extractMobileNumber(text);

  // ── Designation ──────────────────────────────────────────────────────────
  let designation = '';
  for (const line of lines) {
    if (designationKeywords.some(w => line.toLowerCase().includes(w))) {
      designation = line;
      break;
    }
  }

  // ── Contact name ─────────────────────────────────────────────────────────
  const cleanName = line => line.replace(/^[^A-Za-z]+/, '').trim();
  let contactName = '';
  const designationIndex = lines.findIndex(line =>
    designationKeywords.some(w => line.toLowerCase().includes(w))
  );

  if (designationIndex > 0) {
    const candidates = [
      lines[designationIndex - 1],
      lines[designationIndex + 1],
    ].filter(Boolean);
    for (const candidate of candidates) {
      if (
        isLikelyPersonName(candidate) &&
        !isPhone(candidate) && !isEmail(candidate) && !isWebsite(candidate)
      ) {
        contactName = cleanName(candidate);
        break;
      }
    }
  }
  if (!contactName) {
    for (const line of lines) {
      const lower = line.toLowerCase();
      if (
        isLikelyPersonName(line) &&
        !isPhone(line) && !isEmail(line) && !isWebsite(line) &&
        !designationKeywords.some(w => lower.includes(w)) &&
        !companyKeywords.some(w => lower.includes(w))
      ) {
        contactName = cleanName(line);
        break;
      }
    }
  }

  // ── Company name ─────────────────────────────────────────────────────────
  // Key fix: use email domain as the strongest matching signal
  const emailDomain = email
    ? email.split('@')[1]?.split('.')[0]?.toLowerCase()
    : '';

  let companyName = '';
  let highestScore = 0;

  lines.forEach((line, index) => {
    if (isPhone(line) || isEmail(line) || isWebsite(line)) return;
    if (line === contactName || line === designation) return;

    const lower   = line.toLowerCase();
    const cleaned = line.replace(/[™®©]/g, '').trim();

    // Skip plain person names that have no company keywords
    if (isLikelyPersonName(cleaned) &&
        !companyKeywords.some(w => lower.includes(w))) return;

    let score = 0;

    // Company keyword match
    companyKeywords.forEach(w => { if (lower.includes(w)) score += 20; });

    // All-caps line → strong brand signal (e.g. WONDERBOTZ, BLUE CLOUD SOFTECH)
    if (cleaned === cleaned.toUpperCase() && cleaned.length >= 4 && !/\d/.test(cleaned))
      score += 30;

    // Trademark / registered symbol → very strong brand signal (e.g. QualiMatrix™)
    if (/[™®]/.test(line)) score += 25;

    // Email domain appears in this line → strongest signal
    if (emailDomain && lower.replace(/\s/g, '').includes(emailDomain)) score += 35;

    // Early position bonus
    if (index === 0)      score += 10;
    else if (index === 1) score += 5;
    else if (index === 2) score += 3;

    // Penalise address-like content
    if (/\d/.test(line) ||
        /plot|floor|city|nagar|road|layout|hyderabad|telangana/i.test(line))
      score -= 25;

    if (score > highestScore) {
      highestScore = score;
      companyName  = cleaned;
    }
  });

  // Fallback: capitalise email domain if nothing scored
  if (!companyName && emailDomain)
    companyName = emailDomain.charAt(0).toUpperCase() + emailDomain.slice(1);

  // ── Address ──────────────────────────────────────────────────────────────
  const addressLines = lines.filter(line => {
    const lower = line.toLowerCase();
    return (
      line !== contactName && line !== designation && line !== companyName &&
      !isPhone(line) && !isEmail(line) && !isWebsite(line) &&
      !/mobile|phone|email|www/i.test(lower)
    );
  });
  const address = addressLines.join(', ');

  return { contactName, designation, companyName, mobileNumber, email, website, address };
};

  const fetchCountryData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/dropdown/countries?page=${pageParam}&search=${searchCountry}`,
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
    isError: isErrorCountry,
    error: errorCountry,
    refetch: refetchCountryData,
    data: countryData,
    fetchNextPage: fetchNextPageCountry,
    hasNextPage: hasNextPageCountry,
    isFetchingNextPage: isFetchingNextPageCountry,
  } = useInfiniteQuery({
    queryKey: ['countryData', searchCountry],
    queryFn: fetchCountryData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalRecords ?? 0;
      const currentPage = lastPage?.data?.page;
      const pageSize = lastPage?.data?.page_size ?? 25;
      const totalPages = Math.ceil(total / pageSize);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });
  const loadMoreCountry = () => {
    if (hasNextPageCountry && !isFetchingNextPageCountry) {
      fetchNextPageCountry();
    }
  };
  const countryList =
    countryData?.pages?.flatMap(page => page.data.results) || [];

  const fetchCityListData = async ({ pageParam = 1 }) => {
    const response = await axios.get(
      `${BaseURL}/dropdown/cities?page=${pageParam}&search=${search}&country_id=${
        selectedCountry?.id || ''
      }`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );
    return response.data;
  };

  const {
    data,
    isLoading,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    refetch,
  } = useInfiniteQuery({
    queryKey: ['data', search, selectedCountry?.id],
    queryFn: fetchCityListData,
    getNextPageParam: (lastPage, allPages) => {
      const total = lastPage?.data?.totalRecord ?? 0;
      const currentPage = lastPage?.data?.page;
      const pageSize = lastPage?.pageSize ?? 25;
      const totalPages = Math.ceil(total / pageSize);
      return currentPage < totalPages ? currentPage + 1 : undefined;
    },
  });

  useEffect(() => {
    if (isFocused) {
      refetch();
      refetchEmployee();
    }
  }, [isFocused]);

  useEffect(() => {
    if (selectedCountry?.id) {
      refetch();
    }
  }, [selectedCountry?.id]);

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };
  const cityData = data?.pages?.flatMap(page => page.data.results) || [];

  const handleSaveContact = () => {
    const newErrors = {};
    if (!cardData?.contactName?.trim()) {
      newErrors.contactName = 'Name is required';
    }
    if (!cardData?.mobileNumber?.trim()) {
      newErrors.mobileNumber = 'Mobile number is required';
    }
    if (!selectedCountry?.id) {
      newErrors.selectedCountry = 'Please select country';
    }
    if (!selected?.id) {
      newErrors.selected = 'Please select city';
    }
    if (!cardData?.companyName?.trim()) {
      newErrors.companyName = 'Please enter company name';
    }
    if (!cardData?.address?.trim()) {
      newErrors.address = 'Please enter address';
    }
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) {
      return;
    }
    setModalVisible(true);
  };

  const submitContactApi = async () => {
    try {
      setConatctLoading(true);
      const formData = new FormData();
      if (imagePicker) {
        formData.append('file', {
          uri: imagePicker,
          type: 'image/jpeg',
          name: imagePicker || `upload_${Date.now()}.jpg`,
        });
      }
      formData.append('contactName', cardData.contactName || '');
      formData.append('mobileNumber', cardData.mobileNumber || '');
      formData.append('email', cardData.email || '');
      formData.append('companyName', cardData.companyName || '');
      formData.append('address', cardData.address || '');
      formData.append('country_id', selectedCountry?.id || '101');
      if (selectedAssign?.id) {
        formData.append('assigned_to', selectedAssign?.id || null);
      }
      formData.append('website', cardData?.website || null);
      formData.append('city', selected?.id || '');
      formData.append('lat', form?.lat || '');
      formData.append('lng', form?.lng || '');
      const response = await axios.post(`${BaseURL}/scanContact`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`,
        },
      });
      if (response?.data?.status === 'success') {
        setModalVisible(false);
        navigation.goBack();
        Toast.show({
          type: 'success',
          text1: `${response?.data?.message}`,
        });
      }
    } catch (error) {
      // console.log('Error =>', error?.response?.data || error);
      const errorMessage =
        error?.response?.data?.error?.[0] ||
        error?.response?.data?.message ||
        'Something went wrong';
      Toast.show({
        type: 'error',
        text1: errorMessage,
      });
    } finally {
      setConatctLoading(false);
    }
  };

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, searchEmployee, token] = queryKey;
    const response = await axios.get(
      `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${searchEmployee}`,
      {
        headers: {
          'Content-Type': 'application/json',
          authorization: token ? `Bearer ${token}` : '',
        },
      },
    );
    return {
      data: response.data?.data ?? [],
      nextPage: response.data?.data?.length > 0 ? pageParam + 1 : undefined,
    };
  };
  const {
    data: EmployeeList,
    isLoading: isEmployeeLoading,
    isRefetching: isRefetchingmployee,
    fetchNextPage: fetchNextpageEmployee,
    hasNextPage: hasNextPageEmployee,
    isFetchingNextPage: isFetchNextPageEmployee,
    refetch: refetchEmployee,
    isError: isErrorEmployee,
    error: errorEmployee,
  } = useInfiniteQuery({
    queryKey: ['EmployeeList', searchEmployee, token],
    queryFn: fetchEmployeeListData,
    getNextPageParam: lastPage => lastPage.nextPage,
  });

  const loadMores = () => {
    if (hasNextPageEmployee && !isFetchNextPageEmployee) {
      fetchNextpageEmployee();
    }
  };
  const employeeData = EmployeeList?.pages?.flatMap(page => page.data) || [];

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Add Contact via Scan'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.actionContainer}>
          {isScanImage ? (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.cameraButton}
              onPress={openCameraAndUpload}
            >
              {imagePicker ? (
                <Image
                  source={{ uri: imagePicker }}
                  style={{
                    width: hp(20),
                    height: hp(18),
                    borderRadius: 8,
                    resizeMode: 'contain',
                  }}
                />
              ) : (
                <Text style={styles.buttonText}>📷 Scan & Add Contact</Text>
              )}
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              activeOpacity={0.8}
              style={styles.galleryButton}
              onPress={openGalleryAndUpload}
            >
              {imagePicker ? (
                <Image
                  source={{ uri: imagePicker }}
                  style={{
                    width: hp(20),
                    height: hp(18),
                    borderRadius: 8,
                    resizeMode: 'contain',
                  }}
                />
              ) : (
                <Text style={[styles.buttonText, { color: '#10B981' }]}>
                  🖼 Upload From Gallery
                </Text>
              )}
            </TouchableOpacity>
          )}
        </View>

        {loading && (
          <View style={styles.loaderContainer}>
            <ActivityIndicator size="large" color="#026d94" />
            <Text style={styles.loaderText}>Scanning Card...</Text>
          </View>
        )}

        {!loading && cardData && (
          <View style={styles.card}>
            <Text style={styles.title}>Contact Information</Text>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Name</Text>
              <TextInput
                value={cardData.contactName}
                placeholder="Enter name"
                placeholderTextColor="#999"
                style={styles.input}
                keyboardType="default"
                onChangeText={text => {
                  setCardData({ ...cardData, contactName: text });
                }}
              />
              {errors.contactName && (
                <Text style={styles.errorText}>{errors.contactName}</Text>
              )}
            </View>
            <View
              style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}
            >
              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <Text style={styles.label}>Mobile</Text>
                <TextInput
                  value={cardData.mobileNumber}
                  placeholder="Enter mobile number"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  style={styles.input}
                  onChangeText={text => {
                    setCardData({ ...cardData, mobileNumber: text });
                  }}
                />
                {errors.mobileNumber && (
                  <Text style={styles.errorText}>{errors.mobileNumber}</Text>
                )}
              </View>

              <View style={[styles.fieldContainer, { flex: 1 }]}>
                <Text style={styles.label}>Email</Text>
                <TextInput
                  value={cardData.email}
                  placeholder="Enter email"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  style={styles.input}
                  onChangeText={text => {
                    setCardData({ ...cardData, email: text });
                  }}
                />
              </View>
            </View>
            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Company</Text>
              <TextInput
                value={cardData.companyName}
                placeholder="Enter company name"
                placeholderTextColor="#999"
                keyboardType="default"
                style={styles.input}
                onChangeText={text => {
                  setCardData({ ...cardData, companyName: text });
                }}
              />
              {errors.companyName && (
                <Text style={styles.errorText}>{errors.companyName}</Text>
              )}
            </View>

            {(accountType === 'A' || accountType === 'T') && (
              <View style={{ marginBottom: hp(1.2) }}>
                <Text
                  style={{
                    color: 'black',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                    marginBottom: hp(0.5),
                  }}
                >
                  Assign To
                </Text>
                <CustomSelectDropdown
                  data={employeeData}
                  selectedValue={selectedAssign}
                  onSelect={item => setSelectedAssign(item.id)}
                  placeholder="Select Employee"
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearchEmployee}
                  onEndReached={loadMores}
                  loading={isFetchNextPageEmployee}
                  search={searchEmployee}
                  isEmployee={true}
                />
              </View>
            )}
            <View style={{ flexDirection: 'row', gap: 10 }}>
              <View style={{ marginBottom: hp(1.2), flex: 1 }}>
                <Text
                  style={{
                    color: 'black',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                    marginBottom: hp(0.5),
                  }}
                >
                  Select Country*
                </Text>
                <CustomSelectDropdown
                  data={countryList}
                  selectedValue={selectedCountry}
                  onSelect={item =>
                    setSelectedCountry({ id: item.id, name: item.name })
                  }
                  placeholder="Select Country"
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearchCountry}
                  onEndReached={loadMoreCountry}
                  loading={isFetchingNextPageCountry}
                  search={searchCountry}
                />
                {errors.selectedCountry && (
                  <Text style={styles.errorText}>{errors.selectedCountry}</Text>
                )}
              </View>

              <View style={{ marginBottom: hp(1.2), flex: 1 }}>
                <Text
                  style={{
                    color: 'black',
                    fontFamily: 'Poppins-SemiBold',
                    fontSize: textFonts.xs.fontSize,
                    marginBottom: hp(0.5),
                  }}
                >
                  Select City*
                </Text>
                <CustomSelectDropdown
                  data={cityData}
                  selectedValue={selected}
                  onSelect={item =>
                    setSelected({ id: item.id, name: item.name })
                  }
                  placeholder="Select City"
                  isShift={false}
                  isDepartment={false}
                  onSearch={setSearch}
                  onEndReached={loadMore}
                  loading={isFetchingNextPage}
                  search={search}
                />
                {errors.selected && (
                  <Text style={styles.errorText}>{errors.selected}</Text>
                )}
              </View>
            </View>

            <View style={styles.fieldContainer}>
              <Text style={styles.label}>Address</Text>
              <TextInput
                value={cardData.address}
                placeholder="Enter address"
                placeholderTextColor="#999"
                keyboardType="default"
                onChangeText={text => {
                  setCardData({ ...cardData, address: text });
                }}
                multiline
                style={[styles.input, { height: 80, textAlignVertical: 'top' }]}
              />
              {errors.address && (
                <Text style={styles.errorText}>{errors.address}</Text>
              )}
            </View>

            {form.lat && (
              <Text
                style={{
                  fontFamily: 'Poppins-Medium',
                  fontSize: 12,
                  color: '#000',
                }}
              >
                Save Location: lat:{form.lat} lng:{form.lng}
              </Text>
            )}
            <TouchableOpacity
              style={{
                borderWidth: 0.8,
                borderColor: COLORS.primaryColor,
                borderRadius: 20,
                backgroundColor: '#d7f1fa',
                justifyContent: 'center',
                alignItems: 'center',
                height: hp(4.3),
                width: hp(20),
                marginTop: 10,
              }}
              activeOpacity={0.8}
              onPress={() => {
                setVisibleLocation(true);
              }}
            >
              <Text
                style={[
                  styles.sectionTitle,
                  { color: COLORS.primaryColor, fontSize: 12, marginBottom: 0 },
                ]}
              >
                Update Location
              </Text>
            </TouchableOpacity>
            <View style={{ marginTop: hp(1) }}>
              <Button
                title="Save Contact"
                onPress={() => {
                  handleSaveContact();
                }}
              />
            </View>
          </View>
        )}
      </ScrollView>
      <Modal
        visible={visibleLocation}
        animationType="slide"
        presentationStyle="fullScreen"
      >
        <AddCurrentCompanyLocation
          initialLocation={''}
          hideCancel={true}
          isBranch={true}
          lat={form.lat}
          lng={form.lng}
          onClose={() => setVisibleLocation(false)}
          onSave={loc => {
            setForm(prev => ({
              ...prev,
              lat: loc.latitude,
              lng: loc.longitude,
            }));
          }}
        />
      </Modal>

      {modalVisible && (
        <ConfirmationModal
          visible={modalVisible}
          title="Confirm Submission"
          subtitle="Please check all fields again and ensure the information is correct. Are you sure you want to save this contact?"
          confirmText="Submit"
          cancelText="Cancel"
          isLoading={contactLoading}
          onConfirm={() => {
            submitContactApi();
          }}
          onCancel={() => {
            setModalVisible(false);
          }}
        />
      )}
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F7FA',
  },

  scrollContainer: {
    padding: 12,
  },

  actionContainer: {
    marginTop: 1,
  },

  cameraButton: {
    borderWidth: 1,
    borderColor: '#2563EB',
    borderStyle: 'dashed',
    height: hp(20),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#eff2ff',
    // marginBottom: 12,
  },

  galleryButton: {
    borderWidth: 1,
    borderColor: '#10B981',
    backgroundColor: '#D1FAE5',
    borderStyle: 'dashed',
    height: hp(20),
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  buttonText: {
    color: '#2563EB',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },

  loaderContainer: {
    marginTop: hp(20),
    alignItems: 'center',
  },

  loaderText: {
    marginTop: 10,
    fontSize: 14,
    color: '#666',
    fontFamily: 'Poppins-Regular',
  },

  card: {
    marginTop: 18,
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 12,
    elevation: 1,
  },

  title: {
    fontSize: 14,
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 15,
  },

  fieldContainer: {
    marginBottom: 12,
  },

  label: {
    fontSize: 12,
    color: '#000',
    fontFamily: 'Poppins-SemiBold',
    marginBottom: 5,
  },

  input: {
    borderWidth: 1,
    borderColor: '#acadac',
    borderRadius: 10,
    paddingHorizontal: 12,
    backgroundColor: '#FAFAFA',
    color: '#111',
    height: 45,
  },

  saveButton: {
    marginTop: 20,
    backgroundColor: '#2563EB',
    height: 55,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },

  saveText: {
    color: '#FFF',
    fontSize: 16,
    fontFamily: 'Poppins-SemiBold',
  },
  errorText: {
    color: 'red',
    marginTop: 8,
    fontSize: 14,
  },
});
export default AddContactViaScan;
