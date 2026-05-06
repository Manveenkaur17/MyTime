import { StyleSheet } from 'react-native';
import React from 'react';
import { HelperText, TextInput, useTheme } from 'react-native-paper';
import { getFontSize, scaledValue } from '../../util/design.utils';
import { colors } from '../../../assets/colors';

const InputField = props => {
  return (
    <>
      <TextInput
        placeholder={props.placeholder}
        ref={props?.refInput}
        onSubmitEditing={props?.onSubmitEditing}
        returnKeyType={props?.returnKeyType}
        disabled={props.disabled}
        numberOfLines={props.numberOfLines}
        multiline={props.multiline}
        editable={props.editable}
        mode={props.mode ? props.mode : 'outlined'}
        keyboardType={props.keyboardType}
        autoCapitalize={props.autoCapitalize}
        label={props.label}
        value={props.value}
        onChangeText={props.onChangeText}
        style={[styles.inputField, props.style]}
        contentStyle={props.contentStyle}
        underlineColor={props.underlineColor}
        secureTextEntry={props.secureTextEntry}
        outlineColor={props?.outlineColor || '#B0B7C0'}
        theme={{
          roundness: scaledValue(8),
          colors: {
            onSurfaceVariant: '#707070',
            primary: props.visible
              ? '#FF3B30'
              : props.validPassVisible
                ? '#34C759'
                : props.matchPassVisible
                  ? '#FF3B30'
                  : props.successPassVisible
                    ? '#34C759'
                    : props.errorEmail
                      ? '#FF3B30'
                      : colors.primary,
          },
        }}
        right={
          props?.rightIcon ? (
            <TextInput.Icon
              icon={props.rightIcon}
              size={24}
              style={{ top: 4 }}
              onPress={props.onPress}
              iconColor={props?.iconColor || '#333333'}
            />
          ) : (
            props?.rightText && (
              <TextInput.Affix
                text={props?.rightText}
                textStyle={[styles.textRightStyle, props?.rightTextStyle]}
              />
            )
          )
        }
      />
      {props.visible && (
        <HelperText
          type="error"
          visible={props.visible}
          style={[
            styles.helperTextStyle,
            {
              color: '#FF3B30',
            },
            {
              width: props?.helperTextWidth
                ? scaledValue(props?.helperTextWidth)
                : '',
            },
          ]}>
          {
            'Password must contain 8-24 Alphanumeric characters, a capital, a symbol'
          }
        </HelperText>
      )}
      {props.validPassVisible && (
        <HelperText
          type="error"
          visible={props.validPassVisible}
          style={[
            styles.helperTextStyle,
            {
              color: '#34C759',
            },
            {
              width: props?.helperTextWidth
                ? scaledValue(props?.helperTextWidth)
                : '',
            },
          ]}>
          Now, that’s a secure password
        </HelperText>
      )}

      {props.matchPassVisible && (
        <HelperText
          type="error"
          visible={props.matchPassVisible}
          style={[
            styles.helperTextStyle,
            {
              color: '#FF3B30',
            },
            {
              width: props?.helperTextWidth
                ? scaledValue(props?.helperTextWidth)
                : '',
            },
          ]}>
          Wrong Password
        </HelperText>
      )}
      {props.successPassVisible && (
        <HelperText
          visible={props.successPassVisible}
          style={[
            styles.helperTextStyle,
            {
              color: '#34C759',
            },
            {
              width: props?.helperTextWidth
                ? scaledValue(props?.helperTextWidth)
                : '',
            },
          ]}>
          Yay both passwords match!
        </HelperText>
      )}

      {props.errorEmail && (
        <HelperText
          visible={props.errorEmail}
          style={[
            styles.helperTextStyle,
            {
              color: '#FF3B30',
            },
            {
              width: props?.helperTextWidth
                ? scaledValue(props?.helperTextWidth)
                : '',
            },
          ]}>
          Please use a valid email address
        </HelperText>
      )}
    </>
  );
};

export default InputField;

const styles = StyleSheet.create({
  inputField: {
    backgroundColor: 'white',
    height: scaledValue(40),
  },
  helperTextStyle: {
    fontSize: getFontSize(12),
    lineHeight: scaledValue(16),
  },
});
