import React, { useState } from 'react'
import { format } from 'date-fns'
import { Plus, Edit, Trash2, Receipt, Upload } from 'lucide-react'
import { Card } from './ui/Card'
import { Button } from './ui/Button'
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from './ui/Table'
import { Modal } from './ui/Modal'
import { Input } from './ui/Input'
import { Select } from './ui/Select'
import { useData } from '../context/DataContext'

const expenseCategories = [
  { value: 'Software', label: 'Software' },
  { value: 'Office Supplies', label: 'Office Supplies' },
  { value: 'Travel', label: 'Travel' },
  { value: 'Equipment', label: 'Equipment' },
  { value: 'Marketing', label: 'Marketing' },
  { value: 'Professional Services', label: 'Professional Services' },
  { value: 'Utilities', label: 'Utilities' },
  { value: 'Other', label: 'Other' }
]

export function Expenses() {
  const { expenses, dispatch } = useData()
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [selectedExpense, setSelectedExpense] = useState(null)

  const [formData, setFormData] = useState({
    amount: '',
    date: '',
    category: '',
    description: '',
    receiptUrl: null
  })

  const handleCreate = () => {
    setFormData({
      amount: '',
      date: new Date().toISOString().split('T')[0],
      category: '',
      description: '',
      receiptUrl: null
    })
    setIsCreateModalOpen(true)
  }

  const handleEdit = (expense) => {
    setFormData({
      amount: expense.amount.toString(),
      date: expense.date.split('T')[0],
      category: expense.category,
      description: expense.description,
      receiptUrl: expense.receiptUrl
    })
    setSelectedExpense(expense)
    setIsEditModalOpen(true)
  }

  const handleDelete = (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      dispatch({ type: 'DELETE_EXPENSE', payload: expenseId })
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    
    const expenseData = {
      amount: parseFloat(formData.amount),
      date: new Date(formData.date).toISOString(),
      category: formData.category,
      description: formData.description,
      receiptUrl: formData.receiptUrl
    }

    if (selectedExpense) {
      // Update existing expense
      const updatedExpense = {
        ...selectedExpense,
        ...expenseData
      }
      dispatch({ type: 'UPDATE_EXPENSE', payload: updatedExpense })
      setIsEditModalOpen(false)
    } else {
      // Create new expense
      const newExpense = {
        expenseId: Date.now().toString(),
        userId: '1',
        ...expenseData,
        createdAt: new Date().toISOString()
      }
      dispatch({ type: 'ADD_EXPENSE', payload: newExpense })
      setIsCreateModalOpen(false)
    }

    setSelectedExpense(null)
    setFormData({
      amount: '',
      date: '',
      category: '',
      description: '',
      receiptUrl: null
    })
  }

  const handleFileUpload = (e) => {
    const file = e.target.files[0]
    if (file) {
      // In a real app, you would upload to cloud storage
      // For demo purposes, we'll just store the filename
      setFormData({ ...formData, receiptUrl: file.name })
    }
  }

  // Calculate totals by category
  const expensesByCategory = expenses.reduce((acc, expense) => {
    const category = expense.category
    if (!acc[category]) {
      acc[category] = { total: 0, count: 0 }
    }
    acc[category].total += expense.amount
    acc[category].count += 1
    return acc
  }, {})

  const totalExpenses = expenses.reduce((sum, expense) => sum + expense.amount, 0)

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-text mb-2">Expenses</h1>
          <p className="text-gray-600">Track and categorize your business expenses.</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="w-4 h-4 mr-2" />
          Log Expense
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-text">${totalExpenses.toFixed(2)}</p>
            </div>
            <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">This Month</p>
              <p className="text-2xl font-bold text-text">
                ${expenses
                  .filter(expense => {
                    const expenseDate = new Date(expense.date)
                    const now = new Date()
                    return expenseDate.getMonth() === now.getMonth() && 
                           expenseDate.getFullYear() === now.getFullYear()
                  })
                  .reduce((sum, expense) => sum + expense.amount, 0)
                  .toFixed(2)
                }
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Records</p>
              <p className="text-2xl font-bold text-text">{expenses.length}</p>
            </div>
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Receipt className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </Card>
      </div>

      {/* Category Breakdown */}
      <Card>
        <h3 className="text-lg font-semibold text-text mb-4">Expenses by Category</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(expensesByCategory).map(([category, data]) => (
            <div key={category} className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm font-medium text-gray-600">{category}</p>
              <p className="text-xl font-bold text-text">${data.total.toFixed(2)}</p>
              <p className="text-xs text-gray-500">{data.count} expense{data.count !== 1 ? 's' : ''}</p>
            </div>
          ))}
        </div>
      </Card>

      {/* Expenses Table */}
      <Card>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Date</TableHead>
              <TableHead>Description</TableHead>
              <TableHead>Category</TableHead>
              <TableHead>Amount</TableHead>
              <TableHead>Receipt</TableHead>
              <TableHead>Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {expenses
              .sort((a, b) => new Date(b.date) - new Date(a.date))
              .map((expense) => (
                <TableRow key={expense.expenseId}>
                  <TableCell>{format(new Date(expense.date), 'MMM dd, yyyy')}</TableCell>
                  <TableCell className="font-medium">{expense.description}</TableCell>
                  <TableCell>
                    <span className="inline-flex px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
                      {expense.category}
                    </span>
                  </TableCell>
                  <TableCell>${expense.amount.toFixed(2)}</TableCell>
                  <TableCell>
                    {expense.receiptUrl ? (
                      <div className="flex items-center text-green-600">
                        <Receipt className="w-4 h-4 mr-1" />
                        <span className="text-xs">Attached</span>
                      </div>
                    ) : (
                      <span className="text-xs text-gray-400">No receipt</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleEdit(expense)}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDelete(expense.expenseId)}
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
          setSelectedExpense(null)
          setFormData({
            amount: '',
            date: '',
            category: '',
            description: '',
            receiptUrl: null
          })
        }}
        title={selectedExpense ? 'Edit Expense' : 'Log New Expense'}
      >
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Amount"
              type="number"
              min="0"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              required
            />
            <Input
              label="Date"
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              required
            />
          </div>

          <Select
            label="Category"
            options={expenseCategories}
            value={formData.category}
            onChange={(value) => setFormData({ ...formData, category: value })}
            placeholder="Select a category"
          />

          <Input
            label="Description"
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="What was this expense for?"
            required
          />

          <div>
            <label className="block text-sm font-medium text-text mb-2">
              Receipt (Optional)
            </label>
            <div className="flex items-center space-x-4">
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={handleFileUpload}
                className="hidden"
                id="receipt-upload"
              />
              <label
                htmlFor="receipt-upload"
                className="inline-flex items-center px-4 py-2 border border-border rounded-md cursor-pointer hover:bg-gray-50"
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Receipt
              </label>
              {formData.receiptUrl && (
                <div className="flex items-center text-green-600">
                  <Receipt className="w-4 h-4 mr-1" />
                  <span className="text-sm">{formData.receiptUrl}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end space-x-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false)
                setIsEditModalOpen(false)
                setSelectedExpense(null)
              }}
            >
              Cancel
            </Button>
            <Button type="submit">
              {selectedExpense ? 'Update Expense' : 'Log Expense'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}