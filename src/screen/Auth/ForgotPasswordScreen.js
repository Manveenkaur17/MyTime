import { StyleSheet, Text, View } from 'react-native';
import React, { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import TextInput from '../../component/TextInput';
import { colors } from '../../../assets/colors';
import { isEmailValid, isEmptyString } from '../../util/common.utils';
import { scaledHeightValue, scaledValue } from '../../util/design.utils';
import { HelperText } from 'react-native-paper';
import GButton from '../../component/Buttons/GButton';
import OTPFillSheet from '../../component/BottomSheets/OTPFillSheet';
import { showToast } from '../../component/Toast';
import API from '../../component/API';
import { useNavigation } from '@react-navigation/native';
import Spinner from 'react-native-loading-spinner-overlay';

const ForgotPasswordScreen = () => {
  const { t } = useTranslation();
  const otpRBSheetRef = useRef();
  const navigation = useNavigation();
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [OTPError, setOTPError] = useState('');
  const [hasError, setHasError] = useState({
    email: false,
  });
  const apiCallSendOTP = async () => {
    setLoading(true);
    const routeApi = `user/otp`;
    const input = {
      email: email,
      type: 'reset-password',
    };
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        showToast(1, t(`OTP successfully send to ${email}`));
        otpRBSheetRef?.current?.open();
      } else {
        showToast(0, response?.data?.msg);
      }
    }
  };
  const apiCallVerifyOTP = async otp => {
    console.log('apiCallVerifyOTP:', otp);
    setLoading(true);
    const routeApi = `user/verify_otp`;
    const input = {
      email: email,
      otp: otp,
      type: 'reset-password',
    };
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    console.log('Verify OTP response: ', response?.data);
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        otpRBSheetRef?.current?.close();
        navigation.navigate('NewPassword', { data: response?.data });
      } else {
        console.log('Verify OTP Error: ', response?.data?.error);
        // showToast(0, t('something_went_wrong'));
        if (
          response?.data?.error == 'invalid_fields' ||
          response?.data?.error == 'missing_fields'
        ) {
          setOTPError('Wrong OTP');
        } else {
          showToast(0, t('something_went_wrong'));
        }
      }
    }
  };

  return (
    <View style={{ flex: 1, alignItems: 'center' }}>
      <Spinner
        //visibility of Overlay Loading Spinner
        visible={loading}
      />
      <Text
        style={{
          fontSize: 22,
          fontWeight: 'bold',
          marginTop: scaledHeightValue(50),
        }}>
        {t('forgot_password')}
      </Text>
      <Text
        style={{
          textAlign: 'center',
          fontSize: 18,
          fontWeight: '500',
          width: '80%',
          marginTop: scaledHeightValue(30),
        }}>
        {t('share_email')}
      </Text>
      <TextInput
        value={email}
        autoCapitalize="none"
        keyboardType={'email-address'}
        placeholder={t('email')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setEmail(val);
          if (isEmptyString(val) ? false : !isEmailValid(val))
            setHasError({ ...hasError, email: true });
          else {
            setHasError({ ...hasError, email: false });
          }
        }}
        containerStyle={[
          styles.containerStyleInput,
          { marginTop: scaledHeightValue(50) },
        ]}
        inputContainerStyle={styles.inputContainerStyle}
      // onSubmitEditing={() => inputPassword?.current?.focus()}
      />
      {hasError?.email && (
        <HelperText
          type="info"
          visible={hasError?.email}
          style={styles.helperText}>
          {t('error_message_register_email')}
        </HelperText>
      )}
      <GButton
        title={t('send_otp')}
        disabled={!email}
        onPress={() => {
          //   navigation.navigate('NewPassword');
          apiCallSendOTP();
        }}
        style={{ width: scaledValue(200), marginTop: scaledHeightValue(80) }}
      />
      <OTPFillSheet
        otpRBSheetRef={otpRBSheetRef}
        apiCallVerifyOTP={apiCallVerifyOTP}
        onPress={() => {
          console.log('hello OTPFillSheet');
          // apiCallVerifyOTP();
        }}
        apiCallSendOTP={() => apiCallSendOTP()}
        email={email}
        OTPError={OTPError}
        setOTPError={setOTPError}
      />
    </View>
  );
};

export default ForgotPasswordScreen;

const styles = StyleSheet.create({
  containerStyleInput: {
    width: '90%',
    paddingHorizontal: 10,
    marginTop: scaledValue(19),
    backgroundColor: 'rgba(0, 0, 0, 0.03)',
    borderRadius: scaledValue(11),
    alignSelf: 'center',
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
  helperText: {
    paddingLeft: 0,
    alignSelf: 'center',
    color: colors?.themeColor,
  },
});
