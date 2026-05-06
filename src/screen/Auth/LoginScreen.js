import {
  Alert,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useRef, useState} from 'react';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import TextInput from '../../component/TextInput';
import {colors} from '../../../assets/colors';
import {hideEye, showEye} from '../../util/Images';
import {useTranslation} from 'react-i18next';
import {isEmailValid, isEmptyString} from '../../util/common.utils';
import {HelperText} from 'react-native-paper';
import GButton from '../../component/Buttons/GButton';
import {useNavigation} from '@react-navigation/native';
import {getStatusBarHeight} from 'react-native-status-bar-height';
import VerifyEmailSheet from '../../component/BottomSheets/VerifyEmailSheet';
import Spinner from 'react-native-loading-spinner-overlay';
import API from '../../component/API';
import {showToast} from '../../component/Toast';
import {setUserData} from '../../redux/slices/authSlice';
import {useDispatch} from 'react-redux';
import OTPFillSheet from '../../component/BottomSheets/OTPFillSheet';

const LoginScreen = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const verifyRBSheetRef = useRef();
  const otpRBSheetRef = useRef();
  const [loading, setLoading] = useState(false);
  const [OTPError, setOTPError] = useState('');
  const [resetValue, setResetValue] = useState(false);
  const [value, setValue] = useState({
    email: '',
    password: '',
    showPassword: true,
  });
  const [hasError, setHasError] = useState({
    email: false,
    password: false,
  });

  const apiCallLogin = async () => {
    if (isEmailValid(value?.email) && !isEmptyString(value?.password)) {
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
          showToast(1, response?.data?.msg);
          dispatch(setUserData(response?.data));
        } else {
          if (response?.data?.error == 'verify_email') {
            apiCallSendOTP();
          } else {
            if (response?.data?.error == 'user_already_logged_in') {
              return Alert.alert(
                'Session Error',
                'You have an existing session on another device. Please log out from the other device to continue.',
                [
                  {
                    text: 'Reset',
                    onPress: () => {
                      apiCallSendOTP('reset'), setResetValue(!resetValue);
                    },
                    style: 'cancel',
                  },
                  {text: 'OK', onPress: () => null},
                ],
              );
            }
            response?.data?.error && showToast(0, response?.data?.msg);
          }
        }
      }
    } else {
      showToast(0, 'Please fill details properly !!');
    }
  };
  const apiCallSendOTP = async reset => {
    setLoading(true);
    const routeApi = `user/otp`;
    const input = {
      email: value?.email,
      type: reset ? 'reset-session' : 'verify-otp',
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
      type: resetValue ? 'reset-session' : 'verify-otp',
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
        otpRBSheetRef?.current?.close();
        // apiCallLogin();
        showToast(1, response?.data?.msg);
        dispatch(setUserData(response?.data));
      } else {
        console.log('Error: ', response?.message);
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
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        paddingTop: getStatusBarHeight() + scaledValue(50),
      }}>
      <Spinner
        //visibility of Overlay Loading Spinner
        visible={loading}
      />
      <Text
        style={{
          fontSize: 25,
          fontWeight: 'bold',
          marginBottom: scaledHeightValue(50),
        }}>
        Login
      </Text>
      <TextInput
        value={value?.email}
        keyboardType={'email-address'}
        placeholder={t('email')}
        autoCapitalize="none"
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
      {/* {hasError?.password && (
        <HelperText
          type="info"
          visible={hasError?.password}
          style={styles.helperText}>
          {t('error_message_register_password')}
        </HelperText>
      )} */}
      <GButton
        onPress={apiCallLogin}
        title={t('login')}
        style={{width: scaledValue(200), marginTop: scaledHeightValue(80)}}
      />
      <Text
        onPress={() => {
          navigation.navigate('ForgotPasswordScreen');
        }}
        style={{
          color: colors.themeColor,
          fontWeight: 'bold',
          marginTop: 10,
        }}>
        {t('forgot_password')}
      </Text>
      <VerifyEmailSheet
        verifyRBSheetRef={verifyRBSheetRef}
        // onPress={LogoutUser}
        email={value?.email}
      />
      <OTPFillSheet
        otpRBSheetRef={otpRBSheetRef}
        apiCallVerifyOTP={apiCallVerifyOTP}
        onPress={() => {
          // apiCallVerifyOTP();
        }}
        email={value?.email}
        OTPError={OTPError}
        setOTPError={setOTPError}
      />
    </View>
  );
};

export default LoginScreen;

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
