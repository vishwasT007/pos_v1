import { useState, useCallback, useMemo, useEffect } from 'react'
import { 
  Invoice, 
  BillingFilters, 
  BillingStats, 
  PaginationInfo, 
  SortField, 
  SortOrder,
  InvoiceFormData,
  ViewMode
} from '../types/billing.types'
import { 
  calculatePaymentTotals, 
  filterInvoicesByDateRange, 
  getUniqueCustomers, 
  getUniqueBillTypes,
  isInvoiceOverdue,
  getInvoicePriority
} from '../utils/billingHelpers'
import { getAllBatches, addBatch } from '../../Products/utils/productStorage'
import { allocateForSale, applySaleAllocations, returnToBatch } from '../../../services/InventoryService'
import { addSalesReturn } from '../utils/salesReturnStorage'
import { postCustomerSale, postCustomerSalesReturn } from '../../../services/LedgerService'
import { addCustomerTransaction, getCustomerById as loadCustomerById, updateCustomer as persistCustomerUpdate } from '../../Customers/utils/customerStorage'
import { postCustomerPayment } from '../../../services/LedgerService'
import { useToast } from '../../../contexts/ToastContext'
import * as invoiceStore from '../utils/billingStorage'

interface UseBillingReturn {
  // Data
  invoices: Invoice[]
  filteredInvoices: Invoice[]
  stats: BillingStats
  pagination: PaginationInfo
  paginationInfo: PaginationInfo
  viewMode: ViewMode
  
  // Modal & selection state
  isAddModalOpen: boolean
  isEditModalOpen: boolean
  isViewModalOpen: boolean
  selectedInvoice: Invoice | null
  formData: InvoiceFormData
  
  // Loading states
  isLoading: boolean
  isDeleting: boolean
  isUpdating: boolean
  
  // Error handling
  error: string | null
  clearError: () => void
  
  // Filtering and sorting
  filters: BillingFilters
  updateFilters: (newFilters: Partial<BillingFilters>) => void
  resetFilters: () => void
  
  // Pagination
  goToPage: (page: number) => void
  changeItemsPerPage: (itemsPerPage: number) => void
  setViewMode: (mode: ViewMode) => void
  
