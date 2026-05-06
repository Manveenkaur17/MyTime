import {
  ActivityIndicator,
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
import SendMessageSheet from '../../../component/BottomSheets/SendMessageSheet';
import API from '../../../component/API';
import {socketURL} from '../../../../constants';
import {userRedux} from '../../../redux/slices/authSlice';
import {useSelector} from 'react-redux';
import {io} from 'socket.io-client';
import {showToast} from '../../../component/Toast';
import {sendIcon} from '../../../util/Images';
import MailCard from './MailCard';

const MailScreen = ({navigation, route}) => {
  const userData = useSelector(userRedux);
  const sendMessageRef = useRef();
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [sheetData, setSheetData] = useState();
  const [messageList, setMessageList] = useState([]);
  const subjectWordLimit = 80;
  const bodyWordLimit = 500;
  const [formvalue, setFormValue] = useState({
    subject: '',
    body: '',
  });

  useEffect(() => {
    navigation.setOptions({
      headerRight: () =>
        messageList?.length == 0 ? (
          <TouchableOpacity
            style={styles.cartView}
            onPress={() => apiEmailInvoice()}>
            <Image
              source={sendIcon}
              style={styles.headerRight}
              tintColor={messageList?.length == 0 ? '#03A5BE' : 'lightgrey'}
            />
          </TouchableOpacity>
        ) : null,
    });
  }, [formvalue, messageList]);

  const apiEmailInvoice = async () => {
    setLoading(true);
    const routeApi = `invoice/email_invoice`;
    const inputAPI = {
      email: route?.params?.email,
      subject: formvalue?.subject,
      description: formvalue?.body,
      fundingTxidStr:
        route?.params?.channel?.funding_txid_str ||
        route?.params?.funding_txid_str,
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
        setSheetData(response?.data);
        sendMessageRef?.current?.open();
      } else {
        showToast(0, response?.data?.msg);
      }
    }
  };

  const apiPayEmailInvoice = async () => {
    setLoading(true);
    const routeApi = `invoice/pay_email_invoice`;
    const inputAPI = {
      fundingTxidStr:
        route?.params?.channel?.funding_txid_str ||
        route?.params?.funding_txid_str,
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
        // setSheetData(response?.data);
        sendMessageRef?.current?.close();
      } else {
        console.log(
          'Mail Invoice Error:',
          response?.data?.payment_error,
        );
      }
    }
  };

  const apiInvoiceList = async () => {
    setLoading(true);
    const routeApi = `invoice/invoice_list/${
      route?.params?.channel?.funding_txid_str ||
      route?.params?.funding_txid_str
    }?type=email_msg`;
    const response = await API({
      route: routeApi,
    });

    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        setMessageList(response?.data?.res);
      } else {
        console.log('Invoice List Error:', response?.message);
      }
    }
  };
  useEffect(() => {
    apiInvoiceList();
  }, []);

  useEffect(() => {
    const userEmail = userData?.user?.email;
    const socket = io(socketURL, {
      query: {email: userEmail},
    });
    socket.on(`connect`, () => {
      console.log('Connected to Email Invoice WebSocket server');
    });
    socket.on(`email_invoice`, msg => {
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
      console.log('Email Invoice Socket Disconnected');
    };
  }, []);

  const apiCancelEmailInvoice = async () => {
    setLoading(true);
    const routeApi = `invoice/cancel_email_invoice/${sheetData?.res?.payment_request}`;
    const response = await API({
      route: routeApi,
      method: 'DELETE',
    });
    setLoading(false);
    sendMessageRef.current.close();
    setInput('');
    if (response) {
      if (response?.data?.status) {
        showToast(1, response?.data?.msg);
      } else {
        showToast(0, 'Something went wrong');
      }
    }
  };

  const handleSubjectTextChange = inputText => {
    if (inputText?.length <= subjectWordLimit) {
      setFormValue({...formvalue, subject: inputText});
    }
  };

  const handleBodyTextChange = inputText => {
    if (inputText?.length <= bodyWordLimit) {
      setFormValue({...formvalue, body: inputText});
    }
  };

  if (loading) {
    return (
      <View
        style={[
          styles.mainContainer,
          {flex: 1, alignItems: 'center', justifyContent: 'center'},
        ]}>
        <ActivityIndicator size={'large'} />
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS == 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={
          Platform.OS == 'ios' ? scaledHeightValue(75) : 0
        }>
        {messageList?.length == 0 && (
          <View style={{flex: 1, backgroundColor: 'lightgrey'}}>
            <TextInput
              value={userData?.user?.email}
              editable={false}
              placeholderTextColor={colors.subTitleGray}
              containerStyle={styles.containerStyleInput}
              inputContainerStyle={styles.inputContainerStyle}
              inputStyle={{color: colors.inputPlaceholder}}
              leftIcon={
                <Text
                  style={{
                    color: colors.subTitleGray,
                    fontSize: scaledValue(16),
                  }}>
                  From:
                </Text>
              }
            />
            <TextInput
              value={route?.params?.email}
              editable={false}
              placeholderTextColor={colors.subTitleGray}
              containerStyle={styles.containerStyleInput}
              inputContainerStyle={styles.inputContainerStyle}
              inputStyle={{color: colors.inputPlaceholder}}
              leftIcon={
                <Text
                  style={{
                    color: colors.subTitleGray,
                    fontSize: scaledValue(16),
                  }}>
                  To:
                </Text>
              }
            />
            <TextInput
              value={formvalue?.subject}
              placeholder="Subject"
              placeholderTextColor={colors.subTitleGray}
              onChangeText={handleSubjectTextChange}
              containerStyle={styles.containerStyleInput}
              inputContainerStyle={styles.inputContainerStyle}
              rightIcon={
                <Text>
                  {formvalue?.subject?.length}/{subjectWordLimit}
                </Text>
              }
            />
            <View style={{position: 'relative'}}>
              <TextInput
                value={formvalue?.body}
                multiline
                placeholder="Compose email"
                numberOfLines={5}
                placeholderTextColor={colors.subTitleGray}
                onChangeText={handleBodyTextChange}
                containerStyle={styles.containerBodyStyleInput}
                inputContainerStyle={styles.inputBodyContainerStyle}
                inputStyle={styles.inputStyle}
              />
              <Text
                style={{
                  position: 'absolute',
                  right: 0,
                  top: scaledValue(32),
                  paddingHorizontal: scaledValue(10),
                }}>
                {formvalue?.body?.length}/{bodyWordLimit}
              </Text>
            </View>
          </View>
        )}

        {messageList?.length > 0 && (
          <FlatList
            data={messageList}
            showsVerticalScrollIndicator={false}
            renderItem={({item}) => {
              return <MailCard item={item} />;
            }}
          />
        )}
      </KeyboardAvoidingView>
      <SendMessageSheet
        formvalue={formvalue}
        sendMessageRef={sendMessageRef}
        sheetData={sheetData}
        msg={input}
        onPress={apiPayEmailInvoice}
        onCancel={apiCancelEmailInvoice}
        loading={loading}
      />
    </View>
  );
};

export default MailScreen;

const styles = StyleSheet.create({
  mainContainer: {
    flex: 1,
    paddingHorizontal: scaledValue(10),
    backgroundColor: 'lightgrey',
  },
  containerStyleInput: {
    width: '100%',
    paddingHorizontal: 10,
    marginTop: scaledValue(19),
  },

  containerBodyStyleInput: {
    width: '85%',
    height: scaledValue(200),
    marginTop: scaledValue(19),
    borderRadius: scaledValue(11),
    textAlignVertical: 'top',
  },

  inputStyle: {
    height: scaledValue(200),
    color: colors.titleColor,
    textAlignVertical: 'top',
  },

  inputContainerStyle: {
    height: scaledValue(50),
    borderColor: '#c7c9c7',
  },

  inputBodyContainerStyle: {
    borderRadius: scaledValue(11),
    borderWidth: 0,
    borderColor: colors.borderColor,
    borderBottomWidth: 0,
  },

  helperText: {
    paddingLeft: 0,
    alignSelf: 'center',
    color: colors?.themeColor,
  },
  cartView: {
    height: scaledValue(35),
    width: scaledValue(35),
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerRight: {
    height: scaledValue(20),
    width: scaledValue(20),
  },
});
