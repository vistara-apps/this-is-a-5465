import React, { useState } from 'react'
import { ChevronDown } from 'lucide-react'

export function Select({ 
  label, 
  options = [], 
  value, 
  onChange, 
  placeholder = 'Select an option',
  error,
  className = ''
}) {
  const [isOpen, setIsOpen] = useState(false)

  const selectedOption = options.find(option => option.value === value)

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-sm font-medium text-text">
          {label}
        </label>
      )}
      <div className="relative">
        <button
          type="button"
          className={`
            w-full px-3 py-2 border border-border rounded-md text-left
            focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary
            flex items-center justify-between
            ${error ? 'border-red-500' : ''}
            ${className}
          `}
          onClick={() => setIsOpen(!isOpen)}
        >
          <span className={selectedOption ? 'text-text' : 'text-gray-400'}>
            {selectedOption ? selectedOption.label : placeholder}
          </span>
          <ChevronDown className="w-4 h-4 text-gray-400" />
        </button>
        
        {isOpen && (
          <div className="absolute z-10 w-full mt-1 bg-white border border-border rounded-md shadow-lg">
            {options.map((option) => (
              <button
                key={option.value}
                type="button"
                className="w-full px-3 py-2 text-left hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                onClick={() => {
                  onChange(option.value)
                  setIsOpen(false)
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && (
        <p className="text-sm text-red-500">{error}</p>
      )}
    </div>
  )
}