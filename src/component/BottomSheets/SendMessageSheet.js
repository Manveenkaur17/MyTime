import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import {useTranslation} from 'react-i18next';
import {scaledHeightValue} from '../../util/design.utils';
import Spinner from 'react-native-loading-spinner-overlay';

const SendMessageSheet = props => {
  const {t} = useTranslation();
  return (
    <RBSheet
      ref={props.sendMessageRef}
      height={scaledHeightValue(220)}
      closeOnDragDown={false}
      closeOnPressMask={false}
      customStyles={{
        draggableIcon: {backgroundColor: '#ddd'},
        container: {
          borderTopEndRadius: 40,
          borderTopStartRadius: 40,
        },
      }}>
      <View style={styles.sendMessageMainView}>
        <Spinner visible={props?.loading} />
        <ScrollView bounces={false}>
          <View>
            <Text style={{fontWeight: '700'}}>Subject :- </Text>
            <Text style={{marginVertical: scaledHeightValue(5)}}>
              {props?.formvalue?.subject}
            </Text>
            <Text style={{fontWeight: '700'}}>description :- </Text>
            <Text style={{marginVertical: scaledHeightValue(5)}}>
              {props?.formvalue?.body}
            </Text>
            <Text style={{fontWeight: '700'}}>Amount :- </Text>
            <Text style={{marginVertical: scaledHeightValue(5)}}>
              {props?.sheetData?.res?.amount}
            </Text>
          </View>
        </ScrollView>
        <View style={styles.buttonView}>
          <TouchableOpacity
            onPress={props?.onCancel}
            style={{paddingHorizontal: 30}}>
            <Text style={{color: '#ED1727'}}>{'Cancel'} </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={props.onPress}>
            <Text>{'Pay'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </RBSheet>
  );
};

export default SendMessageSheet;

const styles = StyleSheet.create({
  sendMessageMainView: {
    flex: 1,
    paddingHorizontal: 30,
    paddingVertical: 15,
    justifyContent: 'space-between',
    backgroundColor: 'lightgrey',
  },
  buttonView: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingVertical: 10,
  },
});
