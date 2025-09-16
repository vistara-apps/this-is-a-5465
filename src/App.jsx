import React, { useState } from 'react'
import { AppShell } from './components/AppShell'
import { Dashboard } from './components/Dashboard'
import { Invoices } from './components/Invoices'
import { Expenses } from './components/Expenses'
import { Clients } from './components/Clients'
import { DataProvider } from './context/DataContext'

function App() {
  const [activeView, setActiveView] = useState('dashboard')

  const renderView = () => {
    switch (activeView) {
      case 'dashboard':
        return <Dashboard />
      case 'invoices':
        return <Invoices />
      case 'expenses':
        return <Expenses />
      case 'clients':
        return <Clients />
      default:
        return <Dashboard />
    }
  }

  return (
    <DataProvider>
      <AppShell activeView={activeView} onViewChange={setActiveView}>
        {renderView()}
      </AppShell>
    </DataProvider>
  )
}

export default App