import React from 'react';
import '../../styles/Components/Field.css'
function Field({
  id,
  label,
  required = false,
  errorMessage,
  children
}) {
  return (
    <div className="field">
      {label && (
        <label className="input-label"htmlFor={id}>
          {label}
          {required && <span> *</span>}
        </label>
      )}
      {children}
      
      {errorMessage && (
        <small className="error-message">
          {errorMessage}
        </small>
      )}
    </div>
  );
}
export default Field;