import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {Platform, StyleSheet, View} from 'react-native';
import FastImage from 'react-native-fast-image';
import HomeStack from './HomeStack';
import {scaledHeightValue, scaledValue} from '../util/design.utils';
import SettingStack from './SettingStack';
import {dot, homeIcon, homeUnfilled, menu, menuFilled} from '../util/Images';

const BottomTab = createBottomTabNavigator();

const TabBar = () => {
  return (
    <BottomTab.Navigator
      initialRouteName="MyHome"
      screenOptions={{
        headerShown: false,
        tabBarStyle: {...styles.tabBarStyle},
        tabBarShowLabel: false,
      }}>
      <BottomTab.Screen
        name="MyHome"
        component={HomeStack}
        options={{
          headerStyle: {...styles.headerStyle},
          tabBarIcon: ({focused}) => {
            return (
              <View
                style={{
                  flexDirection: 'column',
                  alignItems: 'center',
                }}>
                <FastImage
                  source={focused ? homeIcon : homeUnfilled}
                  style={
                    focused ? styles.tabBarIconSize : styles.tabBarUnFillIcon
                  }
                />
                {focused ? (
                  <FastImage
                    source={focused ? dot : dot}
                    style={{
                      width: scaledValue(4),
                      height: scaledValue(4),
                      top: scaledHeightValue(8),
                    }}
                  />
                ) : (
                  <View
                    style={{
                      top: scaledHeightValue(8),
                      width: scaledValue(4),
                      height: scaledValue(4),
                    }}
                  />
                )}
              </View>
            );
          },
        }}
      />
      <BottomTab.Screen
        name="SettingStack"
        component={SettingStack}
        options={{
          headerStyle: {...styles.headerStyle},
          tabBarIcon: ({focused}) => {
            return (
              <>
                <FastImage
                  source={!focused ? menu : menuFilled}
                  style={
                    focused ? styles.tabBarIconSize : styles.tabBarUnFillIcon
                  }
                />
                {focused ? (
                  <FastImage
                    source={focused ? dot : dot}
                    style={{
                      width: scaledValue(4),
                      height: scaledValue(4),
                      top: scaledHeightValue(8),
                    }}
                  />
                ) : (
                  <View
                    style={{
                      top: scaledHeightValue(8),
                      width: scaledValue(4),
                      height: scaledValue(4),
                    }}
                  />
                )}
              </>
            );
          },
        }}
      />
    </BottomTab.Navigator>
  );
};
export default TabBar;

const styles = StyleSheet.create({
  tabBarStyle: {
    borderTopWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
    height:
      Platform.OS == 'android' ? scaledHeightValue(56) : scaledHeightValue(64),
    backgroundColor: '#FAFDFE99',
  },
  tabBarIconSize: {
    width: scaledValue(20),
    height: scaledValue(20),
  },
  tabBarUnFillIcon: {
    width: scaledValue(20),
    height: scaledValue(20),
  },
  headerStyle: {
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.2,
  },
});
