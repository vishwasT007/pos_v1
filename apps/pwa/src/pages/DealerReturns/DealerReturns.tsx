import React, { useState, useEffect } from 'react'
import { RotateCcw, Eye, CheckCircle, XCircle, Clock, Download, Printer } from 'lucide-react'
import { getAllDealerReturns, updateDealerReturnStatus, DealerReturnData } from '../Products/utils/productHelpers'
import { printDealerReturnInvoice, downloadDealerReturnInvoice } from './utils/invoiceGenerator'

const DealerReturns: React.FC = () => {
  const [returns, setReturns] = useState<DealerReturnData[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [selectedReturn, setSelectedReturn] = useState<DealerReturnData | null>(null)
  const [showViewModal, setShowViewModal] = useState(false)

  useEffect(() => {
    loadReturns()
  }, [])

  const loadReturns = async () => {
    try {
      setIsLoading(true)
      const data = await getAllDealerReturns()
      setReturns(data.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()))
    } catch (error) {
      console.error('Error loading dealer returns:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleStatusUpdate = async (returnId: string, newStatus: DealerReturnData['status']) => {
    try {
      await updateDealerReturnStatus(returnId, newStatus)
      await loadReturns() // Refresh data
      alert(`Return status updated to ${newStatus}`)
    } catch (error) {
      console.error('Error updating return status:', error)
      alert('Failed to update return status')
    }
  }

  const handleViewReturn = (returnData: DealerReturnData) => {
    setSelectedReturn(returnData)
    setShowViewModal(true)
  }

  const handlePrintReturn = (returnData: DealerReturnData) => {
    printDealerReturnInvoice(returnData)
  }

  const handleDownloadReturn = (returnData: DealerReturnData) => {
    downloadDealerReturnInvoice(returnData)
  }

  const getStatusColor = (status: DealerReturnData['status']) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'approved': return 'bg-green-100 text-green-800'
      case 'rejected': return 'bg-red-100 text-red-800'
      case 'completed': return 'bg-blue-100 text-blue-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: DealerReturnData['status']) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4" />
      case 'approved': return <CheckCircle className="w-4 h-4" />
      case 'rejected': return <XCircle className="w-4 h-4" />
      case 'completed': return <CheckCircle className="w-4 h-4" />
      default: return <Clock className="w-4 h-4" />
    }
  }

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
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
          <h1 className="text-2xl font-bold text-gray-900">Dealer Returns</h1>
          <p className="text-gray-600">Manage product returns to dealers</p>
        </div>
        <button
          onClick={loadReturns}
          className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Refresh
        </button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Returns</p>
              <p className="text-2xl font-bold text-gray-900">{returns.length}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <RotateCcw className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pending</p>
              <p className="text-2xl font-bold text-yellow-600">
                {returns.filter(r => r.status === 'pending').length}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 rounded-lg">
              <Clock className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Approved</p>
              <p className="text-2xl font-bold text-green-600">
                {returns.filter(r => r.status === 'approved').length}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <CheckCircle className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Value</p>
              <p className="text-2xl font-bold text-gray-900">
                ₹{returns.reduce((sum, r) => sum + r.totalValue, 0).toFixed(2)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <Download className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Returns List */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">Recent Returns</h3>
        </div>
        
        {returns.length === 0 ? (
          <div className="p-12 text-center">
            <RotateCcw className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No returns found</h3>
            <p className="text-gray-600">No dealer returns have been created yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Return #</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dealer</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Items</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {returns.map((returnData) => (
                  <tr key={returnData.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {returnData.returnNumber}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {returnData.dealerName}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {new Date(returnData.returnDate).toLocaleDateString()}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {returnData.items.length} items
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      ₹{returnData.totalValue.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(returnData.status)}`}>
                        {getStatusIcon(returnData.status)}
                        {returnData.status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleViewReturn(returnData)}
                          className="text-blue-600 hover:text-blue-900"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handlePrintReturn(returnData)}
                          className="text-green-600 hover:text-green-900"
                          title="Print Invoice"
                        >
                          <Printer className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDownloadReturn(returnData)}
                          className="text-purple-600 hover:text-purple-900"
                          title="Download Invoice"
                        >
                          <Download className="w-4 h-4" />
                        </button>
                        {returnData.status === 'pending' && (
                          <>
                            <button
                              onClick={() => handleStatusUpdate(returnData.id, 'approved')}
                              className="text-green-600 hover:text-green-900"
                              title="Approve Return"
                            >
                              <CheckCircle className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleStatusUpdate(returnData.id, 'rejected')}
                              className="text-red-600 hover:text-red-900"
                              title="Reject Return"
                            >
                              <XCircle className="w-4 h-4" />
                            </button>
                          </>
                        )}
                        {returnData.status === 'approved' && (
                          <button
                            onClick={() => handleStatusUpdate(returnData.id, 'completed')}
                            className="text-blue-600 hover:text-blue-900"
                            title="Mark as Completed"
                          >
                            <CheckCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* View Return Modal */}
      {showViewModal && selectedReturn && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-gray-900">Return Details</h2>
                  <p className="text-sm text-gray-600">Return #{selectedReturn.returnNumber}</p>
                </div>
                <button
                  onClick={() => setShowViewModal(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <XCircle className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Return Header */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Dealer</label>
                  <p className="text-gray-900 font-medium">{selectedReturn.dealerName}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Return Date</label>
                  <p className="text-gray-900">{new Date(selectedReturn.returnDate).toLocaleDateString()}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Status</label>
                  <span className={`inline-flex items-center gap-1 px-2 py-1 text-xs font-medium rounded-full ${getStatusColor(selectedReturn.status)}`}>
                    {getStatusIcon(selectedReturn.status)}
                    {selectedReturn.status}
                  </span>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Total Value</label>
                  <p className="text-gray-900 font-medium">₹{selectedReturn.totalValue.toFixed(2)}</p>
                </div>
              </div>

              {/* Items */}
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Return Items</h3>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Batch</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Qty</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rate</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Value</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reason</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {selectedReturn.items.map((item, index) => (
                        <tr key={index}>
                          <td className="px-4 py-3 text-sm text-gray-900">
                            <div>
                              <p className="font-medium">{item.productName}</p>
                              <p className="text-gray-500 text-xs">Expires: {new Date(item.expiryDate).toLocaleDateString()}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.batchNumber}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.quantity} {item.unit}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">₹{item.purchaseRate}</td>
                          <td className="px-4 py-3 text-sm font-medium text-gray-900">₹{item.returnValue.toFixed(2)}</td>
                          <td className="px-4 py-3 text-sm text-gray-900">{item.returnReason}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Notes */}
              {selectedReturn.notes && (
                <div>
                  <label className="block text-sm font-medium text-gray-500 mb-1">Notes</label>
                  <p className="text-gray-900">{selectedReturn.notes}</p>
                </div>
              )}

              <div className="pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowViewModal(false)}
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

export default DealerReturns
