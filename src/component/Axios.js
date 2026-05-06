import axios from 'axios';
import { API_BASE_URL } from '../../constants';
import { getUser } from '../util/common.utils';
import store from '../redux/store';
import { logout, setUserData } from '../redux/slices/authSlice';
import { t } from 'i18next';
import { showToast } from './Toast';

// ADD A REQUEST INTERCEPTOR
axios.interceptors.request.use(
  config => {
    config.baseURL = API_BASE_URL;
    return config;
  },
  error => {
    Promise.reject(error);
  },
);

//ADD A RESPONSE INTERCEPTOR
axios.interceptors.response.use(
  response => {
    return response;
  },
  async error => {
    const originalRequest = error.config;
    const user = getUser();

    if (
      (error.response.status === 401 &&
        originalRequest.url === 'user/refresh_token') ||
      error.response.status === 403
    ) {
      apiLogout(user, '1234');
      return Promise.reject(error);
    }

    if (error.response.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = user?.refreshToken;
      const accessToken = user?.accessToken;
      const res = await axios.get('user/refresh_token', {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          RefreshToken: `Bearer ${refreshToken}`,
        },
      });
      if (res.status === 200) {
        store.dispatch(
          setUserData({
            ...user,
            accessToken: res?.data?.accessToken,
            refreshToken: res?.data?.refreshToken,
          }),
        );
        originalRequest.headers[
          'Authorization'
        ] = `Bearer ${res?.data?.accessToken}`;
        return axios(originalRequest);
      }
    }
    return Promise.reject(error);
  },
);

const apiLogout = async (userData, fcmToken) => {
  const routeApi = `user/logout`;
  const input = {
    email: userData?.user?.email,
    fcmToken: fcmToken,
    accessToken: userData?.accessToken,
  };

  const response = await axios.post(routeApi, input);
  if (response) {
    if (response?.data?.status) {
      setTimeout(() => {
        store.dispatch(logout());
        showToast(1, t('logout'));
      }, 200);
    }
  }
};
