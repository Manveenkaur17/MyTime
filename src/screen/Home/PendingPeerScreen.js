import {
  FlatList,
  Image,
  RefreshControl,
  StyleSheet,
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

const PendingPeerScreen = () => {
  const userData = useSelector(userRedux);
  const [pendingData, setPendingData] = useState([]);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();
  const [initialApiCall, setInitialApiCall] = useState(true);

  useEffect(() => {
    if(isFocused){
      const userEmail = userData?.user?.email;
  
      const socket = io(socketURL, {
        transports: ['websocket'],
        query: {email: userEmail},
      });
      socket.on(`connect`, () => {
        console.log('Connected to WebSocket server pending');
      });
  
      socket.on(`pending`, msg => {
        if (msg?.data) {
          setPendingData(prevRes => [msg?.data, ...prevRes]);
        }
      });
  
      socket.on('connect_error', error => {
        console.error('Socket connection error:', error);
      });
      return () => {
        // socket.emit('unsubscribe', `/users/${userData?._id}/contacts`);
        socket.disconnect();
        console.log('socket.disconnect(); pending');
      };
    }
  }, [userData, socketURL, isFocused]);

  const apiCallGet = async (noLoading = false) => {
    noLoading && setLoading(true);
    const routeApiPending = `connection/request_list/pending`;
    const responsePending = await API({
      route: routeApiPending,
      method: 'GET',
    });
    setLoading(false);
    if (responsePending) {
      if (responsePending?.data?.status) {
        setPendingData(responsePending?.data?.res);
      } else {
        console.log('Error: ', responsePending?.message);
      }
    }
  };
  useEffect(() => {
    apiCallGet(initialApiCall);
    setInitialApiCall(false);
  }, [isFocused]);

  const acceptRequest = async id => {
    setLoading(true);
    const routeApi = `connection/accept_request/${id}`;
    const response = await API({
      route: routeApi,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        setPendingData(pendingData.filter(item => item._id != id));
      } else {
        console.log('AcceptRequest Error: ', response);
      }
    }
  };
  const rejectRequest = async id => {
    setLoading(true);
    const routeApi = `connection/reject_request/${id}`;
    const response = await API({
      route: routeApi,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        setPendingData(pendingData.filter(item => item._id != id));
      } else {
        console.log('RejectRequest Error:', response?.message);
      }
    }
  };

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
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={apiCallGet} />
          }
          data={pendingData}
          renderItem={({item}) => {
            return (
              <TouchableOpacity
                activeOpacity={0.9}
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
                    width: scaledValue(200),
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
                <View
                  style={{
                    flexDirection: 'row',
                    marginLeft: 'auto',
                  }}>
                  <TouchableOpacity
                    onPress={() => {
                      acceptRequest(item?._id);
                    }}>
                    <Image
                      source={require('../../../assets/images/checked.png')}
                      style={{
                        height: scaledValue(35),
                        width: scaledValue(35),
                        padding: scaledValue(5),
                      }}
                    />
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      rejectRequest(item?._id);
                    }}>
                    <Image
                      source={require('../../../assets/images/cancel.png')}
                      style={{
                        height: scaledValue(35),
                        width: scaledValue(35),
                        padding: scaledValue(5),
                        marginLeft: scaledValue(5),
                      }}
                    />
                  </TouchableOpacity>
                </View>
              </TouchableOpacity>
            );
          }}
        />
      )}
    </View>
  );
};

export default PendingPeerScreen;