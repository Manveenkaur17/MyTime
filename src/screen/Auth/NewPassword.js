import { Image, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useRef, useState } from 'react';
import { scaledHeightValue, scaledValue } from '../../util/design.utils';
import TextInput from '../../component/TextInput';
import { isEmptyString } from '../../util/common.utils';
import { colors } from '../../../assets/colors';
import { hideEye, showEye } from '../../util/Images';
import { HelperText } from 'react-native-paper';
import GButton from '../../component/Buttons/GButton';
import { useTranslation } from 'react-i18next';
import { showToast } from '../../component/Toast';
import Spinner from 'react-native-loading-spinner-overlay';
import API from '../../component/API';
import { useNavigation } from '@react-navigation/native';

const NewPassword = ({ route }) => {
  console.log('route.params NewPassword', route?.params);
  const inputPassword = useRef();
  const navigation = useNavigation();
  const { t } = useTranslation();
  const inputConfirmPassword = useRef();
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState({
    password: '',
    showPassword: true,
    confirmPassword: '',
    showConfirmPassword: true,
  });
  const [hasError, setHasError] = useState({
    password: false,
    confirmPassword: false,
  });
  const resetPassword = async () => {
    if (
      value?.confirmPassword == value?.password &&
      value?.confirmPassword &&
      value?.password
    ) {
      setLoading(true);
      const routeApi = `user/reset`;
      const input = {
        password: value?.password,
        token: route?.params?.data?.resetToken,
      };
      console.log('input resetPassword', input);
      const response = await API({
        route: routeApi,
        body: input,
        method: 'POST',
      });
      console.log('response resetPassword', response?.data);
      setLoading(false);
      if (response) {
        if (response?.data?.status) {
          showToast(1, t(`password_reset`));
          navigation.popToTop();
        } else {
          console.log('response error', response?.message);
          showToast(0, t('something_went_wrong'));
        }
      }
    } else {
      showToast(0, t('password_not_match'));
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
        {t('reset_passsword')}
      </Text>
      <Text
        style={{
          textAlign: 'center',
          fontSize: 18,
          fontWeight: '500',
          width: '80%',
          marginTop: scaledHeightValue(30),
        }}>
        {t('new_password')}
      </Text>
      <TextInput
        inputRef={inputPassword}
        value={value?.password}
        placeholder={t('new_password_forgot')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setValue({ ...value, password: val });
          if (isEmptyString(val)) setHasError({ ...hasError, password: true });
          else {
            setHasError({ ...hasError, password: false });
          }
        }}
        containerStyle={styles.containerStyleInput}
        inputContainerStyle={styles.inputContainerStyle}
        secureTextEntry={value?.showPassword}
        rightIcon={
          <TouchableOpacity
            onPress={() => {
              setValue({ ...value, showPassword: !value?.showPassword });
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
      <TextInput
        inputRef={inputConfirmPassword}
        value={value?.confirmPassword}
        placeholder={t('confirm_password')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setValue({ ...value, confirmPassword: val });
          if (isEmptyString(val))
            setHasError({ ...hasError, confirmPassword: true });
          else {
            setHasError({ ...hasError, confirmPassword: false });
          }
        }}
        containerStyle={styles.containerStyleInput}
        inputContainerStyle={styles.inputContainerStyle}
        secureTextEntry={value?.showConfirmPassword}
        rightIcon={
          <TouchableOpacity
            onPress={() => {
              setValue({
                ...value,
                showConfirmPassword: !value?.showConfirmPassword,
              });
            }}>
            <Image
              source={value?.showConfirmPassword ? hideEye : showEye}
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        }
      />
      {hasError?.confirmPassword && (
        <HelperText
          type="info"
          visible={hasError?.confirmPassword}
          style={styles.helperText}>
          {t('error_message_register_password')}
        </HelperText>
      )}
      <GButton
        disabled={
          value?.password?.length == 0 || value?.confirmPassword?.length == 0
        }
        title={t('submit')}
        onPress={() => {
          console.log('hello password change ');
          resetPassword();
        }}
        style={{ width: scaledValue(200), marginTop: scaledHeightValue(80) }}
      />
    </View>
  );
};

export default NewPassword;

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
