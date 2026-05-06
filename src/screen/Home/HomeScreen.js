import {StyleSheet, Text, TouchableOpacity, View, Image} from 'react-native';
import React, {useEffect, useRef} from 'react';
import {useNavigation} from '@react-navigation/native';
import {
  getFontSize,
  scaledHeightValue,
  scaledValue,
} from '../../util/design.utils';
import HomeTopTab from '../../navigation/HomeTopTab';
import {useDispatch, useSelector} from 'react-redux';
import {setUserData, userRedux} from '../../redux/slices/authSlice';
import SearchEmailSheet from '../../component/BottomSheets/SearchEmailSheet';
import API from '../../component/API';
import {dummyUser} from '../../util/Images';

const HomeScreen = () => {
  const dispatch = useDispatch();
  const navigation = useNavigation();
  const userData = useSelector(userRedux);
  const searchMailRBSheetRef = useRef();

  useEffect(() => {
    navigation.setOptions({
      headerLeft: () => (
        <View
          style={{
            paddingHorizontal: scaledValue(20),
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          <Image
            source={
              userData?.user?.profile_pic
                ? {
                    uri: userData?.user?.profile_pic,
                  }
                : dummyUser
            }
            style={{
              width: scaledValue(32),
              height: scaledValue(32),
              borderRadius: scaledValue(100),
            }}
          />
          <View style={{width: scaledValue(250)}}>
            <Text
              style={{
                fontSize: getFontSize(20),
                lineHeight: getFontSize(22),
                marginLeft: scaledValue(12),
              }}>
              Hi{' '}
              <Text
                style={{
                  fontWeight: 'bold',
                }}>{`${userData?.user?.firstName} ${userData?.user?.lastName}`}</Text>
              ,
            </Text>
          </View>
        </View>
      ),
      headerRight: () => (
        <View style={{}}>
          <TouchableOpacity
            style={{
              paddingHorizontal: scaledValue(20),
            }}>
            <Image
              source={require('../../../assets/images/notification.png')}
              style={{width: scaledValue(25), height: scaledValue(25)}}
            />
          </TouchableOpacity>
        </View>
      ),
    });
  }, []);

  useEffect(() => {
    apiCallGetWalletBalance();
  }, []);

  const apiCallGetWalletBalance = async () => {
    const routeApiActive = `user/wallet_Balance`;
    const responseActive = await API({
      route: routeApiActive,
      method: 'GET',
    });
    if (responseActive) {
      if (responseActive?.data?.status) {
        dispatch(
          setUserData({
            ...userData,
            wallet_balance: responseActive?.data?.res?.data,
          }),
        );
      } else {
        console.log('Wallet Balance Error: ', responseActive?.message);
      }
    }
  };

  return (
    <View
      style={{
        flex: 1,
      }}>
      <View style={{flex: 1}}>
        <HomeTopTab />
      </View>
      <TouchableOpacity
        onPress={() => {
          searchMailRBSheetRef?.current?.open();
        }}
        style={{
          height: scaledValue(60),
          width: scaledValue(60),
          borderRadius: scaledValue(30),
          backgroundColor: 'white',
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOffset: {
            width: 0,
            height: 2,
          },
          shadowOpacity: 0.35,
          shadowRadius: 8,
          elevation: 5,
          position: 'absolute',
          bottom: scaledHeightValue(30),
          right: scaledValue(20),
        }}>
        <Image
          source={require('../../../assets/images/add.png')}
          style={{height: scaledValue(35), width: scaledValue(35)}}
        />
      </TouchableOpacity>
      <SearchEmailSheet
        searchMailRBSheetRef={searchMailRBSheetRef}
      />
    </View>
  );
};

export default HomeScreen;
