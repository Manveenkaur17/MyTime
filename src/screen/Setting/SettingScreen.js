import {
  FlatList,
  Image,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useNavigation} from '@react-navigation/native';
import {
  getFontSize,
  scaledHeightValue,
  scaledValue,
} from '../../util/design.utils';
import {logout, userRedux} from '../../redux/slices/authSlice';
import {useDispatch, useSelector} from 'react-redux';
import FastImage from 'react-native-fast-image';
import LogoutBottomSheet from '../../component/BottomSheets/LogoutBottomSheet';
import Spinner from 'react-native-loading-spinner-overlay';
import API from '../../component/API';
import {showToast} from '../../component/Toast';
import {colors} from '../../../assets/colors';
import {useTranslation} from 'react-i18next';
import {dummyUser} from '../../util/Images';
import Clipboard from '@react-native-clipboard/clipboard';
import WithdrawAmountSheet from '../../component/BottomSheets/WithdrawAmountSheet';

const SettingScreen = () => {
  const navigation = useNavigation();
  const withdrawAmountRBSheetRef = useRef();
  const userData = useSelector(userRedux);
  const logoutRBSheetRef = useRef();
  const {t} = useTranslation();
  const [loading, setLoading] = useState(false);
  const dispatch = useDispatch();
  const [toggleState, setToggleState] = useState({
    notification: false,
  });

  useEffect(() => {
    navigation.setOptions({
      headerTitle: () => (
        <Text
          style={{
            fontSize: getFontSize(20),
            lineHeight: getFontSize(22),
            textAlign: 'center',
          }}>
          Settings
        </Text>
      ),
    });
  }, []);

  const shortenAddress = (address, startLength = 8, endLength = 6) => {
    if (!address) return '';
    return `${address.slice(0, startLength)}...${address.slice(-endLength)}`;
  };

  const menuItem = [
    {
      id: 1,
      title: 'Notifications',
      toggle: true,
    },
    {
      id: 2,
      title: 'About us',
      toggle: false,
    },
    {
      id: 3,
      title: 'Terms & conditions',
      toggle: false,
    },
    {
      id: 4,
      title: 'Privacy & policy',
      toggle: false,
    },
    {
      id: 5,
      title: 'Withdraw Amount',
      toggle: false,
      onPress: () => {
        withdrawAmountRBSheetRef?.current?.open();
      },
    },
    {
      id: 6,
      title: 'Transaction History',
      toggle: false,
      onPress: () => {
        navigation?.navigate('StackScreens', {
          screen: 'TransactionScreen',
        });
      },
    },
    {
      id: 7,
      title: 'Change Password',
      toggle: false,
      onPress: () => {
        navigation?.navigate('StackScreens', {
          screen: 'ChangePassword',
        });
      },
    },
    {
      id: 8,
      title: 'Logout',
      toggle: false,
      onPress: () => {
        logoutRBSheetRef?.current?.open();
      },
    },
  ];

  const apiLogout = async () => {
    setLoading(true);
    const routeApi = `user/logout`;
    const input = {
      email: userData?.user?.email,
      fcmToken: '1234',
      accessToken: userData?.accessToken,
    };
    const response = await API({
      route: routeApi,
      body: input,
      method: 'POST',
    });
    setLoading(false);
    logoutRBSheetRef?.current?.close();
    if (response) {
      if (response?.data?.status) {
        setTimeout(() => {
          dispatch(logout());
          showToast(1, t('logout'));
        }, 200);
      } else {
        showToast(0, response?.data?.msg);
      }
    }
  };

  useEffect(() => {
    // apiCallGetWalletBalance();
  }, []);

  return (
    <View style={{flex: 1, backgroundColor: 'lightgrey'}}>
      <Spinner visible={loading} />
      <View style={styles.profileView}>
        <FastImage
          source={
            userData?.user?.profile_pic
              ? {uri: userData?.user?.profile_pic}
              : dummyUser
          }
          style={styles.profileImage}
        />
        <TouchableOpacity
          onPress={() => {
            navigation?.navigate('StackScreens', {
              screen: 'EditProfileScreen',
            });
          }}
          style={styles.editProfileIconView}>
          <Image
            source={require('../../../assets/images/edit_logo.png')}
            style={styles.editLogo}
          />
        </TouchableOpacity>
        <View style={{marginLeft: scaledValue(10)}}>
          <Text ellipsizeMode="tail" numberOfLines={1} style={styles.userName}>
            {`${userData?.user?.firstName} ${userData?.user?.lastName}`}
          </Text>
          <Text style={styles.userEmail}>{userData?.user?.email}</Text>
          <Text style={{fontSize: 16, fontWeight: '800', color: '#F2A900'}}>
            {`${userData?.wallet_balance?.confirmed_balance ?? 0} SATS`}
          </Text>
        </View>
      </View>

      {/* Wallet Address Section with Border (No Background Color) */}
      <View style={styles.walletAddressView}>
        <View style={styles.leftView}>
          <Text style={styles.addressText}>Wallet Address</Text>
          <Text style={styles.address}>
            {shortenAddress(userData?.user?.address)}
          </Text>
        </View>
        <TouchableOpacity
          style={styles.rightView}
          onPress={() => {
            Clipboard.setString(userData?.user?.address || '');
            showToast(1, 'Wallet Address Copied!');
          }}>
          <Image
            source={require('../../../assets/images/paste.png')}
            style={styles.pasteImg}
          />
        </TouchableOpacity>
      </View>

      <FlatList
        data={menuItem}
        bounces={false}
        renderItem={({item}) => {
          return (
            <TouchableOpacity
              onPress={item?.onPress}
              style={styles.settingListView}>
              <Text style={{fontSize: 17, fontWeight: '500'}}>
                {item?.title}
              </Text>
              {item?.toggle && (
                <Switch
                  value={toggleState?.notification}
                  onValueChange={() => {
                    setToggleState({
                      ...toggleState,
                      notification: !toggleState?.notification,
                    });
                  }}
                  trackColor={{false: '#000000', true: colors.themeColor}}
                />
              )}
            </TouchableOpacity>
          );
        }}
      />
      <LogoutBottomSheet
        logoutRBSheetRef={logoutRBSheetRef}
        onPress={apiLogout}
      />
      <WithdrawAmountSheet
        withdrawAmountRBSheetRef={withdrawAmountRBSheetRef}
      />
    </View>
  );
};

