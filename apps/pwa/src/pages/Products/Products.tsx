import { useState } from 'react'
import { Plus, Grid } from 'lucide-react'
import { useProducts } from './hooks'

import { 
  ProductStats, 
  ProductFilters, 
  ProductCard, 
  ProductList, 
  Pagination, 
  ViewToggle,
  BatchForm
} from './components'
import DealerReturnModal from './components/DealerReturnModal'
import Modal from '../../components/Modal/Modal'
import { ProductWithBatches } from './types/product.types'
import { createDealerReturn } from './utils/productHelpers'

const Products: React.FC = () => {
  const {
    // State
    products,
    filters,
    paginationInfo,
    viewMode,
    isAddModalOpen,
    isEditModalOpen,
    isBatchModalOpen,
    selectedProductForBatch,
    formData,
    stats,
    errorMessages,
    isLoading,

    // Actions
    deleteProduct,
    addBatch,
    updateFilters,
    resetFilters,
    goToPage,
    changeItemsPerPage,
    setViewMode,
    openAddModal,
    closeAddModal,
    openEditModal,
    closeEditModal,
    openBatchModal,
    closeBatchModal,
    updateFormData,
    submitForm,
    updateBatch
  } = useProducts()

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [productToDelete, setProductToDelete] = useState<string | null>(null)

  // Batch editing state
  const [isEditBatchModalOpen, setIsEditBatchModalOpen] = useState(false)
  const [batchToEdit, setBatchToEdit] = useState<any | null>(null)
  const [productForBatchEdit, setProductForBatchEdit] = useState<any | null>(null)

  // View product state (for list view Eye button)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [productToView, setProductToView] = useState<ProductWithBatches | null>(null)

  // Dealer return state
  const [isDealerReturnModalOpen, setIsDealerReturnModalOpen] = useState(false)
  const [selectedBatchForReturn, setSelectedBatchForReturn] = useState<string | null>(null)
  const [selectedProductForReturn, setSelectedProductForReturn] = useState<string | null>(null)

  const handleDelete = (productId: string) => {
    setProductToDelete(productId)
    setIsDeleteModalOpen(true)
  }

  const confirmDelete = () => {
    if (productToDelete) {
      deleteProduct(productToDelete)
      setIsDeleteModalOpen(false)
      setProductToDelete(null)
    }
  }

  const handleAddBatch = (batchData: any) => {
    addBatch(batchData)
  }

  const handleViewProduct = (product: ProductWithBatches) => {
    setProductToView(product)
    setIsViewModalOpen(true)
  }

  // Handler for editing a batch
  const handleEditBatch = (batchId: string) => {
    // Find batch from all products
    let foundBatch = null
    let foundProduct = null
    
    for (const product of products) {
      const batch = product.batches?.find((b: any) => b.id === batchId)
      if (batch) {
        foundBatch = batch
        foundProduct = product
        break
      }
    }
    
    if (foundBatch && foundProduct) {
      setBatchToEdit(foundBatch)
      setProductForBatchEdit(foundProduct)
      setIsEditBatchModalOpen(true)
    }
  }

  // Handler for saving batch edits
  const handleSaveBatchEdit = (updatedBatch: any) => {
    if (!updatedBatch || !updatedBatch.id) return
    // Call updateBatch from useProducts if available
    if (typeof updateBatch === 'function') {
      updateBatch(updatedBatch)
    }
    setIsEditBatchModalOpen(false)
    setBatchToEdit(null)
    setProductForBatchEdit(null)
  }

  const handleCancelBatchEdit = () => {
    setIsEditBatchModalOpen(false)
    setBatchToEdit(null)
    setProductForBatchEdit(null)
  }

  const handleOpenBatchModal = (productId: string) => {
    // Find the product by ID and open the batch modal
    const product = products.find(p => p.id === productId)
    if (product) {
      openBatchModal(product)
    }
  }

  const closeViewModal = () => {
    setIsViewModalOpen(false)
    setProductToView(null)
  }

  // Dealer return handlers
  const handleReturnToDealer = (batchId: string, productId: string) => {
    setSelectedBatchForReturn(batchId)
    setSelectedProductForReturn(productId)
    setIsDealerReturnModalOpen(true)
  }

  const handleDealerReturnSubmit = async (returnData: any) => {
    try {
      const createdReturn = await createDealerReturn({
        ...returnData,
        totalValue: returnData.items.reduce((sum: number, item: any) => sum + (item.quantity * item.purchaseRate), 0),
        status: 'pending'
      })
      
      // Show success message
      alert(`Dealer return created successfully!\nReturn Number: ${createdReturn.returnNumber}\nTotal Value: ₹${createdReturn.totalValue.toFixed(2)}`)
      
      // Refresh products to reflect stock changes
      window.location.reload()
    } catch (error) {
      console.error('Error creating dealer return:', error)
      throw error // Re-throw to let the modal handle the error
    }
  }

  const closeDealerReturnModal = () => {
    setIsDealerReturnModalOpen(false)
    setSelectedBatchForReturn(null)
    setSelectedProductForReturn(null)
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Products & Inventory</h1>
          <p className="text-gray-600">Manage your product catalog and inventory batches</p>
        </div>
        <button
          onClick={openAddModal}
          disabled={isLoading}
          className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
            isLoading 
              ? 'bg-gray-400 cursor-not-allowed' 
              : 'bg-green-600 text-white hover:bg-green-700'
          }`}
        >
          <Plus className="h-4 w-4" />
          Add Product
        </button>
      </div>

      {/* Error Messages */}
      {errorMessages.length > 0 && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg">
          {errorMessages.map((error, index) => (
            <div key={index} className="text-red-700 text-sm">
              {error}
            </div>
          ))}
        </div>
      )}

      {/* Loading State */}
      {isLoading && (
        <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center gap-2">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
            <span className="text-blue-700 text-sm">Loading...</span>
          </div>
        </div>
      )}

      {/* Statistics */}
      <ProductStats stats={stats} />

      {/* Filters */}
      <ProductFilters
        filters={filters}
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />

      {/* View Toggle and Pagination Controls */}
      <div className="flex items-center justify-between mb-4">
        <ViewToggle viewMode={viewMode} onViewModeChange={setViewMode} />
        <div className="flex items-center gap-4">
          <select
            value={paginationInfo.itemsPerPage}
            onChange={(e) => changeItemsPerPage(Number(e.target.value))}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value={10}>10 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
            <option value={100}>100 per page</option>
          </select>
        </div>
      </div>

      {/* Products Display */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-6">
          {products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onAddBatch={handleOpenBatchModal}
              onEditBatch={handleEditBatch}
              onReturnToDealer={handleReturnToDealer}
            />
          ))}
        </div>
      ) : (
        <ProductList
          products={products}
          onView={handleViewProduct}
          onEdit={openEditModal}
          onDelete={handleDelete}
          onAddBatch={handleOpenBatchModal}
        />
      )}

      {/* Pagination */}
      <Pagination
        currentPage={paginationInfo.currentPage}
        totalPages={paginationInfo.totalPages}
        onPageChange={goToPage}
      />

      {/* View Product Modal (shows Product Card) */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={closeViewModal}
        size="xl"
        title={productToView ? productToView.name : 'Product Details'}
      >
        {productToView && (
          <ProductCard
            product={productToView}
            onEdit={openEditModal}
            onDelete={handleDelete}
            onAddBatch={handleOpenBatchModal}
            onEditBatch={handleEditBatch}
            onReturnToDealer={handleReturnToDealer}
          />
        )}
      </Modal>

      {/* Add/Edit Product Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={isEditModalOpen ? closeEditModal : closeAddModal}
        size="2xl"
        title={isEditModalOpen ? 'Edit Product' : 'Add New Product'}
      >
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Product Name *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => updateFormData('name', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter product name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                HSN Code *
              </label>
              <input
                type="text"
                value={formData.hsnCode}
                onChange={(e) => updateFormData('hsnCode', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter HSN code"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Category *
              </label>
              <select
                value={formData.category}
                onChange={(e) => updateFormData('category', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="Fertilizers">Fertilizers</option>
                <option value="Pesticides">Pesticides</option>
                <option value="Seeds">Seeds</option>
                <option value="Tools">Tools</option>
                <option value="Equipment">Equipment</option>
                <option value="Animal Feed">Animal Feed</option>
                <option value="Other">Other</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Brand *
              </label>
              <input
                type="text"
                value={formData.brand}
                onChange={(e) => updateFormData('brand', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter brand name"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Unit *
              </label>
              <select
                value={formData.unit}
                onChange={(e) => updateFormData('unit', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value="kg">Kilogram (kg)</option>
                <option value="litre">Litre</option>
                <option value="piece">Piece</option>
                <option value="pack">Pack</option>
                <option value="ton">Ton</option>
                <option value="quintal">Quintal</option>
                <option value="gram">Gram</option>
                <option value="ml">Milliliter (ml)</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                GST Rate (%) *
              </label>
              <select
                value={formData.gstRate}
                onChange={(e) => updateFormData('gstRate', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                required
              >
                <option value={0}>0%</option>
                <option value={5}>5%</option>
                <option value={12}>12%</option>
                <option value={18}>18%</option>
                <option value={28}>28%</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reorder Level *
              </label>
              <input
                type="number"
                min="0"
                value={formData.reorderLevel}
                onChange={(e) => updateFormData('reorderLevel', Number(e.target.value))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                placeholder="Enter reorder level"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => updateFormData('description', e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Enter product description"
            />
          </div>

          <div className="flex items-center justify-end gap-4 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={isEditModalOpen ? closeEditModal : closeAddModal}
              className="px-6 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={submitForm}
              disabled={isLoading}
              className={`px-6 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                isLoading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-green-600 text-white hover:bg-green-700'
              }`}
            >
              {isLoading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              {isEditModalOpen ? 'Update Product' : 'Add Product'}
            </button>
          </div>
        </div>
      </Modal>

      {/* Add Batch Modal */}
      <Modal
        isOpen={isBatchModalOpen}
        onClose={closeBatchModal}
        size="2xl"
        title="Add New Batch"
      >
        {selectedProductForBatch && (
          <BatchForm
            product={selectedProductForBatch}
            onSubmit={handleAddBatch}
            onCancel={closeBatchModal}
          />
        )}
      </Modal>

      {/* Edit Batch Modal */}
      <Modal
        isOpen={isEditBatchModalOpen}
        onClose={handleCancelBatchEdit}
        size="2xl"
        title="Edit Batch"
      >
        {batchToEdit && productForBatchEdit && (
          <BatchForm
            batch={batchToEdit}
            product={productForBatchEdit}
            onSubmit={handleSaveBatchEdit}
            onCancel={handleCancelBatchEdit}
          />
        )}
      </Modal>

      {/* Dealer Return Modal */}
      <DealerReturnModal
        isOpen={isDealerReturnModalOpen}
        onClose={closeDealerReturnModal}
        onSubmit={handleDealerReturnSubmit}
        products={products}
        selectedBatchId={selectedBatchForReturn || undefined}
        selectedProductId={selectedProductForReturn || undefined}
      />
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        size="md"
        title="Confirm Delete"
      >
        <div className="text-center">
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete this product? This action cannot be undone.
          </p>
          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              disabled={isLoading}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center gap-2 ${
                isLoading 
                  ? 'bg-gray-400 cursor-not-allowed' 
                  : 'bg-red-600 text-white hover:bg-red-700'
              }`}
            >
              {isLoading && (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              )}
              Delete Product
            </button>
          </div>
        </div>
      </Modal>
    </div>
  )
}

export default Products
