import {
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import { scaledHeightValue, scaledValue } from '../../util/design.utils';
import { useTranslation } from 'react-i18next';
import TextInput from '../TextInput';
import { colors } from '../../../assets/colors';
import { isEmailValid, isEmptyString, isNumeric } from '../../util/common.utils';
import { HelperText } from 'react-native-paper';
import API from '../API';
import GButton from '../Buttons/GButton';
import UserAvatar from 'react-native-user-avatar';
import { showToast } from '../Toast';

const SearchEmailSheet = props => {
  const [email, setEmail] = useState('');
  const { t } = useTranslation();
  const [data, setData] = useState();
  const [channelBalanceValue, setChannelBalanceValue] = useState();
  const [selected, setSelected] = useState('');
  const [buttonDisabled, setButtonDisabled] = useState(true);
  const [hasError, setHasError] = useState({
    email: false,
    channelBalanceValue: false,
  });

  useEffect(() => {
    setButtonDisabled(!(channelBalanceValue >= 20000));
  }, [channelBalanceValue]);

  const apiCallSearch = async emailInternal => {
    if (isEmailValid(emailInternal)) {
      const routeApi = `user/getEmail`;
      const input = {
        email: emailInternal.toLowerCase(),
      };
      console.log('input apiCallSearch', input);
      const response = await API({
        route: routeApi,
        body: input,
        method: 'GET',
      });
      console.log('response apiCallSearch', response?.data);
      if (response) {
        if (response?.data?.status) {
          setData(response?.data);
        } else {
          console.log('response error', response?.message);
          // showToast(0, response?.data?.error);
          setData(response?.data);
        }
      }
    }
  };

  const handleSearch = val => {
    if (data) {
      setData('');
    }
    if (selected) {
      setSelected('');
    }
    setEmail(val);
    if (isEmptyString(val) ? false : !isEmailValid(val))
      setHasError({ ...hasError, email: true });
    else {
      setHasError({ ...hasError, email: false });
      if (isEmailValid(val)) {
        apiCallSearch(val);
      }
    }
  };

  const apiSendRequest = async () => {
    if (selected && data?.user && email) {
      const routeApi = `connection/request`;
      const input = {
        email: email.toLowerCase(),
        amount: Number(channelBalanceValue),
      };
      console.log('input apiSendRequest', input);
      const response = await API({
        route: routeApi,
        body: input,
        method: 'POST',
      });
      console.log('response apiSendRequest', response?.data);
      if (response) {
        if (response?.data?.status) {
          setData();
          setEmail('');
          setChannelBalanceValue();
          setSelected('');
          showToast(1, t(`Friend request send to ${email}`));
          props?.searchMailRBSheetRef?.current?.close();
        } else {
          console.log('response error', response?.message);
          showToast(0, response?.data?.error);
        }
      }
    } else {
      showToast(0, 'Not Eligible');
    }
  };
  return (
    <RBSheet
      ref={props.searchMailRBSheetRef}
      height={Dimensions.get('window').height * 0.5}
      closeOnDragDown={true}
      closeOnPressMask={true}
      customStyles={{
        draggableIcon: {
          backgroundColor: '#ddd',
        },
        container: {
          justifyContent: 'center',
          borderTopEndRadius: scaledValue(20),
          borderTopStartRadius: scaledValue(20),
        },
      }}>
      <View
        style={{
          paddingHorizontal: scaledValue(15),
          paddingVertical: scaledValue(10),
          flex: 1,
          justifyContent: 'space-between',
          backgroundColor: 'lightgrey',
        }}>
        <View>
          <Text
            style={{
              marginVertical: scaledHeightValue(20),
              fontSize: 18,
              fontWeight: '600',
              textAlign: 'center',
            }}>
            {t('search_by_email')}
          </Text>
          <TextInput
            value={email}
            keyboardType={'email-address'}
            placeholder={t('proper_email')}
            placeholderTextColor={colors.inputPlaceholder}
            onChangeText={handleSearch}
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
        </View>
        {data?.user?.firstName ? (
          <TouchableOpacity
            onPress={() => {
              setSelected(data);
            }}
            style={{
              alignItems: 'center',
              flexDirection: 'row',
              alignSelf: 'center',
              marginVertical: scaledHeightValue(10),
              backgroundColor: '#979797',
              width: '100%',
              paddingHorizontal: scaledValue(15),
              borderWidth: selected ? 0.7 : 0,
              borderColor: selected ? '#03A5BE' : 'transparent',
              borderRadius: scaledValue(10),
              paddingVertical: scaledValue(5),
            }}>
            {data?.user?.profile_pic ? (
              <Image
                source={{ uri: data?.user?.profile_pic }}
                style={{
                  height: scaledValue(35),
                  width: scaledValue(35),
                  borderRadius: scaledValue(17),
                }}
              />
            ) : (
              <UserAvatar
                size={35}
                name={data?.user?.firstName}
                style={{ borderRadius: scaledValue(17) }}
              />
            )}
            <Text
              style={{
                fontSize: scaledValue(16),
                fontWeight: '600',
                marginLeft: scaledValue(5),
              }}>{`${data?.user?.firstName} ${data?.user?.lastName}`}</Text>
          </TouchableOpacity>
        ) : (
          <Text
            style={{
              color: 'red',
              textAlign: 'center',
              marginVertical: scaledHeightValue(5),
            }}>
            {data?.user?.firstName ? data?.user?.firstName : data?.msg}
          </Text>
        )}
        {selected && (
          <TextInput
            value={channelBalanceValue}
            keyboardType={'number-pad'}
            placeholder={t('channel_balance')}
            placeholderTextColor={colors.inputPlaceholder}
            onChangeText={val => {
              setChannelBalanceValue(val);
              if (!isNumeric(val) || Number(val) < 20000)
                setHasError({ ...hasError, channelBalanceValue: true });
              else {
                setHasError({ ...hasError, channelBalanceValue: false });
              }
            }}
            containerStyle={styles.containerStyleInput}
            inputContainerStyle={styles.inputContainerStyle}
          />
        )}
        {hasError?.channelBalanceValue && (
          <HelperText
            type="info"
            visible={hasError?.channelBalanceValue}
            style={styles.helperText}>
            {`${t('error_message_channel')}20000`}
          </HelperText>
        )}
        <GButton
          title={t('send_request')}
          onPress={apiSendRequest}
          disabled={buttonDisabled}
          style={{
            width: scaledValue(150),
            marginTop: 'auto',
            marginBottom: scaledHeightValue(20),
            alignSelf: 'center',
          }}
        />
      </View>
    </RBSheet>
  );
};

export default SearchEmailSheet;

const styles = StyleSheet.create({
  containerStyleInput: {
    width: '100%',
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
