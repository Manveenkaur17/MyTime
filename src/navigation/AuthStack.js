import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import LoginScreen from '../screen/Auth/LoginScreen';
import RegisterScreen from '../screen/Auth/RegisterScreen';
import ForgotPasswordScreen from '../screen/Auth/ForgotPasswordScreen';
import NewPassword from '../screen/Auth/NewPassword';

const AuthStack = () => {
  const Stack = createStackNavigator();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="LoginScreen"
        component={LoginScreen}
        options={{
          title: '',
          headerShown: false,
          headerStyle: {
            elevation: 0,
            shadowOpacity: 0,
            backgroundColor: '#F5F5F5',
          },
        }}
      />
      <Stack.Screen
        name="RegisterScreen"
        component={RegisterScreen}
        options={{
          title: '',
          headerShown: false,
          headerStyle: {
            elevation: 0,
            shadowOpacity: 0,
            backgroundColor: '#F5F5F5',
          },
        }}
      />
      <Stack.Screen
        name="ForgotPasswordScreen"
        component={ForgotPasswordScreen}
        options={{
          title: '',
          headerStyle: {
            elevation: 0,
            shadowOpacity: 0,
            backgroundColor: '#F5F5F5',
          },
        }}
      />
      <Stack.Screen
        name="NewPassword"
        component={NewPassword}
        options={{
          title: '',
          headerStyle: {
            elevation: 0,
            shadowOpacity: 0,
            backgroundColor: '#F5F5F5',
          },
        }}
      />
    </Stack.Navigator>
  );
};

export default AuthStack;
