import {PermissionsAndroid, Platform} from 'react-native';
import store from '../redux/store';
import * as RNPermissions from 'react-native-permissions';
export const isEmptyString = (str: any) => {
  return str == null || str.toString().trim() === '';
};

export const isEmailValid = (value: any) =>
  value
    ? /^(([^<>()\[\]\\.,;:\s@"]+(\.[^<>()\[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/.test(
        value,
      )
    : false;

export const isWebsiteUrlValid = (value: any) =>
  /^((https?|ftp|smtp):\/\/)?(www.)?[a-z0-9]+(\.[a-z]{2,}){1,3}(#?\/?[a-zA-Z0-9#]+)*\/?(\?[a-zA-Z0-9-_]+=[a-zA-Z0-9-%]+&?)?$/.test(
    value,
  );

export const isNumeric = (value: any) =>
  value ? /^[0-9]*$/.test(value) : false;

var nameRegex = /^[a-zA-Z0-9_-\s]+$/i;
var usernameRegex = /^(?=[a-zA-Z0-9_]{5,}$)(?!.*[_-].*[_-])[a-zA-Z0-9_]+$/;
var OnlySpace = /^\s*$/;

export function getToken() {
  const state = store.getState();
  const {user} = state.auth;

  return user?.accessToken ? user?.accessToken : null;
}
export function getUser() {
  const state = store.getState();
  const {user} = state.auth;

  return user ? user : null;
}
export async function hasAndroidPermission() {
  const getCheckPermissionPromise = async () => {
    if (Platform.Version >= 33) {
      return Promise.all([
        PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        ),
        PermissionsAndroid.check(
          PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        ),
        PermissionsAndroid.check(PermissionsAndroid.PERMISSIONS.CAMERA),
      ]).then(
        ([hasReadMediaImagesPermission, hasReadMediaVideoPermission]) =>
          hasReadMediaImagesPermission && hasReadMediaVideoPermission,
      );
    } else {
      return PermissionsAndroid.check(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      );
    }
  };

  const hasPermission = await getCheckPermissionPromise();
  if (hasPermission) {
    return true;
  }
  const getRequestPermissionPromise = async () => {
    if (Platform.Version >= 33) {
      return PermissionsAndroid.requestMultiple([
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES,
        PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO,
        PermissionsAndroid.PERMISSIONS.CAMERA,
      ]).then(
        statuses =>
          statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_IMAGES] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          statuses[PermissionsAndroid.PERMISSIONS.READ_MEDIA_VIDEO] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          statuses[PermissionsAndroid.PERMISSIONS.CAMERA] ===
            PermissionsAndroid.RESULTS.GRANTED,
      );
    } else {
      return PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
      ).then(status => status === PermissionsAndroid.RESULTS.GRANTED);
    }
  };

  return await getRequestPermissionPromise();
}
export const requestPhotoAndCameraPermissionsIOS = async () => {
  try {
    // Check photo library permission
    const photoLibraryPermission = await RNPermissions.check(
      RNPermissions.PERMISSIONS.IOS.PHOTO_LIBRARY,
    );

    if (photoLibraryPermission !== RNPermissions.RESULTS.GRANTED) {
      // If photo library permission is not granted, request it
      const photoLibraryRequestResult = await RNPermissions.request(
        RNPermissions.PERMISSIONS.IOS.PHOTO_LIBRARY,
      );

      if (photoLibraryRequestResult !== RNPermissions.RESULTS.GRANTED) {
        console.log('Photo library access denied');
        return;
      }
    }

    // // Check camera permission
    // const cameraPermission = await RNPermissions.check(
    //   RNPermissions.PERMISSIONS.IOS.CAMERA,
    // );

    // if (cameraPermission !== RNPermissions.RESULTS.GRANTED) {
    //   // If camera permission is not granted, request it
    //   const cameraRequestResult = await RNPermissions.request(
    //     RNPermissions.PERMISSIONS.IOS.CAMERA,
    //   );

    //   if (cameraRequestResult !== RNPermissions.RESULTS.GRANTED) {
    //     console.log('Camera access denied');
    //     return;
    //   }
    // }

    // Both photo library permissions are granted
    console.log('Permissions granted for photo library');
    // Continue with your logic or function calls here
  } catch (error) {
    console.error('Error checking or requesting permissions: ', error);
  }
};
export function revertTime(timestamp: string): string {
  const date: Date = new Date(timestamp);

  let hours: number = date.getUTCHours();
  const minutes: number = date.getUTCMinutes();
  const ampm: string = hours >= 12 ? 'PM' : 'AM';

  // Convert to 12-hour format
  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'

  const formattedTime: string =
    hours + ':' + String(minutes).padStart(2, '0') + ' ' + ampm;

  return formattedTime;
}

export const channelStatus = {
  open: 'Open',
  closed: 'Closed',
  pending_open: 'In Progress to Active',
  pending_close: 'Processing to close',
};
