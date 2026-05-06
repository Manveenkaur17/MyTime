import {StyleSheet} from 'react-native';
import React from 'react';
import {Input} from 'react-native-elements';
import {colors} from '../../../assets/colors';

const TextInput = props => {
  return (
    <Input
      editable={props.editable}
      ref={props.inputRef}
      placeholder={props.placeholder}
      maxLength={props.maxLength}
      containerStyle={props.containerStyle}
      inputStyle={props.inputStyle}
      placeholderTextColor={props.placeholderTextColor}
      underlineColorAndroid={props.underlineColorAndroid}
      inputContainerStyle={props.inputContainerStyle}
      selectionColor={colors.inputPlaceholder}
      renderErrorMessage={false}
      keyboardType={props.keyboardType}
      autoFocus={props.autoFocus}
      value={props.value}
      onChangeText={props.onChangeText}
      autoCapitalize={props.autoCapitalize}
      leftIcon={props.leftIcon}
      leftIconContainerStyle={props.leftIconContainerStyle}
      rightIcon={props.rightIcon}
      secureTextEntry={props.secureTextEntry}
      multiline={props?.multiline}
      numberOfLines={props?.numberOfLines}
      onSubmitEditing={props?.onSubmitEditing}
    />
  );
};

export default TextInput;

const styles = StyleSheet.create({});
