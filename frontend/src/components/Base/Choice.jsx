import React from 'react';
import '../../styles/Components/Choice.css';

function Choice({
  label,
  checked = false,
  onChange,
  value,
}) {
  return (
    <label className={`choice ${checked ? 'selected' : ''}`}>
      <input
        type="checkbox"
        value={value}
        checked={checked}
        onChange={onChange}
      />

      <span className="choice-checkbox"></span>

      <span className="choice-label">{label}</span>
    </label>
  );
}

export default Choice;