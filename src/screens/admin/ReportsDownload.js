import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  Platform,
  PermissionsAndroid,
  Dimensions,
  Modal,
  TouchableWithoutFeedback,
} from 'react-native';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import Feather from 'react-native-vector-icons/Feather';
import Entypo from 'react-native-vector-icons/Entypo';
import FontAwesome6 from 'react-native-vector-icons/FontAwesome6';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import { COLORS } from '../../utilities/Colors';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { textFonts } from '../../utilities/TypoGraphy';
import LablewithAstrick from '../../components/Custom/LableWithAstrick';
import ErrorMessage from '../../components/Custom/ErrorMessage';
import Button from '../../components/Custom/Button';
import DateTimePicker from '@react-native-community/datetimepicker';
import { apiCallAdmin } from '../../utilities/Helpers';
import { useMutation, useQuery, useInfiniteQuery } from '@tanstack/react-query';
import { useAppSelector } from '../../store/store';
import useErrorHandler from '../../hooks/useErrorHandler';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { BaseURLAdmin } from '../../config';
import moment from 'moment';
import SelectCustomDropdown from '../../components/Custom/SelectCustomDropdown';
import { NoData } from '../../components/Custom/NoData';
import Pdf from 'react-native-pdf';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import CustomSelectDropdown from '../../components/Custom/CustomSelectDropDown';
import DateTimePickerModal from '../../components/Custom/DateTimePickerModal';
import Toast from 'react-native-toast-message';

