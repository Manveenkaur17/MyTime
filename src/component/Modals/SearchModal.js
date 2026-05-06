import { StyleSheet, Text, View, Modal, FlatList, Image } from 'react-native';
import React, { useState } from 'react';
import TextInput from '../TextInput';
import { isEmailValid, isEmptyString } from '../../util/common.utils';
import GButton from '../Buttons/GButton';
import { scaledHeightValue, scaledValue } from '../../util/design.utils';
import { colors } from '../../../assets/colors';
import { useTranslation } from 'react-i18next';
import Spinner from 'react-native-loading-spinner-overlay';

const SearchModal = props => {
  console.log('props serach modal ===> ', props);
  const [email, setEmail] = useState('');
  const { t } = useTranslation();
  const [hasError, setHasError] = useState({
    email: false,
  });
  const [data, setData] = useState([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false);
  return (
    <Modal
      animationType="slide"
      transparent={true}
      visible={props?.modalVisible}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          alignItems: 'center',
          paddingTop: scaledHeightValue(150),
        }}>
        <Spinner visible={loading} />
        <View
          style={{
            height: scaledHeightValue(300),
            width: '90%',
            backgroundColor: 'lightgrey',
            alignItems: 'center',
            borderRadius: scaledValue(15),
          }}>
          <Text
            style={{
              margin: scaledHeightValue(30),
              fontSize: 18,
              fontWeight: '600',
              marginBottom: scaledHeightValue(20),
            }}>
            {t('search_by_email')}
          </Text>
          <TextInput
            value={email}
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
          {data && data.length > 0 && (
            <FlatList
              data={data}
              renderItem={({ item }) => {
                return (
                  <View style={{ flexDirection: 'row' }}>
                    <Image
                      source={item?.propfilePic}
                      style={{
                        height: scaledValue(40),
                        width: scaledValue(40),
                        borderRadius: scaledValue(20),
                      }}
                    />
                    <View>
                      <Text>{item?.first_name}</Text>
                      <Text>{item?.last_name}</Text>
                    </View>
                  </View>
                );
              }}
            />
          )}
          <GButton
            title={t('send_request')}
            style={{
              width: scaledValue(150),
              marginTop: 'auto',
              marginBottom: scaledHeightValue(20),
            }}
          />
        </View>
      </View>
    </Modal>
  );
};

export default SearchModal;

const styles = StyleSheet.create({
  containerStyleInput: {
    width: '80%',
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
