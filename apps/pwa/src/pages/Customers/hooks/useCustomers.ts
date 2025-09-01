import { useState, useEffect, useCallback, useMemo } from 'react'
import { Customer, CustomerFormData, CustomerFilters, PaginationInfo, ViewMode } from '../types/customer.types'
import { getAllCustomersWithCompatibility } from '../data/sampleCustomers'
import { getAllCustomers, addCustomer as persistCustomer, updateCustomer as persistUpdateCustomer } from '../utils/customerStorage'
import { filterCustomers, calculateCustomerStats, validateCustomerData } from '../utils/customerHelpers'

const initialFilters: CustomerFilters = {
  search: '',
  city: '',
  state: '',
  customerType: undefined,
  isActive: undefined,
  sortBy: 'name',
  sortOrder: 'asc',
  // Backward compatibility properties
  searchTerm: '',
  selectedType: 'all',
  selectedDistrict: 'all',
  selectedState: 'all',
  hasOutstanding: false
}

const initialFormData: CustomerFormData = {
  name: '',
  phone: '',
  email: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
  gstin: '',
  customerType: 'farmer',
  creditLimit: 10000,
  paymentTerms: 30,
  village: '',
  district: '',
  gstNumber: '',
  isActive: true
}

export const useCustomers = () => {
  const [customers, setCustomers] = useState<Customer[]>([])
  const [filteredCustomers, setFilteredCustomers] = useState<Customer[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [filters, setFilters] = useState<CustomerFilters>(initialFilters)
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(12)

  // Load customers on mount
  useEffect(() => {
    (async () => {
      setIsLoading(true)
      try {
        const stored = await getAllCustomers()
        if (stored.length) {
          setCustomers(stored)
        } else {
          // Enrich sample customers with backward-compatible fields
          const enriched = getAllCustomersWithCompatibility()
          setCustomers(enriched as any)
        }
      } finally {
        setIsLoading(false)
      }
    })()
  }, [])

  // Filter customers when filters change
  useEffect(() => {
    const filtered = filterCustomers(customers, filters)
    setFilteredCustomers(filtered)
    setCurrentPage(1) // Reset to first page when filters change
  }, [customers, filters])

  // Deprecated: loadSampleCustomers not used

  // Calculate pagination info
  const pagination: PaginationInfo = useMemo(() => {
    const totalItems = filteredCustomers.length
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
  }, [filteredCustomers.length, currentPage, itemsPerPage])

  // Get current page customers
  const currentPageCustomers = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage
    const endIndex = startIndex + itemsPerPage
    return filteredCustomers.slice(startIndex, endIndex)
  }, [filteredCustomers, currentPage, itemsPerPage])

  // Calculate stats
  const stats = useMemo(() => {
    return calculateCustomerStats(customers)
  }, [customers])

  // Update filters
  const updateFilters = useCallback((newFilters: CustomerFilters) => {
    setFilters(newFilters)
  }, [])

  // Reset filters
  const resetFilters = useCallback(() => {
    setFilters(initialFilters)
  }, [])

  // Update view mode
  const updateViewMode = useCallback((mode: ViewMode) => {
    setViewMode(mode)
  }, [])

  // Update page
  const updatePage = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  // Update items per page
  const updateItemsPerPage = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage)
    setCurrentPage(1)
  }, [])

  // Add customer
  const addCustomer = useCallback(async (formData: CustomerFormData) => {
    const validation = validateCustomerData(formData)
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
    }

    const newCustomer = {
      id: Date.now().toString(), // Simple ID generation
      name: formData.name,
      phone: formData.phone,
      email: formData.email || '',
      address: formData.address,
      city: formData.city || formData.village,
      state: formData.state,
      pincode: formData.pincode,
      gstin: '',
      customerType: formData.customerType,
      creditLimit: formData.creditLimit,
      paymentTerms: formData.paymentTerms,
      village: formData.village,
      district: formData.district || formData.city,
      gstNumber: '',
      isActive: formData.isActive,
      outstandingAmount: 0, // Initialize outstanding amount
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    await persistCustomer(newCustomer as any)
    setCustomers(prev => [newCustomer, ...prev])
    return newCustomer
  }, [])

  // Update customer
  const updateCustomer = useCallback(async (id: string, updates: Partial<Customer>) => {
    const validation = validateCustomerData(updates)
    if (!validation.isValid) {
      throw new Error(`Validation failed: ${validation.errors.join(', ')}`)
    }

    setCustomers(prev => prev.map(customer => {
      if (customer.id === id) {
        const updated = { ...customer, ...updates, updatedAt: new Date().toISOString() }
        persistUpdateCustomer(updated as any)
        return updated
      }
      return customer
    }))
  }, [])

  // Delete customer
  const deleteCustomer = useCallback((id: string) => {
    setCustomers(prev => prev.filter(customer => customer.id !== id))
  }, [])

  // Toggle customer active status
  const toggleCustomerStatus = useCallback((id: string) => {
    setCustomers(prev => prev.map(customer => 
      customer.id === id 
        ? { ...customer, isActive: !customer.isActive, updatedAt: new Date().toISOString() }
        : customer
    ))
  }, [])

  // Get customer by ID
  const getCustomerById = useCallback((id: string) => {
    return customers.find(customer => customer.id === id)
  }, [customers])

  // Get customers by type
  const getCustomersByType = useCallback((type: string) => {
    return customers.filter(customer => customer.customerType === type)
  }, [customers])

  // Get customers by district
  const getCustomersByDistrict = useCallback((district: string) => {
    return customers.filter(customer => customer.district === district)
  }, [customers])

  // Get customers with outstanding amounts
  const getCustomersWithOutstanding = useCallback(() => {
    return customers.filter(customer => (customer.outstandingAmount ?? 0) > 0)
  }, [customers])

  // Get active customers
  const getActiveCustomers = useCallback(() => {
    return customers.filter(customer => customer.isActive)
  }, [customers])

  // Get inactive customers
  const getInactiveCustomers = useCallback(() => {
    return customers.filter(customer => !customer.isActive)
  }, [customers])

  // Search customers
  const searchCustomers = useCallback((searchTerm: string) => {
    if (!searchTerm.trim()) return customers
    
    return customers.filter(customer => 
      customer.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.phone.includes(searchTerm) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.address.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (customer.village ?? customer.city).toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.state.toLowerCase().includes(searchTerm.toLowerCase())
    )
  }, [customers])

  return {
    // State
    customers,
    filteredCustomers,
    currentPageCustomers,
    isLoading,
    filters,
    stats,
    pagination,
    viewMode,
    
    // Actions
    updateFilters,
    resetFilters,
    updateViewMode,
    updatePage,
    updateItemsPerPage,
    addCustomer,
    updateCustomer,
    deleteCustomer,
    toggleCustomerStatus,
    
    // Getters
    getCustomerById,
    getCustomersByType,
    getCustomersByDistrict,
    getCustomersWithOutstanding,
    getActiveCustomers,
    getInactiveCustomers,
    searchCustomers,
    
    // Form data
    initialFormData
  }
}