const ReportsDownload = ({ route }) => {
  const label = route?.params?.label;
  const Key = route?.params?.key;
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [selectedOption, setSelectedOption] = useState(null);
  const [search, setSearch] = useState('');
  const [isFilterModalVisible, setFilterModalVisible] = useState(false);
  const [selected, setSelected] = useState(null);
  const token = useAppSelector(state => state.auth.authData?.accessToken);
  const [form, setForm] = useState({
    departMent: '',
    pdfLocalPath: '',
    error: '',
    startDate: new Date(),
    endDate: new Date(),
  });

  const [loading, setLoading] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [currentDateField, setCurrentDateField] = useState(null);
  const formateDate = moment(form.startDate).format('YYYY-MM-DD');
  const formateStartDate = moment(form.startDate).format('YYYY-MM-DD');
  const formateEndDate = moment(form.endDate).format('YYYY-MM-DD');

  const handleDateChange = (event, selectedDate) => {
    if (event.type === 'set' && selectedDate) {
      if (currentDateField === 'endDate' && selectedDate < form.startDate) {
        setForm(prev => ({
          ...prev,
          endDate: prev.startDate,
        }));
        Toast.show({
          type: 'End date adjusted to match start date',
          text1: `${message}`,
        });
      } else {
        setForm(prev => ({
          ...prev,
          [currentDateField]: selectedDate,
        }));
      }
      setShowDatePicker(false);
    } else if (event.type === 'dismissed') {
      setShowDatePicker(false);
    }
  };

  const formatDate = date => {
    if (!date) return '';
    return date.toLocaleDateString();
  };

  const requestStoragePermission = async () => {
    if (Platform.OS === 'android' && Platform.Version < 30) {
      const granted = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      );
      return granted === PermissionsAndroid.RESULTS.GRANTED;
    }
    return true;
  };

  const savePdfToDownloads = async (pdfUrl, fileName = 'report.pdf') => {
    try {
      if (!pdfUrl) {
        Toast.show({
          type: 'error',
          text1: 'PDF URL is missing.',
        });
        return;
      }

      setLoading(true);

      const encodedUrl = encodeURI(pdfUrl.trim());

      const path =
        Platform.OS === 'ios'
          ? `${RNFS.DocumentDirectoryPath}/${fileName}`
          : Platform.Version >= 30
          ? `${RNFS.DocumentDirectoryPath}/${fileName}`
          : `${RNFS.DownloadDirectoryPath}/${fileName}`;

      const result = await RNFS.downloadFile({
        fromUrl: encodedUrl,
        toFile: path,
      }).promise;

      if (result.statusCode === 200) {
        Toast.show({
          type: 'success',
          text1: 'Downloaded Successfully',
        });

        await FileViewer.open(path, {
          showOpenWithDialog: true,
        });
      } else {
        Toast.show({
          type: 'error',
          text1: 'Download failed.',
        });
      }
    } catch (error) {

      Toast.show({
        type: 'error',
        text1: 'Failed to download PDF.',
      });
    } finally {
      setLoading(false);
    }
  };

  const { isPending: isReportsDownload, mutate: reportsDownloadMutate } =
    useMutation({
      mutationFn: () =>
        apiCallAdmin(
          '/allReports',
          {
            department: selectedOption?.id,
            date: formateDate,
            startDate: formateStartDate,
            endDate: formateEndDate,
            emp_id: selected,
            report: Key,
            format: 'pdf',
          },
          token,
        ),
      onSuccess: async res => {
        if (res?.data?.pdfUrl) {
          setForm(prev => ({
            ...prev,
            pdfLocalPath: res.data.pdfUrl,
          }));
          setFilterModalVisible(false);
        } else {
          Toast.show({
            type: 'No PDF URL received',
            text1: `${message}`,
          });
        }
      },
      onError: error => {
        Toast.show({
          type: 'error',
          text1: 'Failed to generate report.',
        });
      }
    });

  const fetchDepartmentData = async () => {
    const response = await axios.get(`${BaseURLAdmin}/departmentList`, {
      headers: { authorization: `Bearer ${token}` },
    });
    return response.data;
  };

  const {
    isError,
    error,
    data: departmentData,
  } = useQuery({
    queryKey: ['departmentData'],
    queryFn: fetchDepartmentData,
  });

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', navigation);
    }
  }, [isError, error, isFocused]);

  const AccountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );

  const fetchEmployeeListData = async ({ pageParam = 1, queryKey }) => {
    const [_key, search, token] = queryKey;
    const endpoint =
      AccountType === 'T'
        ? `${BaseURLAdmin}/myTeam?page=${pageParam}&search=${search}`
        : `${BaseURLAdmin}/allEmp?page=${pageParam}&search=${search}`;

    const response = await axios.get(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        authorization: token ? `Bearer ${token}` : '',
      },
    });
    const list =
    AccountType === 'T'
      ? response.data?.searchResults || []
      : response.data?.data || [];

  return {
    data: list,
    currentPage: response.data?.page,
    totalPages: response.data?.totalPages ? response.data?.totalPages : response.data?.limit,
  };
  };

