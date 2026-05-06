import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import UserAvatar from 'react-native-user-avatar';
import {useIsFocused, useNavigation} from '@react-navigation/native';
import API from '../../component/API';
import Spinner from 'react-native-loading-spinner-overlay';
import {colors} from '../../../assets/colors';
import FastImage from 'react-native-fast-image';
import {socketURL} from '../../../constants';
import {userRedux} from '../../redux/slices/authSlice';
import {useSelector} from 'react-redux';
import {io} from 'socket.io-client';
import {showToast} from '../../component/Toast';
import {channelStatus} from '../../util/common.utils';
import CloseChannelSheet from '../../component/BottomSheets/CloseChannelSheet';

const ActivePeerScreen = () => {
  const navigation = useNavigation();
  const closeChannelRBSheetRef = useRef();
  const [selectedStatus, setSelectedStatus] = useState('');
  const userData = useSelector(userRedux);
  const [activeData, setActiveData] = useState([]);
  const [loading, setLoading] = useState(false);
  const isFocused = useIsFocused();
  const [initialApiCall, setInitialApiCall] = useState(true);

  useEffect(() => {
    if (isFocused) {
      const userEmail = userData?.user?.email;
      const socket = io(socketURL, {
        transports: ['websocket'],
        query: {email: userEmail},
      });
      socket.on(`connect`, () => {
        console.log('Connected to WebSocket server accepted');
      });
      socket.on(`accept`, msg => {
        if (msg?.data) {
          setActiveData(prevRes => [msg?.data, ...prevRes]);
        }
      });
      socket.on('connect_error', error => {
        if (socket.active) {
          // temporary failure, the socket will automatically try to reconnect
        } else {
          // the connection was denied by the server
          // in that case, `socket.connect()` must be manually called in order to reconnect
          console.log(error.message);
        }
      });
      socket.on(`channel`, msg => {
        if (msg?.data) {
          const channelExists = activeData.some(
            user =>
              user?.channel?.funding_txid_str == msg?.data?.funding_txid_str,
          ); // Check if the channel exists

          if (channelExists) {
            // If exists, update the channel
            const updatedChannels = activeData.map(user => {
              if (
                user?.channel?.funding_txid_str == msg?.data?.funding_txid_str
              ) {
                return {...user, status: msg?.data?.status}; // Update existing channel
              }
              return user; // Return unchanged channel
            });
            setActiveData(updatedChannels);
          } else {
            setActiveData([...activeData, msg?.data]); // Add new user to the list
          }
        }
      });
      socket.on(`channel_error`, msg => {
        if (msg?.data) {
          const channelExists = activeData.some(
            user =>
              user?.channel?.funding_txid_str == msg?.data?.funding_txid_str,
          ); // Check if the channel exists

          if (channelExists) {
            // If exists, update the channel
            const updatedChannels = activeData.map(user => {
              if (
                user?.channel?.funding_txid_str == msg?.data?.funding_txid_str
              ) {
                return {...user, status: 'open'}; // Update existing channel
              }
              return user; // Return unchanged channel
            });
            setActiveData(updatedChannels);
            showToast(0, `${msg?.data?.message} ${msg?.data?.memo}.`);
          }
        }
      });
      return () => {
        socket.disconnect();
        console.log('socket.disconnect(); accepted');
      };
    }
  }, [userData, socketURL, isFocused]);


  const apiCallGet = async (noLoading = false) => {
    noLoading && setLoading(true);
    const routeApiActive = `connection/request_list/accepted`;
    const responseActive = await API({
      route: routeApiActive,
      method: 'GET',
    });
    noLoading && setLoading(false);
    if (responseActive) {
      if (responseActive?.data?.status) {
        setActiveData(responseActive?.data?.res);
      } else {
        console.log('Active List Error:', responseActive?.message);
      }
    }
  };
  useEffect(() => {
    apiCallGet(initialApiCall);
    setInitialApiCall(false);
  }, [isFocused]);

  const apiCloseChannel = async () => {
    setLoading(true);
    const routeApi = `connection/close_channel`;
    const inputAPI = {
      fundingTxidStr: selectedStatus?.channel?.funding_txid_str,
      outputIndex: selectedStatus?.channel?.output_index,
    };
    const response = await API({
      route: routeApi,
      body: inputAPI,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        closeChannelRBSheetRef?.current?.close();
        showToast(1, 'Channel Close is in progress');
      } else {
        console.log('Error: ', response?.message);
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
              <Text style={styles.placeholderText}>{'No Data found'}</Text>
            );
          }}
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={apiCallGet} />
          }
          data={activeData}
          renderItem={({item}) => {
            return (
              <TouchableOpacity
                onPress={() => {
                  if (item?.channel?.status == 'pending_open') {
                    showToast(0, 'Channel is not currently active');
                  } else {
                    navigation?.navigate('StackScreens', {
                      screen: 'MailScreen',
                      params: item,
                    });
                  }
                }}
                style={styles.touchableStyle}>
                {item?.profile_pic ? (
                  <FastImage
                    source={{uri: item?.profile_pic}}
                    style={styles.profilePic}
                  />
                ) : (
                  <UserAvatar
                    size={50}
                    name={item?.firstName}
                    style={{borderRadius: scaledValue(15)}}
                  />
                )}
                <View style={{marginLeft: scaledValue(10)}}>
                  <Text style={styles.userNameText}>
                    {`${item?.firstName} ${item?.lastName}`}
                  </Text>
                  <Text style={{fontSize: scaledValue(12)}}>{item?.email}</Text>
                  <Text
                    style={{
                      color: 'rgba(0, 0, 0, 0.65)',
                      fontWeight: 500,
                      fontSize: scaledValue(12),
                    }}>
                    <Text style={{fontWeight: '600', color: 'black'}}>
                      Status:
                    </Text>{' '}
                    {channelStatus[item?.channel?.status]}
                  </Text>
                </View>
                {item?.channel?.status == 'open' && (
                  <TouchableOpacity
                    onPress={() => {
                      setSelectedStatus(item);
                      closeChannelRBSheetRef?.current?.open();
                    }}
                    style={{
                      borderRadius: scaledValue(25),
                      borderWidth: 0.5,
                      paddingVertical: scaledValue(8),
                      paddingHorizontal: scaledValue(8),
                      position: 'absolute',
                      right: scaledValue(10),
                    }}>
                    <Text style={{color: 'rgba(0, 0, 0, 0.65)'}}>Close</Text>
                  </TouchableOpacity>
                )}
              </TouchableOpacity>
            );
          }}
        />
      )}
      <CloseChannelSheet
        closeChannelRBSheetRef={closeChannelRBSheetRef}
        selected={selectedStatus}
        onPress={apiCloseChannel}
      />
    </View>
  );
};

export default ActivePeerScreen;

const styles = StyleSheet.create({
  placeholderText: {
    fontSize: 25,
    fontWeight: 'bold',
    color: colors.themeColor,
    textAlign: 'center',
    marginTop: scaledHeightValue(200),
  },
  touchableStyle: {
    height: scaledValue(60),
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    paddingHorizontal: scaledValue(15),
    marginTop: scaledValue(8),
  },
  profilePic: {
    height: scaledValue(50),
    width: scaledValue(50),
    borderRadius: scaledValue(15),
  },
  userNameText: {fontSize: scaledValue(18), fontWeight: '600'},
});
