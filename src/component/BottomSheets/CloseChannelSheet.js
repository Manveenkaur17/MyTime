import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';
import { useTranslation } from 'react-i18next';
import { scaledHeightValue, scaledValue } from '../../util/design.utils';

const CloseChannelSheet = props => {
  const { t } = useTranslation();
  return (
    <RBSheet
      ref={props.closeChannelRBSheetRef}
      height={scaledHeightValue(220)}
      closeOnDragDown={true}
      closeOnPressMask={true}
      customStyles={{
        draggableIcon: { backgroundColor: '#ddd' },
        container: {
          borderTopEndRadius: 40,
          borderTopStartRadius: 40,
        },
      }}>
      <View
        style={{
          flex: 1,
          paddingHorizontal: 30,
          paddingVertical: 15,
          justifyContent: 'space-between',
          backgroundColor: 'lightgrey',
        }}>
        <View>
          <Text
            style={{
              marginBottom: 5,
              fontSize: 20,
              paddingBottom: 5,
              fontWeight: 'bold',
            }}>
            {t('are_you_sure')}{' '}
          </Text>
          <Text
            style={{
              marginBottom: 5,
              fontSize: 15,
            }}>
            {`You are about to close this channel`}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingVertical: 10,
          }}>
          <TouchableOpacity
            onPress={() => props.closeChannelRBSheetRef.current.close()}
            style={{ paddingHorizontal: 30 }}>
            <Text style={{ color: '#ED1727' }}>{'Cancel'} </Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={props.onPress}>
            <Text style={{}}>{'OK'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </RBSheet>
  );
};

export default CloseChannelSheet;

const styles = StyleSheet.create({
  buttons: {
    justifyContent: 'space-between',
    minHeight: scaledValue(60),
    flexDirection: 'row',
    alignItems: 'center',
  },
});
