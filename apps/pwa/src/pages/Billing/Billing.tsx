import { useEffect, useState } from 'react'
import { Plus, Grid, List } from 'lucide-react'
import { useBilling } from './hooks'
import {
  BillingStats,
  BillingFilters,
  BillingCard,
  BillingList,
  BillingForm,
  BillingView
} from './components'
import Modal from '../../components/Modal/Modal'
import PaymentModal from './components/PaymentModal'
import SalesReturnModal from './components/SalesReturnModal'

const Billing: React.FC = () => {
  const {
    invoices,
    filters,
    paginationInfo,
    stats,
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    selectedInvoice,
    formData,
    viewMode,
    setViewMode,
    openAddModal,
    closeAddModal,
    openEditModal,
    closeEditModal,
    openViewModal,
    closeViewModal,
    updateFilters,
    resetFilters,
    goToPage,
    changeItemsPerPage,
    handleSubmit,
    handleEditSubmit,
    deleteInvoice,
    markAsPaid
  } = useBilling()

  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false)
  const [invoiceToDelete, setInvoiceToDelete] = useState<string | null>(null)
  const [isPaymentOpen, setIsPaymentOpen] = useState(false)
  const [invoiceForPayment, setInvoiceForPayment] = useState<any>(null)
  const [isReturnOpen, setIsReturnOpen] = useState(false)

  const handleDelete = (invoiceId: string) => {
    setInvoiceToDelete(invoiceId)
    setIsDeleteModalOpen(true)
  }

  const confirmDelete = () => {
    if (invoiceToDelete) {
      deleteInvoice(invoiceToDelete)
      setIsDeleteModalOpen(false)
      setInvoiceToDelete(null)
    }
  }

  const openPayment = (inv: any) => {
    setInvoiceForPayment(inv)
    setIsPaymentOpen(true)
  }

  const closePayment = () => {
    setIsPaymentOpen(false)
    setInvoiceForPayment(null)
  }

  const submitPayment = (amount: number, paymentMode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'cheque' | 'credit') => {
    if (!invoiceForPayment) return
    markAsPaid(invoiceForPayment.id, amount, paymentMode)
    closePayment()
  }

  useEffect(() => {
    const handler = (e: any) => {
      if (e?.detail?.invoiceId) {
        const inv = invoices.find(i => i.id === e.detail.invoiceId)
        if (inv) {
          setInvoiceForPayment(inv)
          setIsReturnOpen(true)
        }
      }
    }
    window.addEventListener('open-sales-return' as any, handler)
    return () => window.removeEventListener('open-sales-return' as any, handler)
  }, [invoices])

  

  return (
    <div className="space-y-6">
      {/* Persist preferences */}
      {(() => {
        // initialize from localStorage
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useEffect(() => {
          const savedView = localStorage.getItem('billing_viewMode') as 'cards' | 'list' | null
          const savedItems = parseInt(localStorage.getItem('billing_itemsPerPage') || '')
          if (savedView) setViewMode(savedView)
          if (!Number.isNaN(savedItems) && savedItems > 0) changeItemsPerPage(savedItems)
        }, [])
        // persist on change
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useEffect(() => {
          localStorage.setItem('billing_viewMode', viewMode)
        }, [viewMode])
        // eslint-disable-next-line react-hooks/rules-of-hooks
        useEffect(() => {
          localStorage.setItem('billing_itemsPerPage', String(paginationInfo.itemsPerPage))
        }, [paginationInfo.itemsPerPage])
        return null
      })()}
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Billing & Invoices</h1>
          <p className="text-gray-600">Manage customer invoices and billing</p>
        </div>
        <div className="flex items-center gap-3 mt-4 sm:mt-0">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Plus className="h-4 h-4" />
            New Invoice
          </button>
        </div>
      </div>

      {/* Statistics */}
      <BillingStats stats={stats as any} />

      {/* Filters */}
      <BillingFilters
        filters={filters}
        customers={[]} // Customers are not directly available in the new useBilling hook
        onUpdateFilters={updateFilters}
        onResetFilters={resetFilters}
      />

      {/* View Toggle */}
      <div className="flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1">
          <button
            onClick={() => setViewMode('cards')}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              viewMode === 'cards'
                ? 'bg-green-600 text-white'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Grid className="h-4 w-4" />
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              viewMode === 'list'
                ? 'bg-green-600 text-white'
                : 'bg-white text-gray-500 hover:text-gray-700'
            }`}
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* View Toggle and Pagination Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">View:</span>
          <div className="flex bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('cards')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'cards'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <Grid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded-md transition-colors ${
                viewMode === 'list'
                  ? 'bg-white text-gray-900 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Items per page:</span>
            <select
              value={paginationInfo.itemsPerPage}
              onChange={(e) => changeItemsPerPage(Number(e.target.value))}
              className="px-3 py-1 border border-gray-300 rounded-md text-sm focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value={10}>10</option>
              <option value={25}>25</option>
              <option value={50}>50</option>
              <option value={100}>100</option>
            </select>
          </div>

          <div className="text-sm text-gray-600">
            Showing {((paginationInfo.currentPage - 1) * paginationInfo.itemsPerPage) + 1} to{' '}
            {Math.min(paginationInfo.currentPage * paginationInfo.itemsPerPage, paginationInfo.totalItems)} of{' '}
            {paginationInfo.totalItems} results
          </div>
        </div>
      </div>

      {/* Content */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {invoices.map((invoice) => (
            <BillingCard
              key={invoice.id}
              invoice={invoice}
              onView={openViewModal}
              onEdit={openEditModal}
              onDelete={handleDelete}
              onRecordPayment={openPayment}
            />
          ))}
        </div>
      ) : (
        <BillingList
          invoices={invoices}
          onView={openViewModal}
          onEdit={openEditModal}
          onDelete={handleDelete}
          onRecordPayment={openPayment}
        />
      )}

      {/* Pagination */}
      {paginationInfo.totalPages > 1 && (
        <div className="flex items-center justify-center gap-2">
          <button
            onClick={() => goToPage(paginationInfo.currentPage - 1)}
            disabled={paginationInfo.currentPage === 1}
            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          
          {Array.from({ length: paginationInfo.totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              onClick={() => goToPage(page)}
              className={`px-3 py-2 text-sm font-medium rounded-md ${
                page === paginationInfo.currentPage
                  ? 'bg-green-600 text-white'
                  : 'text-gray-500 bg-white border border-gray-300 hover:bg-gray-50'
              }`}
            >
              {page}
            </button>
          ))}
          
          <button
            onClick={() => goToPage(paginationInfo.currentPage + 1)}
            disabled={paginationInfo.currentPage === paginationInfo.totalPages}
            className="px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isAddModalOpen || isEditModalOpen}
        onClose={isAddModalOpen ? closeAddModal : closeEditModal}
        size="4xl"
      >
        <BillingForm
          onSubmit={isEditModalOpen ? handleEditSubmit : handleSubmit}
          onCancel={isAddModalOpen ? closeAddModal : closeEditModal}
          initialData={isEditModalOpen ? formData : undefined}
        />
      </Modal>

      {/* View Modal */}
      <Modal
        isOpen={isViewModalOpen}
        onClose={closeViewModal}
        size="4xl"
      >
        {selectedInvoice && (
          <BillingView
            invoice={selectedInvoice}
            onClose={closeViewModal}
          />
        )}
      </Modal>

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        size="md"
      >
        <div className="p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">
            Confirm Delete
          </h3>
          <p className="text-gray-600 mb-6">
            Are you sure you want to delete this invoice? This action cannot be undone.
          </p>
          <div className="flex items-center justify-end gap-3">
            <button
              onClick={() => setIsDeleteModalOpen(false)}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              onClick={confirmDelete}
              className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Delete
            </button>
          </div>
        </div>
      </Modal>

      {/* Payment Modal */}
      <PaymentModal
        invoice={invoiceForPayment}
        isOpen={isPaymentOpen}
        onClose={closePayment}
        onSubmit={(amount, mode) => submitPayment(amount, mode)}
      />

      <SalesReturnModal
        invoice={invoiceForPayment}
        isOpen={isReturnOpen}
        onClose={() => setIsReturnOpen(false)}
        onSubmit={async (items) => {
          await createSalesReturn(invoiceForPayment.id, items)
          setIsReturnOpen(false)
        }}
      />
    </div>
  )
}

export default Billing
