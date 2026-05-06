import {StyleSheet, View} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import TextInput from '../../../component/TextInput';
import {isEmptyString} from '../../../util/common.utils';
import {HelperText} from 'react-native-paper';
import {scaledHeightValue, scaledValue} from '../../../util/design.utils';
import {colors} from '../../../../assets/colors';
import {useTranslation} from 'react-i18next';
import GButton from '../../../component/Buttons/GButton';
import Spinner from 'react-native-loading-spinner-overlay';
import {showToast} from '../../../component/Toast';
import API from '../../../component/API';

const ChannelCreationScreen = ({navigation, route}) => {
  const {t} = useTranslation();
  const [loading, setLoading] = useState(false);
  const [buttonDisabled, setButtonDisabled] = useState(true);
  const [value, setValue] = useState({
    memo: '',
    amount: '',
  });

  const [hasError, setHasError] = useState({
    memo: false,
    amount: false,
  });
  const inputMemo = useRef();
  const inputAmount = useRef();

  function isNumeric(value) {
    return /^\d+(\.\d+)?$/.test(value);
  }

  useEffect(() => {
    setButtonDisabled(!(value?.amount >= 20000) || isEmptyString(value?.memo));
  }, [value]);

  const apiCallChannelCreation = async () => {
    // if (userData?.wallet_balance?.confirmed_balance >= value?.amount) {
    setLoading(true);
    const routeApi = `connection/open_channel`;
    const input = {
      email: route?.params?.email,
      amount: parseInt(value?.amount),
      memo: value?.memo,
      request_id: route?.params?._id,
    };
    console.log('input apiCallChannelCreation', input);
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    console.log('response apiCallChannelCreation', response?.data);
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        showToast(1, response?.data?.msg);
        navigation.goBack();
      } else {
        showToast(0, response?.data?.msg);
        console.log(
          'response apiCallChannelCreation error',
          response?.data?.msg,
        );
      }
    }
  };
  return (
    <View style={{flex: 1, alignItems: 'center', backgroundColor: 'lightgrey'}}>
      <Spinner visible={loading} />
      <TextInput
        inputRef={inputMemo}
        value={value?.memo}
        placeholder={t('memo')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setValue({...value, memo: val});
          if (isEmptyString(val)) setHasError({...hasError, memo: true});
          else {
            setHasError({...hasError, memo: false});
          }
        }}
        containerStyle={styles.containerStyleInput}
        inputContainerStyle={styles.inputContainerStyle}
      />
      {hasError?.memo && (
        <HelperText
          type="info"
          visible={hasError?.memo}
          style={styles.helperText}>
          {t('error_message_memo')}
        </HelperText>
      )}
      <TextInput
        inputRef={inputAmount}
        value={value?.amount}
        keyboardType="numeric"
        placeholder={t('channel_balance')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setValue({...value, amount: val});
          if (!isNumeric(val) || Number(val) < 20000)
            setHasError({...hasError, amount: true});
          else {
            setHasError({...hasError, amount: false});
          }
        }}
        containerStyle={styles.containerStyleInput}
        inputContainerStyle={styles.inputContainerStyle}
      />
      {hasError?.amount && (
        <HelperText
          type="info"
          visible={hasError?.amount}
          style={styles.helperText}>
          {`${t('error_message_channel')}20000`}
        </HelperText>
      )}
      <GButton
        title={'Create Channel'}
        onPress={apiCallChannelCreation}
        style={{
          width: scaledValue(200),
          marginTop: 'auto',
          marginBottom: scaledHeightValue(50),
        }}
        disabled={buttonDisabled}
      />
    </View>
  );
};

export default ChannelCreationScreen;

const styles = StyleSheet.create({
  containerStyleInput: {
    width: '90%',
    paddingHorizontal: 10,
    marginTop: scaledValue(19),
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
