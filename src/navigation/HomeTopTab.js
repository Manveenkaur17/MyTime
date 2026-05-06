import {StyleSheet} from 'react-native';
import React from 'react';
import {createMaterialTopTabNavigator} from '@react-navigation/material-top-tabs';
import ActivePeerScreen from '../screen/Home/ActivePeerScreen';
import PendingPeerScreen from '../screen/Home/PendingPeerScreen';
import RequestedPeerScreen from '../screen/Home/RequestedPeerScreen';

const HomeTopTab = () => {
  const Tab = createMaterialTopTabNavigator();
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarStyle: {backgroundColor: 'lightgrey'},
        tabBarActiveTintColor: '#44444c', // Color of the active tab label
        tabBarInactiveTintColor: '#8c8c8c', // Color of the inactive tab label
        tabBarLabelStyle: {fontSize: 14, fontWeight: '700'},
      }}>
      <Tab.Screen name="Active" component={ActivePeerScreen} />
      <Tab.Screen name="Requested" component={RequestedPeerScreen} />
      <Tab.Screen name="Pending" component={PendingPeerScreen} />
    </Tab.Navigator>
  );
};

export default HomeTopTab;

const styles = StyleSheet.create({});
