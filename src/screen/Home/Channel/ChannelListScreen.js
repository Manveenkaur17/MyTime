import {FlatList, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {scaledHeightValue, scaledValue} from '../../../util/design.utils';
import UserAvatar from 'react-native-user-avatar';
import {useNavigation} from '@react-navigation/native';
import API from '../../../component/API';
import Spinner from 'react-native-loading-spinner-overlay';
import {io} from 'socket.io-client';
import {socketURL} from '../../../../constants';
import {userRedux} from '../../../redux/slices/authSlice';
import {useSelector} from 'react-redux';
import CloseChannelSheet from '../../../component/BottomSheets/CloseChannelSheet';
import {showToast} from '../../../component/Toast';
const ChannelListScreen = ({route}) => {
  const request_id = route?.params?._id;
  const navigation = useNavigation();
  console.log('Route chatlist', route?.params);
  const closeChannelRBSheetRef = useRef();
  const userData = useSelector(userRedux);
  const [activeData, setActiveData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState('');
  const apiCallGet = async () => {
    setLoading(true);
    const routeApi = `connection/channel_list/${request_id}`;
    const response = await API({
      route: routeApi,
      method: 'GET',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        setActiveData(response?.data?.res);
      } else {
        console.log('List Api Error', response?.message);
      }
    }
  };
  useEffect(() => {
    apiCallGet();
  }, []);
  useEffect(() => {
    const userEmail = userData?.user?.email;
    const socket = io(socketURL, {
      query: {email: userEmail},
    });
    socket.on(`connect`, () => {
      console.log('Connected to WebSocket server channel');
    });
    socket.on(`channel`, msg => {
      if (msg?.data) {
        const channelExists = activeData.some(
          user => user?.funding_txid_str == msg?.data?.funding_txid_str,
        ); // Check if the channel exists

        if (channelExists) {
          // If exists, update the channel
          const updatedChannels = activeData.map(user => {
            if (user?.funding_txid_str == msg?.data?.funding_txid_str) {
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
          user => user?.funding_txid_str == msg?.data?.funding_txid_str,
        ); 

        if (channelExists) {
          const updatedChannels = activeData.map(user => {
            if (user?.funding_txid_str == msg?.data?.funding_txid_str) {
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
      console.log('socket.disconnect(); channel');
    };
  }, []);
  const apiCloseChannel = async () => {
    setLoading(true);
    const routeApi = `connection/close_channel`;
    const inputAPI = {
      fundingTxidStr: selected?.funding_txid_str,
      outputIndex: selected?.output_index,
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
      <Spinner visible={loading} />
      <FlatList
        data={activeData}
        contentContainerStyle={{flex: 1}}
        renderItem={({item}) => {
          return (
            <TouchableOpacity
              onPress={() => {
                if (item?.status == 'pending_open') {
                  showToast(0, 'Channel is not currently active');
                } else {
                  navigation?.navigate('MailScreen', item);
                }
              }}
              style={{
                height: scaledValue(65),
                width: '100%',
                paddingHorizontal: scaledValue(10),
                alignItems: 'center',
                flexDirection: 'row',
              }}>
              <UserAvatar
                size={50}
                name={item?.memo}
                style={{
                  borderRadius: scaledValue(15),
                  height: scaledValue(50),
                  width: scaledValue(50),
                }}
              />
              <View
                style={{
                  marginLeft: scaledValue(10),
                  justifyContent: 'center',
                }}>
                <Text
                  ellipsizeMode="tail"
                  numberOfLines={1}
                  style={{
                    fontSize: scaledValue(18),
                    fontWeight: '600',
                    width: scaledValue(220),
                    color: 'rgba(0, 0, 0, 0.65)',
                  }}>
                  {item?.memo}
                  {''}
                </Text>
                <Text style={{color: 'rgba(0, 0, 0, 0.65)', fontWeight: 500}}>
                  {item?.status}
                </Text>
              </View>
              {item?.status == 'open' && (
                <TouchableOpacity
                  onPress={() => {
                    setSelected(item);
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
        ListEmptyComponent={
          <View style={styles.emptyComponent}>
            <Text style={styles.emptyText}>No Channel Available</Text>
          </View>
        }
      />
      <TouchableOpacity
        onPress={() => {
          navigation.navigate('ChannelCreationScreen', route?.params);
        }}
        style={styles.createButton}>
        <Text style={{fontWeight: '600', color: 'rgba(0, 0, 0, 0.65)'}}>
          Create
        </Text>
      </TouchableOpacity>
      <CloseChannelSheet
        closeChannelRBSheetRef={closeChannelRBSheetRef}
        selected={selected}
        onPress={apiCloseChannel}
      />
    </View>
  );
};

export default ChannelListScreen;

const styles = StyleSheet.create({
  backArrowMainView: {},
  backArrow: {
    height: scaledValue(20),
    width: scaledValue(20),
  },
  createButton: {
    height: scaledValue(40),
    width: scaledValue(80),
    borderRadius: scaledValue(30),
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 5,
    position: 'absolute',
    bottom: scaledHeightValue(40),
    right: scaledValue(20),
  },
  emptyComponent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    height: 500,
  },
  emptyText: {
    fontSize: 17,
    color: 'rgba(71, 72, 71, 0.6)',
  },
});
