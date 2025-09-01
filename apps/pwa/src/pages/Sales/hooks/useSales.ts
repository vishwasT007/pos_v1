import { useState, useMemo, useCallback } from 'react'
import { Sale, SaleFormData, SaleFilters, PaginationInfo, ViewMode, PaymentStatus } from '../types/sales.types'
import { sampleSales, calculateSaleTotals } from '../data/sampleSales'
import { filterSales, calculateSaleStats, paginateSales } from '../utils/salesHelpers'

const useSales = () => {
  // State
  const [sales, setSales] = useState<Sale[]>(() => calculateSaleTotals(sampleSales))
  const [filters, setFilters] = useState<SaleFilters>({
    searchTerm: '',
    selectedCustomerType: 'all',
    selectedBillType: 'all',
    selectedPaymentStatus: 'all',
    selectedPaymentMethod: 'all',
    dateFrom: '',
    dateTo: '',
    sortBy: 'saleDate',
    sortOrder: 'desc'
  })
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(25)

  // Memoized values
  const filteredSales = useMemo(() => filterSales(sales, filters), [sales, filters])
  
  const stats = useMemo(() => calculateSaleStats(sales), [sales])
  
  const pagination: PaginationInfo = useMemo(() => {
    const totalItems = filteredSales.length
    const totalPages = Math.ceil(totalItems / itemsPerPage)
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = Math.min(startIndex + itemsPerPage, totalItems)
    
    return {
      currentPage,
      totalPages,
      itemsPerPage,
      totalItems,
      startIndex,
      endIndex
    }
  }, [filteredSales.length, currentPage, itemsPerPage])

  const currentPageSales = useMemo(() => 
    paginateSales(filteredSales, currentPage, itemsPerPage), 
    [filteredSales, currentPage, itemsPerPage]
  )

  // Actions
  const addSale = useCallback((formData: SaleFormData) => {
    const newSale: Sale = {
      id: `sale-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      invoiceNumber: `INV-${new Date().getFullYear()}-${String(sales.length + 1).padStart(3, '0')}`,
      customerId: formData.customerId,
      customerName: formData.customerName,
      customerPhone: formData.customerPhone,
      customerType: formData.customerType,
      billType: formData.billType,
      items: formData.items.map(item => ({
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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
        gstRate: item.gstRate,
        cgstAmount: item.gstRate <= 18 ? ((item.sellingPrice * item.quantity * (1 - item.discount / 100)) * item.gstRate / 100) / 2 : 0,
        sgstAmount: item.gstRate <= 18 ? ((item.sellingPrice * item.quantity * (1 - item.discount / 100)) * item.gstRate / 100) / 2 : 0,
        igstAmount: item.gstRate > 18 ? (item.sellingPrice * item.quantity * (1 - item.discount / 100)) * item.gstRate / 100 : 0,
        totalAmount: (item.sellingPrice * item.quantity * (1 - item.discount / 100)) * (1 + item.gstRate / 100)
      })),
      subtotal: formData.items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0),
      totalDiscount: formData.items.reduce((sum, item) => sum + ((item.discount / 100) * (item.sellingPrice * item.quantity)), 0),
      totalGST: formData.items.reduce((sum, item) => {
        const taxableAmount = (item.sellingPrice * item.quantity) * (1 - item.discount / 100)
        return sum + (taxableAmount * item.gstRate / 100)
      }, 0),
      totalCGST: formData.items.reduce((sum, item) => {
        if (item.gstRate <= 18) {
          const taxableAmount = (item.sellingPrice * item.quantity) * (1 - item.discount / 100)
          return sum + (taxableAmount * item.gstRate / 100) / 2
        }
        return sum
      }, 0),
      totalSGST: formData.items.reduce((sum, item) => {
        if (item.gstRate <= 18) {
          const taxableAmount = (item.sellingPrice * item.quantity) * (1 - item.discount / 100)
          return sum + (taxableAmount * item.gstRate / 100) / 2
        }
        return sum
      }, 0),
      totalIGST: formData.items.reduce((sum, item) => {
        if (item.gstRate > 18) {
          const taxableAmount = (item.sellingPrice * item.quantity) * (1 - item.discount / 100)
          return sum + (taxableAmount * item.gstRate / 100)
        }
        return sum
      }, 0),
      grandTotal: 0, // Will be calculated below
      paymentMethod: formData.paymentMethod,
      paymentStatus: formData.paymentStatus,
      paidAmount: formData.paidAmount,
      dueAmount: 0, // Will be calculated below
      saleDate: new Date().toISOString().split('T')[0],
      dueDate: formData.dueDate || undefined,
      notes: formData.notes,
      createdBy: 'admin',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    // Calculate totals
    const subtotal = newSale.items.reduce((sum, item) => sum + (item.sellingPrice * item.quantity), 0)
    const totalDiscount = newSale.items.reduce((sum, item) => sum + ((item.discount / 100) * (item.sellingPrice * item.quantity)), 0)
    const totalGST = newSale.items.reduce((sum, item) => {
      const taxableAmount = (item.sellingPrice * item.quantity) * (1 - item.discount / 100)
      return sum + (taxableAmount * item.gstRate / 100)
    }, 0)
    
    newSale.subtotal = subtotal
    newSale.totalDiscount = totalDiscount
    newSale.totalGST = totalGST
    newSale.grandTotal = subtotal - totalDiscount + totalGST
    newSale.dueAmount = newSale.paymentStatus === 'Completed' ? 0 : newSale.grandTotal

    setSales(prev => [newSale, ...prev])
    setCurrentPage(1)
  }, [sales.length])

  const updateSale = useCallback((id: string, formData: SaleFormData) => {
    setSales(prev => prev.map(sale =>
      sale.id === id
        ? {
            ...sale,
            customerId: formData.customerId,
            customerName: formData.customerName,
            customerPhone: formData.customerPhone,
            customerType: formData.customerType,
            billType: formData.billType,
            items: formData.items.map(item => ({
              id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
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
              gstRate: item.gstRate,
              cgstAmount: item.gstRate <= 18 ? ((item.sellingPrice * item.quantity * (1 - item.discount / 100)) * item.gstRate / 100) / 2 : 0,
              sgstAmount: item.gstRate <= 18 ? ((item.sellingPrice * item.quantity * (1 - item.discount / 100)) * item.gstRate / 100) / 2 : 0,
              igstAmount: item.gstRate > 18 ? (item.sellingPrice * item.quantity * (1 - item.discount / 100)) * item.gstRate / 100 : 0,
              totalAmount: (item.sellingPrice * item.quantity * (1 - item.discount / 100)) * (1 + item.gstRate / 100)
            })),
            paymentMethod: formData.paymentMethod,
            paymentStatus: formData.paymentStatus,
            paidAmount: formData.paidAmount,
            dueDate: formData.dueDate || undefined,
            notes: formData.notes,
            updatedAt: new Date().toISOString()
          }
        : sale
    ))
  }, [])

  const deleteSale = useCallback((id: string) => {
    setSales(prev => prev.filter(sale => sale.id !== id))
  }, [])

  const updatePaymentStatus = useCallback((id: string, paymentStatus: PaymentStatus) => {
    setSales(prev => prev.map(sale =>
      sale.id === id
        ? {
            ...sale,
            paymentStatus,
            updatedAt: new Date().toISOString()
          }
        : sale
    ))
  }, [])

  const updateFilters = useCallback((newFilters: Partial<SaleFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setCurrentPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      searchTerm: '',
      selectedCustomerType: 'all',
      selectedBillType: 'all',
      selectedPaymentStatus: 'all',
      selectedPaymentMethod: 'all',
      dateFrom: '',
      dateTo: '',
      sortBy: 'saleDate',
      sortOrder: 'desc'
    })
    setCurrentPage(1)
  }, [])

  const updateViewMode = useCallback((mode: ViewMode) => {
    setViewMode(mode)
  }, [])

  const updatePage = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])



  const initialFormData: SaleFormData = {
    customerId: '',
    customerName: '',
    customerPhone: '',
    customerType: 'Retail',
    billType: 'Kachha',
    items: [],
    paymentMethod: 'Cash',
    paymentStatus: 'Pending',
    paidAmount: 0,
    dueDate: '',
    notes: ''
  }

  return {
    sales,
    filteredSales,
    currentPageSales,
    isLoading: false,
    filters,
    stats,
    pagination,
    viewMode,
    updateFilters,
    resetFilters,
    updateViewMode,
    updatePage,

    addSale,
    updateSale,
    deleteSale,
    updatePaymentStatus,
    initialFormData
  }
}

export default useSales
