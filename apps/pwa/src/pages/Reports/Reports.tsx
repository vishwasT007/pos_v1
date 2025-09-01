import React from 'react'
import { BarChart3, RefreshCw, Download, FileText, FileSpreadsheet, FileText as FileCsv } from 'lucide-react'
import useReports from './hooks/useReports'
import ReportCategorySelector from './components/ReportCategorySelector'
import ReportFilters from './components/ReportFilters'
import SalesReport from './components/SalesReport'
import InventoryReport from './components/InventoryReport'
import FinancialReport from './components/FinancialReport'
import CustomerAnalytics from './components/CustomerAnalytics'
import GSTReports from './components/GSTReports'

const Reports: React.FC = () => {
  const {
    selectedCategory,
    filters,
    isLoading,
    salesData,
    inventoryData,
    financialData,
    customerData,
    setSelectedCategory,
    updateFilters,
    resetFilters,
    applyFilters,
    exportReport,
    refreshData
  } = useReports()

  const renderReportContent = () => {
    if (!selectedCategory) {
      return (
        <div className="text-center py-12">
          <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Select a Report Category</h3>
          <p className="text-gray-600">Choose a category above to view detailed reports and analytics</p>
        </div>
      )
    }

    switch (selectedCategory) {
      case 'sales':
        return salesData ? (
          <SalesReport data={salesData} onExport={exportReport} />
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading sales report...</p>
          </div>
        )
      
      case 'inventory':
        return inventoryData ? (
          <InventoryReport data={inventoryData} onExport={exportReport} />
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading inventory report...</p>
          </div>
        )
      
      case 'financial':
        return financialData ? (
          <FinancialReport data={financialData} onExport={exportReport} />
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading financial report...</p>
          </div>
        )
      
      case 'customer':
        return customerData ? (
          <CustomerAnalytics data={customerData} onExport={exportReport} />
        ) : (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-gray-200 border-t-green-600 rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-gray-600">Loading customer analytics...</p>
          </div>
        )

      case 'gst':
        return <GSTReports onExport={(type, format) => exportReport(format as any)} />
      
      default:
        return (
          <div className="text-center py-12">
            <BarChart3 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Report Not Available</h3>
            <p className="text-gray-600">The selected report category is not available</p>
          </div>
        )
    }
  }

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <BarChart3 className="w-8 h-8 text-yellow-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600">Comprehensive insights into your business performance</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={refreshData}
            disabled={isLoading}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 transition-colors"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          
          <div className="relative group">
            <button className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
            
            {/* Export Dropdown */}
            <div className="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-10">
              <div className="py-2">
                <button
                  onClick={() => exportReport('pdf')}
                  className="w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-gray-50 transition-colors"
                >
                  <FileText className="w-4 h-4 text-red-600" />
                  <span>Export as PDF</span>
                </button>
                <button
                  onClick={() => exportReport('excel')}
                  className="w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-gray-50 transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 text-green-600" />
                  <span>Export as Excel</span>
                </button>
                <button
                  onClick={() => exportReport('csv')}
                  className="w-full flex items-center gap-3 px-4 py-2 text-left hover:bg-gray-50 transition-colors"
                >
                  <FileCsv className="w-4 h-4 text-blue-600" />
                  <span>Export as CSV</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Selector */}
      <ReportCategorySelector
        selectedCategory={selectedCategory}
        onSelectCategory={setSelectedCategory}
      />

      {/* Report Filters */}
      {selectedCategory && selectedCategory !== 'gst' && (
        <ReportFilters
          filters={filters}
          onUpdateFilters={updateFilters}
          onResetFilters={resetFilters}
          onApplyFilters={applyFilters}
          isLoading={isLoading}
        />
      )}

      {/* Report Content */}
      <div className="bg-gray-50 rounded-lg p-6">
        {renderReportContent()}
      </div>

      {/* Quick Actions Footer */}
      {selectedCategory && (
        <div className="mt-6 bg-white rounded-lg border border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              <span className="font-medium">Current Report:</span> {selectedCategory.charAt(0).toUpperCase() + selectedCategory.slice(1)} Reports
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => exportReport('pdf')}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition-colors"
              >
                <FileText className="w-4 h-4" />
                PDF
              </button>
              <button
                onClick={() => exportReport('excel')}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Excel
              </button>
              <button
                onClick={() => exportReport('csv')}
                className="flex items-center gap-2 px-3 py-2 text-sm bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition-colors"
              >
                <FileCsv className="w-4 h-4" />
                CSV
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Reports
