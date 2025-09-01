import React from 'react'
import { Dealer, DealerFinancials, DealerTransaction } from '../types/dealer.types'
import { 
  formatCurrency, 
  formatDate, 
  getBalanceStatus, 
  getBalanceStatusColor, 
  getBalanceStatusText 
} from '../utils/dealerHelpers'
import { Building2, Phone, Mail, MapPin, Edit, Trash2, DollarSign, TrendingUp } from 'lucide-react'

interface DealerCardProps {
  dealer: Dealer
  financials?: DealerFinancials
  transactions?: DealerTransaction[]
  onEdit: (dealer: Dealer) => void
  onDelete: (dealerId: string) => void
  onViewTransactions?: (dealerId: string) => void
  onMakePayment?: (dealerId: string) => void
}

const DealerCard: React.FC<DealerCardProps> = ({
  dealer,
  financials,
  transactions = [],
  onEdit,
  onDelete,
  onViewTransactions,
  onMakePayment
}) => {
  const balanceStatus = financials ? getBalanceStatus(financials.netBalance) : 'square'
  const balanceStatusColor = getBalanceStatusColor(balanceStatus)
  const balanceStatusText = getBalanceStatusText(balanceStatus)

  // Calculate recent transaction summary
  const recentTransactions = transactions.slice(0, 3)
  const totalTransactions = transactions.length

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-1">
            {dealer.name}
          </h3>
          {dealer.companyName && (
            <p className="text-sm text-gray-600 mb-1">
              {dealer.companyName}
            </p>
          )}
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Building2 className="h-4 w-4" />
            <span>GST: {dealer.gstin}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 text-xs font-medium rounded-full ${balanceStatusColor}`}>
            {balanceStatusText}
          </span>
          {dealer.isActive ? (
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-green-100 text-green-800">
              Active
            </span>
          ) : (
            <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-800">
              Inactive
            </span>
          )}
        </div>
      </div>

      {/* Contact Information */}
      <div className="space-y-2 mb-4">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Phone className="h-4 w-4" />
          <span>{dealer.phone}</span>
        </div>
        {dealer.email && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Mail className="h-4 w-4" />
            <span>{dealer.email}</span>
          </div>
        )}
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <MapPin className="h-4 w-4" />
          <span>{dealer.city}, {dealer.state} - {dealer.pincode}</span>
        </div>
        {dealer.contactPerson && (
          <div className="text-sm text-gray-600">
            Contact: {dealer.contactPerson}
          </div>
        )}
      </div>

      {/* Financial Summary */}
      {financials && (
        <div className="bg-gray-50 p-4 rounded-lg mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            Financial Summary
          </h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-500">Outstanding</p>
              <p className="font-semibold text-red-600">
                {formatCurrency(financials.outstandingAmount)}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Advance</p>
              <p className="font-semibold text-green-600">
                {formatCurrency(financials.advanceAmount)}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Net Balance</p>
              <p className={`font-semibold ${
                financials.netBalance > 0 ? 'text-green-600' : 
                financials.netBalance < 0 ? 'text-red-600' : 'text-gray-600'
              }`}>
                {formatCurrency(Math.abs(financials.netBalance))}
                {financials.netBalance > 0 ? ' (Credit)' : 
                 financials.netBalance < 0 ? ' (Debit)' : ''}
              </p>
            </div>
            <div>
              <p className="text-gray-500">Credit Limit</p>
              <p className="font-semibold text-gray-900">
                {formatCurrency(dealer.creditLimit)}
              </p>
            </div>
          </div>
          <div className="mt-3 text-xs text-gray-500">
            Payment Terms: {dealer.paymentTerms} days
          </div>
        </div>
      )}

      {/* Recent Transactions */}
      {transactions.length > 0 && (
        <div className="mb-4">
          <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <TrendingUp className="h-4 w-4" />
            Recent Transactions
          </h4>
          <div className="space-y-2">
            {recentTransactions.map((transaction) => (
              <div key={transaction.id} className="bg-white border border-gray-200 rounded p-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-gray-700">
                    {transaction.transactionType.replace('_', ' ').toUpperCase()}
                  </span>
                  <span className="text-gray-500">
                    {formatDate(transaction.transactionDate)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-xs text-gray-500 mt-1">
                  <span>{transaction.description}</span>
                  <span className={`font-semibold ${
                    transaction.transactionType.includes('payment') ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.transactionType.includes('payment') ? '+' : '-'}
                    {formatCurrency(transaction.amount)}
                  </span>
                </div>
              </div>
            ))}
            {totalTransactions > 3 && (
              <p className="text-xs text-gray-500 text-center">
                +{totalTransactions - 3} more transactions
              </p>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2 pt-4 border-t border-gray-200">
        <button
          onClick={() => onViewTransactions?.(dealer.id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-blue-700 bg-blue-100 hover:bg-blue-200 rounded-lg transition-colors"
        >
          <TrendingUp className="h-4 w-4" />
          Transactions
        </button>
        {financials && financials.outstandingAmount > 0 && (
          <button
            onClick={() => onMakePayment?.(dealer.id)}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-green-700 bg-green-100 hover:bg-green-200 rounded-lg transition-colors"
          >
            <DollarSign className="h-4 w-4" />
            Make Payment
          </button>
        )}
        <button
          onClick={() => onEdit(dealer)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-yellow-700 bg-yellow-100 hover:bg-yellow-200 rounded-lg transition-colors"
        >
          <Edit className="h-4 w-4" />
          Edit
        </button>
        <button
          onClick={() => onDelete(dealer.id)}
          className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-700 bg-red-100 hover:bg-red-200 rounded-lg transition-colors"
        >
          <Trash2 className="h-4 w-4" />
          Delete
        </button>
      </div>
    </div>
  )
}

export default DealerCard
