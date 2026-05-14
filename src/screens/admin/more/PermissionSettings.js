import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Switch,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Platform,
} from 'react-native';
import BackgroundScreen from '../../../components/Custom/BackgroundScreen';
import { heightPercentageToDP as hp } from 'react-native-responsive-screen';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import ErrorHandler from '../../../utilities/ErrorHandler';
import { apiCallAdmin } from '../../../utilities/Helpers';
import { useQuery } from '@tanstack/react-query';
import { useAppSelector } from '../../../store/store';
import { BaseURLAdmin } from '../../../config';
import axios from 'axios';
import useErrorHandler from '../../../hooks/useErrorHandler';
import { useMutation } from '@tanstack/react-query';
import { COLORS } from '../../../utilities/Colors';
import Loader from '../../../components/Custom/Loader';
import Toast from 'react-native-toast-message';

const defaultModules = {
  Tasks: true,
  HR: true,
  Leads: true,
};

const RolePermissions = () => {
  const [selectedRole, setSelectedRole] = useState('E');
  const [modules, setModules] = useState({});

  const switchSizeGteIos26 = { width: 63, height: 28 };
  const switchSizeLteIos18 = { width: 51, height: 31 };

  const switchSize =
    Platform.OS === 'ios' && parseInt(Platform.Version, 10) >= 26
      ? switchSizeGteIos26
      : switchSizeLteIos18;
  
  const isFocused = useIsFocused();
  const naviagtion = useNavigation();
  const token = useAppSelector(state => state.auth.authData?.accessToken);

  const fetchRoleData = async () => {
    const response = await axios.get(
      `${BaseURLAdmin}/roleList?role=${selectedRole}`,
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
    data: RoleData,
  } = useQuery({
    queryKey: ['RoleData', selectedRole],
    queryFn: fetchRoleData,
    gcTime: 0,
  });

  const fetchModuleData = async () => {
    const response = await axios.get(`${BaseURLAdmin}/moduleList`, {
      headers: {
        'Content-Type': 'application/json',
        authorization: 'Bearer ' + token || '',
      },
    });
    return response.data;
  };
  const {
    isPending: isPendingModule,
    isRefetching: isRefetchingModule,
    isError: isModuleError,
    error: moduleError,
    refetch: moduleRefetch,
    data: moduleData,
  } = useQuery({
    queryKey: ['moduleData'],
    queryFn: fetchModuleData,
    gcTime: 0,
  });

  // When moduleData arrives, initialize modules map if not already set
  useEffect(() => {
    if (moduleData?.modules && Object.keys(modules).length === 0) {
      const initial = moduleData.modules.reduce((acc, m) => {
        acc[m.id] = false;
        return acc;
      }, {});
      setModules(initial);
    }
  }, [moduleData, modules]);

  useEffect(() => {
    if (RoleData?.selectedRows) {
      const initialModules = RoleData?.selectedRows.reduce((acc, module) => {
        acc[module.id] = module.enable === 1;
        return acc;
      }, {});
      // merge with existing modules so we don't clobber toggles made by the user
      setModules(prev => ({ ...prev, ...initialModules }));
    }
  }, [RoleData?.selectedRows]);

  const errorHandler = useErrorHandler();
  useEffect(() => {
    if (error && isFocused) {
      errorHandler(error, 'Error fetching dashboard data', naviagtion);
    }
  }, [isError, error, isFocused]);

  // const toggleModule = id => {
  //   console.log('Toggling module:', id);
  //   setModules(prev => ({
  //     ...prev,
  //     [id]: !prev[id],
  //   }));
  // };

  const toggleModule = id => {
    setModules(prevModules => ({
      ...prevModules,
      [id]: !prevModules[id], // <-- toggles the value properly
    }));
  };

  const handleReset = () => {
    naviagtion.goBack();
  };

  const { isPending: isRoleModule, mutate: RoleModuleMutate } = useMutation({
    mutationFn: ({ modules, selectedRole }) =>
      apiCallAdmin(
        '/permissions',
        {
          selectedRole,
          modules,
        },
        token,
      ),
    onSuccess: res => {
      naviagtion.goBack();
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

  const handleSave = () => {
    RoleModuleMutate({ selectedRole, modules });
  };

  return (
    <View style={styles.container}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Role & Module Access'}
        imageURL={''}
        isHome={true}
        isTask={true}
      />

      {isPending && <Loader isLoading={isPending} />}
      {!isPending && (
        <>
          <ScrollView contentContainerStyle={{ padding: hp(1.5) }}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.tabRow}
              contentContainerStyle={{ gap: hp(1.5) }}
            >
              {RoleData?.roles?.map(role => (
                <TouchableOpacity
                  key={role.value}
                  style={[
                    styles.tab,
                    selectedRole === role.value && styles.activeTab,
                  ]}
                  onPress={() => setSelectedRole(role.value)}
                >
                  <Text
                    style={[
                      styles.tabText,
                      selectedRole === role.value && styles.activeTabText,
                    ]}
                  >
                    {role.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {moduleData?.modules?.map(module => (
              <View key={module.id} style={styles.moduleRow}>
                <View style={styles.moduleLeft}>
                  <Text style={styles.moduleTitle}>{module.module_name}</Text>
                  <Text style={styles.moduleSubtitle}>
                    Enabled: {modules[module.id] ? 'Yes' : 'No'}
                  </Text>
                </View>
                <View style={styles.moduleRight}>
                  <Switch
                     value={!!modules[module.id]}
                    onValueChange={() => toggleModule(module.id)}
                    style={{
                      backgroundColor: 'red',
                      borderRadius: 20, 
                      ...switchSize,
                    }}
                    trackColor={{ false: '#dcdcdc', true: '#30b31e' }}
                    thumbColor={false ? '#ffffff' : '#f4f3f4'}
                    ios_backgroundColor="red"
                  />
                </View>
              </View>
            ))}
          </ScrollView>
          <View style={styles.buttonRow}>
            <TouchableOpacity style={styles.resetBtn} onPress={handleReset}>
              <Text style={styles.resetText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.9}
              style={styles.saveBtn}
              onPress={handleSave}
            >
              {isRoleModule ? (
                <ActivityIndicator size={'small'} color={COLORS.white} />
              ) : (
                <Text style={styles.saveText}>Save</Text>
              )}
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
};

export default RolePermissions;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9f9ff',
  },
  tabRow: {
    flexDirection: 'row',
    gap: hp(1.5),
    // justifyContent: 'space-around',
    marginBottom: 20,
  },
  tab: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    backgroundColor: '#f0f0f0',
  },
  activeTab: {
    borderWidth: 1.5,
    borderColor: '#3b82f6',
    backgroundColor: '#e6edff',
  },
  tabText: {
    fontSize: 14,
    color: '#555',
  },
  activeTabText: {
    color: '#3b82f6',
    fontWeight: '600',
  },
  moduleRow: {
    flexDirection: 'row',
    // flex:1,
    // justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 15,
    paddingHorizontal: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  moduleLeft: {
    flex: 1,
    paddingRight: 8,
  },
  moduleRight: {
    width: 70,
    alignItems: 'flex-end',
  },
  moduleTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#222',
  },
  moduleSubtitle: {
    fontSize: 13,
    color: '#555',
    marginTop: 4,
  },
  buttonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginHorizontal: hp(2.5),
    marginVertical: hp(2.5),
  },
  resetBtn: {
    flex: 1,
    backgroundColor: '#f0f0f0',
    padding: 12,
    borderRadius: hp(3),
    marginRight: 8,
    alignItems: 'center',
  },
  resetText: {
    fontSize: 15,
    color: '#333',
  },
  saveBtn: {
    flex: 1,
    backgroundColor: COLORS.primaryColor,
    padding: 15,
    borderRadius: hp(3),
    marginLeft: 8,
    alignItems: 'center',
  },
  saveText: {
    fontSize: 15,
    color: '#fff',
    fontWeight: '600',
  },
  tip: {
    marginTop: 15,
    fontSize: 12,
    color: '#777',
    textAlign: 'center',
  },
});
