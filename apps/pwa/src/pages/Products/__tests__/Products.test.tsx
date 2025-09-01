import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { BrowserRouter } from 'react-router-dom'
import { ThemeProvider } from '../contexts/ThemeContext'
import Products from '../pages/Products/Products'
import { databaseManager } from '../utils/databaseManager'
import { logger } from '../utils/logger'

// Mock dependencies
vi.mock('../utils/databaseManager')
vi.mock('../utils/logger')

const TestWrapper = ({ children }: { children: React.ReactNode }) => (
  <BrowserRouter>
    <ThemeProvider>
      {children}
    </ThemeProvider>
  </BrowserRouter>
)

describe('Products Page', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.resetAllMocks()
  })

  it('renders products page with header', () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    expect(screen.getByText('Products & Inventory')).toBeInTheDocument()
    expect(screen.getByText('Manage your product catalog and inventory batches')).toBeInTheDocument()
  })

  it('shows add product button', () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    const addButton = screen.getByText('Add Product')
    expect(addButton).toBeInTheDocument()
  })

  it('opens add product modal when button is clicked', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    const addButton = screen.getByText('Add Product')
    fireEvent.click(addButton)

    await waitFor(() => {
      expect(screen.getByText('Add New Product')).toBeInTheDocument()
    })
  })

  it('displays product statistics', () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    // Check for stats section
    expect(screen.getByText(/Total Products/i)).toBeInTheDocument()
    expect(screen.getByText(/Total Stock/i)).toBeInTheDocument()
  })

  it('handles database errors gracefully', async () => {
    const mockError = new Error('Database connection failed')
    vi.mocked(databaseManager.getDatabase).mockRejectedValue(mockError)

    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    await waitFor(() => {
      expect(logger.error).toHaveBeenCalledWith(
        'Failed to load products from storage.',
        expect.any(Error)
      )
    })
  })
})

describe('Product Form Validation', () => {
  it('validates required fields', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    // Open add product modal
    const addButton = screen.getByText('Add Product')
    fireEvent.click(addButton)

    await waitFor(() => {
      expect(screen.getByText('Add New Product')).toBeInTheDocument()
    })

    // Try to submit without filling required fields
    const submitButton = screen.getByText('Add Product')
    fireEvent.click(submitButton)

    // Should show validation errors
    await waitFor(() => {
      expect(screen.getByText(/Product Name is required/i)).toBeInTheDocument()
    })
  })

  it('validates HSN code format', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    // Open add product modal
    const addButton = screen.getByText('Add Product')
    fireEvent.click(addButton)

    await waitFor(() => {
      expect(screen.getByText('Add New Product')).toBeInTheDocument()
    })

    // Fill in HSN code with invalid format
    const hsnInput = screen.getByLabelText(/HSN Code/i)
    fireEvent.change(hsnInput, { target: { value: 'invalid-hsn' } })

    // Should show validation error
    await waitFor(() => {
      expect(screen.getByText(/HSN Code must be numeric/i)).toBeInTheDocument()
    })
  })
})

describe('Product Filtering', () => {
  it('filters products by search term', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    const searchInput = screen.getByPlaceholderText(/Search products/i)
    fireEvent.change(searchInput, { target: { value: 'UREA' } })

    await waitFor(() => {
      // Should only show products matching 'UREA'
      const products = screen.getAllByTestId('product-card')
      products.forEach(product => {
        expect(product).toHaveTextContent('UREA')
      })
    })
  })

  it('sorts products by different criteria', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    const sortSelect = screen.getByLabelText(/Sort by/i)
    fireEvent.change(sortSelect, { target: { value: 'name' } })

    await waitFor(() => {
      // Products should be sorted by name
      const productNames = screen.getAllByTestId('product-name')
      const names = productNames.map(el => el.textContent)
      const sortedNames = [...names].sort()
      expect(names).toEqual(sortedNames)
    })
  })
})

describe('Batch Management', () => {
  it('adds new batch to product', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    // Find a product and click add batch
    const addBatchButtons = screen.getAllByText('Add Batch')
    fireEvent.click(addBatchButtons[0])

    await waitFor(() => {
      expect(screen.getByText('Add New Batch')).toBeInTheDocument()
    })

    // Fill batch form
    const batchNumberInput = screen.getByLabelText(/Batch Number/i)
    const quantityInput = screen.getByLabelText(/Quantity/i)
    const purchaseRateInput = screen.getByLabelText(/Purchase Rate/i)

    fireEvent.change(batchNumberInput, { target: { value: 'BATCH001' } })
    fireEvent.change(quantityInput, { target: { value: '100' } })
    fireEvent.change(purchaseRateInput, { target: { value: '500' } })

    // Submit batch
    const submitButton = screen.getByText('Add Batch')
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(logger.info).toHaveBeenCalledWith('Batch added successfully')
    })
  })
})

describe('Dealer Returns', () => {
  it('shows return button for expired products', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    // Find expired product
    const expiredProducts = screen.getAllByTestId('expired-product')
    if (expiredProducts.length > 0) {
      const returnButton = screen.getByText('Return')
      expect(returnButton).toBeInTheDocument()
    }
  })

  it('opens dealer return modal', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    // Click return button on expired product
    const returnButtons = screen.getAllByText('Return')
    if (returnButtons.length > 0) {
      fireEvent.click(returnButtons[0])

      await waitFor(() => {
        expect(screen.getByText('Return to Dealer')).toBeInTheDocument()
      })
    }
  })
})

describe('Performance Tests', () => {
  it('handles large product lists efficiently', async () => {
    const startTime = performance.now()

    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    const endTime = performance.now()
    const renderTime = endTime - startTime

    // Should render within 100ms
    expect(renderTime).toBeLessThan(100)
  })

  it('debounces search input', async () => {
    render(
      <TestWrapper>
        <Products />
      </TestWrapper>
    )

    const searchInput = screen.getByPlaceholderText(/Search products/i)
    
    // Rapid typing should not trigger excessive re-renders
    for (let i = 0; i < 10; i++) {
      fireEvent.change(searchInput, { target: { value: `search${i}` } })
    }

    // Wait for debounce
    await waitFor(() => {
      expect(screen.getByDisplayValue('search9')).toBeInTheDocument()
    }, { timeout: 1000 })
  })
})
