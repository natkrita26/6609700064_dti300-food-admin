import React from 'react';
import '../../styles/Components/Input.css';

function Input({
  type = 'text',
  placeholder,
  value,
  error = false,
  onFocus,
  onChange,
  disabled = false

}) {
  return (
    <input
      type={type}
      className={`text-input ${error ? 'input-error' : ''}`}
      placeholder={placeholder}
      value={value}
      onFocus={onFocus}
      onChange={onChange}
      disabled = {disabled}
    />
  );
}

export default Input;