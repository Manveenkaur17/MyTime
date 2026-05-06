import axios from 'axios';
import { getToken } from '../util/common.utils';
import { Alert } from 'react-native';
import Axios from './Axios';

export default async function API(props) {
  //SET URL
  let path = 'https://api-lightning.testdrivesite.com/api/';
  let route = props.route;
  let url = props?.path ? props?.path : path + route;

  if (props.url) {
    url = props.url;
  }

  let method = props.method || 'GET';
  let body = props.body || {};
  if (method == 'GET') {
    let param = [];
    Object.entries(body).forEach(([key, value]) =>
      param.push(`${key}=${value}`),
    );
    if (param.length > 0) {
      url = `${url}?${param.join('&')}`;
    }
  }

  // const getKeys = getUserdata()
  const getKeys = getToken();

  let accessToken = getKeys;
  console.log('accessToken API', accessToken);
  //SET HEADERS
  let headers = {
    'Content-Type': props?.headersParams
      ? props?.headersParams
      : 'application/json',
    Authorization: `Bearer ${accessToken}`,
  };
  if (props.headers) {
    Object.entries(headers).forEach(([key, val]) => {
      headers[key] = val;
    });
  }
  console.log(url);
  //SET REQUEST
  const request = {
    method: method,
    url: url,
    headers: headers,
  };
  if (method != 'GET') {
    request.data = body;
  }

  //CALL API
  try {
    let response = await axios(request);
    if (global.networkError) {
      global.networkError = false;
    }
    return response;
  } catch (error) {
    console.log('errors', error?.code);
    console.log('errors0012', error?.message);
    if (error?.code == 'ERR_NETWORK' && !global.networkError) {
      global.networkError = true;
      Alert.alert(
        'Network Error',
        'Something is temporarily wrong with your network connection. Please make sure you are connected to the internet.',
        [
          {
            text: 'OK',
            onPress: () => (global.networkError = false),
          },
        ],
      );
    }
    return {
      status: 26,
      error: error,
    };
  }
}
