import React from 'react';
import '../../styles/Components/TextArea.css';

function TextArea({
  placeholder,
  value,
  onChange,
  error = false,
  disabled = false,
  rows = 4,
}) {
  return (
    <textarea
      className={`text-area ${error ? 'input-error' : ''}`}
      placeholder={placeholder}
      value={value}
      onChange={onChange}
      disabled={disabled}
      rows={rows}
    />
  );
}

export default TextArea;