  // Actions
  addInvoice: (invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Invoice>
  updateInvoice: (id: string, updates: Partial<Invoice>) => Promise<void>
  deleteInvoice: (id: string) => Promise<void>
  markAsPaid: (id: string, amount: number, paymentMode?: any) => Promise<void>
  openAddModal: () => void
  closeAddModal: () => void
  openEditModal: (invoice: Invoice) => void
  closeEditModal: () => void
  openViewModal: (invoice: Invoice) => void
  closeViewModal: () => void
  handleSubmit: (data: InvoiceFormData) => void
  handleEditSubmit: (data: InvoiceFormData) => void
  createSalesReturn: (invoiceId: string, items: Array<{ invoiceItemId: string; productId: string; productName: string; batchNumber: string; unit: string; unitPrice: number; gstRate: number; quantity: number }>) => Promise<void>
  
  // Computed values
  overdueInvoices: Invoice[]
  highPriorityInvoices: Invoice[]
  customerOptions: { value: string; label: string }[]
  billTypeOptions: { value: string; label: string }[]
}

const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString()

const DEFAULT_FILTERS: BillingFilters = {
  search: '',
  customerId: undefined,
  billType: undefined,
  paymentStatus: undefined,
  dateFrom: thirtyDaysAgo,
  dateTo: undefined,
  minAmount: undefined,
  maxAmount: undefined,
  sortBy: 'invoiceDate',
  sortOrder: 'desc'
}

const DEFAULT_PAGINATION: PaginationInfo = {
  currentPage: 1,
  totalPages: 1,
  totalItems: 0,
  itemsPerPage: 25
}

const DEFAULT_STATS: BillingStats = {
  totalInvoices: 0,
  totalAmount: 0,
  paidAmount: 0,
  outstandingAmount: 0,
  todayInvoices: 0,
  todayAmount: 0,
  thisMonthInvoices: 0,
  thisMonthAmount: 0,
  overdueInvoices: 0,
  overdueAmount: 0
}

export const useBilling = (initialInvoices: Invoice[] = []): UseBillingReturn => {
  const { showSuccess, showError } = useToast()
  // State
  const [invoices, setInvoices] = useState<Invoice[]>(initialInvoices)
  const [filters, setFilters] = useState<BillingFilters>(DEFAULT_FILTERS)
  const [pagination, setPagination] = useState<PaginationInfo>(DEFAULT_PAGINATION)
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  const [isLoading, setIsLoading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isUpdating, setIsUpdating] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Load invoices from storage on mount
  useEffect(() => {
    (async () => {
      try {
        const stored = await invoiceStore.getAllInvoices()
        if (stored && stored.length) setInvoices(stored)
      } catch {}
    })()
  }, [])

  // Modal & selection state
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isViewModalOpen, setIsViewModalOpen] = useState(false)
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null)

  const DEFAULT_FORM: InvoiceFormData = {
    customerId: '',
    customerName: '',
    customerGstin: '',
    customerPhone: '',
    customerAddress: '',
    invoiceDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    billType: 'pakka',
    items: [],
    remarks: '',
    notes: '',
    terms: ''
  }
  const [formData, setFormData] = useState<InvoiceFormData>(DEFAULT_FORM)

  // Memoized filtered invoices
  const filteredInvoices = useMemo(() => {
    try {
      let filtered = [...invoices]

      // Apply search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase()
        filtered = filtered.filter(invoice =>
          invoice.invoiceNumber.toLowerCase().includes(searchLower) ||
          invoice.customerName.toLowerCase().includes(searchLower) ||
          invoice.customerPhone?.toLowerCase().includes(searchLower) ||
          invoice.customerGstin?.toLowerCase().includes(searchLower)
        )
      }

      // Apply customer filter
      if (filters.customerId) {
        filtered = filtered.filter(invoice => invoice.customerId === filters.customerId)
      }

      // Apply bill type filter
      if (filters.billType) {
        filtered = filtered.filter(invoice => invoice.billType === filters.billType)
      }

      // Apply payment status filter
      if (filters.paymentStatus) {
        filtered = filtered.filter(invoice => invoice.paymentStatus === filters.paymentStatus)
      }

      // Apply date range filter
      if (filters.dateFrom || filters.dateTo) {
        filtered = filterInvoicesByDateRange(
          filtered,
          filters.dateFrom || new Date(0).toISOString(),
          filters.dateTo || new Date().toISOString()
        )
      }

      // Apply amount filters
      if (filters.minAmount !== undefined) {
        filtered = filtered.filter(invoice => invoice.grandTotal >= filters.minAmount!)
      }
      if (filters.maxAmount !== undefined) {
        filtered = filtered.filter(invoice => invoice.grandTotal <= filters.maxAmount!)
      }

      // Apply sorting
      filtered.sort((a, b) => {
        let aValue: any
        let bValue: any

        switch (filters.sortBy) {
          case 'invoiceNumber':
            aValue = a.invoiceNumber
            bValue = b.invoiceNumber
            break
          case 'customerName':
            aValue = a.customerName
            bValue = b.customerName
            break
          case 'invoiceDate':
            aValue = new Date(a.invoiceDate).getTime()
            bValue = new Date(b.invoiceDate).getTime()
            break
          case 'dueDate':
            aValue = new Date(a.dueDate).getTime()
            bValue = new Date(b.dueDate).getTime()
            break
          case 'grandTotal':
            aValue = a.grandTotal
            bValue = b.grandTotal
            break
          case 'paymentStatus':
            aValue = a.paymentStatus
            bValue = b.paymentStatus
            break
          case 'totalAmount':
            aValue = a.totalAmount
            bValue = b.totalAmount
            break
          case 'outstandingAmount':
            aValue = calculatePaymentTotals(a).outstandingAmount
            bValue = calculatePaymentTotals(b).outstandingAmount
            break
          default:
            aValue = a.invoiceDate
            bValue = b.invoiceDate
        }

        if (filters.sortOrder === 'asc') {
          return aValue > bValue ? 1 : -1
        } else {
          return aValue < bValue ? 1 : -1
        }
      })

      return filtered
    } catch (error) {
      console.error('Error filtering invoices:', error)
      return invoices
    }
  }, [invoices, filters])

  // Memoized pagination
  const paginatedInvoices = useMemo(() => {
    try {
      const startIndex = (pagination.currentPage - 1) * pagination.itemsPerPage
      const endIndex = startIndex + pagination.itemsPerPage
      return filteredInvoices.slice(startIndex, endIndex)
    } catch (error) {
      console.error('Error paginating invoices:', error)
      return filteredInvoices
    }
  }, [filteredInvoices, pagination.currentPage, pagination.itemsPerPage])

  // Memoized stats
  const stats = useMemo(() => {
    try {
      const today = new Date()
      const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1)

      const todayInvoices = filteredInvoices.filter(invoice => {
        const invoiceDate = new Date(invoice.invoiceDate)
        return invoiceDate.toDateString() === today.toDateString()
      })

      const thisMonthInvoices = filteredInvoices.filter(invoice => {
        const invoiceDate = new Date(invoice.invoiceDate)
        return invoiceDate >= thisMonth
      })

      const overdueInvoices = filteredInvoices.filter(invoice => isInvoiceOverdue(invoice))

      return {
        totalInvoices: filteredInvoices.length,
        totalAmount: filteredInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0),
        paidAmount: filteredInvoices.reduce((sum, inv) => {
          const { totalPaid } = calculatePaymentTotals(inv)
          return sum + totalPaid
        }, 0),
        outstandingAmount: filteredInvoices.reduce((sum, inv) => {
          const { outstandingAmount } = calculatePaymentTotals(inv)
          return sum + outstandingAmount
        }, 0),
        todayInvoices: todayInvoices.length,
        todayAmount: todayInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0),
        thisMonthInvoices: thisMonthInvoices.length,
        thisMonthAmount: thisMonthInvoices.reduce((sum, inv) => sum + inv.grandTotal, 0),
        overdueInvoices: overdueInvoices.length,
        overdueAmount: overdueInvoices.reduce((sum, inv) => {
          const { outstandingAmount } = calculatePaymentTotals(inv)
          return sum + outstandingAmount
        }, 0)
      }
    } catch (error) {
      console.error('Error calculating stats:', error)
      return DEFAULT_STATS
    }
  }, [filteredInvoices])

  // Memoized computed values
  const overdueInvoices = useMemo(() => 
    filteredInvoices.filter(invoice => isInvoiceOverdue(invoice)), 
    [filteredInvoices]
  )

  const highPriorityInvoices = useMemo(() => 
    filteredInvoices.filter(invoice => getInvoicePriority(invoice) === 'high'), 
    [filteredInvoices]
  )

  const customerOptions = useMemo(() => 
    getUniqueCustomers(invoices).map(customerId => {
      const customer = invoices.find(inv => inv.customerId === customerId)
      return {
        value: customerId,
        label: customer?.customerName || customerId
      }
    }), 
    [invoices]
  )

  const billTypeOptions = useMemo(() => 
    getUniqueBillTypes(invoices).map(billType => ({
      value: billType,
      label: billType.charAt(0).toUpperCase() + billType.slice(1)
    })), 
    [invoices]
  )

  // Update pagination when filters change
  useEffect(() => {
    const totalPages = Math.ceil(filteredInvoices.length / pagination.itemsPerPage)
    setPagination(prev => ({
      ...prev,
      currentPage: 1, // Reset to first page when filters change
      totalPages: Math.max(1, totalPages),
      totalItems: filteredInvoices.length
    }))
  }, [filteredInvoices.length, pagination.itemsPerPage])

  // Actions
  const updateFilters = useCallback((newFilters: Partial<BillingFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
  }, [])

  const resetFilters = useCallback(() => {
    setFilters(DEFAULT_FILTERS)
  }, [])

  const goToPage = useCallback((page: number) => {
    setPagination(prev => ({ ...prev, currentPage: page }))
  }, [])

  const changeItemsPerPage = useCallback((itemsPerPage: number) => {
    setPagination(prev => ({ ...prev, itemsPerPage, currentPage: 1 }))
  }, [])

  const clearError = useCallback(() => {
    setError(null)
  }, [])

  const addInvoice = useCallback(async (invoice: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'>): Promise<Invoice> => {
    try {
      setIsLoading(true)
      setError(null)
      
      const newInvoice: Invoice = {
        ...invoice,
        id: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      setInvoices(prev => [newInvoice, ...prev])
      await invoiceStore.addInvoice(newInvoice)
      showSuccess('Invoice created', `#${newInvoice.invoiceNumber} for ${newInvoice.customerName}`)
      return newInvoice
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to add invoice'
      setError(errorMessage)
      showError('Failed to create invoice', errorMessage)
      throw error
    } finally {
      setIsLoading(false)
    }
  }, [showSuccess, showError])

  const updateInvoice = useCallback(async (id: string, updates: Partial<Invoice>) => {
    try {
      setIsUpdating(true)
      setError(null)
      
      let updatedInvoiceRef: Invoice | null = null
      setInvoices(prev => prev.map(invoice => {
        if (invoice.id === id) {
          updatedInvoiceRef = { ...invoice, ...updates, updatedAt: new Date().toISOString() }
          return updatedInvoiceRef
        }
        return invoice
      }))
      if (updatedInvoiceRef) await invoiceStore.updateInvoice(updatedInvoiceRef)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to update invoice'
      setError(errorMessage)
      showError('Update failed', errorMessage)
      throw error
    } finally {
      setIsUpdating(false)
    }
  }, [showError])

  const deleteInvoice = useCallback(async (id: string) => {
    try {
      setIsDeleting(true)
      setError(null)
      
      setInvoices(prev => prev.filter(invoice => invoice.id !== id))
      await invoiceStore.deleteInvoice(id)
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to delete invoice'
      setError(errorMessage)
      showError('Delete failed', errorMessage)
      throw error
    } finally {
      setIsDeleting(false)
    }
  }, [showError])

  const markAsPaid = useCallback(async (id: string, amount: number, paymentMode: 'cash' | 'upi' | 'card' | 'bank_transfer' | 'cheque' | 'credit' = 'cash') => {
    try {
      setIsUpdating(true)
      setError(null)
      
      setInvoices(prev => prev.map(invoice => {
        if (invoice.id === id) {
          const { totalPaid } = calculatePaymentTotals(invoice)
          const newTotalPaid = totalPaid + amount
          const newOutstanding = Math.max(0, invoice.grandTotal - newTotalPaid)
          
          return {
            ...invoice,
            totalPaid: newTotalPaid,
            outstandingAmount: newOutstanding,
            paymentStatus: newOutstanding === 0 ? 'paid' : 'partial',
            updatedAt: new Date().toISOString()
          }
        }
        return invoice
      }))
      // Persist customer payment and outstanding
      try {
        const invoice = invoices.find(inv => inv.id === id)
        if (invoice) {
          await addCustomerTransaction({
            id: `TXN-${Date.now()}`,
            customerId: invoice.customerId,
            transactionType: 'payment',
            referenceNumber: invoice.invoiceNumber,
            amount,
            description: 'Payment received against invoice',
            transactionDate: new Date().toISOString(),
            paymentMode
          })
          const cust = await loadCustomerById(invoice.customerId)
          if (cust) {
            const newOutstanding = Math.max(0, (cust.outstandingAmount || 0) - amount)
            await persistCustomerUpdate({ ...cust, outstandingAmount: newOutstanding, updatedAt: new Date().toISOString() } as any)
          }
        }
        showSuccess('Payment recorded', `Amount ₹${amount.toFixed(2)} applied`)
      } catch (err) {
        showError('Failed to record payment', 'Please try again')
      }
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to mark invoice as paid'
      setError(errorMessage)
      showError('Failed to mark as paid', errorMessage)
      throw error
    } finally {
      setIsUpdating(false)
    }
  }, [invoices, showSuccess, showError])

  // Modal management
  const openAddModal = useCallback(() => {
    setFormData(DEFAULT_FORM)
    setIsAddModalOpen(true)
  }, [])

  const closeAddModal = useCallback(() => {
    setIsAddModalOpen(false)
  }, [])

  const openEditModal = useCallback((invoice: Invoice) => {
    setSelectedInvoice(invoice)
    // Map invoice to form data
    setFormData({
      customerId: invoice.customerId,
      customerName: invoice.customerName,
      customerGstin: invoice.customerGstin || '',
      customerPhone: invoice.customerPhone || '',
      customerAddress: invoice.customerAddress || '',
      invoiceDate: invoice.invoiceDate.split('T')[0] || invoice.invoiceDate,
      dueDate: invoice.dueDate.split('T')[0] || invoice.dueDate,
      billType: invoice.billType,
      items: invoice.items.map(item => ({
        productId: item.productId,
        productName: item.productName,
        hsnCode: item.hsnCode,
        batchNumber: item.batchNumber || '',
        quantity: item.quantity,
        unit: item.unit,
        costPrice: item.unitPrice, // best-effort mapping
        sellingPrice: item.unitPrice,
        unitPrice: item.unitPrice,
        gstRate: item.gstRate,
        discountPercentage: item.discountPercentage
      })),
      remarks: '',
      notes: invoice.notes || '',
      terms: invoice.terms || ''
    })
    setIsEditModalOpen(true)
  }, [])

  const closeEditModal = useCallback(() => {
    setIsEditModalOpen(false)
    setSelectedInvoice(null)
  }, [])

  const openViewModal = useCallback((invoice: Invoice) => {
    setSelectedInvoice(invoice)
    setIsViewModalOpen(true)
  }, [])

  const closeViewModal = useCallback(() => {
    setIsViewModalOpen(false)
    setSelectedInvoice(null)
  }, [])

  // Form submit handlers
  const handleSubmit = useCallback((data: InvoiceFormData) => {
    // Build invoice from form data
    const items = data.items.map((item, index) => {
      const unitPrice = item.sellingPrice || item.unitPrice || 0
      const subtotal = item.quantity * unitPrice
      const gstAmount = (subtotal * (item.gstRate || 0)) / 100
      const discountAmount = (subtotal * (item.discountPercentage || 0)) / 100
      const finalAmount = subtotal + gstAmount - discountAmount
      return {
        id: `ITEM-${Date.now()}-${index}`,
        productId: item.productId,
        productName: item.productName,
        hsnCode: item.hsnCode,
        batchNumber: item.batchNumber,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice,
        gstRate: item.gstRate,
        gstAmount,
        totalAmount: subtotal,
        discountPercentage: item.discountPercentage,
        discountAmount,
        finalAmount
      }
    })
    const subtotal = items.reduce((sum, i) => sum + i.totalAmount, 0)
    const totalGst = items.reduce((sum, i) => sum + i.gstAmount, 0)
    const totalDiscount = items.reduce((sum, i) => sum + i.discountAmount, 0)
    const grandTotal = subtotal + totalGst - totalDiscount

    const invoiceToCreate: Omit<Invoice, 'id' | 'createdAt' | 'updatedAt'> = {
      invoiceNumber: `INV-${Date.now()}`,
      customerId: data.customerId,
      customerName: data.customerName,
      customerGstin: data.customerGstin || '',
      customerPhone: data.customerPhone || '',
      customerAddress: data.customerAddress || '',
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      billType: data.billType,
      items: items as any,
      subtotal,
      gstAmount: totalGst,
      totalAmount: grandTotal,
      totalGst: totalGst,
      totalDiscount,
      grandTotal,
      payments: [],
      totalPaid: 0,
      outstandingAmount: grandTotal,
      advanceAmount: 0,
      status: 'sent',
      paymentStatus: 'pending',
      isActive: true,
      notes: data.notes,
      terms: data.terms
    }

    ;(async () => {
      const created = await addInvoice(invoiceToCreate)
      let localUpdatedInvoice = created
      try {
        for (const it of items as any[]) {
          const plan = await allocateForSale(it.productId, it.quantity, it.batchNumber)
          await applySaleAllocations(plan)
        }
      } catch {}
      try {
        await postCustomerSale(data.customerId, grandTotal, created.invoiceNumber, (data.paymentMethod as any) || 'cash')
        const cust = await loadCustomerById(data.customerId)
        if (cust) {
          const willBeCredit = data.paymentMethod === 'credit'
          const newOutstanding = (cust.outstandingAmount || 0) + (willBeCredit ? grandTotal : 0)
          await persistCustomerUpdate({ ...cust, outstandingAmount: newOutstanding, updatedAt: new Date().toISOString() } as any)
        }
        // Handle immediate payment or advance
        const immediatePay = (data.paymentMethod === 'cash' || data.paymentMethod === 'upi') && (data.paymentAmount || 0) > 0
        const advancePay = data.paymentMethod === 'advance' && (data.paymentAmount || 0) > 0
        if (immediatePay) {
          const amount = Math.min(grandTotal, data.paymentAmount || 0)
          const payment = {
            id: `PAY-${Date.now()}`,
            invoiceId: created.id,
            amount,
            paymentMode: (data.paymentMethod as any),
            paymentDate: new Date().toISOString(),
            isAdvance: false,
            createdAt: new Date().toISOString()
          } as any
          const newTotalPaid = (created.totalPaid || 0) + amount
          const newOutstanding = Math.max(0, (created.grandTotal || 0) - newTotalPaid)
          await updateInvoice(created.id, {
            payments: [...(created.payments || []), payment] as any,
            totalPaid: newTotalPaid,
            outstandingAmount: newOutstanding,
            paymentStatus: newOutstanding === 0 ? 'paid' : 'partial'
          })
          localUpdatedInvoice = { ...created, payments: [...(created.payments || []), payment] as any, totalPaid: newTotalPaid, outstandingAmount: newOutstanding, paymentStatus: newOutstanding === 0 ? 'paid' : 'partial' }
          await postCustomerPayment(data.customerId, amount, (data.paymentMethod as any), created.invoiceNumber, 'Payment received against invoice')
          const cust2 = await loadCustomerById(data.customerId)
          if (cust2 && data.paymentMethod === 'credit') {
            const updatedOutstanding = Math.max(0, (cust2.outstandingAmount || 0) - amount)
            await persistCustomerUpdate({ ...cust2, outstandingAmount: updatedOutstanding, updatedAt: new Date().toISOString() } as any)
          }
        } else if (advancePay) {
          const amount = Math.max(0, data.paymentAmount || 0)
          await addCustomerTransaction({
            id: `TXN-${Date.now()}-ADV`,
            customerId: data.customerId,
            transactionType: 'advance_payment',
            referenceNumber: created.invoiceNumber,
            amount,
            description: 'Advance received',
            transactionDate: new Date().toISOString(),
            paymentMode: 'cash'
          })
        }
        showSuccess('Invoice saved', `#${created.invoiceNumber} created successfully`)
      } catch (err) {
        showError('Invoice saved, but', 'Failed to update customer or stock')
      }
      // Open invoice view for printing
      setIsAddModalOpen(false)
      setSelectedInvoice(localUpdatedInvoice)
      setIsViewModalOpen(true)
    })()
  }, [addInvoice, showSuccess, showError])

  const handleEditSubmit = useCallback((data: InvoiceFormData) => {
    if (!selectedInvoice) return

    const items = data.items.map((item, index) => {
      const unitPrice = item.sellingPrice || item.unitPrice || 0
      const subtotal = item.quantity * unitPrice
      const gstAmount = (subtotal * (item.gstRate || 0)) / 100
      const discountAmount = (subtotal * (item.discountPercentage || 0)) / 100
      const finalAmount = subtotal + gstAmount - discountAmount
      return {
        id: `ITEM-${Date.now()}-${index}`,
        productId: item.productId,
        productName: item.productName,
        hsnCode: item.hsnCode,
        batchNumber: item.batchNumber,
        quantity: item.quantity,
        unit: item.unit,
        unitPrice,
        gstRate: item.gstRate,
        gstAmount,
        totalAmount: subtotal,
        discountPercentage: item.discountPercentage,
        discountAmount,
        finalAmount
      }
    })
    const subtotal = items.reduce((sum, i) => sum + i.totalAmount, 0)
    const totalGst = items.reduce((sum, i) => sum + i.gstAmount, 0)
    const totalDiscount = items.reduce((sum, i) => sum + i.discountAmount, 0)
    const grandTotal = subtotal + totalGst - totalDiscount

    updateInvoice(selectedInvoice.id, {
      customerId: data.customerId,
      customerName: data.customerName,
      customerGstin: data.customerGstin || '',
      customerPhone: data.customerPhone || '',
      customerAddress: data.customerAddress || '',
      invoiceDate: data.invoiceDate,
      dueDate: data.dueDate,
      billType: data.billType,
      items: items as any,
      subtotal,
      gstAmount: totalGst,
      totalAmount: grandTotal,
      totalGst: totalGst,
      totalDiscount,
      grandTotal,
      outstandingAmount: grandTotal,
      notes: data.notes,
      terms: data.terms
    })
    setIsEditModalOpen(false)
    setSelectedInvoice(null)
  }, [selectedInvoice, updateInvoice])

  const createSalesReturn = useCallback(async (
    invoiceId: string,
    items: Array<{ invoiceItemId: string; productId: string; productName: string; batchNumber: string; unit: string; unitPrice: number; gstRate: number; quantity: number }>
  ) => {
    const invoice = invoices.find(i => i.id === invoiceId)
    if (!invoice) return
    const subtotal = items.reduce((s, it) => s + (it.quantity * it.unitPrice), 0)
    const gstAmount = items.reduce((s, it) => s + ((it.quantity * it.unitPrice) * (it.gstRate || 0) / 100), 0)
    const totalAmount = subtotal + gstAmount
    const record = {
      id: `SR-${Date.now()}`,
      returnNumber: `SR-${new Date().getFullYear()}-${Date.now()}`,
      invoiceId: invoice.id,
      customerId: invoice.customerId,
      customerName: invoice.customerName,
      returnDate: new Date().toISOString(),
      items: items.map((it, idx) => ({
        id: `SRI-${Date.now()}-${idx}`,
        invoiceId: invoice.id,
        invoiceItemId: it.invoiceItemId,
        productId: it.productId,
        productName: it.productName,
        batchNumber: it.batchNumber,
        quantity: it.quantity,
        unit: it.unit,
        unitPrice: it.unitPrice,
        gstRate: it.gstRate,
        amount: it.quantity * it.unitPrice
      })),
      subtotal,
      gstAmount,
      totalAmount,
      createdAt: new Date().toISOString()
    } as any
    try {
      // Return stock to batches
      for (const it of items) {
        await returnToBatch(it.productId, it.batchNumber, it.quantity)
      }
      // Reduce invoice totals and outstanding
      const newGrand = Math.max(0, (invoice.grandTotal || 0) - totalAmount)
      const newOutstanding = Math.max(0, (invoice.outstandingAmount || 0) - totalAmount)
      await updateInvoice(invoice.id, {
        grandTotal: newGrand,
        outstandingAmount: newOutstanding,
        paymentStatus: newOutstanding === 0 ? 'paid' : invoice.paymentStatus
      })
      await addSalesReturn(record)
      await postCustomerSalesReturn(invoice.customerId, totalAmount, record.returnNumber)
      showSuccess('Sales return issued', record.returnNumber)
    } catch (err) {
      showError('Failed to issue sales return', 'Please try again')
    }
  }, [invoices, updateInvoice, showSuccess, showError])

  return {
    // Data
    invoices: paginatedInvoices,
    filteredInvoices,
    stats,
    pagination,
    paginationInfo: pagination,
    viewMode,
    
    // Modal & selection state
    isAddModalOpen,
    isEditModalOpen,
    isViewModalOpen,
    selectedInvoice,
    formData,
    
    // Loading states
    isLoading,
    isDeleting,
    isUpdating,
    
    // Error handling
    error,
    clearError,
    
    // Filtering and sorting
    filters,
    updateFilters,
    resetFilters,
    
    // Pagination
    goToPage,
    changeItemsPerPage,
    setViewMode,
    
    // Actions
    addInvoice,
    updateInvoice,
    deleteInvoice,
    markAsPaid,
    openAddModal,
    closeAddModal,
    openEditModal,
    closeEditModal,
    openViewModal,
    closeViewModal,
    handleSubmit,
    handleEditSubmit,
    createSalesReturn,
    
    // Computed values
    overdueInvoices,
    highPriorityInvoices,
    customerOptions,
    billTypeOptions
  }
}
