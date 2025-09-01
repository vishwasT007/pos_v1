import React, { useState } from 'react'
import { Receipt } from 'lucide-react'
import useSales from './hooks/useSales'
import SaleStats from './components/SaleStats'
import SaleFilters from './components/SaleFilters'
import SaleCard from './components/SaleCard'
import SaleList from './components/SaleList'
import Pagination from '../Products/components/Pagination'
import ViewToggle from '../Products/components/ViewToggle'
import { Sale, SaleFormData } from './types/sales.types'

const Sales: React.FC = () => {
  const {
    currentPageSales,
    isLoading,
    filters,
    stats,
    pagination,
    viewMode,
    updateFilters,
    updateViewMode,
    updatePage,
    addSale,
    updateSale,
    deleteSale,
    initialFormData
  } = useSales()

  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showViewModal, setShowViewModal] = useState(false)
  const [editingSale, setEditingSale] = useState<Sale | null>(null)
  const [viewingSale, setViewingSale] = useState<Sale | null>(null)
  const [formData, setFormData] = useState<SaleFormData>(initialFormData)

  // Handle sale actions
  const handleViewSale = (sale: Sale) => {
    setViewingSale(sale)
    setShowViewModal(true)
  }

  const handleEditSale = (sale: Sale) => {
    setEditingSale(sale)
    setFormData({
      customerId: sale.customerId,
      customerName: sale.customerName,
      customerPhone: sale.customerPhone,
      customerType: sale.customerType,
      billType: sale.billType,
      items: sale.items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        productCategory: item.productCategory,
        productBrand: item.productBrand,
        hsnCode: item.hsnCode,
        batchNumber: item.batchNumber,
        unit: item.unit,
        quantity: item.quantity,
        mrp: item.mrp,
        sellingPrice: item.sellingPrice,
        costPrice: item.costPrice,
        discount: item.discount,
        gstRate: item.gstRate
      })),
      paymentMethod: sale.paymentMethod,
      paymentStatus: sale.paymentStatus,
      paidAmount: sale.paidAmount,
      dueDate: sale.dueDate || '',
      notes: sale.notes || ''
    })
    setShowEditModal(true)
  }

  const handleDeleteSale = (saleId: string) => {
    if (confirm('Are you sure you want to delete this sale? This action cannot be undone.')) {
      deleteSale(saleId)
    }
  }

  const handleAddSale = () => {
    window.location.href = '/sales-invoice'
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    
    if (showAddModal) {
      addSale(formData)
      setShowAddModal(false)
    } else if (showEditModal && editingSale) {
      updateSale(editingSale.id, formData)
      setShowEditModal(false)
      setEditingSale(null)
    }
  }

  const handleFormChange = (field: keyof SaleFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const closeModals = () => {
    setShowAddModal(false)
    setShowEditModal(false)
    setShowViewModal(false)
    setEditingSale(null)
    setViewingSale(null)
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
          <h1 className="text-2xl font-bold text-gray-900">Sales</h1>
          <p className="text-gray-600">Manage your sales transactions and invoices</p>
        </div>
        <div className="flex items-center space-x-4">
          <ViewToggle 
            viewMode={viewMode} 
            onViewModeChange={updateViewMode} 
          />
          <a
            href="/sales-invoice"
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            New Sale Invoice
          </a>
        </div>
      </div>

      {/* Stats */}
      <SaleStats stats={stats} />

      {/* Filters */}
      <SaleFilters 
        filters={filters} 
        onFiltersChange={updateFilters} 
      />

      {/* Sales Display */}
      {viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentPageSales.map(sale => (
            <SaleCard
              key={sale.id}
              sale={sale}
              onView={handleViewSale}
              onEdit={handleEditSale}
              onDelete={handleDeleteSale}
            />
          ))}
        </div>
      ) : (
        <SaleList
          sales={currentPageSales}
          onView={handleViewSale}
          onEdit={handleEditSale}
          onDelete={handleDeleteSale}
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

      {/* No Sales Message */}
      {currentPageSales.length === 0 && (
        <div className="text-center py-12">
          <Receipt className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No sales found</h3>
          <p className="text-gray-600 mb-4">
            {filters.searchTerm || filters.selectedCustomerType !== 'all' || filters.selectedBillType !== 'all' || filters.selectedPaymentStatus !== 'all' || filters.selectedPaymentMethod !== 'all'
              ? 'Try adjusting your search or filters'
              : 'Get started by creating your first sale'
            }
          </p>
          {!filters.searchTerm && filters.selectedCustomerType === 'all' && filters.selectedBillType === 'all' && filters.selectedPaymentStatus === 'all' && filters.selectedPaymentMethod === 'all' && (
            <button
              onClick={handleAddSale}
              className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              <Plus className="w-4 h-4" />
              New Sale
            </button>
          )}
        </div>
      )}

      {/* Add/Edit Sale Modal */}
      {(showAddModal || showEditModal) && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">
                {showAddModal ? 'Create New Sale' : 'Edit Sale'}
              </h2>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              {/* Customer Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => handleFormChange('customerName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter customer name"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Phone *
                  </label>
                  <input
                    type="tel"
                    required
                    value={formData.customerPhone}
                    onChange={(e) => handleFormChange('customerPhone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    placeholder="Enter phone number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Customer Type *
                  </label>
                  <select
                    required
                    value={formData.customerType}
                    onChange={(e) => handleFormChange('customerType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="Retail">Retail</option>
                    <option value="Wholesale">Wholesale</option>
                    <option value="Farmer">Farmer</option>
                    <option value="Dealer">Dealer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Bill Type *
                  </label>
                  <select
                    required
                    value={formData.billType}
                    onChange={(e) => handleFormChange('billType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:
                    ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="Kachha">Kachha</option>
                    <option value="Pakka">Pakka</option>
                  </select>
                </div>
              </div>

              {/* Payment Information */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Method *
                  </label>
                  <select
                    required
                    value={formData.paymentMethod}
                    onChange={(e) => handleFormChange('paymentMethod', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="Cash">Cash</option>
                    <option value="Card">Card</option>
                    <option value="UPI">UPI</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cheque">Cheque</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Payment Status *
                  </label>
                  <select
                    required
                    value={formData.paymentStatus}
                    onChange={(e) => handleFormChange('paymentStatus', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="Pending">Pending</option>
                    <option value="Partial">Partial</option>
                    <option value="Completed">Completed</option>
                    <option value="Failed">Failed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => handleFormChange('dueDate', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  rows={3}
                  value={formData.notes}
                  onChange={(e) => handleFormChange('notes', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter any additional notes"
                />
              </div>

              {/* Form Actions */}
              <div className="flex gap-3 pt-4 border-t border-gray-200">
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  {showAddModal ? 'Create Sale' : 'Update Sale'}
                </button>
                <button
                  type="button"
                  onClick={closeModals}
                  className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* View Sale Modal */}
      {showViewModal && viewingSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Sale Details</h2>
            </div>

            <div className="p-6 space-y-6">
              {/* Sale Header */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Invoice Number</label>
                  <p className="text-gray-900 font-medium">{viewingSale.invoiceNumber}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Sale Date</label>
                  <p className="text-gray-900">{viewingSale.saleDate}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Customer Name</label>
                  <p className="text-gray-900 font-medium">{viewingSale.customerName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Customer Phone</label>
                  <p className="text-gray-900">{viewingSale.customerPhone}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Customer Type</label>
                  <p className="text-gray-900">{viewingSale.customerType}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Bill Type</label>
                  <p className="text-gray-900">{viewingSale.billType}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Items</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Price</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Discount</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Total</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {viewingSale.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            <div>
                              <p className="font-medium">{item.productName}</p>
                              <p className="text-gray-500 text-xs">{item.productBrand} - {item.productCategory}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.quantity} {item.unit}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">₹{item.sellingPrice}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.discount}%</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">₹{item.totalAmount}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Totals */}
              <div className="border-t border-gray-200 pt-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Subtotal:</span>
                      <span className="text-gray-900">₹{viewingSale.subtotal}</span>
                    </div>
                    {viewingSale.totalDiscount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Discount:</span>
                        <span className="text-green-600">-₹{viewingSale.totalDiscount}</span>
                      </div>
                    )}
                    <div className="flex justify-between">
                      <span className="text-gray-600">GST:</span>
                      <span className="text-gray-900">₹{viewingSale.totalGST}</span>
                    </div>
                    <div className="flex justify-between text-lg font-semibold border-t border-gray-200 pt-2">
                      <span className="text-gray-900">Grand Total:</span>
                      <span className="text-gray-900">₹{viewingSale.grandTotal}</span>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Method:</span>
                      <span className="text-gray-900">{viewingSale.paymentMethod}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Payment Status:</span>
                      <span className="text-gray-900">{viewingSale.paymentStatus}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Paid Amount:</span>
                      <span className="text-gray-900">₹{viewingSale.paidAmount}</span>
                    </div>
                    {viewingSale.dueAmount > 0 && (
                      <div className="flex justify-between">
                        <span className="text-gray-600">Due Amount:</span>
                        <span className="text-red-600 font-medium">₹{viewingSale.dueAmount}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={closeModals}
                  className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Sales
