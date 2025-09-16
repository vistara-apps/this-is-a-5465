import React from 'react'

export function Table({ children, className = '', ...props }) {
  return (
    <div className="overflow-x-auto">
      <table className={`min-w-full divide-y divide-border ${className}`} {...props}>
        {children}
      </table>
    </div>
  )
}

export function TableHeader({ children, ...props }) {
  return (
    <thead className="bg-gray-50" {...props}>
      {children}
    </thead>
  )
}

export function TableBody({ children, ...props }) {
  return (
    <tbody className="bg-white divide-y divide-border" {...props}>
      {children}
    </tbody>
  )
}

export function TableRow({ children, className = '', ...props }) {
  return (
    <tr className={`hover:bg-gray-50 ${className}`} {...props}>
      {children}
    </tr>
  )
}

export function TableHead({ children, className = '', ...props }) {
  return (
    <th 
      className={`px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${className}`}
      {...props}
    >
      {children}
    </th>
  )
}

export function TableCell({ children, className = '', ...props }) {
  return (
    <td className={`px-6 py-4 whitespace-nowrap text-sm text-gray-900 ${className}`} {...props}>
      {children}
    </td>
  )
}