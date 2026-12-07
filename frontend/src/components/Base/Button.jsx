import React from 'react'
import '../../styles/Components/Button.css'

function Button({
    children,
    type='button',
    disabled = false,
    onClick,
    variant,
    icon,
    iconPosition = 'left'
}) {
  return (
    <button
        type={type}
        className={
            `btn btn-${variant}`
        }
        disabled={disabled}
        onClick={onClick}
    >
        {icon && iconPosition === 'left' && (
            <span className="btn-icon">{icon}</span>
        )}
        {children}
    </button>
  )
}

export default Button