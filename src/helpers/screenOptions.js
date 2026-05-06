import { CardStyleInterpolators } from '@react-navigation/stack';
import { Image, Platform, TouchableOpacity } from 'react-native';
import { getStatusBarHeight } from 'react-native-status-bar-height';
import React from 'react';
import {
  getFontSize,
  scaledHeightValue,
  scaledValue,
} from '../util/design.utils';
import { colors } from '../../assets/colors';

const getScreenOptions = ({
  title,
  customHeader = false,
  navigation,
  headerShown,
  headerStyle,
  presentation,
  animationEnabled,
  animationTypeForReplace,
}) => {
  return {
    title: title,
    headerTitleAlign: 'center',
    headerShown: headerShown,
    presentation: presentation,
    animationEnabled: animationEnabled ? animationEnabled : false,
    animationTypeForReplace: animationTypeForReplace,
    headerStyle: headerStyle
      ? headerStyle
      : customHeader
        ? {
          elevation: 2,
          shadowColor: '#000',
          shadowOpacity: 0.2,
          height: getStatusBarHeight() + tabBarHeight() + customHeaderHeight(),
        }
        : {
          elevation: 2,
          shadowColor: '#000',
          shadowOpacity: 0.2,
        },
    headerTitleStyle: {
      color: '#000000',
      fontSize: getFontSize(17),
      lineHeight: scaledValue(22),
    },
    cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
    gestureEnabled: true,
    tabBarVisible: false,
    headerBackTitle: Platform.OS == 'ios' ? ' ' : '',
    headerBackTitleVisible: false,
    headerLeft: () => <GBack navigation={navigation} />,
  };
};

export default getScreenOptions;

const tabBarHeight = () => (Platform.OS == 'ios' ? 44 : 28);
const customHeaderHeight = () =>
  Platform.OS == 'ios' ? scaledHeightValue(24) : 0;

export const GBack = ({ navigation }) => {
  return (
    <TouchableOpacity
      style={{ paddingLeft: 0, paddingRight: 10 }}
      onPress={() => {
        navigation.goBack();
      }}>
      <Image
        source={require('../../assets/images/arrow-left.png')}
        style={{
          height: 20,
          width: 20,
          tintColor: colors.themeColor,
        }}
      />
    </TouchableOpacity>
  );
};
