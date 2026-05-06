import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  FlatList,
  Image,
  Dimensions,
  Linking,
} from 'react-native';
import React, { useEffect, useState } from 'react';
import API from '../../component/API';
import { colors } from '../../../assets/colors';
import Clipboard from '@react-native-clipboard/clipboard';
import moment from 'moment';
import { showToast } from '../../component/Toast';
import { t } from 'i18next';
const deviceW = Dimensions.get('window').width;

const TransactionScreen = () => {
  useEffect(() => {
    getChannelBalance();
  });
  const shortenAddress = (address, startLength = 8, endLength = 6) => {
    if (!address) return '';
    return `${address.slice(0, startLength)}...${address.slice(-endLength)}`;
  };
  const [channelBalance, setChannelBalance] = useState('');
  const getChannelBalance = async () => {
    const routeApi = `connection/transactions`;
    const response = await API({
      route: routeApi,
      method: 'GET',
    });
    if (response) {
      if (response?.data?.status) {
        setChannelBalance(response?.data?.res);
      } else {
        console.log('Channel Balance Error: ', response?.message);
      }
    }
  };

  const renderItem = ({ item }) => {
    const formattedDate = moment(item.createdAt).format('DD MMM YY, h:mm A');
    const handleCopyToClipboard = () => {
      Clipboard.setString(item.transactionHash);
      showToast(1, t('tx_hash_copied'));
    };
    return (
      <View style={styles.flatlistMain}>
        <View style={styles.tHashView}>
          <Text style={{ color: 'black' }}>Transaction Hash</Text>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <Text style={styles.tHash}>
              {shortenAddress(item.transactionHash)}
            </Text>
            <TouchableOpacity onPress={handleCopyToClipboard}>
              <Image
                style={styles.pasteImg}
                source={require('../../../assets/images/paste.png')}
              />
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.walletView}>
          <Text style={styles.toWalletAddress}>To</Text>
          <Text style={styles.toWallet}> {shortenAddress(item.toWallet)} </Text>
        </View>
        <View style={styles.amountView}>
          <Text style={{ color: 'black' }}>Amount</Text>
          <Text style={styles.amount}>{item.amount} SATS</Text>
        </View>
        <View style={styles.viewButton}>
          <Text style={{ marginTop: 10, fontWeight: 500 }}>{formattedDate}</Text>
          <TouchableOpacity
            onPress={() =>
              Linking.openURL(
                `https://mempool.space/testnet/tx/${item.transactionHash}`,
              )
            }
            style={styles.detailButton}>
            <Text style={styles.buttonText}>View Details</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };
  return (
    <View style={styles.container}>
      <View style={styles.contentView}>
        <FlatList
          data={channelBalance}
          renderItem={renderItem}
          keyExtractor={item => item._id}
        />
      </View>
    </View>
  );
};

export default TransactionScreen;

const styles = StyleSheet.create({
  pasteImg: {
    height: 15,
    width: 15,
  },
  tHashView: {
    flexDirection: 'row',
  },
  container: {
    flex: 1,
    backgroundColor: 'lightgrey',
  },
  flatlistMain: {
    paddingVertical: 15,
    width: deviceW - 40,
    alignSelf: 'center',
    backgroundColor: '#f4f4f4',
    justifyContent: 'center',
    marginBottom: 20,
    borderRadius: 15,
    paddingHorizontal: 20,
  },
  headerTxt: {
    textAlign: 'center',
    fontSize: 26,
    color: 'black',
    marginTop: 20,
    marginBottom: 20,
  },
  toWalletAddress: {
    color: 'black',
  },
  tHashView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  walletView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  amountView: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 5,
  },
  viewButton: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  detailButton: {
    padding: 7,
    backgroundColor: colors.themeColor,
    borderRadius: 5,
    marginTop: 5,
  },
  buttonText: {
    color: 'white',
  },
  tHash: {
    marginRight: 5,
  },
  contentView: {
    marginTop: 20,
  },
});
