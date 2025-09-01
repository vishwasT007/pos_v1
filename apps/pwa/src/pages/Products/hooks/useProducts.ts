import { useState, useCallback, useMemo, useEffect } from 'react'
import { 
  Product, 
  ProductBatch, 
  ProductWithBatches,
  ProductFilters, 
  ProductFormData, 
  BatchFormData,
  ViewMode 
} from '../types/product.types'
import { 
  sampleProducts, 
  sampleProductBatches, 
  createProductsWithBatches,
  calculateProductStats,
  generateProductId,
  generateBatchId
} from '../data/sampleProducts'
import { 
  filterProducts, 
  paginateProducts, 
  validateProductData
} from '../utils/productHelpers'

export const useProducts = () => {
  // State
  const [products, setProducts] = useState<Product[]>([])
  const [productBatches, setProductBatches] = useState<ProductBatch[]>([])
  const [errorMessages, setErrorMessages] = useState<string[]>([])
  const [filters, setFilters] = useState<ProductFilters>({
    search: '',
    sortBy: 'name',
    sortOrder: 'asc'
  })
  const [currentPage, setCurrentPage] = useState(1)
  const [itemsPerPage, setItemsPerPage] = useState(10)
  const [viewMode, setViewMode] = useState<ViewMode>('cards')
  
  // Modal states
  const [isAddModalOpen, setIsAddModalOpen] = useState(false)
  const [isEditModalOpen, setIsEditModalOpen] = useState(false)
  const [isBatchModalOpen, setIsBatchModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [selectedProductForBatch, setSelectedProductForBatch] = useState<ProductWithBatches | null>(null)
  
  // Form data
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    hsnCode: '',
    gstRate: 5,
    unit: 'kg',
    category: 'Fertilizers',
    brand: '',
    description: '',
    reorderLevel: 10
  })

  // Computed values
  const productsWithBatches = useMemo(() => {
    // Recreate products with batches from current state
    return products.map(product => {
      const batches = productBatches.filter(batch => batch.productId === product.id)
      const totalStock = batches.reduce((sum, batch) => sum + batch.stockQuantity, 0)
      const totalValue = batches.reduce((sum, batch) => sum + (batch.stockQuantity * batch.sellingPrice), 0)
      // Calculate expiry alerts
      const expiryAlerts = batches
        .filter(batch => batch.expiryDate)
        .map(batch => {
          const daysUntilExpiry = Math.ceil((new Date(batch.expiryDate!).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))
          let alertLevel: 'critical' | 'warning' | 'info' = 'info'
          if (daysUntilExpiry <= 30) alertLevel = 'critical'
          else if (daysUntilExpiry <= 60) alertLevel = 'warning'
          return {
            batchId: batch.id,
            batchNumber: batch.batchNumber,
            daysUntilExpiry,
            alertLevel,
            stockQuantity: batch.stockQuantity
          }
        })
        .filter(alert => alert.daysUntilExpiry > 0)
      return {
        ...product,
        batches,
        totalStock,
        totalValue,
        expiryAlerts
      }
    })
  }, [products, productBatches])

  const filteredProducts = useMemo(() => {
    return filterProducts(productsWithBatches, filters)
  }, [productsWithBatches, filters])

  const { products: paginatedProducts, paginationInfo } = useMemo(() => {
    return paginateProducts(filteredProducts, currentPage, itemsPerPage)
  }, [filteredProducts, currentPage, itemsPerPage])

  const stats = useMemo(() => {
    return calculateProductStats(productsWithBatches)
  }, [productsWithBatches])

  // Actions
  const addProduct = useCallback(async (newProduct: Product) => {
    try {
      const { addProduct } = await import('../utils/productStorage')
      await addProduct(newProduct)
      setProducts(prev => [newProduct, ...prev])
      setIsAddModalOpen(false)
      resetForm()
    } catch (err) {
      setErrorMessages(["Failed to add product. Please try again."])
    }
  }, [])

  const updateProduct = useCallback((updatedProduct: Product) => {
    setProducts(prev => prev.map(prod => 
      prod.id === updatedProduct.id ? updatedProduct : prod
    ))
    setIsEditModalOpen(false)
    setSelectedProduct(null)
    resetForm()
  }, [])

  const deleteProduct = useCallback(async (productId: string) => {
    try {
      const { deleteProduct } = await import('../utils/productStorage')
      await deleteProduct(productId)
      setProducts(prev => prev.filter(prod => prod.id !== productId))
      setProductBatches(prev => prev.filter(batch => batch.productId !== productId))
    } catch (err) {
      setErrorMessages(["Failed to delete product. Please try again."])
    }
  }, [])

  const addBatch = useCallback(async (batchData: BatchFormData) => {
    const newBatch: ProductBatch = {
      id: generateBatchId(),
      ...batchData,
      isActive: true,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }
    try {
      const { addBatch } = await import('../utils/productStorage')
      await addBatch(newBatch)
      setProductBatches(prev => [newBatch, ...prev])
      setIsBatchModalOpen(false)
      setSelectedProductForBatch(null)
    } catch (err) {
      setErrorMessages(["Failed to add batch. Please try again."])
    }
  }, [])
  // Load products/batches from IndexedDB on mount
  useEffect(() => {
    (async () => {
      try {
        const { getAllProducts, getAllBatches } = await import('../utils/productStorage')
        const loadedProducts = await getAllProducts()
        const loadedBatches = await getAllBatches()
        setProducts(loadedProducts.length ? loadedProducts : sampleProducts)
        setProductBatches(loadedBatches.length ? loadedBatches : sampleProductBatches)
      } catch (err) {
        setErrorMessages(["Failed to load products from storage."])
      }
    })()
  }, [])

  const updateBatch = useCallback((updatedBatch: ProductBatch) => {
    setProductBatches(prev => prev.map(batch => 
      batch.id === updatedBatch.id ? updatedBatch : batch
    ))
  }, [])

  const deleteBatch = useCallback((batchId: string) => {
    setProductBatches(prev => prev.filter(batch => batch.id !== batchId))
  }, [])

  const updateBatchStock = useCallback((
    productId: string, 
    batchNumber: string, 
    quantity: number, 
    operation: 'add' | 'subtract'
  ) => {
    setProductBatches(prev => prev.map(batch => {
      if (batch.productId === productId && batch.batchNumber === batchNumber) {
        const updatedBatch = { ...batch }
        
        if (operation === 'add') {
          updatedBatch.stockQuantity += quantity
        } else {
          updatedBatch.stockQuantity = Math.max(0, updatedBatch.stockQuantity - quantity)
        }
        
        updatedBatch.updatedAt = new Date().toISOString()
        return updatedBatch
      }
      return batch
    }))
  }, [])

  // Filter management
  const updateFilters = useCallback((newFilters: Partial<ProductFilters>) => {
    setFilters(prev => ({ ...prev, ...newFilters }))
    setCurrentPage(1)
  }, [])

  const resetFilters = useCallback(() => {
    setFilters({
      search: '',
      sortBy: 'name',
      sortOrder: 'asc'
    })
    setCurrentPage(1)
  }, [])

  // Pagination
  const goToPage = useCallback((page: number) => {
    setCurrentPage(page)
  }, [])

  const changeItemsPerPage = useCallback((newItemsPerPage: number) => {
    setItemsPerPage(newItemsPerPage)
    setCurrentPage(1)
  }, [])

  // Modal management
  const openAddModal = useCallback(() => {
    setIsAddModalOpen(true)
    resetForm()
  }, [resetFilters])

  const closeAddModal = useCallback(() => {
    setIsAddModalOpen(false)
    resetForm()
  }, [resetFilters])

  const openEditModal = useCallback((product: Product) => {
    setSelectedProduct(product)
    setFormData({
      name: product.name,
      hsnCode: product.hsnCode,
      gstRate: product.gstRate,
      unit: product.unit,
      category: product.category,
      brand: product.brand || '',
      description: product.description || '',
      reorderLevel: product.reorderLevel
    })
    setIsEditModalOpen(true)
  }, [])

  const closeEditModal = useCallback(() => {
    setIsEditModalOpen(false)
    setSelectedProduct(null)
    resetForm()
  }, [resetFilters])

  const openBatchModal = useCallback((product: ProductWithBatches) => {
    setSelectedProductForBatch(product)
    setIsBatchModalOpen(true)
  }, [])

  const closeBatchModal = useCallback(() => {
    setIsBatchModalOpen(false)
    setSelectedProductForBatch(null)
  }, [])

  // Form management
  const resetForm = useCallback(() => {
    setFormData({
      name: '',
      hsnCode: '',
      gstRate: 5,
      unit: 'kg',
      category: 'Fertilizers',
      brand: '',
      description: '',
      reorderLevel: 10
    })
  }, [])

  const updateFormData = useCallback((field: keyof ProductFormData, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }))
  }, [])

  const submitForm = useCallback(() => {
    const validation = validateProductData(formData)
    if (!validation.isValid) {
      setErrorMessages(validation.errors)
      return false
    }

    setErrorMessages([])
    if (isEditModalOpen && selectedProduct) {
      // Update existing product
      const updatedProduct: Product = {
        ...selectedProduct,
        ...formData,
        updatedAt: new Date().toISOString()
      }
      updateProduct(updatedProduct)
      return true
    } else {
      // Create new product
      const newProduct: Product = {
        id: generateProductId(),
        ...formData,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      addProduct(newProduct)
      return true
    }
  }, [formData, isEditModalOpen, selectedProduct, addProduct, updateProduct])

  // FIFO Inventory Management
  const getFIFOBatches = useCallback((productId: string, quantity: number) => {
    const product = productsWithBatches.find(p => p.id === productId)
    if (!product) return []

    const sortedBatches = [...product.batches]
      .filter(batch => batch.stockQuantity > 0)
      .sort((a, b) => new Date(a.purchaseDate).getTime() - new Date(b.purchaseDate).getTime())
    
    const result: Array<{ batch: ProductBatch, quantity: number }> = []
    let remainingQuantity = quantity
    
    for (const batch of sortedBatches) {
      if (remainingQuantity <= 0) break
      
      const availableQuantity = Math.min(batch.stockQuantity, remainingQuantity)
      result.push({ batch, quantity: availableQuantity })
      remainingQuantity -= availableQuantity
    }
    
    return result
  }, [productsWithBatches])

  const processSale = useCallback((productId: string, quantity: number) => {
    const fifoBatches = getFIFOBatches(productId, quantity)
    
    fifoBatches.forEach(({ batch, quantity: saleQuantity }) => {
      updateBatchStock(productId, batch.batchNumber, saleQuantity, 'subtract')
    })
    
    return fifoBatches
  }, [getFIFOBatches, updateBatchStock])

  return {
    // State
    products: paginatedProducts,
    productsWithBatches,
    filters,
    paginationInfo,
    viewMode,
    isAddModalOpen,
    isEditModalOpen,
    isBatchModalOpen,
    selectedProduct,
    selectedProductForBatch,
    formData,
    stats,
    errorMessages,

    // Actions
    addProduct,
    updateProduct,
    deleteProduct,
    addBatch,
    updateBatch,
    deleteBatch,
    updateBatchStock,
    processSale,
    updateFilters,
    resetFilters,
    goToPage,
    changeItemsPerPage,
    setViewMode,
    openAddModal,
    closeAddModal,
    openEditModal,
    closeEditModal,
    openBatchModal,
    closeBatchModal,
    updateFormData,
    submitForm,
    resetForm,
    // Utility functions
    getFIFOBatches
  }
}
