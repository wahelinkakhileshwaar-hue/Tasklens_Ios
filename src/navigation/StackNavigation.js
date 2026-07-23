// navigation/StackNavigation.js
import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {NavigationContainer} from '@react-navigation/native';
import LoginScreen from '../screens/auth/LoginScreen';
import TabNavigation from './TabNavigation';
import ForgetPasswordScreen from '../screens/auth/ForgetPasswordScreen';
import SplashScreen from '../screens/auth/SplashScreen';
import ChangePasswordScreen from '../screens/auth/ChangePasswordScreen';
import AddTaskScreen from '../screens/task/AddTaskScreen';
import ProfileScreen from '../screens/more/ProfileScreen';
import AddLeaveScreen from '../screens/services/AddLeaveScreen';
import Notification from '../screens/home/Notification';
import HolidayListScreen from '../screens/home/QuickAction/HolidayListScreen';
import ReimbursementScreen from '../screens/home/QuickAction/ReimbursementScreen';
import AttendanceHistory from '../screens/home/QuickAction/AttendanceHistory';
import LeaveScreen from '../screens/services/LeaveScreen';
import AddReimbursementScreen from '../screens/home/QuickAction/AddReimbursementScreen';
import ActionHistory from '../screens/services/ActionHistory';
import AddAction from '../screens/services/AddAction';
import AddContact from '../screens/services/AddContact';
import AddLeads from '../screens/services/AddLeads';
import ViewAction from '../screens/services/ViewAction';
import ViewContacts from '../screens/services/ViewContacts';
import ViewLeads from '../screens/services/ViewLeads';
import MobileNumberList from '../screens/services/MobileNumberList';
import AdminTabNavigation from './AdminTabNavigation';
import AddEmployee from '../screens/admin/AddEmployee';
import SearchList from '../screens/admin/SearchList';
import InviteEmployee from '../screens/admin/InviteEmployee';
import EditAttendance from '../screens/admin/EditAttendance';
import EditAttendanceEmployee from '../screens/admin/EditAttendanceEmployee';
import PendingRequestList from '../screens/admin/PendingRequest/PendingRequestList';
import ConfirmPendingRequest from '../screens/admin/PendingRequest/ConfirmPendingRequest';
import ConfirmExpensesPendingRequest from '../screens/admin/PendingRequest/ConfirmExpensesPendingRequest';
import AllReports from '../screens/admin/AllReports';
import ReportsDownload from '../screens/admin/ReportsDownload';
import ViewAdminLeads from '../screens/admin/services/ViewAdminLeads';
import ViewAdminContacts from '../screens/admin/services/ViewAdminContacts';
import ViewAdminAction from '../screens/admin/services/ViewAdminAction';
import AddAdminLeads from '../screens/admin/services/AddAdminLeads';
import AddAdminAction from '../screens/admin/services/AddAdminAction';
import AddAdminContact from '../screens/admin/services/AddAdminContact';
import WelcomeScreen from '../screens/auth/WelcomeScreen';
import VerifyEmailScreen from '../screens/auth/VerifyEmailScreen';
import CompanyDetails from '../screens/admin/more/CompanyDetails';
import EmployeeProfileDetails from '../screens/admin/EmployeeProfileDetails';
import ActionAdminHistory from '../screens/admin/services/ActionAdminHistory';
import EmployeeAttedanceDetails from '../screens/admin/EmployeeAttedanceDetails';
import ChatNotes from '../screens/more/ChatNotes';
import LocationTracking from '../screens/home/LocationTracking';
import UpdateTaskScreen from '../screens/task/UpdateTaskScreen';
import ChatScreen from '../screens/CompanyChat/ChatScreen';
import CustomerLeadCheckIn from '../screens/home/CustomerLeadCheckIn';
import CustomerLocationTrack from '../screens/home/CustomerLocationTrack';
import EmployeeVisitLocation from '../screens/home/EmployeeVisitLocation';
import ManageLeaveBalance from '../screens/admin/ManageLeaveBalance';
import AssignTaskCRMScreen from '../screens/admin/AssignTaskCRMScreen';
import ProfileSettings from '../screens/admin/more/ProfileSettings';
import AdminShiftDeptDesignationScreen from '../screens/admin/more/AdminShiftDeptDesignationScreen';
import PermissionSettings from '../screens/admin/more/PermissionSettings';
import ContactUs from '../screens/admin/more/ContactUs';
import AddProducts from '../screens/admin/more/AddProducts';
import ViewProducts from '../screens/admin/more/ViewProducts';
import AddCompanyLeads from '../screens/admin/services/AddCompanyLeads';
import EmployeeVisitTracks from '../screens/admin/EmployeeVisitTracks';
import SignUpScreen from '../screens/auth/SignUpScreen';
import ViewCompanyDetails from '../screens/admin/services/ViewCompanyDetails';
import AddOrders from '../screens/admin/services/AddOrderds';
import ViewOrderShow from '../screens/admin/services/ViewOrderShow';
import AddOrderItem from '../screens/admin/services/AddOrderItem';
import ViewOrderList from '../screens/admin/services/ViewOrderList';
import AddBranch from '../screens/branchMaster/AddBranch';
import ViewBranches from '../screens/branchMaster/ViewBranches';
import AddContactViaScan from '../screens/services/AddContactViaScan';
import {navigationRef} from './../components/NavigationService';

const Stack = createNativeStackNavigator();