export default SettingScreen;

const styles = StyleSheet.create({
  walletAddressView: {
    marginHorizontal: scaledValue(10),
    paddingHorizontal: scaledValue(10),
    borderWidth: 1,
    borderColor: '#808080',
    borderRadius: scaledValue(10),
    marginVertical: scaledHeightValue(10),
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: scaledValue(10),
  },
  pasteImg: {
    height: scaledValue(20),
    width: scaledValue(20),
  },
  leftView: {
    width: '85%',
    paddingRight: scaledValue(10),
  },
  rightView: {
    width: '15%',
    alignItems: 'center',
  },
  addressText: {
    fontSize: 14,
    fontWeight: '400',
  },
  address: {
    fontSize: 14,
    fontWeight: '600',
    color: '#555',
    marginVertical: scaledHeightValue(5),
  },
  profileView: {
    flexDirection: 'row',
    width: '90%',
    alignSelf: 'center',
    alignItems: 'center',
    marginVertical: scaledHeightValue(20),
  },
  profileImage: {
    height: scaledValue(80),
    width: scaledValue(80),
    borderRadius: scaledValue(50),
  },
  editProfileIconView: {
    position: 'absolute',
    top: scaledValue(0),
    right: scaledValue(-5),
    padding: 5,
  },
  editLogo: {
    height: scaledValue(20),
    width: scaledValue(20),
  },
  userName: {
    fontSize: 20,
    fontWeight: '700',
    width: scaledValue(200),
  },
  userEmail: {
    fontSize: 17,
    fontWeight: '500',
    marginVertical: scaledHeightValue(5),
    width: scaledValue(200),
  },
  settingListView: {
    height: scaledHeightValue(40),
    width: '90%',
    alignSelf: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
});
