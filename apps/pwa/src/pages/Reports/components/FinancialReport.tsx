import React from 'react'
import { DollarSign, TrendingUp, TrendingDown, AlertTriangle, Download, BarChart3, Building2 } from 'lucide-react'
import { FinancialReportData } from '../types/reports.types'
import { formatCurrency, formatPercentage, formatDate } from '../utils/reportsHelpers'

interface FinancialReportProps {
  data: FinancialReportData
  onExport: (format: 'pdf' | 'excel' | 'csv') => void
}

const FinancialReport: React.FC<FinancialReportProps> = ({ data, onExport }) => {
  const handleExport = (format: 'pdf' | 'excel' | 'csv') => {
    onExport(format)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Financial Report</h2>
          <p className="text-gray-600">Comprehensive analysis of financial performance and profitability</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => handleExport('pdf')}
            className="flex items-center gap-2 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            PDF
          </button>
          <button
            onClick={() => handleExport('excel')}
            className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            Excel
          </button>
          <button
            onClick={() => handleExport('csv')}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <Download className="w-4 h-4" />
            CSV
          </button>
        </div>
      </div>

      {/* Key Financial Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.totalRevenue)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <TrendingUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-gray-900">{formatCurrency(data.totalExpenses)}</p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <TrendingDown className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Gross Profit</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(data.grossProfit)}</p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Net Profit</p>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(data.netProfit)}</p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Profitability Summary */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Profitability Summary</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Profit Margin</p>
            <p className="text-2xl font-bold text-green-600">{formatPercentage(data.profitMargin)}</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Revenue Growth</p>
            <p className="text-xl font-bold text-blue-600">+15.2%</p>
          </div>
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 mb-1">Expense Ratio</p>
            <p className="text-xl font-bold text-gray-900">69.8%</p>
          </div>
        </div>
      </div>

      {/* Cash Flow */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Recent Cash Flow</h3>
        <div className="space-y-4">
          {data.cashFlow.map((flow, index) => (
            <div key={index} className={`flex items-center justify-between p-4 rounded-lg ${
              flow.type === 'inflow' ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
            }`}>
              <div className="flex items-center gap-4">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  flow.type === 'inflow' ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'
                }`}>
                  {flow.type === 'inflow' ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{flow.description}</p>
                  <p className="text-sm text-gray-600">{flow.category}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium text-gray-900">{formatDate(flow.date)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Amount</p>
                    <p className={`font-medium ${
                      flow.type === 'inflow' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {flow.type === 'inflow' ? '+' : '-'}{formatCurrency(flow.amount)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Outstanding Dues */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <AlertTriangle className="w-5 h-5 text-orange-600" />
          Outstanding Dues
        </h3>
        <div className="space-y-4">
          {data.outstandingDues.map((due, index) => (
            <div key={due.customerId} className="flex items-center justify-between p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{due.customerName}</p>
                  <p className="text-sm text-gray-600">Last Payment: {formatDate(due.lastPayment)}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Amount Due</p>
                    <p className="font-medium text-orange-600">{formatCurrency(due.amount)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Days Overdue</p>
                    <p className="font-medium text-red-600">{due.daysOverdue}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Dealer Payments */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-blue-600" />
          Dealer Payment Summary
        </h3>
        <div className="space-y-4">
          {data.dealerPayments.map((dealer, index) => (
            <div key={dealer.dealerId} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center gap-4">
                <div className="w-8 h-8 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center font-medium">
                  {index + 1}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{dealer.dealerName}</p>
                  <p className="text-sm text-gray-600">Last Payment: {formatDate(dealer.lastPayment)}</p>
                </div>
              </div>
              <div className="text-right">
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Total Purchases</p>
                    <p className="font-medium text-gray-900">{formatCurrency(dealer.totalPurchases)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Total Paid</p>
                    <p className="font-medium text-green-600">{formatCurrency(dealer.totalPaid)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Outstanding</p>
                    <p className="font-medium text-red-600">{formatCurrency(dealer.outstandingAmount)}</p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Monthly Profitability */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h3 className="text-lg font-medium text-gray-900 mb-4">Monthly Profitability Trends</h3>
        <div className="space-y-4">
          {data.monthlyProfitability.map((month) => (
            <div key={month.month} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
              <span className="font-medium text-gray-900">{month.month}</span>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Revenue</p>
                  <p className="font-medium text-gray-900">{formatCurrency(month.revenue)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Expenses</p>
                  <p className="font-medium text-gray-900">{formatCurrency(month.expenses)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Profit</p>
                  <p className={`font-medium ${month.profit >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(month.profit)}
                  </p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Margin</p>
                  <p className="font-medium text-gray-900">{formatPercentage(month.margin)}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Financial Chart Placeholder */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-medium text-gray-900">Financial Trends</h3>
          <BarChart3 className="w-5 h-5 text-gray-400" />
        </div>
        <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <BarChart3 className="w-12 h-12 mx-auto mb-2 text-gray-300" />
            <p>Chart visualization will be implemented here</p>
            <p className="text-sm">Revenue, expenses, profit trends, and cash flow patterns</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FinancialReport
