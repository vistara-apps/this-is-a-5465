import React, { useState } from 'react'
import { format } from 'date-fns'
import { 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Send,
  CheckCircle,
  Clock,
  AlertCircle
} from 'lucide-react'
import { Card } from './ui/Card'
import { Button } from './ui/Button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/Table'
import { Modal } from './ui/Modal'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { useData } from '../context/DataContext'

export function Invoices() {
  const { invoices, clients, invoiceItems, dispatch } = useData()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState(null)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)

  const [formData, setFormData] = useState({
    clientId: '',
    invoiceNumber: '',
    issueDate: '',
    dueDate: '',
    items: [{ description: '', quantity: 1, unitPrice: 0 }]
  })

  const handleCreate = () => {
    setFormData({
      clientId: '',
      invoiceNumber: `INV-${String(invoices.length + 1).padStart(3, '0')}`,
      issueDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      items: [{ description: '', quantity: 1, unitPrice: 0 }]
    })
    setIsCreateModalOpen(true)
  }

  const handleEdit = (invoice) => {
    const items = invoiceItems.filter(item => item.invoiceId === invoice.invoiceId)
    setFormData({
      clientId: invoice.clientId,
      invoiceNumber: invoice.invoiceNumber,
      issueDate: invoice.issueDate.split('T')[0],
      dueDate: invoice.dueDate.split('T')[0],
      items: items.length > 0 ? items.map(item => ({
        description: item.description,
        quantity: item.quantity,
        unitPrice: item.unitPrice
      })) : [{ description: '', quantity: 1, unitPrice: 0 }]
    })
    setSelectedInvoice(invoice)
    setIsEditModalOpen(true)
  }

  const handleView = (invoice) => {
    setSelectedInvoice(invoice)
    setIsViewModalOpen(true)
  }

  const handleDelete = (invoiceId) => {
    if (window.confirm('Are you sure you want to delete this invoice?')) {
      dispatch({ type: 'DELETE_INVOICE', payload: invoiceId })
      // Also delete related invoice items
      invoiceItems
        .filter(item => item.invoiceId === invoiceId)
        .forEach(item => {
          dispatch({ type: 'DELETE_INVOICE_ITEM', payload: item.itemId })
        })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const totalAmount = formData.items.reduce((sum, item) => 
      sum + (item.quantity * item.unitPrice), 0
    )

    if (selectedInvoice) {
      // Update existing invoice
      const updatedInvoice = {
        ...selectedInvoice,
        clientId: formData.clientId,
        invoiceNumber: formData.invoiceNumber,
        issueDate: new Date(formData.issueDate).toISOString(),
        dueDate: new Date(formData.dueDate).toISOString(),
        totalAmount
      }
      dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice })

      // Update invoice items
      invoiceItems
        .filter(item => item.invoiceId === selectedInvoice.invoiceId)
        .forEach(item => {
          dispatch({ type: 'DELETE_INVOICE_ITEM', payload: item.itemId })
        })

      formData.items.forEach((item, index) => {
        const newItem = {
          itemId: `${selectedInvoice.invoiceId}-${index + 1}`,
          invoiceId: selectedInvoice.invoiceId,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.quantity * item.unitPrice
        }
        dispatch({ type: 'ADD_INVOICE_ITEM', payload: newItem })
      })

      setIsEditModalOpen(false)
    } else {
      // Create new invoice
      const newInvoice = {
        invoiceId: Date.now().toString(),
        clientId: formData.clientId,
        userId: '1',
        invoiceNumber: formData.invoiceNumber,
        issueDate: new Date(formData.issueDate).toISOString(),
        dueDate: new Date(formData.dueDate).toISOString(),
        totalAmount,
        status: 'draft',
        createdAt: new Date().toISOString()
      }
      dispatch({ type: 'ADD_INVOICE', payload: newInvoice })

      // Add invoice items
      formData.items.forEach((item, index) => {
        const newItem = {
          itemId: `${newInvoice.invoiceId}-${index + 1}`,
          invoiceId: newInvoice.invoiceId,
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.quantity * item.unitPrice
        }
        dispatch({ type: 'ADD_INVOICE_ITEM', payload: newItem })
      })

      setIsCreateModalOpen(false)
    }

    setSelectedInvoice(null)
  }

  const handleSendInvoice = (invoice) => {
    const updatedInvoice = { ...invoice, status: 'sent' }
    dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice })
  }

  const handleMarkPaid = (invoice) => {
    const updatedInvoice = { ...invoice, status: 'paid' }
    dispatch({ type: 'UPDATE_INVOICE', payload: updatedInvoice })
  }

  const addItem = () => {
    setFormData({
      ...formData,
      items: [...formData.items, { description: '', quantity: 1, unitPrice: 0 }]
    })
  }

  const removeItem = (index) => {
    setFormData({
      ...formData,
      items: formData.items.filter((_, i) => i !== index)
    })
  }

  const updateItem = (index, field, value) => {
    const updatedItems = formData.items.map((item, i) => 
      i === index ? { ...item, [field]: value } : item
    )
    setFormData({ ...formData, items: updatedItems })
  }

  const getStatusIcon = (status, dueDate) => {
    const isOverdue = status === 'sent' && new Date(dueDate) < new Date()
    if (isOverdue) {
      return <AlertCircle className="w-4 h-4 text-red-500" />
    }
    switch (status) {
      case 'paid':
        return <CheckCircle className="w-4 h-4 text-green-500" />
      case 'sent':
        return <Clock className="w-4 h-4 text-yellow-500" />
      default:
        return <Clock className="w-4 h-4 text-gray-400" />
    }
  }

  const getStatusColor = (status, dueDate) => {
    const isOverdue = status === 'sent' && new Date(dueDate) < new Date()
    if (isOverdue) {
      return 'text-red-600 bg-red-100'
    }
    switch (status) {
      case 'paid':
        return 'text-green-600 bg-green-100'
      case 'sent':
        return 'text-yellow-600 bg-yellow-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getDisplayStatus = (status, dueDate) => {
    const isOverdue = status === 'sent' && new Date(dueDate) < new Date()
    return isOverdue ? 'overdue' : status
  }

  const clientOptions = clients.map(client => ({
    value: client.clientId,
    label: client.name
  }))

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-text mb-2">Invoices</h1>
          <p className="text-gray-600">Manage your client invoices and track payments.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Create Invoice
        </Button>
      </div>

      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Invoice #</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Issue Date</TableHead>
              <TableHead>Due Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {invoices.map((invoice) => {
              const client = clients.find(c => c.clientId === invoice.clientId)
              const displayStatus = getDisplayStatus(invoice.status, invoice.dueDate)
              
              return (
                <TableRow key={invoice.invoiceId}>
                  <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                  <TableCell>{client?.name || 'Unknown Client'}</TableCell>
                  <TableCell>${invoice.totalAmount.toFixed(2)}</TableCell>
                  <TableCell>{format(new Date(invoice.issueDate), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>{format(new Date(invoice.dueDate), 'MMM dd, yyyy')}</TableCell>
                  <TableCell>
                    <div className="flex items-center">
                      {getStatusIcon(invoice.status, invoice.dueDate)}
                      <span className={`ml-2 inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(invoice.status, invoice.dueDate)}`}>
                        {displayStatus}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleView(invoice)}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(invoice)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      {invoice.status === 'draft' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleSendInvoice(invoice)}
                        >
                          <Send className="w-4 h-4" />
                        </Button>
                      )}
                      {invoice.status === 'sent' && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleMarkPaid(invoice)}
                        >
                          <CheckCircle className="w-4 h-4" />
                        </Button>
                      )}
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(invoice.invoiceId)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              )
            })}
          </TableBody>
        </Table>
      </Card>

      {/* Create/Edit Modal */}
      <Modal
        isOpen={isCreateModalOpen || isEditModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false)
          setIsEditModalOpen(false)
          setSelectedInvoice(null)
        }}
        title={selectedInvoice ? 'Edit Invoice' : 'Create Invoice'}
        className="max-w-4xl"
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Select
              label="Client"
              options={clientOptions}
              value={formData.clientId}
              onChange={(value) => setFormData({ ...formData, clientId: value })}
              placeholder="Select a client"
            />
            <Input
              label="Invoice Number"
              value={formData.invoiceNumber}
              onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
              required
            />
            <Input
              label="Issue Date"
              type="date"
              value={formData.issueDate}
              onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
              required
            />
            <Input
              label="Due Date"
              type="date"
              value={formData.dueDate}
              onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
              required
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium">Invoice Items</h3>
              <Button type="button" variant="outline" onClick={addItem}>
                <Plus className="w-4 h-4 mr-2" />
                Add Item
              </Button>
            </div>

            <div className="space-y-4">
              {formData.items.map((item, index) => (
                <div key={index} className="grid grid-cols-12 gap-4 items-end">
                  <div className="col-span-5">
                    <Input
                      label={index === 0 ? "Description" : ""}
                      value={item.description}
                      onChange={(e) => updateItem(index, 'description', e.target.value)}
                      placeholder="Service or product description"
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <Input
                      label={index === 0 ? "Quantity" : ""}
                      type="number"
                      min="1"
                      value={item.quantity}
                      onChange={(e) => updateItem(index, 'quantity', parseInt(e.target.value))}
                      required
                    />
                  </div>
                  <div className="col-span-3">
                    <Input
                      label={index === 0 ? "Unit Price" : ""}
                      type="number"
                      min="0"
                      step="0.01"
                      value={item.unitPrice}
                      onChange={(e) => updateItem(index, 'unitPrice', parseFloat(e.target.value))}
                      required
                    />
                  </div>
                  <div className="col-span-1">
                    <p className="text-sm font-medium text-gray-600">
                      ${(item.quantity * item.unitPrice).toFixed(2)}
                    </p>
                  </div>
                  <div className="col-span-1">
                    {formData.items.length > 1 && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => removeItem(index)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-border">
              <div className="flex justify-end">
                <p className="text-lg font-semibold">
                  Total: ${formData.items.reduce((sum, item) => sum + (item.quantity * item.unitPrice), 0).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false)
                setIsEditModalOpen(false)
                setSelectedInvoice(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {selectedInvoice ? 'Update Invoice' : 'Create Invoice'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* View Invoice Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={() => {
          setIsViewModalOpen(false)
          setSelectedInvoice(null)
        }}
        title="Invoice Details"
        className="max-w-4xl"
      >
        {selectedInvoice && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <h3 className="text-lg font-medium mb-2">Invoice Information</h3>
                <div className="space-y-2 text-sm">
                  <p><span className="font-medium">Invoice #:</span> {selectedInvoice.invoiceNumber}</p>
                  <p><span className="font-medium">Issue Date:</span> {format(new Date(selectedInvoice.issueDate), 'MMM dd, yyyy')}</p>
                  <p><span className="font-medium">Due Date:</span> {format(new Date(selectedInvoice.dueDate), 'MMM dd, yyyy')}</p>
                  <p><span className="font-medium">Status:</span> 
                    <span className={`ml-2 inline-flex px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedInvoice.status, selectedInvoice.dueDate)}`}>
                      {getDisplayStatus(selectedInvoice.status, selectedInvoice.dueDate)}
                    </span>
                  </p>
                </div>
              </div>
              <div>
                <h3 className="text-lg font-medium mb-2">Client Information</h3>
                {(() => {
                  const client = clients.find(c => c.clientId === selectedInvoice.clientId)
                  return client ? (
                    <div className="space-y-2 text-sm">
                      <p><span className="font-medium">Name:</span> {client.name}</p>
                      <p><span className="font-medium">Email:</span> {client.email}</p>
                      <p><span className="font-medium">Address:</span> {client.address}</p>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-500">Client information not found</p>
                  )
                })()}
              </div>
            </div>

            <div>
              <h3 className="text-lg font-medium mb-4">Invoice Items</h3>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Description</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead>Unit Price</TableHead>
                    <TableHead>Amount</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoiceItems
                    .filter(item => item.invoiceId === selectedInvoice.invoiceId)
                    .map((item) => (
                      <TableRow key={item.itemId}>
                        <TableCell>{item.description}</TableCell>
                        <TableCell>{item.quantity}</TableCell>
                        <TableCell>${item.unitPrice.toFixed(2)}</TableCell>
                        <TableCell>${item.amount.toFixed(2)}</TableCell>
                      </TableRow>
                    ))}
                </TableBody>
              </Table>
              <div className="mt-4 pt-4 border-t border-border">
                <div className="flex justify-end">
                  <p className="text-xl font-semibold">
                    Total: ${selectedInvoice.totalAmount.toFixed(2)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  )
}