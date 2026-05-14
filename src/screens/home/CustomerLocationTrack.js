import {View} from 'react-native';
import React from 'react';
import BackgroundScreen from '../../components/Custom/BackgroundScreen';
import LeadLocationTrack from '../../components/LeadLocationTrack';
import {useAppSelector} from '../../store/store';
const CustomerLocationTrack = ({route}) => {
  const dateOfJoin = route?.params?.joiningDate;
  const presentDate = route?.params?.presentDate;
  const authData = useAppSelector(state => state.auth.authData);
  const EmpId = authData?.userId;
  return (
    <View style={{flex: 1, backgroundColor: 'white'}}>
      <BackgroundScreen
        isHeader={true}
        isImage={false}
        headerTitle={'Track'}
        imageURL={''}
        isTask={true}
      />
      <LeadLocationTrack dateOfJoin={dateOfJoin} EmpId={EmpId} presentDate={presentDate}/>
    </View>
  );
};
export default CustomerLocationTrack;
