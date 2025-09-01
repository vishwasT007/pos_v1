import React, { useState } from 'react'
import { Plus, Grid, List, BarChart3, Truck } from 'lucide-react'
import usePurchases from './hooks/usePurchases'
import PurchaseStats from './components/PurchaseStats'
import PurchaseFilters from './components/PurchaseFilters'
import PurchaseCard from './components/PurchaseCard'
import PurchaseList from './components/PurchaseList'
import Pagination from './components/Pagination'
import PurchaseForm from './components/PurchaseForm'
import PurchaseDetailView from './components/PurchaseDetailView'

const Purchases: React.FC = () => {
  const {
    purchases,
    isLoading,
    filters,
    stats,
    pagination,
    viewMode,
    updateFilters,
    updateViewMode,
    updatePage,
    updateItemsPerPage,
    addPurchase,
    updatePurchase,
    deletePurchase
  } = usePurchases()

  const [showStats, setShowStats] = useState(true)
  const [selectedPurchase, setSelectedPurchase] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)
  const [formMode, setFormMode] = useState<'add' | 'edit'>('add')

  const handleAddPurchase = () => {
    setFormMode('add')
    setSelectedPurchase(null)
    setShowForm(true)
  }

  const handleEditPurchase = (purchase: any) => {
    setFormMode('edit')
    setSelectedPurchase(purchase)
    setShowForm(true)
  }

  const handleViewPurchase = (purchase: any) => {
    setSelectedPurchase(purchase)
    setShowForm(false)
  }

  const handleDeletePurchase = async (purchaseId: string) => {
    await deletePurchase(purchaseId)
  }

  const handleFormSubmit = async (formData: any) => {
    if (formMode === 'add') {
      await addPurchase(formData)
    } else {
      await updatePurchase(selectedPurchase.id, formData)
    }
    setShowForm(false)
    setSelectedPurchase(null)
  }

  const handleFormCancel = () => {
    setShowForm(false)
    setSelectedPurchase(null)
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Truck className="w-8 h-8 text-indigo-600" />
          <h1 className="text-2xl font-bold text-gray-900">Purchases</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowStats(!showStats)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showStats
                ? 'border-green-500 bg-green-50 text-green-700'
                : 'border-gray-300 text-gray-700 hover:bg-gray-50'
            }`}
          >
            <BarChart3 className="w-4 h-4" />
            {showStats ? 'Hide Stats' : 'Show Stats'}
          </button>
          <button
            onClick={handleAddPurchase}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="w-4 h-4" />
            Add Purchase
          </button>
        </div>
      </div>

      {/* Stats Section */}
      {showStats && <PurchaseStats stats={stats} />}

      {/* Filters */}
      <PurchaseFilters
        filters={filters}
        onFilterChange={(field, value) => updateFilters({ [field]: value })}
        onReset={() => updateFilters({})}
      />

      {/* View Toggle and Results Count */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">View:</span>
            <div className="flex border border-gray-300 rounded-lg">
              <button
                onClick={() => updateViewMode('cards')}
                className={`p-2 transition-colors ${
                  viewMode === 'cards'
                    ? 'bg-green-500 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                title="Card View"
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => updateViewMode('list')}
                className={`p-2 transition-colors ${
                  viewMode === 'list'
                    ? 'bg-green-500 text-white'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
                title="List View"
              >
                <List className="w-4 h-4" />
              </button>
            </div>
          </div>
          <span className="text-sm text-gray-600">
            {purchases.length} purchase{purchases.length !== 1 ? 's' : ''} found
          </span>
        </div>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
          <span className="ml-2 text-gray-600">Loading...</span>
        </div>
      )}

      {/* Content */}
      {!isLoading && (
        <>
          {/* Empty State */}
          {purchases.length === 0 ? (
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-12 text-center">
              <Truck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No purchases found</h3>
              <p className="text-gray-600 mb-4">
                {purchases.length === 0
                  ? 'Try adjusting your filters or add a new purchase.'
                  : 'No purchases on this page.'}
              </p>
              {purchases.length === 0 && (
                <button
                  onClick={handleAddPurchase}
                  className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add First Purchase
                </button>
              )}
            </div>
          ) : (
            <>
              {/* Purchase Cards/List */}
              {viewMode === 'cards' ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {purchases.map((purchase) => (
                    <PurchaseCard
                      key={purchase.id}
                      purchase={purchase}
                      onView={handleViewPurchase}
                      onEdit={handleEditPurchase}
                      onDelete={handleDeletePurchase}
                    />
                  ))}
                </div>
              ) : (
                <PurchaseList
                  purchases={purchases}
                  onView={handleViewPurchase}
                  onEdit={handleEditPurchase}
                  onDelete={handleDeletePurchase}
                />
              )}

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <Pagination
                  pagination={pagination}
                  onPageChange={updatePage}
                  onItemsPerPageChange={updateItemsPerPage}
                />
              )}
            </>
          )}
        </>
      )}

      {/* Forms and Modals */}
      {showForm && (
        <PurchaseForm
          mode={formMode}
          initialData={selectedPurchase}
          onSubmit={handleFormSubmit}
          onCancel={handleFormCancel}
        />
      )}

      {selectedPurchase && !showForm && (
        <PurchaseDetailView
          purchase={selectedPurchase}
          onClose={() => setSelectedPurchase(null)}
          onEdit={() => handleEditPurchase(selectedPurchase)}
        />
      )}
    </div>
  )
}

export default Purchases
