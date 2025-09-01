import React, { useState, useEffect } from 'react'
import { Button } from '@krushi-kendra/ui'
import { Plus, Search, Filter, Edit, Trash2, Eye, Phone, MapPin, DollarSign, Calendar } from 'lucide-react'

interface Customer {
  id: string
  name: string
  mobile: string
  email?: string
  address: string
  gstNumber?: string
  totalPurchases: number
  totalAmount: number
  outstandingDues: number
  lastPurchaseDate?: Date
  isActive: boolean
  createdAt: Date
}

interface CustomerLedger {
  id: string
  date: Date
  type: 'sale' | 'payment' | 'adjustment'
  description: string
  debit: number
  credit: number
  balance: number
  reference: string
}

const Customers: React.FC = () => {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isLedgerModalOpen, setIsLedgerModalOpen] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)
  const [customerLedger, setCustomerLedger] = useState<CustomerLedger[]>([])

  // Mock customers data - in real app, this would come from database
  useEffect(() => {
    const mockCustomers: Customer[] = [
      {
        id: '1',
        name: 'Ram Kumar',
        mobile: '9876543210',
        email: 'ram.kumar@email.com',
        address: 'Village: Ramgarh, District: Jaipur, Rajasthan',
        gstNumber: '08ABCDE1234F1Z5',
        totalPurchases: 15,
        totalAmount: 45000,
        outstandingDues: 5000,
        lastPurchaseDate: new Date('2024-01-15'),
        isActive: true,
        createdAt: new Date('2023-06-15')
      },
      {
        id: '2',
        name: 'Sita Devi',
        mobile: '8765432109',
        address: 'Village: Sitapur, District: Udaipur, Rajasthan',
        totalPurchases: 8,
        totalAmount: 28000,
        outstandingDues: 0,
        lastPurchaseDate: new Date('2024-01-10'),
        isActive: true,
        createdAt: new Date('2023-08-20')
      },
      {
        id: '3',
        name: 'Lakshman Singh',
        mobile: '7654321098',
        email: 'lakshman.singh@email.com',
        address: 'Village: Lakshmangarh, District: Sikar, Rajasthan',
        gstNumber: '08FGHIJ5678G2Z6',
        totalPurchases: 22,
        totalAmount: 78000,
        outstandingDues: 12000,
        lastPurchaseDate: new Date('2024-01-12'),
        isActive: true,
        createdAt: new Date('2023-04-10')
      },
      {
        id: '4',
        name: 'Hanuman Prasad',
        mobile: '6543210987',
        address: 'Village: Hanumangarh, District: Hanumangarh, Rajasthan',
        totalPurchases: 5,
        totalAmount: 15000,
        outstandingDues: 3000,
        lastPurchaseDate: new Date('2024-01-08'),
        isActive: false,
        createdAt: new Date('2023-10-15')
      }
    ]
    setCustomers(mockCustomers)
    setFilteredCustomers(mockCustomers)
  }, [])

  // Filter customers based on search and status
  useEffect(() => {
    let filtered = customers

    if (searchTerm) {
      filtered = filtered.filter(customer =>
        customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        customer.mobile.includes(searchTerm) ||
        customer.address.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedStatus !== 'all') {
      filtered = filtered.filter(customer => 
        selectedStatus === 'active' ? customer.isActive : !customer.isActive
      )
    }

    setFilteredCustomers(filtered)
  }, [customers, searchTerm, selectedStatus])

  const handleAddCustomer = () => {
    setIsAddModalOpen(true)
  }

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    setIsEditModalOpen(true)
  }

  const handleDeleteCustomer = (customerId: string) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      setCustomers(customers.filter(c => c.id !== customerId))
    }
  }

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    // Generate mock ledger data
    const mockLedger: CustomerLedger[] = [
      {
        id: '1',
        date: new Date('2024-01-15'),
        type: 'sale',
        description: 'Sale - BILL-001',
        debit: 5775,
        credit: 0,
        balance: 5775,
        reference: 'BILL-001'
      },
      {
        id: '2',
        date: new Date('2024-01-15'),
        type: 'payment',
        description: 'Cash Payment',
        debit: 0,
        credit: 775,
        balance: 5000,
        reference: 'PAY-001'
      },
      {
        id: '3',
        date: new Date('2024-01-10'),
        type: 'sale',
        description: 'Sale - BILL-002',
        debit: 3200,
        credit: 0,
        balance: 8200,
        reference: 'BILL-002'
      }
    ]
    setCustomerLedger(mockLedger)
    setIsLedgerModalOpen(true)
  }

  const getDuesStatus = (dues: number) => {
    if (dues === 0) return { status: 'No Dues', color: 'text-green-600', bgColor: 'bg-green-100' }
    if (dues <= 5000) return { status: 'Low Dues', color: 'text-orange-600', bgColor: 'bg-orange-100' }
    return { status: 'High Dues', color: 'text-red-600', bgColor: 'bg-red-100' }
  }

  const formatCurrency = (amount: number) => `₹${amount.toLocaleString('en-IN')}`

  const formatDate = (date: Date) => date.toLocaleDateString('en-IN')

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
          <p className="text-gray-600">Manage your customer database and track outstanding dues</p>
        </div>
        <Button onClick={handleAddCustomer} className="flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Add Customer
        </Button>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-lg shadow p-6">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search customers by name, mobile, or address..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Customers</option>
              <option value="active">Active Only</option>
              <option value="inactive">Inactive Only</option>
            </select>
            <Button variant="outline" className="flex items-center gap-2">
              <Filter className="w-4 h-4" />
              More Filters
            </Button>
          </div>
        </div>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Total Customers</div>
          <div className="text-2xl font-bold text-gray-900">{customers.length}</div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Active Customers</div>
          <div className="text-2xl font-bold text-green-600">
            {customers.filter(c => c.isActive).length}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Total Outstanding</div>
          <div className="text-2xl font-bold text-orange-600">
            {formatCurrency(customers.reduce((sum, c) => sum + c.outstandingDues, 0))}
          </div>
        </div>
        <div className="bg-white rounded-lg shadow p-6">
          <div className="text-sm font-medium text-gray-500">Total Sales</div>
          <div className="text-2xl font-bold text-blue-600">
            {formatCurrency(customers.reduce((sum, c) => sum + c.totalAmount, 0))}
          </div>
        </div>
      </div>

      {/* Customers Table */}
      <div className="bg-white rounded-lg shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Customer
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contact
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Purchases
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Total Amount
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Outstanding
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCustomers.map((customer) => {
                const duesStatus = getDuesStatus(customer.outstandingDues)
                return (
                  <tr key={customer.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <div className="text-sm font-medium text-gray-900">{customer.name}</div>
                        <div className="text-sm text-gray-500">{customer.address}</div>
                        {customer.gstNumber && (
                          <div className="text-xs text-gray-400">GST: {customer.gstNumber}</div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-gray-400" />
                        <span className="text-sm text-gray-900">{customer.mobile}</span>
                      </div>
                      {customer.email && (
                        <div className="text-sm text-gray-500 mt-1">{customer.email}</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{customer.totalPurchases}</div>
                      {customer.lastPurchaseDate && (
                        <div className="text-xs text-gray-500">
                          Last: {formatDate(customer.lastPurchaseDate)}
                        </div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatCurrency(customer.totalAmount)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {formatCurrency(customer.outstandingDues)}
                      </div>
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${duesStatus.bgColor} ${duesStatus.color}`}>
                        {duesStatus.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        customer.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {customer.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewCustomer(customer)}
                          className="flex items-center gap-1"
                        >
                          <Eye className="w-3 h-3" />
                          View
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditCustomer(customer)}
                          className="flex items-center gap-1"
                        >
                          <Edit className="w-3 h-3" />
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteCustomer(customer.id)}
                          className="text-red-600 hover:text-red-700 flex items-center gap-1"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </Button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredCustomers.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">👥</div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || selectedStatus !== 'all' 
                ? 'Try adjusting your search or filters'
                : 'Get started by adding your first customer'
              }
            </p>
            {!searchTerm && selectedStatus === 'all' && (
              <Button onClick={handleAddCustomer}>
                <Plus className="w-4 h-4 mr-2" />
                Add Customer
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Add/Edit Customer Modal Placeholder */}
      {(isAddModalOpen || isEditModalOpen) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4">
            <h2 className="text-xl font-bold mb-4">
              {isAddModalOpen ? 'Add New Customer' : 'Edit Customer'}
            </h2>
            <p className="text-gray-600 mb-4">
              {isAddModalOpen 
                ? 'Fill in the customer details below.'
                : 'Update the customer information below.'
              }
            </p>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => {
                  setIsAddModalOpen(false)
                  setIsEditModalOpen(false)
                  setSelectedCustomer(null)
                }}
              >
                Cancel
              </Button>
              <Button>
                {isAddModalOpen ? 'Add Customer' : 'Update Customer'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Ledger Modal */}
      {isLedgerModalOpen && selectedCustomer && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Customer Ledger - {selectedCustomer.name}</h2>
              <button
                onClick={() => setIsLedgerModalOpen(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            {/* Customer Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-6">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Purchases</p>
                  <p className="text-lg font-semibold text-gray-900">{selectedCustomer.totalPurchases}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Total Amount</p>
                  <p className="text-lg font-semibold text-gray-900">{formatCurrency(selectedCustomer.totalAmount)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Outstanding Dues</p>
                  <p className="text-lg font-semibold text-orange-600">{formatCurrency(selectedCustomer.outstandingDues)}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500">Customer Since</p>
                  <p className="text-lg font-semibold text-gray-900">{formatDate(selectedCustomer.createdAt)}</p>
                </div>
              </div>
            </div>

            {/* Ledger Table */}
            <div className="bg-white rounded-lg border overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Description</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Debit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Credit</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Balance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reference</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {customerLedger.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(entry.date)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          entry.type === 'sale' ? 'bg-red-100 text-red-800' :
                          entry.type === 'payment' ? 'bg-green-100 text-green-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {entry.type.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entry.description}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entry.debit > 0 ? formatCurrency(entry.debit) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {entry.credit > 0 ? formatCurrency(entry.credit) : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {formatCurrency(entry.balance)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {entry.reference}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2 mt-6">
              <Button variant="outline" onClick={() => setIsLedgerModalOpen(false)}>
                Close
              </Button>
              <Button>
                <DollarSign className="w-4 h-4 mr-2" />
                Record Payment
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Customers
