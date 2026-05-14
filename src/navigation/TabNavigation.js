import React from 'react';
import {View, Text, StyleSheet, Pressable} from 'react-native';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import FontAwesome5 from 'react-native-vector-icons/FontAwesome5';
import FontAwesome from 'react-native-vector-icons/FontAwesome';
import Feather from 'react-native-vector-icons/Feather';
import Ionicons from 'react-native-vector-icons/Ionicons';
import HomeScreen from '../screens/home/HomeScreen';
import TaskScreen from '../screens/task/TaskScreen';
import ProfileScreen from '../screens/more/ProfileScreen';
import CRMScreen from '../screens/home/QuickAction/CRMScreen';
import CompanyChatScreen from '../screens/CompanyChat/CompanyChatListScreen';
import {useAppSelector} from '../store/store';
import {COLORS} from '../utilities/Colors';

const Tab = createBottomTabNavigator();

const TabNavigation = () => {
  const RoleType = useAppSelector(state => state.auth.authData?.permissions);

  const renderTab = (icon, label, focused, disabled = false) => (
    <View style={styles.centerTab}>
      {icon(focused, disabled)}
      <Text
        style={{
          color: disabled ? '#ccc' : focused ? COLORS.primaryColor : '#aaa',
          fontSize: 11,
          marginTop: 4,
          textAlign: 'center',
          fontFamily: 'Poppins-SemiBold',
        }}>
        {label}
      </Text>
    </View>
  );

  const renderPressableTab = (props, children) => (
    <Pressable
      {...props}
      android_ripple={false} // removes ripple on Android
      style={{flex: 1, justifyContent: 'center', alignItems: 'center'}}>
      {children}
    </Pressable>
  );

  return (
    <Tab.Navigator
      initialRouteName="Home"
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: '#fff',
          height: 75,
          paddingTop: 25,
        },
      }}>
      {/* Home */}
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{
          tabBarButton: props => renderPressableTab(props, props.children),
          tabBarIcon: ({focused}) =>
            renderTab(
              f => (
                <Feather
                  name="home"
                  size={24}
                  color={f ? COLORS.primaryColor : '#aaa'}
                />
              ),
              'Home',
              focused,
            ),
        }}
      />

      {/* Tasks */}
      <Tab.Screen
        name="Tasks"
        component={TaskScreen}
        options={{
          tabBarButton: props => renderPressableTab(props, props.children),
          tabBarIcon: ({focused}) =>
            renderTab(
              f => (
                <FontAwesome5
                  name="tasks"
                  size={24}
                  color={
                    RoleType?.Tasks
                      ? f
                        ? COLORS.primaryColor
                        : '#aaa'
                      : '#ccc'
                  }
                />
              ),
              'Tasks',
              focused,
              !RoleType?.Tasks,
            ),
        }}
        listeners={{
          tabPress: e => {
            if (!RoleType?.Tasks) e.preventDefault();
          },
        }}
      />

      {/* Chat */}
      <Tab.Screen
        name="Chat"
        component={CompanyChatScreen}
        options={{
          tabBarLabel: '',
          tabBarButton: props => renderPressableTab(props, props.children),
          tabBarIcon: () => (
            <View style={styles.plusButton}>
              <Ionicons name="chatbubbles" size={28} color="#fff" />
            </View>
          ),
        }}
      />

      {/* CRM */}
      <Tab.Screen
        name="CRMScreen"
        component={CRMScreen}
        options={{
          tabBarButton: props => renderPressableTab(props, props.children),
          tabBarIcon: ({focused}) =>
            renderTab(
              f => (
                <FontAwesome
                  name="users"
                  size={24}
                  color={
                    RoleType?.Leads
                      ? f
                        ? COLORS.primaryColor
                        : '#aaa'
                      : '#ccc'
                  }
                />
              ),
              'CRM',
              focused,
              !RoleType?.Leads,
            ),
        }}
        listeners={{
          tabPress: e => {
            if (!RoleType?.Leads) e.preventDefault();
          },
        }}
      />

      {/* Profile */}
      <Tab.Screen
        name="Profile"
        component={ProfileScreen}
        options={{
          tabBarButton: props => renderPressableTab(props, props.children),
          tabBarIcon: ({focused}) =>
            renderTab(
              f => (
                <Feather
                  name="user"
                  size={24}
                  color={f ? COLORS.primaryColor : '#aaa'}
                />
              ),
              'Profile',
              focused,
            ),
        }}
      />
    </Tab.Navigator>
  );
};

const styles = StyleSheet.create({
  centerTab: {
    alignItems: 'center',
    justifyContent: 'center',
    // flex: 1,
    width: 40,
  },
  plusButton: {
    width: 65,
    height: 65,
    borderRadius: 100,
    backgroundColor: COLORS.primaryColor,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 5,
    borderColor: '#fff',
  },
});

export default TabNavigation;
