import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import React from 'react';
import RBSheet from 'react-native-raw-bottom-sheet';

const VerifyEmailSheet = props => {
  return (
    <RBSheet
      ref={props.verifyRBSheetRef}
      height={200}
      closeOnDragDown={true}
      closeOnPressMask={true}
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
            {`Please verify your email, send otp to ${props?.email}.`}
          </Text>
        </View>
        <View
          style={{
            flexDirection: 'row',
            justifyContent: 'flex-end',
            paddingVertical: 30,
          }}>
          <TouchableOpacity
            onPress={() => props.verifyRBSheetRef.current.close()}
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

export default VerifyEmailSheet;

const styles = StyleSheet.create({});
