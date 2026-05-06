import {Image, StyleSheet, TouchableOpacity, View} from 'react-native';
import React, {useRef, useState} from 'react';
import {isEmptyString} from '../../util/common.utils';
import {useNavigation} from '@react-navigation/native';
import {useTranslation} from 'react-i18next';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import {colors} from '../../../assets/colors';
import TextInput from '../../component/TextInput';
import {hideEye, showEye} from '../../util/Images';
import Spinner from 'react-native-loading-spinner-overlay';
import {HelperText} from 'react-native-paper';
import GButton from '../../component/Buttons/GButton';
import API from '../../component/API';
import {showToast} from '../../component/Toast';

const ChangePassword = () => {
  const inputPassword = useRef();
  const navigation = useNavigation();
  const {t} = useTranslation();
  const inputNewPassword = useRef();
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState({
    oldPassword: '',
    showOldPassword: true,
    newPassword: '',
    showNewPassword: true,
  });
  const [hasError, setHasError] = useState({
    oldPassword: false,
    newPassword: false,
  });
  const apiChangePassword = async () => {
    if (value?.oldPassword && value?.newPassword) {
      setLoading(true);
      const routeApi = `user/change_password`;
      const input = {
        oldPassword: value?.oldPassword,
        newPassword: value?.newPassword,
      };
      const response = await API({
        route: routeApi,
        body: input,
        method: 'POST',
      });
      setLoading(false);
      if (response) {
        if (response?.data?.status) {
          showToast(1, t('change_password_success'));
          navigation.goBack();
        } else {
          showToast(0, t('something_went_wrong'));
        }
      }
    } else {
      showToast(0, 'Please fill details properly !!');
    }
  };
  return (
    <View style={{flex: 1, backgroundColor: 'lightgrey', alignItems: 'center'}}>
      <Spinner
        visible={loading}
      />
      <TextInput
        inputRef={inputPassword}
        value={value?.oldPassword}
        placeholder={t('old_password')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setValue({...value, oldPassword: val});
          if (isEmptyString(val)) setHasError({...hasError, oldPassword: true});
          else {
            setHasError({...hasError, oldPassword: false});
          }
        }}
        containerStyle={styles.containerStyleInput}
        inputContainerStyle={styles.inputContainerStyle}
        secureTextEntry={value?.showOldPassword}
        rightIcon={
          <TouchableOpacity
            onPress={() => {
              setValue({...value, showOldPassword: !value?.showOldPassword});
            }}>
            <Image
              source={value?.showOldPassword ? hideEye : showEye}
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        }
      />
      {hasError?.oldPassword && (
        <HelperText
          type="info"
          visible={hasError?.oldPassword}
          style={styles.helperText}>
          {t('error_message_register_password')}
        </HelperText>
      )}
      <TextInput
        inputRef={inputNewPassword}
        value={value?.newPassword}
        placeholder={t('new_password_change')}
        placeholderTextColor={colors.inputPlaceholder}
        onChangeText={val => {
          setValue({...value, newPassword: val});
          if (isEmptyString(val)) setHasError({...hasError, newPassword: true});
          else {
            setHasError({...hasError, newPassword: false});
          }
        }}
        containerStyle={styles.containerStyleInput}
        inputContainerStyle={styles.inputContainerStyle}
        secureTextEntry={value?.showNewPassword}
        rightIcon={
          <TouchableOpacity
            onPress={() => {
              setValue({
                ...value,
                showNewPassword: !value?.showNewPassword,
              });
            }}>
            <Image
              source={value?.showNewPassword ? hideEye : showEye}
              style={styles.eyeIcon}
            />
          </TouchableOpacity>
        }
      />
      {hasError?.newPassword && (
        <HelperText
          type="info"
          visible={hasError?.newPassword}
          style={styles.helperText}>
          {t('error_message_register_password')}
        </HelperText>
      )}
      <GButton
        disabled={!value?.oldPassword || !value?.newPassword}
        title={t('submit')}
        onPress={() => {
          apiChangePassword();
        }}
        style={{
          width: scaledValue(200),
          marginTop: 'auto',
          marginBottom: scaledHeightValue(70),
        }}
      />
    </View>
  );
};

export default ChangePassword;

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
