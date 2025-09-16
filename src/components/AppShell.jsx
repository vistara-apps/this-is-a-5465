import React from 'react'
import { 
  LayoutDashboard, 
  FileText, 
  Receipt, 
  Users, 
  Settings,
  DollarSign
} from 'lucide-react'

const navigation = [
  { name: 'Dashboard', id: 'dashboard', icon: LayoutDashboard },
  { name: 'Invoices', id: 'invoices', icon: FileText },
  { name: 'Expenses', id: 'expenses', icon: Receipt },
  { name: 'Clients', id: 'clients', icon: Users },
]

export function AppShell({ children, activeView, onViewChange }) {
  return (
    <div className="min-h-screen bg-bg">
      {/* Sidebar */}
      <div className="fixed inset-y-0 left-0 w-64 bg-surface border-r border-border">
        <div className="flex items-center px-6 py-4 border-b border-border">
          <DollarSign className="w-8 h-8 text-primary" />
          <h1 className="ml-2 text-xl font-semibold text-text">FreelanceFlow</h1>
        </div>
        
        <nav className="mt-6">
          {navigation.map((item) => {
            const Icon = item.icon
            const isActive = activeView === item.id
            
            return (
              <button
                key={item.id}
                onClick={() => onViewChange(item.id)}
                className={`
                  w-full flex items-center px-6 py-3 text-left transition-colors
                  ${isActive 
                    ? 'bg-primary/10 text-primary border-r-2 border-primary' 
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }
                `}
              >
                <Icon className="w-5 h-5 mr-3" />
                {item.name}
              </button>
            )
          })}
        </nav>

        <div className="absolute bottom-0 w-full p-6 border-t border-border">
          <div className="text-sm text-gray-500">
            <p className="font-medium">Alex Johnson</p>
            <p>Pro Plan</p>
          </div>
        </div>
      </div>

      {/* Main content */}
      <div className="ml-64 min-h-screen">
        <div className="max-w-5xl mx-auto px-6 py-8">
          {children}
        </div>
      </div>
    </div>
  )
}