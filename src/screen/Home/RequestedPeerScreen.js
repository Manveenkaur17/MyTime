import {
  FlatList,
  RefreshControl,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import UserAvatar from 'react-native-user-avatar';
import {useIsFocused} from '@react-navigation/native';
import API from '../../component/API';
import Spinner from 'react-native-loading-spinner-overlay';
import {colors} from '../../../assets/colors';
import FastImage from 'react-native-fast-image';
import {io} from 'socket.io-client';
import {socketURL} from '../../../constants';
import {userRedux} from '../../redux/slices/authSlice';
import {useSelector} from 'react-redux';

const RequestedPeerScreen = () => {
  const userData = useSelector(userRedux);
  const [requestData, setRequestData] = useState([]);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();
  const [initialApiCall, setInitialApiCall] = useState(true);

  const apiCallGet = async (noLoading = false) => {
    noLoading && setLoading(true);
    const routeApiRequest = `connection/request_list/sended`;
    const responseRequest = await API({
      route: routeApiRequest,
      method: 'GET',
    });
    setLoading(false);
    if (responseRequest) {
      if (responseRequest?.data?.status) {
        setRequestData(responseRequest?.data?.res);
      } else {
        console.log('Request Api Error: ', responseRequest?.message);
      }
    }
  };
  useEffect(() => {
    apiCallGet(initialApiCall);
    setInitialApiCall(false);
  }, [isFocused]);
  useEffect(() => {
    if(isFocused){
      const userEmail = userData?.user?.email;
      const socket = io(socketURL, {
        query: {email: userEmail},
      });
      socket.on(`connect`, () => {
        console.log('Connected to WebSocket server requested');
      });
      socket.on(`requested`, msg => {
        if (msg?.data) {
          setRequestData(prevRes => [msg?.data, ...prevRes]);
        }
      });
      return () => {
        socket.disconnect();
      };
    }
  }, [userData, socketURL, isFocused]);
  return (
    <View style={{flex: 1, backgroundColor: 'lightgrey'}}>
      {loading ? (
        <Spinner visible={loading} />
      ) : (
        <FlatList
          ListEmptyComponent={() => {
            return (
              <Text
                style={{
                  fontSize: 25,
                  fontWeight: 'bold',
                  color: colors.themeColor,
                  textAlign: 'center',
                  marginTop: scaledHeightValue(200),
                }}>
                {'No Data found'}
              </Text>
            );
          }}
          data={requestData}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={apiCallGet} />
          }
          renderItem={({item}) => {
            return (
              <TouchableOpacity
                activeOpacity={0.9}
                // onPress={() => {
                //   navigation?.navigate('StackScreens', {
                //     screen: 'ChannelListScreen',
                //     params: item,
                //   });
                // }}
                style={{
                  height: scaledValue(60),
                  flexDirection: 'row',
                  alignItems: 'center',
                  width: '100%',
                  paddingHorizontal: scaledValue(15),
                }}>
                {item?.profile_pic ? (
                  <FastImage
                    source={{uri: item?.profile_pic}}
                    style={{
                      height: scaledValue(50),
                      width: scaledValue(50),
                      borderRadius: scaledValue(15),
                    }}
                  />
                ) : (
                  <UserAvatar
                    size={50}
                    name={item?.firstName}
                    style={{borderRadius: scaledValue(15)}}
                  />
                )}
                <View
                  style={{
                    marginLeft: scaledValue(10),
                    width: scaledValue(250),
                  }}>
                  <Text
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    style={{fontSize: scaledValue(18), fontWeight: '600'}}>
                    {`${item?.firstName} ${item?.lastName}`}
                    {''}
                  </Text>
                  <Text
                    ellipsizeMode="tail"
                    numberOfLines={1}
                    style={{fontSize: scaledValue(12)}}>
                    {item?.email}
                    {''}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
};

export default RequestedPeerScreen;