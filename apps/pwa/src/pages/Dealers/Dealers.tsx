import React, { useState } from 'react'
import { Plus, Building2 } from 'lucide-react'
import useDealers from './hooks/useDealers'
import { Dealer, DealerFormData } from './types/dealer.types'
import {
  DealerStats,
  DealerFilters,
  DealerCard,
  DealerList,
  DealerForm,
  DealerView,
  Pagination,
  ViewToggle
} from './components'

const Dealers: React.FC = () => {
  const {
    currentPageDealers,
    isLoading,
    filters,
    stats,
    pagination,
    viewMode,
    updateFilters,
    updateViewMode,
    updatePage,
    addDealer,
    updateDealer,
    deleteDealer
  } = useDealers()

  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [editingDealer, setEditingDealer] = useState<Dealer | null>(null)
  const [viewingDealer, setViewingDealer] = useState<Dealer | null>(null)

  // Handle dealer actions
  const handleViewDealer = (dealer: Dealer) => {
    setViewingDealer(dealer)
    setShowViewModal(true)
  }

  const handleEditDealer = (dealer: Dealer) => {
    setEditingDealer(dealer)
    setShowEditModal(true)
  }

  const handleDeleteDealer = (dealerId: string) => {
    if (confirm('Are you sure you want to delete this dealer? This action cannot be undone.')) {
      deleteDealer(dealerId)
    }
  }

  const handleAddDealer = () => {
    setShowAddModal(true)
  }

  const handleAddDealerSubmit = async (formData: DealerFormData) => {
    try {
      await addDealer(formData)
      setShowAddModal(false)
    } catch (error) {
      console.error('Error adding dealer:', error)
      // You can add toast notification here
    }
  }

  const handleEditDealerSubmit = async (formData: DealerFormData) => {
    try {
      if (editingDealer) {
        await updateDealer(editingDealer.id, formData)
        setShowEditModal(false)
        setEditingDealer(null)
      }
    } catch (error) {
      console.error('Error updating dealer:', error)
      // You can add toast notification here
    }
  }



  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="h-12 bg-gray-200 rounded w-full"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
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
          <h1 className="text-2xl font-bold text-gray-900">Dealers</h1>
          <p className="text-gray-600">Manage your dealer relationships and supplier network</p>
        </div>
        <div className="flex items-center space-x-4">
          <ViewToggle 
            viewMode={viewMode} 
            onViewModeChange={updateViewMode} 
          />
          <button
            onClick={handleAddDealer}
            className="flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            New Dealer
          </button>
        </div>
      </div>

      {/* Stats */}
      <DealerStats stats={stats} />

      {/* Filters */}
      <DealerFilters 
        filters={filters} 
        onFiltersChange={updateFilters} 
      />

      {/* Dealers Display */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentPageDealers.dealers.map(dealer => (
            <DealerCard
              key={dealer.id}
              dealer={dealer}
              onEdit={handleEditDealer}
              onDelete={handleDeleteDealer}
            />
          ))}
        </div>
      ) : (
        <DealerList
          dealers={currentPageDealers.dealers}
          onView={handleViewDealer}
          onEdit={handleEditDealer}
          onDelete={handleDeleteDealer}
        />
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <Pagination
          currentPage={pagination.currentPage}
          totalPages={pagination.totalPages}
          onPageChange={updatePage}
        />
      )}

      {/* No Dealers Message */}
      {currentPageDealers.dealers.length === 0 && (
        <div className="text-center py-12">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No dealers found</h3>
          <p className="text-gray-600 mb-4">
            {filters.search || filters.state !== undefined
              ? 'Try adjusting your search or filters'
              : 'Get started by adding your first dealer'
            }
          </p>
          {!filters.search && filters.state === undefined && (
            <button
              onClick={handleAddDealer}
              className="inline-flex items-center gap-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Dealer
            </button>
          )}
        </div>
      )}

      {/* Add Dealer Modal */}
      <DealerForm
        isOpen={showAddModal}
        onClose={() => setShowAddModal(false)}
        onSubmit={handleAddDealerSubmit}
        mode="add"
      />

      {/* View Dealer Modal */}
      <DealerView
        dealer={viewingDealer}
        isOpen={showViewModal}
        onClose={() => setShowViewModal(false)}
        onEdit={handleEditDealer}
      />

      {/* Edit Dealer Modal */}
      <DealerForm
        dealer={editingDealer}
        isOpen={showEditModal}
        onClose={() => setShowEditModal(false)}
        onSubmit={handleEditDealerSubmit}
        mode="edit"
      />
    </div>
  )
}

export default Dealers