const StackNavigation = () => {
  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRoute="SplashScreen"
        screenOptions={{headerShown: false}}>
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="LoginScreen" component={LoginScreen} />
        <Stack.Screen name="TabNavigation" component={TabNavigation} />
        <Stack.Screen
          name="AdminTabNavigation"
          component={AdminTabNavigation}
        />
        <Stack.Screen
          name="ForgetPasswordScreen"
          component={ForgetPasswordScreen}
        />
        <Stack.Screen
          name="ChangePasswordScreen"
          component={ChangePasswordScreen}
        />
        <Stack.Screen name="ProfileScreen" component={ProfileScreen} />
        <Stack.Screen name="AddTaskScreen" component={AddTaskScreen} />
        <Stack.Screen name="Notification" component={Notification} />
        <Stack.Screen name="AddLeaveScreen" component={AddLeaveScreen} />
        <Stack.Screen name="AttendanceHistory" component={AttendanceHistory} />
        <Stack.Screen name="HolidayListScreen" component={HolidayListScreen} />
        <Stack.Screen
          name="ReimbursementScreen"
          component={ReimbursementScreen}
        />
        <Stack.Screen name="LeaveScreen" component={LeaveScreen} />
        <Stack.Screen
          name="AddReimbursementScreen"
          component={AddReimbursementScreen}
        />
        <Stack.Screen name="ViewLeads" component={ViewLeads} />
        <Stack.Screen name="ViewContacts" component={ViewContacts} />
        <Stack.Screen name="ViewAction" component={ViewAction} />
        <Stack.Screen name="ActionHistory" component={ActionHistory} />
        <Stack.Screen name="AddAction" component={AddAction} />
        <Stack.Screen name="AddContact" component={AddContact} />
        <Stack.Screen name="AddLeads" component={AddLeads} />
        <Stack.Screen name="MobileNumberList" component={MobileNumberList} />
        <Stack.Screen name="AddEmployee" component={AddEmployee} />
        <Stack.Screen name="SearchList" component={SearchList} />
        <Stack.Screen name="EditAttendance" component={EditAttendance} />
        <Stack.Screen
          name="EditAttendanceEmployee"
          component={EditAttendanceEmployee}
        />
        <Stack.Screen
          name="PendingRequestList"
          component={PendingRequestList}
        />
        <Stack.Screen
          name="ConfirmPendingRequest"
          component={ConfirmPendingRequest}
        />
        <Stack.Screen
          name="ConfirmExpensesPendingRequest"
          component={ConfirmExpensesPendingRequest}
        />
        <Stack.Screen name="InviteEmployee" component={InviteEmployee} />
        <Stack.Screen name="AllReports" component={AllReports} />
        <Stack.Screen name="ReportsDownload" component={ReportsDownload} />
        <Stack.Screen name="ViewAdminLeads" component={ViewAdminLeads} />
        <Stack.Screen name="ViewAdminContacts" component={ViewAdminContacts} />
        <Stack.Screen name="ViewAdminAction" component={ViewAdminAction} />
        <Stack.Screen name="AddAdminLeads" component={AddAdminLeads} />
        <Stack.Screen name="AddAdminAction" component={AddAdminAction} />
        <Stack.Screen name="AddAdminContact" component={AddAdminContact} />
        <Stack.Screen name="VerifyEmailScreen" component={VerifyEmailScreen} />
        <Stack.Screen name="WelcomeScreen" component={WelcomeScreen} />
        <Stack.Screen name="CompanyDetails" component={CompanyDetails} />
        <Stack.Screen
          name="EmployeeProfileDetails"
          component={EmployeeProfileDetails}
        />
        <Stack.Screen
          name="ActionAdminHistory"
          component={ActionAdminHistory}
        />
        <Stack.Screen
          name="EmployeeAttedanceDetails"
          component={EmployeeAttedanceDetails}
        />
        <Stack.Screen name="ChatNotes" component={ChatNotes} />
        <Stack.Screen name="LocationTracking" component={LocationTracking} />
        <Stack.Screen name="UpdateTaskScreen" component={UpdateTaskScreen} />
        <Stack.Screen name="ChatScreen" component={ChatScreen} />
        <Stack.Screen
          name="CustomerLeadCheckIn"
          component={CustomerLeadCheckIn}
        />
        <Stack.Screen
          name="CustomerLocationTrack"
          component={CustomerLocationTrack}
        />
        <Stack.Screen
          name="EmployeeVisitLocation"
          component={EmployeeVisitLocation}
        />
        <Stack.Screen
          name="ManageLeaveBalance"
          component={ManageLeaveBalance}
        />
        <Stack.Screen
          name="AssignTaskCRMScreen"
          component={AssignTaskCRMScreen}
        />
        <Stack.Screen name="ProfileSettings" component={ProfileSettings} />
        <Stack.Screen
          name="PermissionSettings"
          component={PermissionSettings}
        />
        <Stack.Screen
          name="AdminShiftDeptDesignationScreen"
          component={AdminShiftDeptDesignationScreen}
        />
        <Stack.Screen name="ContactUs" component={ContactUs} />
        <Stack.Screen name="AddProducts" component={AddProducts} />
        <Stack.Screen name="ViewProducts" component={ViewProducts} />
        <Stack.Screen name="AddCompanyLeads" component={AddCompanyLeads} />
        <Stack.Screen name="EmployeeVisitTracks" component={EmployeeVisitTracks} />
        <Stack.Screen name="SignUpScreen" component={SignUpScreen} />
             <Stack.Screen
          name="ViewCompanyDetails"
          component={ViewCompanyDetails}
        />
        <Stack.Screen name="AddOrders" component={AddOrders} />
        <Stack.Screen name="ViewOrderShow" component={ViewOrderShow} />
        <Stack.Screen name="AddOrderItem" component={AddOrderItem} />
        <Stack.Screen name="ViewOrderList" component={ViewOrderList} />
        <Stack.Screen name="AddBranch" component={AddBranch} />
        <Stack.Screen name="ViewBranches" component={ViewBranches} />
        <Stack.Screen name="AddContactViaScan" component={AddContactViaScan} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
export default StackNavigation;
