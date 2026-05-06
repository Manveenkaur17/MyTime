import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import SettingScreen from '../screen/Setting/SettingScreen';

const SettingStack = () => {
  const Stack = createStackNavigator();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="SettingScreen"
        component={SettingScreen}
        options={{
          headerTitle: '',
          headerStyle: {
            elevation: 1,
            shadowOpacity: 0.2,
            shadowColor: '#000',
            backgroundColor: 'lightgrey',
          },
        }}
      />
    </Stack.Navigator>
  );
};

export default SettingStack;
