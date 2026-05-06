import i18n from 'i18next';
import {initReactI18next} from 'react-i18next';
const resources = {
  en: {
    translation: {
      email: 'Email',
      password: 'Password',
      error_message_register_email: 'Email is invalid !!',
      error_message_register_password: 'Please fill password !!',
      error_message_register_first_name: 'Please fill first name !!',
      error_message_register_last_name: 'Please fill last name !!',
      input_profile_amount_error: 'Amount should be greater than 50',
      Not_registered: 'Not having account ?',
      registered: 'Already registered ?',
      login: 'Login',
      register: 'Register',
      first_name: 'First name',
      last_name: 'Last name',
      forgot_password: 'Forgot Password',
      reset_passsword: 'Reset Password',
      new_password_forgot: 'New Password',
      something_went_wrong: 'Something went wrong',
      user_exists: 'Already registered, please login',
      fill_otp: 'Please fill otp!!',
      share_email: 'Share email for receiving otp for authentication',
      send_otp: 'Send OTP',
      new_password: 'Enter your new password below',
      confirm_password: 'Confirm password',
      submit: 'Submit',
      password_not_match: 'Password and confirm password do not match !!',
      password_reset: 'Password Reset successfully',
      send_request: 'Send Request',
      search_by_email: 'Search by email',
      edit_profile: 'Update Profile',
      amount: 'Amount',
      profile_update_success: 'Profile Updated successfully !!',
      friend_request_send: 'Friend request send to ',
      error_message_memo: 'Please fill memo',
      error_message_channel: 'Please enter minimum ',
      memo: 'Memo',
      channel_balance: 'Channel balance',
      proper_email: 'e.g. abc@gmail.com',
      are_you_sure: 'Are you sure?',
      logout: 'User Logout successfully !!',
      old_password: 'Old password',
      new_password_change: 'New Password',
      change_password_success: 'Password changed successfully !!',
      withdraw_amount: 'Withdraw Amount',
      add_withdraw_amount: 'Add withdraw amount',
      withdraw: 'Withdraw',
      wallet_address: 'Wallet Address',
      tx_hash_copied: 'The tx hash has been successfully copied!',
      Gas_fees: 'Gas fees(optional)',
    },
  },
  es: {
    translation: {},
  },
  hi: {
    translation: {},
  },
  cn: {
    translation: {},
  },
  ru: {
    translation: {},
  },
  fr: {
    translation: {},
  },
  th: {
    translation: {},
  },
  id: {
    translation: {},
  },
  kr: {
    translation: {},
  },
  jp: {
    translation: {},
  },
  zh: {
    translation: {},
  },
};

const initializeI18n = async () => {
  // Initialize i18n asynchronously
  await i18n.use(initReactI18next).init({
    // lng: getUserData ? getUserData : 'en',
    debug: true,
    compatibilityJSON: 'v3',
    resources,
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
  });
};

initializeI18n().catch(error => {
  console.error('Error initializing i18n:', error);
});

export default i18n;
