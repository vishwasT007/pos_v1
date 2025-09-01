import { useState, useCallback, useMemo } from 'react'
import { 
  ReportFilters, 
  SalesReportData, 
  InventoryReportData, 
  FinancialReportData, 
  CustomerAnalyticsData 
} from '../types/reports.types'
import { 
  sampleSalesReportData, 
  sampleInventoryReportData, 
  sampleFinancialReportData, 
  sampleCustomerAnalyticsData,
  getDateRange 
} from '../data/sampleReports'
import { validateFilters } from '../utils/reportsHelpers'

interface UseReportsReturn {
  // State
  selectedCategory: string
  selectedReport: string | null
  filters: ReportFilters
  isLoading: boolean
  
  // Data
  salesData: SalesReportData | null
  inventoryData: InventoryReportData | null
  financialData: FinancialReportData | null
  customerData: CustomerAnalyticsData | null
  
  // Actions
  setSelectedCategory: (category: string) => void
  setSelectedReport: (report: string | null) => void
  updateFilters: (newFilters: Partial<ReportFilters>) => void
  resetFilters: () => void
  applyFilters: () => void
  exportReport: (format: 'pdf' | 'excel' | 'csv') => void
  refreshData: () => void
}

const useReports = (): UseReportsReturn => {
  // State
  const [selectedCategory, setSelectedCategory] = useState<string>('sales')
  const [selectedReport, setSelectedReport] = useState<string | null>(null)
  const [filters, setFilters] = useState<ReportFilters>({
    dateRange: getDateRange('thisMonth'),
    category: undefined,
    subcategory: undefined,
    dealerId: undefined,
    customerId: undefined,
    productId: undefined,
    paymentStatus: undefined,
    minAmount: undefined,
    maxAmount: undefined
  })
  const [isLoading, setIsLoading] = useState<boolean>(false)

  // Memoized data based on selected category
  const salesData = useMemo(() => {
    if (selectedCategory === 'sales') {
      return sampleSalesReportData
    }
    return null
  }, [selectedCategory])

  const inventoryData = useMemo(() => {
    if (selectedCategory === 'inventory') {
      return sampleInventoryReportData
    }
    return null
  }, [selectedCategory])

  const financialData = useMemo(() => {
    if (selectedCategory === 'financial') {
      return sampleFinancialReportData
    }
    return null
  }, [selectedCategory])

  const customerData = useMemo(() => {
    if (selectedCategory === 'customer') {
      return sampleCustomerAnalyticsData
    }
    return null
  }, [selectedCategory])

  // Actions
  const updateFilters = useCallback((newFilters: Partial<ReportFilters>) => {
    setFilters(prev => ({
      ...prev,
      ...newFilters
    }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      dateRange: getDateRange('thisMonth'),
      category: undefined,
      subcategory: undefined,
      dealerId: undefined,
      customerId: undefined,
      productId: undefined,
      paymentStatus: undefined,
      minAmount: undefined,
      maxAmount: undefined
    })
  }, [])

  const applyFilters = useCallback(async () => {
    if (!validateFilters(filters)) {
      console.error('Invalid filters')
      return
    }

    setIsLoading(true)
    try {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 500))
      
      // In a real app, this would fetch data from the API
      console.log('Applying filters:', filters)
      
      // Reset selected report when filters change
      setSelectedReport(null)
    } catch (error) {
      console.error('Error applying filters:', error)
    } finally {
      setIsLoading(false)
    }
  }, [filters])

  const exportReport = useCallback(async (format: 'pdf' | 'excel' | 'csv') => {
    if (!selectedReport) {
      console.error('No report selected for export')
      return
    }

    setIsLoading(true)
    try {
      // Simulate export delay
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      // In a real app, this would generate and download the report
      console.log(`Exporting ${selectedReport} as ${format}`)
      
      // Mock export success
      alert(`Report exported successfully as ${format.toUpperCase()}`)
    } catch (error) {
      console.error('Error exporting report:', error)
      alert('Error exporting report. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }, [selectedReport])

  const refreshData = useCallback(async () => {
    setIsLoading(true)
    try {
      // Simulate refresh delay
      await new Promise(resolve => setTimeout(resolve, 800))
      
      // In a real app, this would refresh all data
      console.log('Refreshing report data...')
    } catch (error) {
      console.error('Error refreshing data:', error)
    } finally {
      setIsLoading(false)
    }
  }, [])

  return {
    // State
    selectedCategory,
    selectedReport,
    filters,
    isLoading,
    
    // Data
    salesData,
    inventoryData,
    financialData,
    customerData,
    
    // Actions
    setSelectedCategory,
    setSelectedReport,
    updateFilters,
    resetFilters,
    applyFilters,
    exportReport,
    refreshData
  }
}

export default useReports
