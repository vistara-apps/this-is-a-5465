import React from 'react'

const variants = {
  default: 'bg-surface border border-border shadow-card',
  elevated: 'bg-surface border border-border shadow-lg'
}

export function Card({ children, variant = 'default', className = '', ...props }) {
  return (
    <div
      className={`
        rounded-lg p-6
        ${variants[variant]}
        ${className}
      `}
      {...props}
    >
      {children}
    </div>
  )
}