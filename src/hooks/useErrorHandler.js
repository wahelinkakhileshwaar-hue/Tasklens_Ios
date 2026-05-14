import {logout} from '../store/auth/authSlice';
import {useAppDispatch} from '../store/store';
import Toast from 'react-native-toast-message';

const useErrorHandler = () => {
  const dispatch = useAppDispatch();

  const errorHandler = async (error, msg, navigation) => {
    // console.log(error?.response?.status,'error?.response?.status')
    // console.log(
    //   msg + '- ',
    //   error?.response?.data?.message || error?.message || error,
    // );

    //      Toast.show({
    //           type: 'error',
    //           text1:`${error?.response?.data?.message}` || 'Something went wrong',
    //         });

    if (error?.response?.status === 401 || error?.response?.status === 403) {
          Toast.show({
              type: 'error',
              text1:`${error?.response?.data?.message}`,
            });
      dispatch(logout());
      navigation.reset({
        index: 0,
        routes: [{name: 'LoginScreen'}],
      });
    }
  };

  return errorHandler;
};

export default useErrorHandler;