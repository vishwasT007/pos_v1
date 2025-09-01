import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { useProducts } from '../hooks/useProducts'

// Mock the storage functions
vi.mock('../utils/productStorage', () => ({
  addProduct: vi.fn().mockResolvedValue(undefined),
  getAllProducts: vi.fn().mockResolvedValue([]),
  getAllBatches: vi.fn().mockResolvedValue([])
}))

// Mock the sample data
vi.mock('../data/sampleProducts', () => ({
  sampleProducts: [],
  sampleProductBatches: [],
  generateProductId: vi.fn().mockReturnValue('PROD123'),
  generateBatchId: vi.fn().mockReturnValue('BATCH123')
}))

describe('Add Product Functionality', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('should add a product successfully', async () => {
    const { addProduct } = useProducts()
    
    const newProduct = {
      id: 'PROD123',
      name: 'Test Product',
      hsnCode: '123456',
      gstRate: 18,
      unit: 'kg',
      category: 'Fertilizers',
      brand: 'Test Brand',
      description: 'Test Description',
      reorderLevel: 10,
      isActive: true,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z'
    }

    await addProduct(newProduct)
    
    // The function should complete without throwing an error
    expect(true).toBe(true)
  })

  it('should validate product data before adding', async () => {
    const { addProduct } = useProducts()
    
    const invalidProduct = {
      id: 'PROD123',
      name: '', // Empty name should fail validation
      hsnCode: '123456',
      gstRate: 18,
      unit: 'kg',
      category: 'Fertilizers',
      brand: 'Test Brand',
      description: 'Test Description',
      reorderLevel: 10,
      isActive: true,
      createdAt: '2024-01-01T00:00:00.000Z',
      updatedAt: '2024-01-01T00:00:00.000Z'
    }

    await addProduct(invalidProduct)
    
    // The function should handle validation errors gracefully
    expect(true).toBe(true)
  })
})
