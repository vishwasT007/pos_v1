import { describe, it, expect, beforeEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import DealerReturnModal from '../DealerReturnModal'
import { ProductWithBatches } from '../../types/product.types'

// Mock sample data
const mockProducts: ProductWithBatches[] = [
  {
    id: 'PROD1',
    name: 'UREA',
    hsnCode: '31021000',
    gstRate: 5,
    unit: 'pack',
    category: 'Fertilizers',
    brand: 'Zuari Agro Chemicals Ltd',
    description: 'Nitrogen fertilizer',
    reorderLevel: 10,
    isActive: true,
    createdAt: '2024-01-01T00:00:00.000Z',
    updatedAt: '2024-01-01T00:00:00.000Z',
    batches: [
      {
        id: 'BATCH1',
        productId: 'PROD1',
        batchNumber: 'B001',
        dealerId: 'DEALER1',
        dealerName: 'Zuari Agro Chemicals Ltd',
        purchaseDate: '2024-01-01',
        expiryDate: '2023-12-01', // Expired
        purchaseRate: 500,
        sellingPrice: 600,
        stockQuantity: 118,
        mrp: 650,
        isActive: true,
        createdAt: '2024-01-01T00:00:00.000Z',
        updatedAt: '2024-01-01T00:00:00.000Z'
      }
    ],
    totalStock: 118,
    totalValue: 70800,
    expiryAlerts: [
      {
        batchId: 'BATCH1',
        batchNumber: 'B001',
        daysUntilExpiry: -30,
        alertLevel: 'critical',
        stockQuantity: 118
      }
    ]
  }
]

const mockOnSubmit = vi.fn().mockResolvedValue(undefined)
const mockOnClose = vi.fn()

const defaultProps = {
  isOpen: true,
  onClose: mockOnClose,
  onSubmit: mockOnSubmit,
  products: mockProducts,
  selectedBatchId: undefined,
  selectedProductId: undefined
}

describe('DealerReturnModal', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders correctly when open', () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    expect(screen.getByText('Return to Dealer')).toBeInTheDocument()
    expect(screen.getByText('Select expired products to return to dealer')).toBeInTheDocument()
    expect(screen.getByText('Expired Products')).toBeInTheDocument()
  })

  it('does not render when closed', () => {
    render(<DealerReturnModal {...defaultProps} isOpen={false} />)
    
    expect(screen.queryByText('Return to Dealer')).not.toBeInTheDocument()
  })

  it('shows expired products for selected dealer', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(() => {
      expect(screen.getByText('UREA')).toBeInTheDocument()
      expect(screen.getByText('Batch: B001')).toBeInTheDocument()
      expect(screen.getByText('₹500')).toBeInTheDocument()
    })
  })

  it('validates form before submission', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Try to submit without selecting dealer
    const submitButton = screen.getByText('Create Return Invoice')
    fireEvent.click(submitButton)
    
    await waitFor(() => {
      expect(screen.getByText('Please select a dealer')).toBeInTheDocument()
    })
  })

  it('handles quantity changes correctly', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(() => {
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '50' } })
      
      expect(screen.getByText('₹25000.00')).toBeInTheDocument() // 50 * 500
    })
  })

  it('prevents quantity exceeding available stock', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(() => {
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '200' } }) // More than available 118
      
      // Should be capped at 118
      expect(quantityInput).toHaveValue(118)
    })
  })

  it('handles select all functionality', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(() => {
      const selectAllButton = screen.getByText('Select All')
      fireEvent.click(selectAllButton)
      
      const quantityInput = screen.getByDisplayValue('118')
      expect(quantityInput).toBeInTheDocument()
    })
  })

  it('handles clear all functionality', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(() => {
      const clearAllButton = screen.getByText('Clear All')
      fireEvent.click(clearAllButton)
      
      const quantityInput = screen.getByDisplayValue('0')
      expect(quantityInput).toBeInTheDocument()
    })
  })

  it('submits form successfully with valid data', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(async () => {
      // Set quantity
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '50' } })
      
      // Submit form
      const submitButton = screen.getByText('Create Return Invoice')
      fireEvent.click(submitButton)
      
      await waitFor(() => {
        expect(mockOnSubmit).toHaveBeenCalledWith({
          dealerId: 'DEALER1',
          dealerName: 'Zuari Agro Chemicals Ltd',
          items: expect.arrayContaining([
            expect.objectContaining({
              batchId: 'BATCH1',
              productId: 'PROD1',
              productName: 'UREA',
              quantity: 50,
              purchaseRate: 500,
              returnValue: 25000
            })
          ]),
          returnDate: expect.any(String),
          notes: ''
        })
      })
    })
  })

  it('shows loading state during submission', async () => {
    const slowOnSubmit = vi.fn().mockImplementation(() => new Promise(resolve => setTimeout(resolve, 100)))
    
    render(<DealerReturnModal {...defaultProps} onSubmit={slowOnSubmit} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(async () => {
      // Set quantity
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '50' } })
      
      // Submit form
      const submitButton = screen.getByText('Create Return Invoice')
      fireEvent.click(submitButton)
      
      // Should show loading state
      expect(screen.getByText('Creating Return...')).toBeInTheDocument()
      expect(screen.getByDisplayValue('Select a dealer')).toBeDisabled()
    })
  })

  it('handles submission errors gracefully', async () => {
    const errorOnSubmit = vi.fn().mockRejectedValue(new Error('Database error'))
    
    render(<DealerReturnModal {...defaultProps} onSubmit={errorOnSubmit} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(async () => {
      // Set quantity
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '50' } })
      
      // Submit form
      const submitButton = screen.getByText('Create Return Invoice')
      fireEvent.click(submitButton)
      
      await waitFor(() => {
        expect(screen.getByText('Database error')).toBeInTheDocument()
      })
    })
  })

  it('initializes with selected batch when provided', () => {
    render(<DealerReturnModal {...defaultProps} selectedBatchId="BATCH1" selectedProductId="PROD1" />)
    
    // Should automatically select the dealer and set quantity
    expect(screen.getByDisplayValue('Zuari Agro Chemicals Ltd')).toBeInTheDocument()
  })

  it('validates return date', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Set future date
    const dateInput = screen.getByDisplayValue(new Date().toISOString().split('T')[0])
    const futureDate = new Date()
    futureDate.setDate(futureDate.getDate() + 1)
    fireEvent.change(dateInput, { target: { value: futureDate.toISOString().split('T')[0] } })
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(async () => {
      // Set quantity
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '50' } })
      
      // Submit form
      const submitButton = screen.getByText('Create Return Invoice')
      fireEvent.click(submitButton)
      
      await waitFor(() => {
        expect(screen.getByText('Return date cannot be in the future')).toBeInTheDocument()
      })
    })
  })

  it('calculates total return value correctly', async () => {
    render(<DealerReturnModal {...defaultProps} />)
    
    // Select dealer
    const dealerSelect = screen.getByDisplayValue('Select a dealer')
    fireEvent.change(dealerSelect, { target: { value: 'DEALER1' } })
    
    await waitFor(() => {
      // Set quantity
      const quantityInput = screen.getByDisplayValue('0')
      fireEvent.change(quantityInput, { target: { value: '100' } })
      
      // Check summary
      expect(screen.getByText('₹50000.00')).toBeInTheDocument() // 100 * 500
      expect(screen.getByText('Items Selected:')).toBeInTheDocument()
      expect(screen.getByText('1')).toBeInTheDocument()
    })
  })
})
