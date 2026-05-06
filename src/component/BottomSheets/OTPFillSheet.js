import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React, { useEffect, useState } from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import {
  CodeField,
  Cursor,
  useBlurOnFulfill,
  useClearByFocusCell,
} from 'react-native-confirmation-code-field';
import { getFontSize, scaledValue } from '../../util/design.utils';
import { showToast } from '../Toast';
import { useTranslation } from 'react-i18next';

const OTPFillSheet = propsInternal => {
  const CELL_COUNT = 4;
  const { t } = useTranslation();
  const ref = useBlurOnFulfill({ value, cellCount: CELL_COUNT });
  const [value, setValue] = useState('');
  const [timerCount, setTimer] = useState();
  const [props, getCellOnLayoutHandler] = useClearByFocusCell({
    value,
    setValue,
  });
  useEffect(() => {
    if (timerCount > 0) {
      let interval = setInterval(() => {
        setTimer(lastTimerCount => {
          lastTimerCount <= 1 && clearInterval(interval);
          return lastTimerCount - 1;
        });
      }, 1000); //each count lasts for a second

      //cleanup the interval on complete
      return () => clearInterval(interval);
    }
  }, [timerCount]);
  return (
    <RBSheet
      ref={propsInternal.otpRBSheetRef}
      height={280}
      closeOnDragDown={true}
      closeOnPressMask={true}
      onOpen={() => setTimer(30)}
      onClose={() => {
        setValue('');
        propsInternal.setOTPError('');
      }}
      customStyles={{
        draggableIcon: {
          backgroundColor: '#ddd',
        },
        container: {
          borderTopEndRadius: 40,
          borderTopStartRadius: 40,
        },
      }}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 30,
          paddingVertical: 10,
          justifyContent: 'space-between',
        }}>
        <View>
          <Text
            style={{
              marginVertical: 5,
              fontSize: 18,
              paddingBottom: 5,
              fontWeight: 'bold',
            }}>
            {'Email Verification'}{' '}
          </Text>
          <Text
            style={{
              marginBottom: 5,
              fontSize: 16,
            }}>
            {`Please fill the otp which is shared on ${propsInternal?.email}.`}
          </Text>
        </View>
        <CodeField
          ref={ref}
          {...props}
          value={value}
          onChangeText={val => {
            setValue(val);
            propsInternal?.setOTPError('');
          }}
          cellCount={CELL_COUNT}
          rootStyle={styles.codeFieldRoot}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          renderCell={({ index, symbol, isFocused }) => (
            <View
              key={index}
              style={[styles.cellRoot, isFocused && styles.focusCell]}
              onLayout={getCellOnLayoutHandler(index)}>
              <Text style={styles.cellText}>
                {symbol || (isFocused ? <Cursor /> : null)}
              </Text>
            </View>
          )}
        />
        {propsInternal?.OTPError && (
          <Text style={styles.otpErrorText}>{propsInternal?.OTPError}</Text>
        )}
        <View style={styles.resendOtpView}>
          <Text style={styles.timerText}>Didn't received OTP?</Text>
          <TouchableOpacity
            disabled={timerCount > 0}
            activeOpacity={0.7}
            onPress={() => {
              propsInternal.apiCallSendOTP();
              setTimer(30);
              setValue('');
              propsInternal.setOTPError('');
            }}>
            <Text style={styles.timerCount}>
              Resend OTP in {timerCount} sec
            </Text>
          </TouchableOpacity>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingVertical: 30,
          }}>
          <TouchableOpacity
            onPress={() => {
              propsInternal.otpRBSheetRef.current.close(), setValue('');
            }}
            style={{ paddingHorizontal: 30 }}>
            <Text style={{ color: '#ED1727' }}>{'Cancel'} </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => {
              if (value.length > 3) {
                propsInternal.otpRBSheetRef.current.close();
                propsInternal?.apiCallVerifyOTP(value);
                propsInternal.onPress();
              } else {
                showToast(0, t('fill_otp'));
              }
            }}>
            <Text style={{}}>{'OK'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </RBSheet>
  );
};

export default OTPFillSheet;

const styles = StyleSheet.create({
  otpErrorText: {
    color: 'red',
    marginTop: scaledValue(15),
    textAlign: 'center',
    fontSize: scaledValue(13),
  },
  resendOtpView: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  codeFieldRoot: {
    marginTop: 10,
    width: '95%',
    marginLeft: 'auto',
    marginRight: 'auto',
  },
  cellRoot: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    borderBottomColor: 'black',
    borderBottomWidth: 1,
  },
  focusCell: {
    borderColor: '#0B0E10',
    color: '#0B0E10',
  },
  cellText: {
    color: '#000',
    fontSize: getFontSize(23),
    textAlign: 'center',
    lineHeight: getFontSize(28),
  },
  timerText: {
    color: '#333',
    fontSize: getFontSize(13),
    lineHeight: getFontSize(16),
    marginTop: scaledValue(5),
    marginHorizontal: scaledValue(5),
    paddingVertical: scaledValue(10),
  },
  timerCount: {
    fontSize: getFontSize(13),
    lineHeight: getFontSize(16),
    marginTop: scaledValue(5),
    paddingVertical: scaledValue(10),
  },
});
