import {ProfilePicture} from '../assets/images';
import {COLORS} from './Colors';
import moment from 'moment';
import {Linking} from 'react-native';
import {useAppSelector} from '../store/store';

export const getFeaturesByAccountType = () => {
  const accountType = useAppSelector(
    state => state.auth.authData?.account_type,
  );

  const features = [
    {
      id: '1',
      title: 'Leave',
      icon: 'calendar',
      lib: 'Fontisto',
      color: '#f3fffd',
      screen: 'LeaveScreen',
      iconColor: '#19bfb3',
      subTitle: 'View & manage your leave.',
    },
    {
      id: '3',
      title: 'Expenses claim',
      icon: 'rupee-sign',
      lib: 'FontAwesome5',
      color: '#f7fff3',
      screen: 'ReimbursementScreen',
      iconColor: '#1dcf28',
      subTitle: 'Manage expense claims.',
    },
    // {
    //   id: '4',
    //   title: accountType === 'T' ? 'All Reports' : 'Reimbursement',
    //   icon: accountType === 'T' ? 'file-alt' : 'file-invoice-dollar',
    //   lib: 'FontAwesome5',
    //   color: accountType === 'T' ? '#f0f0ff' : '#fffff3',
    //   screen: accountType === 'T' ? 'AllReports' : 'ReimbursementScreen',
    //   iconColor: accountType === 'T' ? '#4a4aff' : '#d1b412',
    //   subTitle:
    //     accountType === 'T' ? 'View all reports.' : 'Track reimbursement.',
    // },
    {
      id: '4',
      title: 'All Reports',
      icon: 'file-alt',
      lib: 'FontAwesome5',
      color: '#f0f0ff',
      screen: 'AllReports',
      iconColor: '#4a4aff',
      subTitle: 'View all reports.',
    },
    {
      id: '5',
      title: 'Attendance History',
      icon: 'calendar-check',
      lib: 'FontAwesome5',
      color: '#fff6f3',
      screen: 'AttendanceHistory',
      iconColor: '#e13715',
      subTitle: 'See past attendance.',
    },
  ];

  return features;
};

export const filters = [
  {label: 'All', value: ''},
  {label: 'Email', value: 'EM'},
  {label: 'CALL', value: 'CL'},
  {label: 'VISIT', value: 'VT'},
  {label: 'Message', value: 'MS'},
];

export const employeeFilters = [
  {label: 'All', value: 'ALL'},
  {label: 'Active Staff', value: 'A'},
  {label: 'Inactive Staff', value: 'I'},
];

export const branchFilters = [
  {label: 'All', value: 'ALL'},
  {label: 'Active Branch', value: 'A'},
  {label: 'Inactive Branch', value: 'I'},
];

export const filterOptions = [
  {key: 'In', label: 'IN'},
  {key: 'Out', label: 'OUT'},
  {key: 'nopunchin', label: 'No Punch In'},
  // {key: 'Departmentcount', label: 'Department'},
  {key: 'shiftcount', label: 'Shift'},
  {key: 'onLeave', label: 'On Leave'},
];

export const allFilterOptions = [
  {key: 'totalPresent', label: 'Present'},
  {key: 'totalabsent', label: 'Absent'},
  // {key: 'Half Day', label: 'Half Day'},
  // {key: 'Departmentcount', label: 'Department'},
  {key: 'shiftcount', label: 'Shift'},
];

