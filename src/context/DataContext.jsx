import React, { createContext, useContext, useReducer, useEffect } from 'react'

const DataContext = createContext()

// Initial state
const initialState = {
  users: [
    {
      userId: '1',
      email: 'freelancer@example.com',
      name: 'Alex Johnson',
      subscriptionStatus: 'active',
      createdAt: new Date().toISOString()
    }
  ],
  clients: [
    {
      clientId: '1',
      userId: '1',
      name: 'Tech Startup Inc.',
      email: 'contact@techstartup.com',
      address: '123 Innovation Ave, San Francisco, CA 94105',
      createdAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      clientId: '2',
      userId: '1',
      name: 'Design Agency LLC',
      email: 'hello@designagency.com',
      address: '456 Creative Blvd, New York, NY 10001',
      createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  invoices: [
    {
      invoiceId: '1',
      clientId: '1',
      userId: '1',
      invoiceNumber: 'INV-001',
      issueDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() + 23 * 24 * 60 * 60 * 1000).toISOString(),
      totalAmount: 2500,
      status: 'sent',
      createdAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      invoiceId: '2',
      clientId: '2',
      userId: '1',
      invoiceNumber: 'INV-002',
      issueDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(),
      dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      totalAmount: 1800,
      status: 'paid',
      createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString()
    }
  ],
  invoiceItems: [
    {
      itemId: '1',
      invoiceId: '1',
      description: 'Website Development',
      quantity: 1,
      unitPrice: 2000,
      amount: 2000
    },
    {
      itemId: '2',
      invoiceId: '1',
      description: 'UI/UX Consultation',
      quantity: 5,
      unitPrice: 100,
      amount: 500
    },
    {
      itemId: '3',
      invoiceId: '2',
      description: 'Logo Design',
      quantity: 1,
      unitPrice: 800,
      amount: 800
    },
    {
      itemId: '4',
      invoiceId: '2',
      description: 'Brand Guidelines',
      quantity: 1,
      unitPrice: 1000,
      amount: 1000
    }
  ],
  expenses: [
    {
      expenseId: '1',
      userId: '1',
      amount: 29.99,
      date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Software',
      description: 'Adobe Creative Suite Subscription',
      receiptUrl: null,
      createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      expenseId: '2',
      userId: '1',
      amount: 85.50,
      date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Office Supplies',
      description: 'Desk Chair',
      receiptUrl: null,
      createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString()
    },
    {
      expenseId: '3',
      userId: '1',
      amount: 12.50,
      date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
      category: 'Travel',
      description: 'Client Meeting Coffee',
      receiptUrl: null,
      createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
    }
  ]
}

// Reducer
function dataReducer(state, action) {
  switch (action.type) {
    case 'ADD_CLIENT':
      return {
        ...state,
        clients: [...state.clients, action.payload]
      }
    case 'UPDATE_CLIENT':
      return {
        ...state,
        clients: state.clients.map(client =>
          client.clientId === action.payload.clientId ? action.payload : client
        )
      }
    case 'DELETE_CLIENT':
      return {
        ...state,
        clients: state.clients.filter(client => client.clientId !== action.payload)
      }
    case 'ADD_INVOICE':
      return {
        ...state,
        invoices: [...state.invoices, action.payload]
      }
    case 'UPDATE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.map(invoice =>
          invoice.invoiceId === action.payload.invoiceId ? action.payload : invoice
        )
      }
    case 'DELETE_INVOICE':
      return {
        ...state,
        invoices: state.invoices.filter(invoice => invoice.invoiceId !== action.payload)
      }
    case 'ADD_INVOICE_ITEM':
      return {
        ...state,
        invoiceItems: [...state.invoiceItems, action.payload]
      }
    case 'UPDATE_INVOICE_ITEM':
      return {
        ...state,
        invoiceItems: state.invoiceItems.map(item =>
          item.itemId === action.payload.itemId ? action.payload : item
        )
      }
    case 'DELETE_INVOICE_ITEM':
      return {
        ...state,
        invoiceItems: state.invoiceItems.filter(item => item.itemId !== action.payload)
      }
    case 'ADD_EXPENSE':
      return {
        ...state,
        expenses: [...state.expenses, action.payload]
      }
    case 'UPDATE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.map(expense =>
          expense.expenseId === action.payload.expenseId ? action.payload : expense
        )
      }
    case 'DELETE_EXPENSE':
      return {
        ...state,
        expenses: state.expenses.filter(expense => expense.expenseId !== action.payload)
      }
    default:
      return state
  }
}

export function DataProvider({ children }) {
  const [state, dispatch] = useReducer(dataReducer, initialState)

  // Save to localStorage on state changes
  useEffect(() => {
    localStorage.setItem('freelanceflow-data', JSON.stringify(state))
  }, [state])

  // Load from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('freelanceflow-data')
    if (saved) {
      try {
        const parsedData = JSON.parse(saved)
        // Merge with initial state to ensure all required fields exist
        Object.keys(parsedData).forEach(key => {
          if (parsedData[key] && Array.isArray(parsedData[key])) {
            parsedData[key].forEach(item => {
              dispatch({ type: `ADD_${key.slice(0, -1).toUpperCase()}`, payload: item })
            })
          }
        })
      } catch (error) {
        console.error('Error loading saved data:', error)
      }
    }
  }, [])

  const value = {
    ...state,
    dispatch
  }

  return (
    <DataContext.Provider value={value}>
      {children}
    </DataContext.Provider>
  )
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}