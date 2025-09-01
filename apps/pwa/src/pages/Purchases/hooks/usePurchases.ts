import { useState, useMemo, useCallback } from 'react'
import { Purchase, PurchaseFormData, PurchaseFilters, PaginationInfo, ViewMode } from '../types/purchase.types'
import { samplePurchases, calculatePurchaseTotals } from '../data/samplePurchases'
import { filterPurchases, calculatePurchaseStats, paginatePurchases } from '../utils/purchaseHelpers'

const usePurchases = () => {
  // State
  const [purchases, setPurchases] = useState<Purchase[]>(() => calculatePurchaseTotals(samplePurchases))
  const [filters, setFilters] = useState<PurchaseFilters>({
    search: '',
    status: undefined,
    dealerId: undefined,
    dateFrom: undefined,
    dateTo: undefined,
    sortBy: 'purchaseDate',
    sortOrder: 'desc'
  })
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(25)
  const [isLoading, setIsLoading] = useState(false)

  // Memoized values
  const filteredPurchases = useMemo(() => filterPurchases(purchases, filters), [purchases, filters])

  const stats = useMemo(() => calculatePurchaseStats(purchases), [purchases])

  const pagination: PaginationInfo = useMemo(() => {
    const totalItems = filteredPurchases.length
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
  }, [filteredPurchases.length, currentPage, itemsPerPage])

  const currentPagePurchases = useMemo(() =>
    paginatePurchases(filteredPurchases, currentPage, itemsPerPage),
    [filteredPurchases, currentPage, itemsPerPage]
  )

  // Actions
  const addPurchase = useCallback(async (formData: PurchaseFormData) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))

    const newPurchase: Purchase = {
      id: `purchase-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      purchaseNumber: `PO-${new Date().getFullYear()}-${String(Date.now()).slice(-4)}`,
      dealerId: formData.dealerId,
      dealerName: formData.dealerName,
      dealerGstin: formData.dealerGstin,
      purchaseDate: formData.purchaseDate,
      expectedDeliveryDate: formData.expectedDeliveryDate,
      items: formData.items.map(item => ({
        id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        productId: item.productId,
        productName: item.productName,
        hsnCode: item.hsnCode,
        batchNumber: item.batchNumber,
        quantity: item.quantity,
        unit: item.unit,
        costPrice: item.costPrice,
        gstRate: item.gstRate,
        totalPrice: item.quantity * item.costPrice * (1 + item.gstRate / 100),
        receivedQuantity: 0,
        pendingQuantity: item.quantity
      })),
      subtotal: 0, // Will be calculated by calculatePurchaseTotals
      gstAmount: 0, // Will be calculated by calculatePurchaseTotals
      transportationCost: formData.transportationCost,
      totalAmount: 0, // Will be calculated by calculatePurchaseTotals
      payments: [],
      totalPaid: 0,
      outstandingAmount: 0, // Will be calculated by calculatePurchaseTotals
      advanceAmount: 0, // Will be calculated by calculatePurchaseTotals
      status: 'pending',
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setPurchases(prev => calculatePurchaseTotals([newPurchase, ...prev]))
    setCurrentPage(1)
    setIsLoading(false)
  }, [])

  const updatePurchase = useCallback(async (id: string, formData: PurchaseFormData) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))

    setPurchases(prev => calculatePurchaseTotals(prev.map(purchase =>
      purchase.id === id
        ? {
            ...purchase,
            dealerId: formData.dealerId,
            dealerName: formData.dealerName,
            dealerGstin: formData.dealerGstin,
            purchaseDate: formData.purchaseDate,
            expectedDeliveryDate: formData.expectedDeliveryDate,
            items: formData.items.map(item => ({
              id: `item-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
              productId: item.productId,
              productName: item.productName,
              hsnCode: item.hsnCode,
              batchNumber: item.batchNumber,
              quantity: item.quantity,
              unit: item.unit,
              costPrice: item.costPrice,
              gstRate: item.gstRate,
              totalPrice: item.quantity * item.costPrice * (1 + item.gstRate / 100),
              receivedQuantity: 0,
              pendingQuantity: item.quantity
            })),
            transportationCost: formData.transportationCost,
            updatedAt: new Date().toISOString()
          }
        : purchase
    )))
    setIsLoading(false)
  }, [])

  const deletePurchase = useCallback(async (id: string) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))
    setPurchases(prev => prev.filter(purchase => purchase.id !== id))
    setIsLoading(false)
  }, [])

  const updatePurchaseStatus = useCallback(async (id: string, status: string) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))

    setPurchases(prev => prev.map(purchase =>
      purchase.id === id
        ? { ...purchase, status: status as any, updatedAt: new Date().toISOString() }
        : purchase
    ))
    setIsLoading(false)
  }, [])

  const updatePaymentStatus = useCallback(async (id: string, amountPaid: number, paymentMode: string) => {
    setIsLoading(true)
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 500))

    setPurchases(prev => calculatePurchaseTotals(prev.map(purchase =>
      purchase.id === id
        ? { 
            ...purchase, 
            payments: [
              ...purchase.payments,
              {
                id: `payment-${Date.now()}`,
                purchaseId: id,
                amount: amountPaid,
                paymentMode: paymentMode as any,
                paymentDate: new Date().toISOString(),
                isAdvance: false,
                createdAt: new Date().toISOString()
              }
            ],
            updatedAt: new Date().toISOString() 
          }
        : purchase
    )))
    setIsLoading(false)
  }, [])

  const updateFilters = useCallback((newFilters: Partial<PurchaseFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setCurrentPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      status: undefined,
      dealerId: undefined,
      dateFrom: undefined,
      dateTo: undefined,
      sortBy: 'purchaseDate',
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

  const updateItemsPerPage = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage)
    setCurrentPage(1)
  }, [])

  return {
    // State
    purchases: currentPagePurchases,
    allPurchases: purchases,
    filters,
    viewMode,
    pagination,
    stats,
    isLoading,

    // Actions
    addPurchase,
    updatePurchase,
    deletePurchase,
    updatePurchaseStatus,
    updatePaymentStatus,
    updateFilters,
    resetFilters,
    updateViewMode,
    updatePage,
    updateItemsPerPage
  }
}

export default usePurchases
