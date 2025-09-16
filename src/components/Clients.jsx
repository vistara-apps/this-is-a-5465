import React, { useState } from 'react'
import { format } from 'date-fns'
import { Plus, Edit, Trash2, Users, Mail, MapPin } from 'lucide-react'
import { Card } from './ui/Card'
import { Button } from './ui/Button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/Table'
import { Modal } from './ui/Modal'
import { Input } from './ui/Input'
import { useData } from '../context/DataContext'

export function Clients() {
  const { clients, invoices, dispatch } = useData()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedClient, setSelectedClient] = useState(null)

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: ''
  })

  const handleCreate = () => {
    setFormData({
      name: '',
      email: '',
      address: ''
    })
    setIsCreateModalOpen(true)
  }

  const handleEdit = (client) => {
    setFormData({
      name: client.name,
      email: client.email,
      address: client.address
    })
    setSelectedClient(client)
    setIsEditModalOpen(true)
  }

  const handleDelete = (clientId) => {
    const clientInvoices = invoices.filter(invoice => invoice.clientId === clientId)
    if (clientInvoices.length > 0) {
      alert('Cannot delete client with existing invoices. Please delete or reassign invoices first.')
      return
    }

    if (window.confirm('Are you sure you want to delete this client?')) {
      dispatch({ type: 'DELETE_CLIENT', payload: clientId })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    if (selectedClient) {
      // Update existing client
      const updatedClient = {
        ...selectedClient,
        name: formData.name,
        email: formData.email,
        address: formData.address
      }
      dispatch({ type: 'UPDATE_CLIENT', payload: updatedClient })
      setIsEditModalOpen(false)
    } else {
      // Create new client
      const newClient = {
        clientId: Date.now().toString(),
        userId: '1',
        name: formData.name,
        email: formData.email,
        address: formData.address,
        createdAt: new Date().toISOString()
      }
      dispatch({ type: 'ADD_CLIENT', payload: newClient })
      setIsCreateModalOpen(false)
    }

    setSelectedClient(null)
    setFormData({
      name: '',
      email: '',
      address: ''
    })
  }

  // Calculate client statistics
  const clientStats = clients.map(client => {
    const clientInvoices = invoices.filter(invoice => invoice.clientId === client.clientId)
    const totalInvoiced = clientInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0)
    const paidInvoices = clientInvoices.filter(invoice => invoice.status === 'paid')
    const totalPaid = paidInvoices.reduce((sum, invoice) => sum + invoice.totalAmount, 0)
    const pendingAmount = totalInvoiced - totalPaid

    return {
      ...client,
      totalInvoices: clientInvoices.length,
      totalInvoiced,
      totalPaid,
      pendingAmount
    }
  })

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-text mb-2">Clients</h1>
          <p className="text-gray-600">Manage your client relationships and contact information.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Add Client
        </Button>
      </div>

      {/* Client Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Clients</p>
              <p className="text-2xl font-bold text-text">{clients.length}</p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Clients</p>
              <p className="text-2xl font-bold text-text">
                {clientStats.filter(client => client.totalInvoices > 0).length}
              </p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Avg. Client Value</p>
              <p className="text-2xl font-bold text-text">
                ${clientStats.length > 0 
                  ? (clientStats.reduce((sum, client) => sum + client.totalPaid, 0) / clientStats.length).toFixed(2)
                  : '0.00'
                }
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Clients Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Client Name</TableHead>
              <TableHead>Contact</TableHead>
              <TableHead>Total Invoiced</TableHead>
              <TableHead>Total Paid</TableHead>
              <TableHead>Pending</TableHead>
              <TableHead>Invoices</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {clientStats.map((client) => (
              <TableRow key={client.clientId}>
                <TableCell>
                  <div>
                    <p className="font-medium text-text">{client.name}</p>
                    <p className="text-sm text-gray-500">
                      Added {format(new Date(client.createdAt), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </TableCell>
                <TableCell>
                  <div className="space-y-1">
                    <div className="flex items-center text-sm">
                      <Mail className="w-4 h-4 mr-2 text-gray-400" />
                      {client.email}
                    </div>
                    {client.address && (
                      <div className="flex items-start text-sm">
                        <MapPin className="w-4 h-4 mr-2 text-gray-400 mt-0.5 flex-shrink-0" />
                        <span className="text-gray-600">{client.address}</span>
                      </div>
                    )}
                  </div>
                </TableCell>
                <TableCell>${client.totalInvoiced.toFixed(2)}</TableCell>
                <TableCell className="text-green-600">
                  ${client.totalPaid.toFixed(2)}
                </TableCell>
                <TableCell className={client.pendingAmount > 0 ? 'text-yellow-600' : 'text-gray-600'}>
                  ${client.pendingAmount.toFixed(2)}
                </TableCell>
                <TableCell>{client.totalInvoices}</TableCell>
                <TableCell>
                  <div className="flex items-center space-x-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(client)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => handleDelete(client.clientId)}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isCreateModalOpen || isEditModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false)
          setIsEditModalOpen(false)
          setSelectedClient(null)
          setFormData({
            name: '',
            email: '',
            address: ''
          })
        }}
        title={selectedClient ? 'Edit Client' : 'Add New Client'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <Input
            label="Client Name"
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="Enter client name"
            required
          />

          <Input
            label="Email Address"
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder="client@example.com"
            required
          />

          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Address (Optional)
            </label>
            <textarea
              className="w-full px-3 py-2 border border-border rounded-md focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary"
              rows={3}
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              placeholder="Enter client address"
            />
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false)
                setIsEditModalOpen(false)
                setSelectedClient(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {selectedClient ? 'Update Client' : 'Add Client'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}