const {
  data,
  isFetchingNextPage,
  fetchNextPage,
  hasNextPage,
  isLoading: isEmployeeDataLoading,
  refetch: refetchEmployeeData,
} = useInfiniteQuery({
  queryKey: ['data', search, token],
  queryFn: fetchEmployeeListData,
  getNextPageParam: lastPage => {
    return lastPage.currentPage < lastPage.totalPages
      ? lastPage.currentPage + 1
      : undefined;
  },
});

  const loadMore = () => {
    if (hasNextPage && !isFetchingNextPage) {
      fetchNextPage();
    }
  };

  const employeeData = data?.pages?.flatMap(page => page.data) || [];

    useEffect(() => {
      if (isFocused) {
        refetchEmployeeData();
      }
    }, [isFocused]);

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={`${label} Reports`}
        imageURL={''}
        isHome={true}
        isTask={true}
      />
      <TouchableOpacity
        onPress={() => {
          setFilterModalVisible(true);
        }}
        activeOpacity={0.9}
        style={{
          position: 'absolute',
          right: 12,
          top: hp(8),
        }}
      >
        <Feather name="filter" size={20} color={COLORS.white} />
      </TouchableOpacity>
      <View
        style={{
          paddingHorizontal: hp(1.5),
          paddingVertical: hp(1.5),
          backgroundColor: '#F0FFFF',
        }}
      >
        <Text
          style={{
            color: '#404040',
            fontFamily: 'Poppins-Medium',
            fontSize: textFonts.xs.fontSize,
          }}
        >
          Select filters to customize your report.{'\n'}
          View and download detailed results instantly.
        </Text>
      </View>

      {/* Modal for Filters */}
      <Modal
        visible={isFilterModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setFilterModalVisible(false)}
      >
        <TouchableWithoutFeedback onPress={() => setFilterModalVisible(false)}>
          <View style={styles.modalOverlay}>
            <View style={styles.modalContent}>
              {(Key !== 'employee' || AccountType !== 'E') && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: hp(1),
                    marginHorizontal: hp(1.5),
                  }}
                >
                  <FontAwesome5 name="filter" size={16} color={COLORS.black} />
                  <Text
                    style={{
                      color: COLORS.black,
                      fontFamily: 'Poppins-Bold',
                      fontSize: textFonts.sm.fontSize,
                    }}
                  >
                    Filter Reports
                  </Text>
                </View>
              )}
              <ScrollView>
                {AccountType !== 'E' &&
                  Key !== 'ordersReport' &&
                  Key !== 'branch' && Key !== 'deviceStatus' && (
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: hp(1),
                        marginHorizontal: hp(1.5),
                        marginTop: hp(1.5),
                      }}
                    >
                      <View style={{ flex: 1, rowGap: hp(0.5) }}>
                        <LablewithAstrick
                          lable={'Department'}
                          isAstrick={false}
                        />
                        <SelectCustomDropdown
                          data={departmentData?.data}
                          selectedValue={selectedOption?.id}
                          onSelect={item => setSelectedOption(item)}
                          placeholder="Department"
                          isDepartment={true}
                        />
                      </View>
                    </View>
                  )}

                {AccountType !== 'E' && (
                  <View
                    style={{
                      rowGap: hp(0.5),
                      marginHorizontal: hp(1.5),
                      marginTop: hp(1.5),
                    }}
                  >
                    <LablewithAstrick
                      lable={'Employee Name'}
                      isAstrick={false}
                    />
                    <CustomSelectDropdown
                      data={employeeData}
                      selectedValue={selected}
                      onSelect={item => setSelected(item?.id)}
                      placeholder="Select Employee"
                      isShift={false}
                      isDepartment={false}
                      onSearch={setSearch}
                      onEndReached={loadMore}
                       loading={isEmployeeDataLoading}
                      search={search}
                      isEmployee={true}
                      isReports={true}
                    />
                  </View>
                )}
                {(Key !== 'employee' && Key !== 'branch') && (
                  <View style={styles.row}>
                    <View style={{ flex: 1 }}>
                      <LablewithAstrick lable="Start Date" isAstrick={false} />
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => {
                          setCurrentDateField('startDate');
                          setShowDatePicker(true);
                        }}
                        style={styles.timeContainer}
                      >
                        <Feather
                          name="calendar"
                          size={18}
                          color={COLORS.placeHolderColor}
                        />
                        <Text style={styles.title}>
                          {formatDate(form.startDate)}
                        </Text>
                      </TouchableOpacity>
                    </View>

                    <View style={{ flex: 1 }}>
                      <LablewithAstrick lable="End Date" isAstrick={false} />
                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => {
                          setCurrentDateField('endDate');
                          setShowDatePicker(true);
                        }}
                        style={styles.timeContainer}
                      >
                        <Feather
                          name="calendar"
                          size={18}
                          color={COLORS.placeHolderColor}
                        />
                        <Text style={styles.title}>
                          {formatDate(form.endDate)}
                        </Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                )}
                {showDatePicker && (
                  <DateTimePickerModal
                    mode={'date'}
                    visible={showDatePicker}
                    onClose={() => setShowDatePicker(false)}
                    selectedDate={form[currentDateField] || new Date()}
                    onChange={handleDateChange}
                    maximumDate={new Date()}
                    minimumDate={
                      currentDateField === 'endDate'
                        ? form.startDate
                        : undefined
                    }
                  />
                )}
              </ScrollView>

              <TouchableOpacity
                disabled={isReportsDownload}
                activeOpacity={0.9}
                style={styles.applyBtn}
                onPress={() => {
                  reportsDownloadMutate();
                }}
              >
                {isReportsDownload ? (
                  <ActivityIndicator size={'small'} color={COLORS.white} />
                ) : (
                  <Text style={styles.applyText}>Generate Report</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>

      {/* PDF Section */}
      <View style={{ flex: 1 }}>
        {isReportsDownload ? (
          <ActivityIndicator
            size="large"
            color={COLORS.primaryColor}
            style={styles.loadingIndicator}
          />
        ) : form.pdfLocalPath ? (
          <View>
            <Pdf
              trustAllCerts={false}
              source={{
                uri: form.pdfLocalPath,
                cache: true,
              }}
              style={styles.pdf}
              horizontal={false}
              enablePaging={false}
              fitPolicy={0}
              spacing={10}
              onError={error => {
                Toast.show({
                  type: 'error',
                  text1: 'Failed to load PDF',
                });
              }}
              onLoadComplete={(numberOfPages, filePath) => {
                // console.log(`PDF loaded: ${numberOfPages} pages`);
              }}
            />
          </View>
        ) : (
          <>
            <TouchableOpacity
              style={{
                borderRadius: 6,
                paddingVertical: hp(3.5),
                justifyContent: 'center',
                alignItems: 'center',
                marginVertical: 15,
                marginHorizontal: 15,
                backgroundColor: '#F2FFFF',
                gap: hp(1),
                // borderStyle: 'dashed',
                borderWidth: 1,
                borderColor: COLORS.primaryColor,
              }}
              activeOpacity={0.9}
              onPress={() => {
                setFilterModalVisible(true);
              }}
            >
              <FontAwesome5
                name="file-pdf"
                color={COLORS.primaryColor}
                size={25}
              />
              <Text
                style={{
                  color: COLORS.primaryColor,
                  fontFamily: 'Poppins-SemiBold',
                  fontSize: textFonts.xs.fontSize,
                }}
              >
                Generate Repport
              </Text>
            </TouchableOpacity>
          </>
        )}
      </View>

      {form.pdfLocalPath && (
        <View
          style={{
            marginHorizontal: hp(1.5),
            margiTop: hp(1.5),
            marginBottom: hp(2.5),
          }}
        >
          <Button
            title={loading ? 'Downloading...' : 'Download PDF'}
            onPress={() =>
              savePdfToDownloads(form.pdfLocalPath, `${Key || 'report'}.pdf`)
            }
          />
        </View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.white },
  loadingIndicator: {
    marginTop: hp(2),
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderWidth: 1.5,
    borderColor: COLORS.subTitle,
    paddingVertical: hp(1.3),
    borderRadius: hp(0.8),
    paddingHorizontal: 12,
    gap: hp(1),
  },
  title: {
    fontFamily: 'Poppins-Light',
    fontSize: textFonts.sm.fontSize,
    color: COLORS.black,
  },
  pdf: {
    width: Dimensions.get('window').width,
    height: Dimensions.get('window').height,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: hp(1),
    marginHorizontal: hp(1.5),
    marginTop: hp(1.5),
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingHorizontal: 5,
    paddingVertical: 10,
    maxHeight: '80%',
  },
  applyBtn: {
    marginVertical: hp(2.5),
    padding: 16,
    backgroundColor: COLORS.primaryColor,
    borderRadius: hp(3),
    alignItems: 'center',
  },
  applyText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default ReportsDownload;
