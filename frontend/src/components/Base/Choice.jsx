import React, { useEffect, useRef } from 'react';
import '../../styles/Components/Choice.css';

function Choice({
  label,
  checked = false,
  indeterminate = false,
  variant = 'default',
  onChange,
  value,
}) {
  const inputRef = useRef(null);

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <label
      className={`
        choice
        choice-${variant}
        ${checked ? 'selected' : ''}
        ${indeterminate ? 'indeterminate' : ''}
      `}
    >
      <input
        ref={inputRef}
        type="checkbox"
        value={value}
        checked={checked}
        aria-checked={indeterminate ? 'mixed' : checked}
        onChange={onChange}
      />

      <span className="choice-checkbox"></span>
      <span className="choice-label">{label}</span>
    </label>
  );
}

export default Choice;