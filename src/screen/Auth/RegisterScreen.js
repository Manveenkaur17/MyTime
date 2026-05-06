import {Image, StyleSheet, Text, TouchableOpacity, View} from 'react-native';
import React, {useRef, useState} from 'react';
import {useTranslation} from 'react-i18next';
import TextInput from '../../component/TextInput';
import {isEmailValid, isEmptyString} from '../../util/common.utils';
import {colors} from '../../../assets/colors';
import GButton from '../../component/Buttons/GButton';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import {hideEye, showEye} from '../../util/Images';
import {useNavigation} from '@react-navigation/native';
import {getStatusBarHeight} from 'react-native-status-bar-height';
import {HelperText} from 'react-native-paper';
import {showToast} from '../../component/Toast';
import API from '../../component/API';
import VerifyEmailSheet from '../../component/BottomSheets/VerifyEmailSheet';
import Spinner from 'react-native-loading-spinner-overlay';
import OTPFillSheet from '../../component/BottomSheets/OTPFillSheet';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {useDispatch} from 'react-redux';
import {setUserData} from '../../redux/slices/authSlice';

const RegisterScreen = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const verifyRBSheetRef = useRef();
  const otpRBSheetRef = useRef();
  const navigation = useNavigation();
  const inputFirstName = useRef();
  const inputLastName = useRef();
  const inputEmail = useRef();
  const inputPassword = useRef();
  const [loading, setLoading] = useState(false);
  const [OTPError, setOTPError] = useState('');
  const [value, setValue] = useState({
    email: '',
    password: '',
    showPassword: true,
    firstName: '',
    lastName: '',
    otp: '',
  });
  const [hasError, setHasError] = useState({
    email: false,
    password: false,
    firstName: false,
    lastName: false,
  });
  const apiCallFeature = async () => {
    if (
      isEmailValid(value?.email) &&
      !isEmptyString(value?.firstName) &&
      !isEmptyString(value?.lastName) &&
      !isEmptyString(value?.password)
    ) {
      setLoading(true);
      const routeApi = `user/sign_up`;
      const input = {
        email: value?.email,
        password: value?.password,
        firstName: value?.firstName,
        lastName: value?.lastName,
      };
      const response = await API({
        route: routeApi,
        body: input,
        method: 'POST',
      });
      setLoading(false);
      if (response) {
        if (response?.data?.status) {
          apiCallSendOTP();
        } else {
          if (response?.data?.error == 'user_exists') {
            showToast(0, t('user_exists'));
          } else {
            showToast(0, t('something_went_wrong'));
          }
        }
      }
    } else {
      showToast(0, 'Please fill details properly !!');
    }
  };
  const apiCallSendOTP = async () => {
    setLoading(true);
    const routeApi = `user/otp`;
    const input = {
      email: value?.email,
      type: 'verify-otp',
    };
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        showToast(1, t(`OTP successfully send to ${value?.email}`));
        otpRBSheetRef?.current?.open();
      } else {
        showToast(0, t('something_went_wrong'));
      }
    }
  };
  const apiCallVerifyOTP = async otp => {
    setLoading(true);
    const routeApi = `user/verify_otp`;
    const input = {
      email: value?.email,
      otp: otp,
      type: 'verify-otp',
    };
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        otpRBSheetRef?.current?.close();
        apiCallLogin();
      } else {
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
  const apiCallLogin = async () => {
    setLoading(true);
    const routeApi = `user/login`;
    const input = {
      email: value?.email,
      password: value?.password,
      fcmToken: '1234',
    };
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    setLoading(false);
    if (response) {
      if (response?.data?.status) {
        showToast(1, t('registeration_successful'));
        dispatch(setUserData(response?.data));
      } else {
        showToast(0, t('something_went_wrong'));
      }
    }
  };
  return (
    <View
      style={{
        flex: 1,
        paddingTop: getStatusBarHeight() + scaledValue(50),
      }}>
      <Spinner visible={loading} />
      <KeyboardAwareScrollView
        contentContainerStyle={{alignItems: 'center'}}
        bounces={false}>
        <Text
          style={{
            fontSize: 25,
            fontWeight: 'bold',
            marginBottom: scaledHeightValue(50),
          }}>
          Register
        </Text>
        <TextInput
          inputRef={inputFirstName}
          value={value?.firstName}
          placeholder={t('first_name')}
          placeholderTextColor={colors.inputPlaceholder}
          onChangeText={val => {
            setValue({...value, firstName: val});
            if (isEmptyString(val)) setHasError({...hasError, firstName: true});
            else {
              setHasError({...hasError, firstName: false});
            }
          }}
          containerStyle={styles.containerStyleInput}
          inputContainerStyle={styles.inputContainerStyle}
          onSubmitEditing={() => {
            inputLastName?.current?.focus();
          }}
        />
        {hasError?.firstName && (
          <HelperText
            type="info"
            visible={hasError?.firstName}
            style={styles.helperText}>
            {t('error_message_register_first_name')}
          </HelperText>
        )}
        <TextInput
          inputRef={inputLastName}
          value={value?.lastName}
          placeholder={t('last_name')}
          placeholderTextColor={colors.inputPlaceholder}
          onChangeText={val => {
            setValue({...value, lastName: val});
            if (isEmptyString(val)) setHasError({...hasError, lastName: true});
            else {
              setHasError({...hasError, lastName: false});
            }
          }}
          containerStyle={styles.containerStyleInput}
          inputContainerStyle={styles.inputContainerStyle}
          onSubmitEditing={() => inputEmail?.current?.focus()}
        />
        {hasError?.lastName && (
          <HelperText
            type="info"
            visible={hasError?.lastName}
            style={styles.helperText}>
            {t('error_message_register_last_name')}
          </HelperText>
        )}
        <TextInput
          inputRef={inputEmail}
          value={value?.email}
          keyboardType={'email-address'}
          placeholder={t('email')}
          placeholderTextColor={colors.inputPlaceholder}
          onChangeText={val => {
            setValue({...value, email: val});
            if (isEmptyString(val) ? false : !isEmailValid(val))
              setHasError({...hasError, email: true});
            else {
              setHasError({...hasError, email: false});
            }
          }}
          containerStyle={styles.containerStyleInput}
          inputContainerStyle={styles.inputContainerStyle}
          onSubmitEditing={() => inputPassword?.current?.focus()}
        />
        {hasError?.email && (
          <HelperText
            type="info"
            visible={hasError?.email}
            style={styles.helperText}>
            {t('error_message_register_email')}
          </HelperText>
        )}
        <TextInput
          inputRef={inputPassword}
          value={value?.password}
          placeholder={t('password')}
          placeholderTextColor={colors.inputPlaceholder}
          onChangeText={val => {
            setValue({...value, password: val});
            if (isEmptyString(val)) setHasError({...hasError, password: true});
            else {
              setHasError({...hasError, password: false});
            }
          }}
          containerStyle={styles.containerStyleInput}
          inputContainerStyle={styles.inputContainerStyle}
          secureTextEntry={value?.showPassword}
          rightIcon={
            <TouchableOpacity
              onPress={() => {
                setValue({...value, showPassword: !value?.showPassword});
              }}>
              <Image
                source={value?.showPassword ? hideEye : showEye}
                style={styles.eyeIcon}
              />
            </TouchableOpacity>
          }
        />
        {hasError?.password && (
          <HelperText
            type="info"
            visible={hasError?.password}
            style={styles.helperText}>
            {t('error_message_register_password')}
          </HelperText>
        )}
        <GButton
          title={t('register')}
          onPress={apiCallFeature}
          // onPress={() => {
          //   verifyRBSheetRef?.current?.open();
          // }}
          // onPress={() => {
          //   otpRBSheetRef?.current?.open();
          // }}
          style={{width: scaledValue(200), marginTop: scaledHeightValue(80)}}
        />
        <Text style={{marginTop: scaledValue(5)}}>
          {t('registered')}
          <Text
            onPress={() => {
              navigation.navigate('LoginScreen');
            }}>
            {' '}
            {t('login')}{' '}
          </Text>
        </Text>
      </KeyboardAwareScrollView>
      <VerifyEmailSheet
        verifyRBSheetRef={verifyRBSheetRef}
        onPress={() => {}}
        email={value?.email}
      />
      <OTPFillSheet
        otpRBSheetRef={otpRBSheetRef}
        value={value}
        setValue={setValue}
        apiCallVerifyOTP={apiCallVerifyOTP}
        onPress={() => {
          // otpRBSheetRef?.current?.close();
          // apiCallVerifyOTP();
        }}
        email={value?.email}
        OTPError={OTPError}
        setOTPError={setOTPError}
      />
    </View>
  );
};

export default RegisterScreen;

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
