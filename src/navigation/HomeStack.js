import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import HomeScreen from '../screen/Home/HomeScreen';
const Stack = createStackNavigator();
const HomeStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="HomeScreen"
        component={HomeScreen}
        options={{
          headerTitle: '',
          headerStyle: {
            backgroundColor: 'lightgrey',
          },
        }}
      />
    </Stack.Navigator>
  );
};

export default HomeStack;
