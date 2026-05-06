import { showMessage } from "react-native-flash-message";

export const showToast = (val, title, color, duration) => {
  if (val === 0) {
    showMessage({
      message: title,
      type: "danger",
      duration: duration ? duration : 1500,
    });
  }
  if (val === 1) {
    showMessage({
      message: title,
      type: "success",
      duration: duration ? duration : 1500,
      backgroundColor: color ? color : null,
    });
  }
};
