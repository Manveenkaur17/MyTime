import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import EditProfileScreen from '../screen/Setting/EditProfileScreen';
import ChannelListScreen from '../screen/Home/Channel/ChannelListScreen';
import ChatScreen from '../screen/Home/Chat/ChatScreen';
import ChannelCreationScreen from '../screen/Home/Channel/ChannelCreationScreen';
import getScreenOptions from '../helpers/screenOptions';
import ChangePassword from '../screen/Setting/ChangePassword';
import MailScreen from '../screen/Home/MailScreen';
import TransactionScreen from '../screen/Setting/TransactionScreen';

const StackScreens = () => {
  const Stack = createNativeStackNavigator();
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="EditProfileScreen"
        component={EditProfileScreen}
        options={props =>
          getScreenOptions({
            ...props,
            title: 'Edit profile',
            headerStyle: {
              elevation: 0,
              shadowOpacity: 0,
              backgroundColor: 'lightgrey',
            },
          })
        }
      />
      <Stack.Screen
        name="ChannelListScreen"
        component={ChannelListScreen}
        options={props =>
          getScreenOptions({
            ...props,
            title: 'Channels List',
            headerStyle: {
              elevation: 0,
              shadowOpacity: 0,
              backgroundColor: 'lightgrey',
            },
          })
        }
      />
      <Stack.Screen
        name="ChatScreen"
        component={ChatScreen}
        options={{
          headerTitleAlign: 'center',
          headerTitle: 'Messages List',
          headerStyle: {
            backgroundColor: 'lightgrey',
          },
        }}
      />
      <Stack.Screen
        name="MailScreen"
        component={MailScreen}
        options={props =>
          getScreenOptions({
            ...props,
            title: '',
            headerStyle: { backgroundColor: 'lightgrey' },
          })
        }
      />
      <Stack.Screen
        name="ChannelCreationScreen"
        component={ChannelCreationScreen}
        options={props =>
          getScreenOptions({
            ...props,
            title: 'Channel creation',
            headerStyle: {
              elevation: 0,
              shadowOpacity: 0,
              backgroundColor: 'lightgrey',
            },
          })
        }
      />
      <Stack.Screen
        name="ChangePassword"
        component={ChangePassword}
        options={props =>
          getScreenOptions({
            ...props,
            title: 'Change Password',
            headerStyle: {
              elevation: 0,
              shadowOpacity: 0,
              backgroundColor: 'lightgrey',
            },
          })
        }
      />
      <Stack.Screen
        name="TransactionScreen"
        component={TransactionScreen}
        options={props =>
          getScreenOptions({
            ...props,
            title: 'Transaction History',
            headerStyle: {
              elevation: 0,
              shadowOpacity: 0,
              backgroundColor: 'lightgrey',
            },
          })
        }
      />
    </Stack.Navigator>
  );
};

export default StackScreens;
