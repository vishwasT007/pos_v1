import React, { useState } from 'react'
import { Plus, Users } from 'lucide-react'
import { useCustomers } from './hooks/useCustomers'
import { Customer } from './types/customer.types'
import {
  CustomerStats,
  CustomerFilters,
  CustomerCard,
  CustomerList,
  CustomerForm,
  CustomerView,
  Pagination,
  ViewToggle
} from './components'

const Customers: React.FC = () => {
  const {
    filteredCustomers,
    currentPageCustomers,
    isLoading,
    filters,
    stats,
    pagination,
    viewMode,
    updateFilters,
    resetFilters,
    updateViewMode,
    updatePage,
    updateItemsPerPage,
    addCustomer,
    updateCustomer,
    deleteCustomer
  } = useCustomers()

  const [showAddModal, setShowAddModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null)

  const handleAddCustomer = () => {
    setShowAddModal(true)
  }

  const handleViewCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    setShowViewModal(true)
  }

  const handleEditCustomer = (customer: Customer) => {
    setSelectedCustomer(customer)
    setShowEditModal(true)
  }

  const handleAddCustomerSubmit = async (formData: any) => {
    try {
      await addCustomer(formData)
      setShowAddModal(false)
    } catch (error) {
      console.error('Error adding customer:', error)
      // You could show a toast notification here
    }
  }

  const handleEditCustomerSubmit = async (formData: any) => {
    if (!selectedCustomer) return
    
    try {
      await updateCustomer(selectedCustomer.id, formData)
      setShowEditModal(false)
      setSelectedCustomer(null)
    } catch (error) {
      console.error('Error updating customer:', error)
      // You could show a toast notification here
    }
  }

  const handleDeleteCustomer = (customerId: string) => {
    if (window.confirm('Are you sure you want to delete this customer?')) {
      deleteCustomer(customerId)
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-12 bg-gray-200 rounded w-full"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Customers</h1>
          <p className="text-gray-600">Manage your customer database and relationships</p>
        </div>
        <div className="flex items-center space-x-4">
          <ViewToggle viewMode={viewMode} onViewModeChange={updateViewMode} />
          <button
            onClick={handleAddCustomer}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Customer
          </button>
        </div>
      </div>

      {/* Customer Statistics */}
      <CustomerStats stats={stats} />

      {/* Search and Filters */}
      <CustomerFilters 
        filters={filters} 
        onFiltersChange={updateFilters}
        onReset={resetFilters}
      />

      {/* Customers Display */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentPageCustomers.map(customer => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onView={handleViewCustomer}
              onEdit={handleEditCustomer}
              onDelete={handleDeleteCustomer}
            />
          ))}
        </div>
      ) : (
        <CustomerList
          customers={currentPageCustomers}
          onView={handleViewCustomer}
          onEdit={handleEditCustomer}
          onDelete={handleDeleteCustomer}
        />
      )}

      {/* No Customers Message */}
      {currentPageCustomers.length === 0 && (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
          <p className="text-gray-600 mb-4">
            {filters.searchTerm || filters.selectedType !== 'all' || filters.selectedDistrict !== 'all' || filters.selectedState !== 'all' || filters.hasOutstanding || filters.isActive
              ? 'Try adjusting your search or filters'
              : 'Get started by adding your first customer'
            }
          </p>
          {!filters.searchTerm && filters.selectedType === 'all' && filters.selectedDistrict === 'all' && filters.selectedState === 'all' && !filters.hasOutstanding && !filters.isActive && (
            <button
              onClick={handleAddCustomer}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Customer
            </button>
          )}
        </div>
      )}

      {/* Pagination */}
      {filteredCustomers.length > 0 && (
        <Pagination
          pagination={pagination}
          onPageChange={updatePage}
          onItemsPerPageChange={updateItemsPerPage}
        />
      )}

      {/* Customer Modals */}
      <CustomerForm
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddCustomerSubmit}
        mode="add"
      />

      <CustomerView
        customer={selectedCustomer}
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false)
          setSelectedCustomer(null)
        }}
        onEdit={handleEditCustomer}
      />

      <CustomerForm
        customer={selectedCustomer}
        isOpen={showEditModal}
        onClose={() => {
          setShowEditModal(false)
          setSelectedCustomer(null)
        }}
        onSubmit={handleEditCustomerSubmit}
        mode="edit"
      />
    </div>
  )
}

export default Customers
