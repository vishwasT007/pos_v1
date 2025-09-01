import React, { useState, useEffect } from 'react'
import { Button } from '@krushi-kendra/ui'
import { Plus, Search, ShoppingCart, Receipt, Trash2, X, Calculator } from 'lucide-react'

interface CartItem {
  id: string
  productId: string
  name: string
  quantity: number
  unit: string
  rate: number
  gstRate: number
  total: number
  gstAmount: number
}

interface Bill {
  id: string
  billNumber: string
  billType: 'KACHHA' | 'PAKKA'
  customerName: string
  customerMobile: string
  items: CartItem[]
  subtotal: number
  gstTotal: number
  discount: number
  grandTotal: number
  paymentMode: string
  createdAt: Date
}

const Sales: React.FC = () => {
  const [cart, setCart] = useState<CartItem[]>([])
  const [bills, setBills] = useState<Bill[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedBillType, setSelectedBillType] = useState<'KACHHA' | 'PAKKA'>('KACHHA')
  const [customerName, setCustomerName] = useState('')
  const [customerMobile, setCustomerMobile] = useState('')
  const [paymentMode, setPaymentMode] = useState('CASH')
  const [discount, setDiscount] = useState(0)
  const [isCartOpen, setIsCartOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState<'cart' | 'billing' | 'payment'>('cart')

  // Mock products for demo - in real app, these would come from database
  const mockProducts = [
    { id: '1', name: 'NPK Fertilizer 20-20-20', rate: 1100, unit: 'kg', gstRate: 5, stock: 50 },
    { id: '2', name: 'Glyphosate Herbicide', rate: 720, unit: 'litre', gstRate: 18, stock: 25 },
    { id: '3', name: 'Hybrid Corn Seeds', rate: 400, unit: 'packet', gstRate: 0, stock: 100 }
  ]

  // Mock bills for demo
  useEffect(() => {
    const mockBills: Bill[] = [
      {
        id: '1',
        billNumber: 'BILL-001',
        billType: 'KACHHA',
        customerName: 'Ram Kumar',
        customerMobile: '9876543210',
        items: [
          {
            id: '1',
            productId: '1',
            name: 'NPK Fertilizer 20-20-20',
            quantity: 5,
            unit: 'kg',
            rate: 1100,
            gstRate: 5,
            total: 5500,
            gstAmount: 275
          }
        ],
        subtotal: 5500,
        gstTotal: 275,
        discount: 0,
        grandTotal: 5775,
        paymentMode: 'CASH',
        createdAt: new Date('2024-01-15')
      }
    ]
    setBills(mockBills)
  }, [])

  const addToCart = (product: any) => {
    const existingItem = cart.find(item => item.productId === product.id)
    
    if (existingItem) {
      setCart(cart.map(item => 
        item.productId === product.id 
          ? { ...item, quantity: item.quantity + 1, total: (item.quantity + 1) * item.rate }
          : item
      ))
    } else {
      const newItem: CartItem = {
        id: Date.now().toString(),
        productId: product.id,
        name: product.name,
        quantity: 1,
        unit: product.unit,
        rate: product.rate,
        gstRate: product.gstRate,
        total: product.rate,
        gstAmount: (product.rate * product.gstRate) / 100
      }
      setCart([...cart, newItem])
    }
  }

  const updateCartItemQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity <= 0) {
      removeFromCart(itemId)
      return
    }

    setCart(cart.map(item => {
      if (item.id === itemId) {
        const total = newQuantity * item.rate
        const gstAmount = (total * item.gstRate) / 100
        return { ...item, quantity: newQuantity, total, gstAmount }
      }
      return item
    }))
  }

  const removeFromCart = (itemId: string) => {
    setCart(cart.filter(item => item.id !== itemId))
  }

  const clearCart = () => {
    setCart([])
    setCustomerName('')
    setCustomerMobile('')
    setDiscount(0)
    setCurrentStep('cart')
  }

  const calculateTotals = () => {
    const subtotal = cart.reduce((sum, item) => sum + item.total, 0)
    const gstTotal = cart.reduce((sum, item) => sum + item.gstAmount, 0)
    const grandTotal = subtotal + gstTotal - discount
    return { subtotal, gstTotal, grandTotal }
  }

  const generateBill = () => {
    if (!customerName.trim()) {
      alert('Please enter customer name')
      return
    }

    const { subtotal, gstTotal, grandTotal } = calculateTotals()
    const billNumber = `BILL-${String(bills.length + 1).padStart(3, '0')}`
    
    const newBill: Bill = {
      id: Date.now().toString(),
      billNumber,
      billType: selectedBillType,
      customerName: customerName.trim(),
      customerMobile: customerMobile.trim(),
      items: [...cart],
      subtotal,
      gstTotal,
      discount,
      grandTotal,
      paymentMode,
      createdAt: new Date()
    }

    setBills([...bills, newBill])
    clearCart()
    setIsCartOpen(false)
    
    // In real app, this would open the bill print dialog
    alert(`Bill generated successfully!\nBill Number: ${billNumber}\nTotal: ₹${grandTotal.toFixed(2)}`)
  }

  const formatCurrency = (amount: number) => `₹${amount.toFixed(2)}`

  const filteredProducts = mockProducts.filter(product =>
    product.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const { subtotal, gstTotal, grandTotal } = calculateTotals()

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Sales & Billing</h1>
          <p className="text-gray-600">Create sales invoices and manage billing</p>
        </div>
        <div className="flex gap-2">
          <Button
            variant="outline"
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2"
          >
            <ShoppingCart className="w-4 h-4" />
            Cart ({cart.length})
          </Button>
          <Button
            onClick={() => setIsCartOpen(true)}
            className="flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            New Sale
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Products Section */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Select Products</h2>
            
            {/* Search */}
            <div className="mb-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <input
                  type="text"
                  placeholder="Search products..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Products Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredProducts.map((product) => (
                <div key={product.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-medium text-gray-900">{product.name}</h3>
                    <span className="text-sm text-gray-500">{product.stock} {product.unit}</span>
                  </div>
                  <div className="text-sm text-gray-600 mb-3">
                    <div>Rate: {formatCurrency(product.rate)}</div>
                    <div>GST: {product.gstRate}%</div>
                  </div>
                  <Button
                    onClick={() => addToCart(product)}
                    size="sm"
                    className="w-full"
                    disabled={product.stock <= 0}
                  >
                    {product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Cart Section */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-lg shadow p-6 sticky top-6">
            <h2 className="text-lg font-semibold mb-4">Shopping Cart</h2>
            
            {cart.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                <ShoppingCart className="w-12 h-12 mx-auto mb-2 text-gray-300" />
                <p>Your cart is empty</p>
                <p className="text-sm">Add products to get started</p>
              </div>
            ) : (
              <>
                {/* Cart Items */}
                <div className="space-y-3 mb-4 max-h-64 overflow-y-auto">
                  {cart.map((item) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      <div className="flex-1">
                        <div className="font-medium text-sm">{item.name}</div>
                        <div className="text-xs text-gray-500">
                          {item.quantity} {item.unit} × {formatCurrency(item.rate)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium text-sm">{formatCurrency(item.total)}</div>
                        <div className="text-xs text-gray-500">GST: {formatCurrency(item.gstAmount)}</div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => updateCartItemQuantity(item.id, item.quantity - 1)}
                          className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-sm hover:bg-gray-300"
                        >
                          -
                        </button>
                        <span className="w-8 text-center text-sm">{item.quantity}</span>
                        <button
                          onClick={() => updateCartItemQuantity(item.id, item.quantity + 1)}
                          className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center text-sm hover:bg-gray-300"
                        >
                          +
                        </button>
                        <button
                          onClick={() => removeFromCart(item.id)}
                          className="ml-2 text-red-500 hover:text-red-700"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cart Summary */}
                <div className="border-t pt-4 space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Subtotal:</span>
                    <span>{formatCurrency(subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>GST Total:</span>
                    <span>{formatCurrency(gstTotal)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Discount:</span>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(Number(e.target.value) || 0)}
                      className="w-20 text-right border border-gray-300 rounded px-2 py-1 text-sm"
                      min="0"
                      max={subtotal}
                    />
                  </div>
                  <div className="border-t pt-2">
                    <div className="flex justify-between font-semibold">
                      <span>Grand Total:</span>
                      <span className="text-lg">{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="mt-4 space-y-2">
                  <Button
                    onClick={() => setCurrentStep('billing')}
                    className="w-full"
                    disabled={cart.length === 0}
                  >
                    Proceed to Billing
                  </Button>
                  <Button
                    variant="outline"
                    onClick={clearCart}
                    className="w-full"
                  >
                    Clear Cart
                  </Button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Recent Bills */}
      <div className="bg-white rounded-lg shadow">
        <div className="p-6 border-b">
          <h2 className="text-lg font-semibold">Recent Bills</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Bill No</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Type</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Amount</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Payment</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {bills.map((bill) => (
                <tr key={bill.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    {bill.billNumber}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    <div>{bill.customerName}</div>
                    <div className="text-gray-500">{bill.customerMobile}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      bill.billType === 'PAKKA' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {bill.billType}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatCurrency(bill.grandTotal)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {bill.paymentMode}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {bill.createdAt.toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex space-x-2">
                      <Button variant="outline" size="sm">
                        <Receipt className="w-3 h-3 mr-1" />
                        Print
                      </Button>
                      <Button variant="outline" size="sm">
                        <Calculator className="w-3 h-3 mr-1" />
                        View
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Billing Modal */}
      {currentStep === 'billing' && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Complete Billing</h2>
              <button
                onClick={() => setCurrentStep('cart')}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Bill Type Selection */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Bill Type</label>
              <div className="flex gap-4">
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="KACHHA"
                    checked={selectedBillType === 'KACHHA'}
                    onChange={(e) => setSelectedBillType(e.target.value as 'KACHHA' | 'PAKKA')}
                    className="mr-2"
                  />
                  Kachha Bill (Non-GST)
                </label>
                <label className="flex items-center">
                  <input
                    type="radio"
                    value="PAKKA"
                    checked={selectedBillType === 'PAKKA'}
                    onChange={(e) => setSelectedBillType(e.target.value as 'KACHHA' | 'PAKKA')}
                    className="mr-2"
                  />
                  Pakka Bill (GST)
                </label>
              </div>
            </div>

            {/* Customer Details */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name *</label>
                <input
                  type="text"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter customer name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
                <input
                  type="text"
                  value={customerMobile}
                  onChange={(e) => setCustomerMobile(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  placeholder="Enter mobile number"
                />
              </div>
            </div>

            {/* Payment Mode */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">Payment Mode</label>
              <select
                value={paymentMode}
                onChange={(e) => setPaymentMode(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              >
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="UPI">UPI</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
                <option value="CHEQUE">Cheque</option>
              </select>
            </div>

            {/* Bill Summary */}
            <div className="bg-gray-50 rounded-lg p-4 mb-4">
              <h3 className="font-medium mb-2">Bill Summary</h3>
              <div className="space-y-1 text-sm">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST Total:</span>
                  <span>{formatCurrency(gstTotal)}</span>
                </div>
                <div className="flex justify-between">
                  <span>Discount:</span>
                  <span>{formatCurrency(discount)}</span>
                </div>
                <div className="flex justify-between font-medium border-t pt-1">
                  <span>Grand Total:</span>
                  <span className="text-lg">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setCurrentStep('cart')}
              >
                Back to Cart
              </Button>
              <Button
                onClick={generateBill}
                disabled={!customerName.trim()}
              >
                Generate Bill
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Sales
