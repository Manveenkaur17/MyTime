import {Image, StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {colors} from '../../../../assets/colors';
import {Divider} from 'react-native-elements';
import {dummyUser} from '../../../util/Images';
import moment from 'moment';

const MailCard = props => {
  return (
    <View style={styles.mainCardContainer}>
      <Text style={styles.subjectText}>{props?.item?.subject}</Text>
      <View style={styles.userImageView}>
        <Image
          source={
            props?.item?.profile_pic
              ? {uri: props?.item?.profile_pic}
              : dummyUser
          }
          style={styles.userImage}
        />
        <View style={styles.userNameView}>
          <Text
            style={
              styles.userName
            }>{`${props?.item?.firstName} ${props?.item?.lastName}`}</Text>
          <Text style={styles.dateText}>
            {moment(props?.item?.createdAt).format('D MMM')}
          </Text>
        </View>
      </View>
      <View style={styles.mailDetailsCardView}>
        <View style={styles.detailsView}>
          <Text style={styles.detailLeftText}>From:</Text>
          <Text style={styles.detailRightText}>{props?.item?.from}</Text>
        </View>
        <Divider style={{marginVertical: scaledValue(7)}} />
        <View style={styles.detailsView}>
          <Text style={styles.detailLeftText}>To:</Text>
          <Text style={styles.detailRightText}>{props?.item?.to}</Text>
        </View>
        <Divider style={{marginVertical: scaledValue(7)}} />
        <View style={styles.detailsView}>
          <Text style={styles.detailLeftText}>Status:</Text>
          <Text style={styles.detailRightText}>{props?.item?.status}</Text>
        </View>
        <Divider style={{marginVertical: scaledValue(7)}} />
        <View style={styles.detailsView}>
          <Text style={styles.detailLeftText}>Amount:</Text>
          <Text style={styles.detailRightText}>{props?.item?.amount}</Text>
        </View>
        <Divider style={{marginVertical: scaledValue(7)}} />
        <View style={styles.detailsView}>
          <Text style={styles.detailLeftText}>Date:</Text>
          <Text style={styles.detailRightText}>
            {moment(props?.item?.createdAt).format('D MMM YYYY, h:mm a')}
          </Text>
        </View>
      </View>
      <View style={styles.bodyView}>
        <Text style={styles.bodyText}>{props?.item?.description}</Text>
      </View>

      <Divider style={{marginVertical: scaledValue(15)}} />
    </View>
  );
};

export default MailCard;

const styles = StyleSheet.create({
  mainCardContainer: {
    marginTop: scaledValue(20),
  },
  subjectText: {
    marginBottom: scaledValue(20),
    fontSize: scaledValue(18),
    color: colors.pureBlack,
  },
  userImageView: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: scaledValue(18),
  },
  userImage: {
    width: scaledValue(48),
    height: scaledValue(48),
    marginRight: scaledValue(10),
    borderRadius: scaledValue(50),
  },
  userNameView: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  userName: {
    fontSize: scaledValue(16),
    color: colors.pureBlack,
    textTransform: 'capitalize',
    marginRight: scaledValue(5),
  },
  dateText: {color: colors.inputPlaceholder, fontSize: scaledValue(12)},
  mailDetailsCardView: {
    borderWidth: 1,
    borderColor: colors.inputPlaceholder,
    borderRadius: scaledValue(5),
    padding: scaledValue(15),
    marginBottom: scaledValue(10),
  },
  detailsView: {flexDirection: 'row', alignItems: 'center'},
  detailLeftText: {
    color: colors.subTitleGray,
    fontSize: scaledValue(14),
    width: '25%',
  },
  detailRightText: {
    color: colors.subTitleGray,
    fontSize: scaledValue(14),
  },
  bodyView: {
    padding: scaledValue(10),
  },
  bodyText: {color: colors.pureBlack, fontSize: scaledValue(15)},
});
