import {removeStoredItem} from './Storage';
import Toast from 'react-native-toast-message';
const ErrorHandler = async ({error, navigation, msg}) => {
  // console.log(
  //   msg + '- ',
  //   error?.response?.data?.msg || error?.message || error,
  // );
         Toast.show({
           type: 'error',
           text1: `${error?.response?.data?.msg || error?.message || 'Something went wrong'}`,
         });

  if (error?.response?.isTokenExpired && navigation) {
    await removeStoredItem('user');
    navigation.reset({
      index: 0,
      routes: [{name: 'LoginScreen'}],
    });
  }
};

export default ErrorHandler;