import {createSlice} from '@reduxjs/toolkit';

const initialState = {
  user: null,
  error: null,
  defaultLang: 'en',
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: state => {
      state.user = null;
    },
    updateUser: (state, action) => {
      state.user = action?.payload;
    },
    setUserData: (state, action) => {
      state.user = action.payload;
      console.log('action.payload', action.payload);
    },
  },
});

export const {
  logout,
  updateUser,
  setAppLangauage,
  setUserData,
} = authSlice.actions;
export const userRedux = state => state.auth.user;
export default authSlice.reducer;
