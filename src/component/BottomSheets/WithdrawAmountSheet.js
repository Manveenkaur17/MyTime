import {Dimensions, StyleSheet, Text, View} from 'react-native';
import React, {useEffect, useState} from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';
import {useTranslation} from 'react-i18next';
import TextInput from '../TextInput';
import {colors} from '../../../assets/colors';
import API from '../API';
import GButton from '../Buttons/GButton';
import {showToast} from '../Toast';
import Spinner from 'react-native-loading-spinner-overlay';

const WithdrawAmountSheet = props => {
  const {t} = useTranslation();
  const [data, setData] = useState();
  const [loading, setLoading] = useState(false);
  const [buttonDisabled, setButtonDisabled] = useState(true);
  const [withdrawDetails, setWithdrawDetails] = useState({
    address: '',
    amount: '',
    gasFees: '',
  });
  const [gasFees, setGasFees] = useState('');

  useEffect(() => {
    setButtonDisabled(!withdrawDetails.address || !withdrawDetails.amount);
  }, [withdrawDetails]);

  const apiSendCoin = async () => {
    setLoading(true);
    const routeApi = `connection/send_coins`;
    const input = {
      address: withdrawDetails?.address,
      amount: withdrawDetails?.amount,
      fees: withdrawDetails?.gasFees,
    };
    console.log('input apiSendCoin', input);
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    console.log('response apiSendCoin', response?.data);

    if (response?.data?.status) {
      setLoading(false);

      setWithdrawDetails({
        address: '',
        amount: '',
      });
      props?.withdrawAmountRBSheetRef?.current?.close();
      setTimeout(() => {
        showToast(1, response?.data.msg);
      }, 400);
    } else {
      setLoading(false);
      console.log('response error', response);
      if (response?.data?.msg) {
        showToast(0, response?.data.msg);
      } else {
        showToast(0, 'Something Went Wrong');
      }
    }
  };

  return (
    <RBSheet
      ref={props.withdrawAmountRBSheetRef}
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
            {t('withdraw_amount')}
          </Text>
          <TextInput
            value={withdrawDetails.address}
            placeholder={t('wallet_address')}
            placeholderTextColor={colors.inputPlaceholder}
            onChangeText={val =>
              setWithdrawDetails({...withdrawDetails, address: val})
            }
            containerStyle={styles.containerStyleInput}
            inputContainerStyle={styles.inputContainerStyle}
          />
          <TextInput
            value={withdrawDetails.amount}
            keyboardType={'number-pad'}
            placeholder={t('withdraw_amount')}
            placeholderTextColor={colors.inputPlaceholder}
            onChangeText={val =>
              setWithdrawDetails({...withdrawDetails, amount: val})
            }
            containerStyle={[
              styles.containerStyleInput,
              {marginTop: scaledValue(20)},
            ]}
            inputContainerStyle={styles.inputContainerStyle}
          />
          <TextInput
            value={withdrawDetails.gasFees}
            keyboardType={'number-pad'}
            placeholder={t('Gas_fees')}
            placeholderTextColor={colors.inputPlaceholder}
            onChangeText={val =>
              setWithdrawDetails({...withdrawDetails, gasFees: val})
            }
            containerStyle={[
              styles.containerStyleInput,
              {marginTop: scaledValue(20)},
            ]}
            inputContainerStyle={styles.inputContainerStyle}
          />
        </View>
        <GButton
          title={t('withdraw')}
          onPress={apiSendCoin}
          disabled={buttonDisabled}
          style={{
            width: scaledValue(150),
            marginTop: 'auto',
            marginBottom: scaledHeightValue(20),
            alignSelf: 'center',
          }}
        />
      </View>
      <Spinner visible={loading} />
    </RBSheet>
  );
};

export default WithdrawAmountSheet;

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
});