export const dummyEmployeeData = [
  {
    id: 1,
    label: 'Amit Kumar',
    department_name: 'HR',
    profile_picture: '',
    status: 'Check-IN',
    shift_name: 'Night Shift',
    shift_time: '10:00 PM - 06:00 AM',
  },
  {
    id: 2,
    label: 'Pooja Sharma',
    department_name: 'Sales',
    profile_picture: 'https://randomuser.me/api/portraits/women/68.jpg',
    status: 'Check-OUT',
    shift_name: 'Night Shift',
    shift_time: '09:00 PM - 06:00 AM',
  },
  {
    id: 3,
    label: 'Sandeep Singh',
    department_name: 'IT',
    profile_picture: '',
    status: 'NO PUNCH IN',
    shift_name: 'Morning Shift',
    shift_time: '09:00 AM - 06:00 PM',
  },
  {
    id: 4,
    label: 'Sandeep Singh',
    department_name: 'IT',
    profile_picture: '',
    status: 'NO PUNCH IN',
    shift_name: 'Morning Shift',
    shift_time: '09:00 AM - 06:00 PM',
  },
  {
    id: 5,
    label: 'Sandeep Singh',
    department_name: 'IT',
    profile_picture: '',
    status: 'Check-IN',
    shift_name: 'Morning Shift',
    shift_time: '09:00 AM - 06:00 PM',
  },
  {
    id: 6,
    label: 'Sandeep Singh',
    department_name: 'IT',
    profile_picture: '',
    status: 'Check-OUT',
    shift_name: 'Morning Shift',
    shift_time: '09:00 AM - 06:00 PM',
  },
  {
    id: 7,
    label: 'Sandeep Singh',
    department_name: 'IT',
    profile_picture: '',
    status: 'Check-OUT',
    shift_name: 'Morning Shift',
    shift_time: '09:00 AM - 06:00 PM',
  },
  {
    id: 8,
    label: 'Sandeep Singh',
    department_name: 'IT',
    profile_picture: '',
    status: 'Check-IN',
    shift_name: 'Morning Shift',
    shift_time: '09:00 AM - 06:00 PM',
  },
];

export const attendanceOptions = [
  {label: 'Present', Days: '1', color: COLORS.green},
  {label: 'Absent', Days: '0', color: COLORS.red},
  {label: 'Half Day', Days: '0.5', color: COLORS.yellow},
];

export const shiftOptions = [
  {label: 'Morning', value: 'M'},
  {label: 'Evening', value: 'E'},
  {label: 'Night', value: 'N'},
  {label: 'No Shift', value: 'NS'},
];

export const employeeAvatars = [
  {id: 1, uri: ProfilePicture},
  {id: 2, uri: ProfilePicture},
  {id: 4, uri: ProfilePicture},
  {id: 3, uri: 'https://randomuser.me/api/portraits/men/3.jpg'},
];

export const leaveRequests = [
  {
    id: '1',
    employeeName: 'Akhilesh Yadav',
    profilePic: 'https://randomuser.me/api/portraits/men/32.jpg',
    leaveType: 'Casual Leave',
    fromDate: '2025-06-10',
    toDate: '2025-06-12',
    reason: 'Family function feirujvoierjfioenovoeirhvourheouhgfojngfo',
    status: 'P',
    role: 'HR',
  },
  {
    id: '2',
    employeeName: 'Meena Kumari',
    profilePic: 'https://randomuser.me/api/portraits/women/45.jpg',
    leaveType: 'Sick Leave',
    fromDate: '2025-06-08',
    toDate: '2025-06-09',
    reason: 'Fever and rest',
    status: 'P',
    role: 'Manager',
  },
  {
    id: '3',
    employeeName: 'Rohit Sharma',
    profilePic: 'https://randomuser.me/api/portraits/men/70.jpg',
    leaveType: 'Earned Leave',
    fromDate: '2025-06-15',
    toDate: '2025-06-20',
    reason: 'Vacation trip',
    status: 'P',
    role: 'Employee',
  },
];

