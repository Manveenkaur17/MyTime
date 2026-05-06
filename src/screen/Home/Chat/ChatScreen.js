import {
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {scaledHeightValue, scaledValue} from '../../../util/design.utils';
import TextInput from '../../../component/TextInput';
import {colors} from '../../../../assets/colors';
import {useTranslation} from 'react-i18next';
import Spinner from 'react-native-loading-spinner-overlay';
import SendMessageSheet from '../../../component/BottomSheets/SendMessageSheet';
import API from '../../../component/API';
import {socketURL} from '../../../../constants';
import {userRedux} from '../../../redux/slices/authSlice';
import {useSelector} from 'react-redux';
import {io} from 'socket.io-client';
import {revertTime} from '../../../util/common.utils';
import {showToast} from '../../../component/Toast';
import {Divider} from 'react-native-elements';

const ChatScreen = ({route}) => {
  const {t} = useTranslation();
  const userData = useSelector(userRedux);
  const sendMessageRef = useRef();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sheetData, setSheetData] = useState();
  const [messageList, setMessageList] = useState([]);
  const [channelBalance, setChannelBalance] = useState('');

  const apiInvoiceGeneration = async () => {
    setLoading(true);
    const routeApi = `invoice/generate_invoice`;
    const inputAPI = {
      email: route?.params?.email,
      msg: input,
      fundingTxidStr: route?.params?.funding_txid_str,
    };
    const response = await API({
      route: routeApi,
      body: inputAPI,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        setSheetData(response?.data);
        sendMessageRef?.current?.open();
      } else {
        showToast(0, response?.data?.msg);
      }
    }
  };

  const apiInvoicePay = async () => {
    setLoading(true);
    const routeApi = `invoice/pay_invoice`;
    const inputAPI = {
      fundingTxidStr: route?.params?.funding_txid_str,
      payment_request: sheetData?.res?.payment_request,
    };
    const response = await API({
      route: routeApi,
      body: inputAPI,
      method: 'POST',
    });
    setInput('');
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        sendMessageRef?.current?.close();
      } else {
        console.log(
          'Invoice Pay Error: ',
          response?.data?.payment_error,
        );
      }
    }
  };
  const apiCallGet = async () => {
    setLoading(true);
    const routeApi = `invoice/invoice_list/${route?.params?.funding_txid_str}`;
    const response = await API({
      route: routeApi,
      method: 'GET',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        setMessageList(response?.data?.res);
      } else {
        console.log('Error: ', response?.message);
      }
    }
  };
  useEffect(() => {
    apiCallGet();
    getChannelBalance();
  }, []);
  useEffect(() => {
    const userEmail = userData?.user?.email;
    const socket = io(socketURL, {
      query: {email: userEmail},
    });
    socket.on(`connect`, () => {
      console.log('Connected to WebSocket server new_invoice');
    });
    socket.on(`new_invoice`, msg => {
      if (msg?.data) {
        setMessageList(prevRes => [msg?.data, ...prevRes]);
      }
    });
    socket.on(`rejected`, msg => {
      if (msg?.data) {
        setMessageList(prevRes => [msg?.data, ...prevRes]);
      }
    });
    return () => {
      socket.disconnect();
      console.log('socket.disconnect(); new_invoice');
    };
  }, []);

  const getChannelBalance = async () => {
    const routeApi = `connection/channel_balance/${route?.params?.funding_txid_str}`;
    const response = await API({
      route: routeApi,
      method: 'GET',
    });
    if (response) {
      if (response?.data?.status) {
        setChannelBalance(response?.data?.res);
      } else {
        console.log('Balance Api Error:', response?.message);
      }
    }
  };

  const apiCancelInvoice = async () => {
    setLoading(true);
    const routeApi = `invoice/cancel_invoice/${sheetData?.res?.payment_request}`;
    const response = await API({
      route: routeApi,
      method: 'DELETE',
    });
    setLoading(false);
    sendMessageRef.current.close();
    setInput('');
    if (response) {
      if (response?.data?.status) {
      } else {
        showToast(0, 'Something went wrong');
      }
    }
  };

  return (
    <View style={styles.mainContainer}>
      <Spinner visible={loading} />
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS == 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={
          Platform.OS == 'ios' ? scaledHeightValue(75) : 0
        }>
        <View style={styles.channelBalanceView}>
          <View style={{justifyContent: 'space-between', flexDirection: 'row'}}>
            <Text style={{fontSize: 14, fontWeight: '600'}}>
              Channel Balance:
            </Text>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: colors.themeColor,
              }}>
              {channelBalance?.local_balance
                ? `${channelBalance?.local_balance} SATS`
                : '0.00 SATS'}
            </Text>
          </View>
          <Divider style={{margin: 5}} />
          <View
            style={{
              justifyContent: 'space-between',
              flexDirection: 'row',
            }}>
            <Text style={{fontSize: 14, fontWeight: '600'}}>
              Reserve Balance:
            </Text>
            <Text
              style={{
                fontSize: 13,
                fontWeight: '600',
                color: colors.pureBlack,
              }}>
              {channelBalance?.reserve_balance
                ? `${channelBalance?.reserve_balance} SATS`
                : '0.00 SATS'}
            </Text>
          </View>
        </View>
        <>
          <FlatList
            data={messageList}
            inverted={true}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: scaledHeightValue(20),
              // backgroundColor: 'green',
            }}
            renderItem={({item}) => {
              return (
                <>
                  <View
                    style={{
                      alignSelf:
                        item?.sender == userData?.user?.email
                          ? 'flex-end'
                          : 'flex-start',
                      marginHorizontal: scaledValue(5),
                    }}>
                    <Text
                      style={{
                        fontSize: scaledValue(10),
                        lineHeight: scaledValue(12),
                      }}>
                      {revertTime(item?.createdAt)}
                    </Text>
                  </View>
                  <TouchableOpacity
                    style={{
                      marginTop: scaledHeightValue(10),
                      alignSelf:
                        item?.sender == userData?.user?.email
                          ? 'flex-end'
                          : 'flex-start',
                      minWidth: scaledValue(60),
                      maxWidth: scaledValue(250),
                      backgroundColor:
                        item?.sender == userData?.user?.email
                          ? '#BEBEBE'
                          : '#b7cfdc',
                      borderRadius: scaledValue(5),
                      padding: scaledValue(8),
                      paddingBottom: 2,
                      paddingRight: 5,
                    }}>
                    <Text
                      style={{
                        fontSize: scaledValue(14),
                        fontWeight: '500',
                      }}>
                      {item?.memo}
                    </Text>
                    <Text
                      style={{
                        color: item?.status == 'paid' ? 'green' : 'red',
                        fontSize: 12,
                        paddingLeft: 2,
                        alignSelf: 'flex-end',
                      }}>
                      {item?.status}
                    </Text>
                  </TouchableOpacity>
                </>
              );
            }}
          />
          {route?.params?.status == 'open' && (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                marginBottom: scaledHeightValue(10),
              }}>
              <TextInput
                value={input}
                keyboardType={'email-address'}
                placeholder={t('Message')}
                placeholderTextColor={colors.inputPlaceholder}
                onChangeText={val => {
                  setInput(val);
                }}
                containerStyle={styles.containerStyleInput}
                inputContainerStyle={styles.inputContainerStyle}
              />
              <TouchableOpacity
                onPress={() => {
                  input && apiInvoiceGeneration();
                }}>
                <Image
                  source={require('../../../../assets/images/send.png')}
                  style={{
                    tintColor: colors.themeColor,
                    height: scaledValue(35),
                    width: scaledValue(35),
                  }}
                />
              </TouchableOpacity>
            </View>
          )}
        </>
      </KeyboardAvoidingView>
      <SendMessageSheet
        sendMessageRef={sendMessageRef}
        sheetData={sheetData}
        msg={input}
        onPress={apiInvoicePay}
        onCancel={apiCancelInvoice}
        loading={loading}
      />
    </View>
  );
};

export default ChatScreen;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingHorizontal: scaledValue(10),
    backgroundColor: 'lightgrey',
  },
  channelBalanceView: {
    marginHorizontal: -10,
    padding: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#ccc',
  },
  containerStyleInput: {
    width: '90%',
    paddingHorizontal: 10,
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: scaledValue(11),
  },
  inputContainerStyle: {
    borderRadius: scaledValue(11),
    height: scaledValue(50),
    borderWidth: 0,
    borderColor: colors.borderColor,
    borderBottomWidth: 0,
  },
  inputStyle: {
    color: colors.titleColor,
    fontSize: scaledValue(14),
  },
  eyeIcon: {
    height: scaledValue(25),
    width: scaledValue(25),
    marginLeft: scaledValue(5),
  },
  helperText: {
    paddingLeft: 0,
    alignSelf: 'center',
    color: colors?.themeColor,
  },
});
