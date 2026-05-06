import React from 'react';
import {TouchableOpacity, ActivityIndicator} from 'react-native';
import {Text} from 'react-native';
import {scaledHeightValue, scaledValue} from '../../util/design.utils';

const GButton = props => {
  const {title, style, onPress, disabled, loading, textStyle} = props;
  return (
    <TouchableOpacity
      activeOpacity={0.5}
      style={[
        {
          padding: scaledValue(10),
          borderRadius: scaledValue(12),
          backgroundColor: disabled || loading ? '#ccc' : '#03A5BE',
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
          height: scaledValue(52),
          borderWidth: disabled ? 0.4 : 0,
        },
        style,
      ]}
      onPress={disabled || loading ? null : onPress}>
      <Text
        style={[
          {
            color: 'white',
            fontSize: scaledValue(14),
            lineHeight: scaledHeightValue(18.23),
            fontWeight: 'bold',
          },
          textStyle,
        ]}>
        {title}
      </Text>
      {loading && (
        <ActivityIndicator
          color="#fff"
          style={{position: 'absolute', right: 10}}
        />
      )}
    </TouchableOpacity>
  );
};

export default GButton;