export const expenses = [
  {
    id: '1',
    employeeName: 'Akhilesh Yadav',
    profilePic: 'https://randomuser.me/api/portraits/men/32.jpg',
    expenseType: 'Travel',
    amount: 1500,
    date: '2025-06-07',
    reason: 'Taxi fare to client meeting',
    status: 'P',
    approvedBy: '',
    role: 'Manager',
  },
  {
    id: '2',
    employeeName: 'Meena Kumari',
    profilePic: 'https://randomuser.me/api/portraits/women/45.jpg',
    expenseType: 'Food',
    amount: 600,
    date: '2025-06-08',
    reason: 'Lunch with client',
    status: 'A',
    approvedBy: 'Manager Anil',
    role: 'HR',
  },
  {
    id: '3',
    employeeName: 'Rohit Sharma',
    profilePic: 'https://randomuser.me/api/portraits/men/70.jpg',
    expenseType: 'Accommodation',
    amount: 3000,
    date: '2025-06-05',
    reason: 'Hotel stay during conference',
    status: 'R',
    approvedBy: 'HR Priya',
    role: 'Manager',
  },
  {
    id: '4',
    employeeName: 'Sita Verma',
    profilePic: 'https://randomuser.me/api/portraits/women/20.jpg',
    expenseType: 'Stationery',
    amount: 250,
    date: '2025-06-09',
    reason: 'Office supplies',
    status: 'P',
    approvedBy: '',
    role: 'Employee',
  },
  {
    id: '5',
    employeeName: 'Anuj Pandey',
    profilePic: 'https://randomuser.me/api/portraits/men/11.jpg',
    expenseType: 'Travel',
    amount: 2200,
    date: '2025-06-06',
    reason: 'Flight ticket for project work',
    status: 'A',
    approvedBy: 'Admin Ravi',
    role: 'Employee',
  },
];

