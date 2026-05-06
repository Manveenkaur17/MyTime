import React from 'react';
import {createNativeStackNavigator} from '@react-navigation/native-stack';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {SafeAreaProvider} from 'react-native-safe-area-context';
import FlashMessage from 'react-native-flash-message';
import {statusBarHeight} from './src/util/design.utils';
import AuthStack from './src/navigation/AuthStack';
import {Provider, useSelector} from 'react-redux';
import store, {persistor} from './src/redux/store';
import {PersistGate} from 'redux-persist/integration/react';
import TabBar from './src/navigation/TabBar';
import StackScreens from './src/navigation/StackScreens';
import {userRedux} from './src/redux/slices/authSlice';
import {StatusBar} from 'react-native';

export const navigationContainerRef = createNavigationContainerRef();

const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <SafeAreaProvider>
          <StatusBar backgroundColor="lightgrey" barStyle="dark-content" />
          <AppNavigation />
        </SafeAreaProvider>
      </PersistGate>
    </Provider>
  );
};

export default App;
const AppNavigation = () => {
  const RootStack = createNativeStackNavigator();
  const userData = useSelector(userRedux);
  const auth = userData?.accessToken;
  return (
    <NavigationContainer
      ref={navigationContainerRef}
    >
      <RootStack.Navigator>
        {!auth ? (
          <RootStack.Screen
            name="AuthStack"
            component={AuthStack}
            options={{headerShown: false}}
          />
        ) : (
          <>
            <RootStack.Screen
              name="TabBar"
              component={TabBar}
              options={{headerShown: false}}
            />
            <RootStack.Screen
              name="StackScreens"
              component={StackScreens}
              options={{headerShown: false}}
            />
          </>
        )}
      </RootStack.Navigator>

      <FlashMessage
        position={'top'}
        floating={true}
        statusBarHeight={statusBarHeight}
      />
    </NavigationContainer>
  );
};
