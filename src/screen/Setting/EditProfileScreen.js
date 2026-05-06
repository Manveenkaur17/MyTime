import {
  Alert,
  Image,
  Platform,
  StyleSheet,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useRef, useState} from 'react';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import TextInput from '../../component/TextInput';
import {colors} from '../../../assets/colors';
import GButton from '../../component/Buttons/GButton';
import {useTranslation} from 'react-i18next';
import {isEmptyString} from '../../util/common.utils';
import {HelperText} from 'react-native-paper';
import {openSettings, PERMISSIONS, request} from 'react-native-permissions';
import ImageCropPicker from 'react-native-image-crop-picker';
import API from '../../component/API';
import {setUserData, userRedux} from '../../redux/slices/authSlice';
import {useDispatch, useSelector} from 'react-redux';
import {KeyboardAwareScrollView} from 'react-native-keyboard-aware-scroll-view';
import {showToast} from '../../component/Toast';
import Spinner from 'react-native-loading-spinner-overlay';
import FastImage from 'react-native-fast-image';
import {dummyUser} from '../../util/Images';

const EditProfileScreen = () => {
  const {t} = useTranslation();
  const dispatch = useDispatch();
  const userData = useSelector(userRedux);
  const [loading, setLoading] = useState(false);
  const [value, setValue] = useState({
    firstName: userData?.user?.firstName,
    lastName: userData?.user?.lastName,
    amount: userData?.user?.setBalance ? userData?.user?.setBalance : '',
    imageData: null,
  });
  const [hasError, setHasError] = useState({
    firstName: false,
    lastName: false,
    amount: false,
  });
  const inputFirstName = useRef();
  const inputLastName = useRef();
  const inputAmount = useRef();

  const handlePicker = async () => {
    if (Platform.OS == 'android') {
      const status = await request(PERMISSIONS.ANDROID.READ_MEDIA_IMAGES);
      if (status === 'granted' || status === 'unavailable') {
        ImageCropPicker.openPicker({
          width: 800,
          height: 800,
          cropping: false,
          compressImageMaxHeight: 800,
          compressImageMaxWidth: 800,
          mediaType: 'photo',
        }).then(image => {
          let name =
            Platform.OS == 'android'
              ? image?.path.substring(image?.path.lastIndexOf('/') + 1)
              : image?.filename;
          let type = image?.mime;
          let localUri = image?.path;
          setValue({...value, imageData: {name, uri: localUri, type}});
        });
      } else if (status === 'denied' || status === 'blocked') {
        Alert.alert(
          'Permission Blocked',
          'Please grant permission to access photos in order to select an image.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {},
            },
            {
              text: 'Open Settings',
              onPress: () => openSettings(),
            },
          ],
        );
      }
    } else {
      const status = await request(PERMISSIONS.IOS.PHOTO_LIBRARY);
      if (status === 'granted' || status === 'limited') {
        ImageCropPicker.openPicker({
          width: 800,
          height: 800,
          cropping: false,
          compressImageMaxHeight: 800,
          compressImageMaxWidth: 800,
          mediaType: 'photo',
        }).then(image => {
          let name =
            Platform.OS == 'android'
              ? image?.path.substring(image?.path.lastIndexOf('/') + 1)
              : image?.filename;
          let type = image?.mime;
          let localUri = image?.path;
          setValue({...value, imageData: {name, uri: localUri, type}});
        });
      } else if (status === 'denied') {
        Alert.alert(
          'Permission Denied',
          'Please grant permission to access photos in order to select an image.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {},
            },
            {
              text: 'Open Settings',
              onPress: () => openSettings(),
            },
          ],
        );
      } else if (status === 'blocked') {
        Alert.alert(
          'Permission Blocked',
          'Please grant permission to access photos in order to select an image.',
          [
            {
              text: 'Cancel',
              style: 'cancel',
              onPress: () => {},
            },
            {
              text: 'Open Settings',
              onPress: () => openSettings(),
            },
          ],
        );
      }
    }
  };

  const apiCallFeature = async () => {
    setLoading(true);
    if (
      !isEmptyString(value?.firstName) &&
      !isEmptyString(value?.lastName) &&
      !isEmptyString(value?.amount) &&
      value?.amount > 50
    ) {
      const routeApi = `user/update`;
      let data = new FormData();
      data.append('firstName', value?.firstName);
      data.append('lastName', value?.lastName);
      data.append('setBalance', value?.amount);
      value?.imageData ? data.append('profile_pic', value?.imageData) : '';
      const response = await API({
        route: routeApi,
        body: data,
        method: 'PATCH',
        headersParams: 'multipart/form-data',
      });
      setLoading(false);
      if (response) {
        if (response?.data?.status) {
          showToast(1, t('profile_update_success'));
          dispatch(setUserData({...userData, user: response?.data?.user}));
        } else {
          showToast(0, t('something_went_wrong'));
        }
      }
    } else {
      setLoading(false);
      showToast(0, 'Please fill details properly !!');
    }
  };
  return (
    <View style={{flex: 1, backgroundColor: 'lightgrey'}}>
      <Spinner visible={loading} />
      <KeyboardAwareScrollView
        contentContainerStyle={{alignItems: 'center'}}
        bounces={false}
        showsVerticalScrollIndicator={false}>
        <View style={{marginVertical: scaledHeightValue(40)}}>
          <FastImage
            source={
              value?.imageData?.uri || userData?.user?.profile_pic
                ? {
                    uri: value?.imageData?.uri
                      ? value?.imageData?.uri
                      : userData?.user?.profile_pic,
                  }
                : dummyUser
            }
            style={{
              height: scaledValue(100),
              width: scaledValue(100),
              borderRadius: scaledValue(50),
            }}
          />
          <TouchableOpacity
            onPress={handlePicker}
            style={{
              position: 'absolute',
              top: scaledValue(70),
              left: scaledValue(65),
            }}>
            <Image
              source={require('../../../assets/images/photo.png')}
              style={{height: scaledValue(35), width: scaledValue(35)}}
            />
          </TouchableOpacity>
        </View>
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
          onSubmitEditing={() => inputAmount?.current?.focus()}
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
          inputRef={inputAmount}
          value={value?.amount?.toString()}
          keyboardType="numeric"
          placeholder={t('amount')}
          placeholderTextColor={colors.inputPlaceholder}
          onChangeText={val => {
            setValue({...value, amount: val});
            if (isEmptyString(val)) setHasError({...hasError, amount: true});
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
            {t('input_profile_amount_error')}
          </HelperText>
        )}
        <GButton
          title={t('edit_profile')}
          onPress={apiCallFeature}
          style={{width: scaledValue(200), marginTop: scaledHeightValue(80)}}
        />
      </KeyboardAwareScrollView>
    </View>
  );
};

export default EditProfileScreen;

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