export const inviteList = [
  {
    id: '1',
    name: 'Akhilesh Yadav',
    profilePic: 'https://randomuser.me/api/portraits/men/32.jpg',
    contact: '+918176004338',
  },
  {
    id: '2',
    name: 'Meena Kumari',
    profilePic: '',
    contact: '+918888888888',
  },
  {
    id: '3',
    name: 'Rohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '4',
    name: 'Rohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '5',
    name: 'Rohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '6',
    name: 'Rohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '7',
    name: 'Vohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '8',
    name: 'Sohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '9',
    name: 'Aohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
  {
    id: '10',
    name: 'Mohit Sharma',
    profilePic: '',
    contact: '+917777777777',
  },
];

export const menuItems = [
  {
    icon: 'calendar-check',
    label: 'Attendance',
    navigation: 'ReportsDownload',
    key: 'attendance',
    subTitle: 'Generate employee attendance reports',
  },
  {
    icon: 'users',
    label: 'Employee',
    navigation: 'ReportsDownload',
    key: 'employee',
    subTitle: 'Download employee details & records',
  },
  {
    icon: 'briefcase',
    label: 'CRM',
    navigation: 'ReportsDownload',
    key: 'crm',
    subTitle: 'Export customer relationship reports',
  },
  {
    icon: 'calendar-alt',
    label: 'Leave',
    navigation: 'ReportsDownload',
    key: 'leave',
    subTitle: 'View and download leave records',
  },
  {
    icon: 'tasks',
    label: 'Task',
    navigation: 'ReportsDownload',
    key: 'task',
    subTitle: 'Generate task event and status reports',
  },
    {
    icon: 'code-branch',
    label: 'Branch',
    navigation: 'ReportsDownload',
    key: 'branch',
    subTitle: 'Manage company branch and locations',
  },
   {
    icon: 'list-ol',
    label: 'Orders',
    navigation: 'ReportsDownload',
    key: 'ordersReport',
    subTitle: 'Product-based order and sales reports',
  },
  {
    icon: 'location-arrow',
    label: 'Employee Visits',
    navigation: 'ReportsDownload',
    key: 'visit',
    subTitle: 'Track and review employee visit reports.',
  },
    {
    icon: 'mobile-alt',
    label: 'Device Status',
    navigation: 'ReportsDownload',
    key: 'deviceStatus',
    subTitle: 'Track and review employee device status.',
  },
];

export const MonthList = [
  // { label: '1 Months', value: 1 },
  // { label: '2 Months', value: 2 },
  {label: '3 Months', value: 3},
  {label: '4 Months', value: 4},
  {label: '5 Months', value: 5},
  {label: '6 Months', value: 6},
  {label: '7 Months', value: 7},
  {label: '8 Months', value: 8},
  {label: '9 Months', value: 9},
  {label: '10 Months', value: 10},
  {label: '11 Months', value: 11},
  {label: '12 Months', value: 12},
];

export const ContactField = [
  // {label: 'Full Name', key: 'contactName', title: 'Contact Name*'},
  // {label: 'Company Name', key: 'companyName', title: 'Company Name*'},
  {
    label: '10 digites',
    key: 'mobileNumber',
    keyboardType: 'numeric',
    title: 'Mobile Number*',
  },
  {
    label: 'example@example.com',
    key: 'email',
    keyboardType: 'email-address',
    title: 'Email',
  },
  {label: 'Enter Your Address', key: 'address', title: 'Address*'},
  {label: 'Entyer Remarks', key: 'remarks', title: 'Remarks'},
];

export const cardData = [
  {
    label: 'Present',
    value: 10,
    backgroundColor: COLORS.lightGreenBg,
    borderLeftColor: COLORS.green,
  },
  {
    label: 'Absent',
    value: 10,
    backgroundColor: COLORS.lightRedBg,
    borderLeftColor: COLORS.errorTextColor,
  },
  {
    label: 'Half Day',
    value: 10,
    backgroundColor: '#fdffed',
    borderLeftColor: COLORS.yellow,
  },
  {
    label: 'Paid Leave',
    value: 10,
    backgroundColor: '#fbedff',
    borderLeftColor: '#d557fb',
  },
  {
    label: 'Week Of',
    value: 0,
    backgroundColor: '#f3f3f3',
    borderLeftColor: '#c3c3c3',
  },
];

export const getMonthDates = date => {
  const start = moment(date).startOf('month');
  const end = moment(date).endOf('month');
  const dates = [];

  for (let m = start.clone(); m.isSameOrBefore(end); m.add(1, 'day')) {
    dates.push(m.clone());
  }

  return dates;
};

export const dummyPath = [
  {latitude: 28.6139, longitude: 77.209},
  {latitude: 28.7041, longitude: 77.1025},
  {latitude: 28.5355, longitude: 77.391},
  {latitude: 28.4089, longitude: 77.3178},
];

export const openDialer = number => {
  if (number) {
    Linking.openURL(`tel:${number}`);
  } else {
  }
};

export const getIconName = type => {
  switch (type) {
    case 'T':
      return 'tasks'; // 📋 Task icon
    case 'R':
      return 'bell'; // 🔔 Reminder icon
    case 'E':
      return 'calendar-alt'; // 📅 Event icon
    default:
      return 'file-alt'; // fallback
  }
};

export const tasks = [
  {
    id: '1',
    icon: 'mobile-alt',
    title: 'App Design Review',
    due: 'Today, 3:00 PM',
    priority: 'High',
    badgeColor: '#fbb6ce',
    type: 'reminder',
  },
  {
    id: '2',
    icon: 'chart-pie',
    title: 'Q2 Report Analysis',
    due: 'Tomorrow, 11:00 AM',
    priority: 'Medium',
    type: 'task',
    badgeColor: '#c7d2fe',
  },
  {
    id: '3',
    icon: 'users',
    title: 'Team Meeting',
    due: 'Today, 10:00 AM',
    priority: 'Low',
    badgeColor: '#bae6fd',
    type: 'event',
  },
];

export const Actions = [
  {
    id: '1',
    date: '04 Aug',
    title: 'Visit with Client A',
    subTitle:
      'Call redfvvfevesdcjfcreucwskcicnducwjfcurjsdciwejdcwiecjwecuewfc',
  },
  {
    id: '2',
    date: '06 Aug',
    title: 'Team Meeting',
    subTitle: 'Discuss CRM integration',
  },
  {
    id: '3',
    date: '10 Aug',
    title: 'Follow-up with Vendor',
    subTitle: 'Pending contract approval',
  },
];

export const TypeData = [
  {value: 'O', label: 'Office'},
  {value: 'F', label: 'Field'},
];
