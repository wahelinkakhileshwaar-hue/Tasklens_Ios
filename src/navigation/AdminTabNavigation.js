import React from 'react';
import {createMaterialBottomTabNavigator} from '@react-navigation/material-bottom-tabs';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import DashboardScreen from '../screens/admin/DashboardScreen';
import TaskScreen from '../screens/admin/task/TaskScreen';
import CRMScreen from '../screens/admin/services/CRMAdminScreen';
import ProfileScreen from '../screens/admin/more/ProfileScreen';
import {COLORS} from '../utilities/Colors';
import CompanyChatScreen from '../screens/CompanyChat/CompanyChatListScreen';
import { StyleSheet,View } from 'react-native';

const Tab = createMaterialBottomTabNavigator();

const AdminTabNavigation = () => {
  return (
    <Tab.Navigator
    
      initialRouteName="Dashboard"
      activeColor={COLORS.primaryColor}
      inactiveColor="#535354"
      barStyle={{
        backgroundColor: '#fff',
      }}
      // backBehavior="history"        // to use prop for searchList to navigate task tab
      activeIndicatorStyle={{
        backgroundColor: COLORS.primaryColor,
        opacity: 0.2,
        height: 32,
        width: 64,
        borderRadius: 100,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
          tabBarIcon: ({color}) => (
            <Icon name="view-dashboard" size={24} color={color} />
          ),
        }}
      />
      <Tab.Screen
        name="Tasks"
        component={TaskScreen}
        options={{
          tabBarLabel: 'Tasks',
          tabBarIcon: ({color}) => (
            <FontAwesome5 name="tasks" size={24} color={color} />
          ),
        }}
      />

 <Tab.Screen
  name="Chat"
  component={CompanyChatScreen}
  options={{
    tabBarLabel: '',
    tabBarIcon: ({focused}) => (
      <View style={[styles.plusButtonContainer]}>
        <View style={styles.plusButton}>
          <Ionicons name="chatbubbles" size={28} color="#fff" />
        </View>
      </View>
    ),
  }}
/>

      <Tab.Screen
        name="CRMScreen"
        component={CRMScreen}
        options={{
          tabBarLabel: 'CRM',
          tabBarIcon: ({color}) => (
            <FontAwesome name="users" size={24} color={color} />
          ),
        }}
      />

      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({color}) => (
            <Feather name="user" size={24} color={color} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  plusButtonContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  activeIndicator: {
    // position: 'absolute',
    // backgroundColor: COLORS.white,
    // opacity: 0.2,
    // height: 52,
    // width: 64,
    // borderRadius: 100,
    // zIndex: -1,
  },
  plusButton: {
    width: 65,
    height: 65,
    borderRadius: 100,
    backgroundColor: COLORS.primaryColor,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
    borderWidth:5,
    borderColor:COLORS.white
  },
});


export default AdminTabNavigation;
