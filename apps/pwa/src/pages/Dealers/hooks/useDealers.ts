import { useState, useMemo, useCallback } from 'react'
import { Dealer, DealerFormData, DealerFilters, PaginationInfo, ViewMode } from '../types/dealer.types'
import { sampleDealers, calculateDealerStats } from '../data/sampleDealers'
import { filterDealers, paginateDealers } from '../utils/dealerHelpers'

const useDealers = () => {
  // State
  const [dealers, setDealers] = useState<Dealer[]>(sampleDealers)
  const [filters, setFilters] = useState<DealerFilters>({
    search: '',
    city: undefined,
    state: undefined,
    isActive: undefined,
    sortBy: 'name',
    sortOrder: 'asc'
  })
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage] = useState(25)

  // Memoized values
  const filteredDealers = useMemo(() => filterDealers(dealers, filters), [dealers, filters])
  
  const stats = useMemo(() => calculateDealerStats(), [])
  
  const pagination: PaginationInfo = useMemo(() => {
    const totalItems = filteredDealers.length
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
  }, [filteredDealers.length, currentPage, itemsPerPage])

  const currentPageDealers = useMemo(() => 
    paginateDealers(filteredDealers, currentPage, itemsPerPage), 
    [filteredDealers, currentPage, itemsPerPage]
  )

  // Actions
  const addDealer = useCallback((formData: DealerFormData) => {
    const newDealer: Dealer = {
      id: `dealer-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      name: formData.name,
      companyName: formData.companyName,
      gstin: formData.gstin,
      phone: formData.phone,
      email: formData.email,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
      contactPerson: formData.contactPerson,
      creditLimit: formData.creditLimit,
      paymentTerms: formData.paymentTerms,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }

    setDealers(prev => [newDealer, ...prev])
    setCurrentPage(1)
  }, [])

  const updateDealer = useCallback((id: string, formData: DealerFormData) => {
    setDealers(prev => prev.map(dealer =>
      dealer.id === id
        ? {
            ...dealer,
            name: formData.name,
            companyName: formData.companyName,
            gstin: formData.gstin,
            phone: formData.phone,
            email: formData.email,
            address: formData.address,
            city: formData.city,
            state: formData.state,
            pincode: formData.pincode,
            contactPerson: formData.contactPerson,
            creditLimit: formData.creditLimit,
            paymentTerms: formData.paymentTerms,
            updatedAt: new Date().toISOString()
          }
        : dealer
    ))
  }, [])

  const deleteDealer = useCallback((id: string) => {
    setDealers(prev => prev.filter(dealer => dealer.id !== id))
  }, [])

  const toggleDealerStatus = useCallback((id: string) => {
    setDealers(prev => prev.map(dealer =>
      dealer.id === id
        ? { ...dealer, isActive: !dealer.isActive, updatedAt: new Date().toISOString() }
        : dealer
    ))
  }, [])

  const updateOutstandingBalance = useCallback((id: string, amount: number) => {
    setDealers(prev => prev.map(dealer =>
      dealer.id === id
        ? { ...dealer, outstandingBalance: amount, updatedAt: new Date().toISOString() }
        : dealer
    ))
  }, [])

  const updateFilters = useCallback((newFilters: Partial<DealerFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setCurrentPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      city: undefined,
      state: undefined,
      isActive: undefined,
      sortBy: 'name',
      sortOrder: 'asc'
    })
    setCurrentPage(1)
  }, [])

  const updateViewMode = useCallback((mode: ViewMode) => {
    setViewMode(mode)
  }, [])

  const updatePage = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])



  const initialFormData: DealerFormData = {
    name: '',
    companyName: '',
    gstin: '',
    phone: '',
    email: '',
    address: '',
    city: 'Mumbai',
    state: 'Maharashtra',
    pincode: '',
    contactPerson: '',
    creditLimit: 50000,
    paymentTerms: 30
  }

  return {
    dealers,
    filteredDealers,
    currentPageDealers,
    isLoading: false,
    filters,
    stats,
    pagination,
    viewMode,
    updateFilters,
    resetFilters,
    updateViewMode,
    updatePage,

    addDealer,
    updateDealer,
    deleteDealer,
    toggleDealerStatus,
    updateOutstandingBalance,
    initialFormData
  }
}

export default useDealers
