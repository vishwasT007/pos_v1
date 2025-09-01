import React, { useEffect, useState } from 'react'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import { AuthProvider } from './contexts/AuthContext'
import { LicenseProvider } from './contexts/LicenseContext'
import { DatabaseProvider } from './contexts/DatabaseContext'
import { ToastProvider } from './contexts/ToastContext'

// Layout Components
import Layout from './components/Layout/Layout'
import Sidebar from './components/Layout/Sidebar'
import Header from './components/Layout/Header'

// Page Components
import Dashboard from './pages/Dashboard'
import Login from './pages/Auth/Login'
import Products from './pages/Products/Products'
import AddProduct from './pages/Products/AddProduct'
import EditProduct from './pages/Products/EditProduct'
import Sales from './pages/Sales/Sales'
import NewSale from './pages/Sales/NewSale'
import ViewSale from './pages/Sales/ViewSale'
import Purchases from './pages/Purchases/Purchases'
import NewPurchase from './pages/Purchases/NewPurchase'
import Customers from './pages/Customers/Customers'
import AddCustomer from './pages/Customers/AddCustomer'
import EditCustomer from './pages/Customers/EditCustomer'
import Dealers from './pages/Dealers/Dealers'
import AddDealer from './pages/Dealers/AddDealer'
import EditDealer from './pages/Dealers/EditDealer'
import Reports from './pages/Reports/Reports'
import Settings from './pages/Settings/Settings'
import Backup from './pages/Backup/Backup'
import License from './pages/License/License'

// Components
import LoadingScreen from './components/Common/LoadingScreen'
import LicenseCheck from './components/Common/LicenseCheck'

// Hooks
import { useAuth } from './hooks/useAuth'
import { useLicense } from './hooks/useLicense'
import { useDatabase } from './hooks/useDatabase'

// Types
import { User } from '@krushi-kendra/auth'

function App() {
  const [isLoading, setIsLoading] = useState(true)
  const [isInitialized, setIsInitialized] = useState(false)

  useEffect(() => {
    const initializeApp = async () => {
      try {
        // Initialize database connection
        // Initialize license check
        // Load user preferences
        await new Promise(resolve => setTimeout(resolve, 1000)) // Simulate initialization
        
        setIsInitialized(true)
      } catch (error) {
        console.error('App initialization failed:', error)
      } finally {
        setIsLoading(false)
      }
    }

    initializeApp()
  }, [])

  if (isLoading) {
    return <LoadingScreen />
  }

  if (!isInitialized) {
    return <div>Initialization failed. Please restart the application.</div>
  }

  return (
    <ThemeProvider>
      <ToastProvider>
        <DatabaseProvider>
          <LicenseProvider>
            <AuthProvider>
              <AppContent />
            </AuthProvider>
          </LicenseProvider>
        </DatabaseProvider>
      </ToastProvider>
    </ThemeProvider>
  )
}

function AppContent() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth()
  const { isLicenseValid, isLoading: licenseLoading } = useLicense()
  const { isConnected, isLoading: dbLoading } = useDatabase()

  // Show loading while checking authentication, license, and database
  if (authLoading || licenseLoading || dbLoading) {
    return <LoadingScreen />
  }

  // Check license validity
  if (!isLicenseValid) {
    return <LicenseCheck />
  }

  // Check database connection
  if (!isConnected) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Database Connection Failed</h2>
          <p className="text-gray-600 mb-4">Unable to connect to the database.</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  // Show login if not authenticated
  if (!isAuthenticated) {
    return <Login />
  }

  // Main authenticated app
  return (
    <Router>
      <Layout>
        <Sidebar />
        <div className="flex-1 flex flex-col">
          <Header user={user!} />
          <main className="flex-1 overflow-auto bg-gray-50 p-6">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />
              
              {/* Products */}
              <Route path="/products" element={<Products />} />
              <Route path="/products/add" element={<AddProduct />} />
              <Route path="/products/edit/:id" element={<EditProduct />} />
              
              {/* Sales */}
              <Route path="/sales" element={<Sales />} />
              <Route path="/sales/new" element={<NewSale />} />
              <Route path="/sales/:id" element={<ViewSale />} />
              
              {/* Purchases */}
              <Route path="/purchases" element={<Purchases />} />
              <Route path="/purchases/new" element={<NewPurchase />} />
              
              {/* Customers */}
              <Route path="/customers" element={<Customers />} />
              <Route path="/customers/add" element={<AddCustomer />} />
              <Route path="/customers/edit/:id" element={<EditCustomer />} />
              
              {/* Dealers */}
              <Route path="/dealers" element={<Dealers />} />
              <Route path="/dealers/add" element={<AddDealer />} />
              <Route path="/dealers/edit/:id" element={<EditDealer />} />
              
              {/* Reports */}
              <Route path="/reports" element={<Reports />} />
              
              {/* Settings */}
              <Route path="/settings" element={<Settings />} />
              <Route path="/backup" element={<Backup />} />
              <Route path="/license" element={<License />} />
              
              {/* Catch all */}
              <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
          </main>
        </div>
      </Layout>
    </Router>
  )
}

export default App
