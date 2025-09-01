import { useState, useCallback, useMemo, useEffect, useRef } from 'react'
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

// Simple error handling
const handleError = (error: any, context: string) => {
  console.error(`Error in ${context}:`, error)
  return `Failed to ${context}. Please try again.`
}

// Simple performance monitoring
const withPerformanceMonitoring = async <T>(
  operation: () => Promise<T>, 
  operationName: string
): Promise<T> => {
  const startTime = performance.now()
  try {
    const result = await operation()
    const endTime = performance.now()
    console.log(`${operationName} took ${endTime - startTime}ms`)
    return result
  } catch (error) {
    console.error(`Error in ${operationName}:`, error)
    throw error
  }
}

export const useProducts = () => {
  // State
  const [products, setProducts] = useState<Product[]>([])
  const [productBatches, setProductBatches] = useState<ProductBatch[]>([])
  const [errorMessages, setErrorMessages] = useState<string[]>([])
  const [isLoading, setIsLoading] = useState(false)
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

  // Performance monitoring refs
  const lastOperationTime = useRef<number>(0)
  const operationCount = useRef<number>(0)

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

  // Computed values
  const productsWithBatches = useMemo(() => {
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

  // Enhanced addProduct with better error handling and validation
  const addProduct = useCallback(async (newProduct: Product) => {
    setIsLoading(true)
    setErrorMessages([])
    
    try {
      // Validate product data
      const validation = validateProductData(newProduct)
      if (!validation.isValid) {
        setErrorMessages(validation.errors)
        return
      }

      // Check for duplicate product name
      const existingProduct = products.find(p => 
        p.name.toLowerCase() === newProduct.name.toLowerCase()
      )
      if (existingProduct) {
        setErrorMessages(['A product with this name already exists'])
        return
      }

      // Store in IndexedDB
      const { addProduct: addProductToStorage } = await import('../utils/productStorage')
      await withPerformanceMonitoring(
        () => addProductToStorage(newProduct),
        'addProduct'
      )
      
      // Update state
      setProducts(prev => [newProduct, ...prev])
      setIsAddModalOpen(false)
      resetForm()
      
      // Log success
      console.log('Product added successfully:', newProduct.name)
      
    } catch (err) {
      const errorMessage = handleError(err, 'add product')
      setErrorMessages([errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [products, resetForm])

  const updateProduct = useCallback(async (updatedProduct: Product) => {
    setIsLoading(true)
    setErrorMessages([])
    
    try {
      // Validate product data
      const validation = validateProductData(updatedProduct)
      if (!validation.isValid) {
        setErrorMessages(validation.errors)
        return
      }

      // Check for duplicate product name (excluding current product)
      const existingProduct = products.find(p => 
        p.id !== updatedProduct.id && 
        p.name.toLowerCase() === updatedProduct.name.toLowerCase()
      )
      if (existingProduct) {
        setErrorMessages(['A product with this name already exists'])
        return
      }

      // Update in IndexedDB
      const { addProduct: updateProductInStorage } = await import('../utils/productStorage')
      await withPerformanceMonitoring(
        () => updateProductInStorage(updatedProduct),
        'updateProduct'
      )
      
      // Update state
      setProducts(prev => prev.map(prod => 
        prod.id === updatedProduct.id ? updatedProduct : prod
      ))
      setIsEditModalOpen(false)
      setSelectedProduct(null)
      resetForm()
      
      console.log('Product updated successfully:', updatedProduct.name)
      
    } catch (err) {
      const errorMessage = handleError(err, 'update product')
      setErrorMessages([errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [products, resetForm])

  const deleteProduct = useCallback(async (productId: string) => {
    setIsLoading(true)
    setErrorMessages([])
    
    try {
      const { deleteProduct: deleteProductFromStorage } = await import('../utils/productStorage')
      await withPerformanceMonitoring(
        () => deleteProductFromStorage(productId),
        'deleteProduct'
      )
      
      setProducts(prev => prev.filter(prod => prod.id !== productId))
      setProductBatches(prev => prev.filter(batch => batch.productId !== productId))
      
      console.log('Product deleted successfully')
      
    } catch (err) {
      const errorMessage = handleError(err, 'delete product')
      setErrorMessages([errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [])

  const addBatch = useCallback(async (batchData: BatchFormData) => {
    setIsLoading(true)
    setErrorMessages([])
    
    try {
      const newBatch: ProductBatch = {
        id: generateBatchId(),
        ...batchData,
        isActive: true,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      }
      
      const { addBatch: addBatchToStorage } = await import('../utils/productStorage')
      await withPerformanceMonitoring(
        () => addBatchToStorage(newBatch),
        'addBatch'
      )
      
      setProductBatches(prev => [newBatch, ...prev])
      setIsBatchModalOpen(false)
      setSelectedProductForBatch(null)
      
      console.log('Batch added successfully:', newBatch.batchNumber)
      
    } catch (err) {
      const errorMessage = handleError(err, 'add batch')
      setErrorMessages([errorMessage])
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Load products/batches from IndexedDB on mount
  useEffect(() => {
    const loadData = async () => {
      setIsLoading(true)
      try {
        const { getAllProducts, getAllBatches, checkDatabaseHealth } = await import('../utils/productStorage')
        
        // Check database health first
        const health = await checkDatabaseHealth()
        if (!health.isHealthy) {
          console.warn('Database health check failed:', health.error)
          // Continue with fallback data
        }
        
        const [loadedProducts, loadedBatches] = await Promise.all([
          withPerformanceMonitoring(() => getAllProducts(), 'loadProducts'),
          withPerformanceMonitoring(() => getAllBatches(), 'loadBatches')
        ])
        
        setProducts(loadedProducts.length ? loadedProducts : sampleProducts)
        setProductBatches(loadedBatches.length ? loadedBatches : sampleProductBatches)
        
        console.log('Data loaded successfully')
        
      } catch (err) {
        const errorMessage = handleError(err, 'load products from storage')
        setErrorMessages([errorMessage])
        // Fallback to sample data
        setProducts(sampleProducts)
        setProductBatches(sampleProductBatches)
      } finally {
        setIsLoading(false)
      }
    }
    
    loadData()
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
  }, [])

  const closeAddModal = useCallback(() => {
    setIsAddModalOpen(false)
    resetForm()
  }, [])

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
  }, [])

  const openBatchModal = useCallback((product: ProductWithBatches) => {
    setSelectedProductForBatch(product)
    setIsBatchModalOpen(true)
  }, [])

  const closeBatchModal = useCallback(() => {
    setIsBatchModalOpen(false)
    setSelectedProductForBatch(null)
  }, [])

  const submitForm = useCallback(() => {
    setErrorMessages([])
    
    const validation = validateProductData(formData)
    if (!validation.isValid) {
      setErrorMessages(validation.errors)
      return false
    }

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
    isLoading,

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
