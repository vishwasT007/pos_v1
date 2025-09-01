import { BrowserRouter as Router, Routes, Route } from 'react-router-dom'
import { ThemeProvider } from './contexts/ThemeContext'
import Layout from './components/Layout/Layout'
import Dashboard from './pages/Dashboard/Dashboard'
import Products from './pages/Products/Products'
import Sales from './pages/Sales/Sales'
import Billing from './pages/Billing/Billing'
import Customers from './pages/Customers/Customers'
import Dealers from './pages/Dealers/Dealers'
import Purchases from './pages/Purchases/Purchases'
import Reports from './pages/Reports/Reports'
import Settings from './pages/Settings/Settings'
import CustomerLedger from './pages/Customers/pages/CustomerLedger'
import DealerLedger from './pages/Dealers/pages/DealerLedger'
import DayBook from './pages/DayBook/DayBook'
import DealerReturns from './pages/DealerReturns/DealerReturns'

function App() {
  return (
    <ThemeProvider>
      <Router>
        <div className="App">
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="products" element={<Products />} />
              <Route path="sales" element={<Sales />} />
              <Route path="sales-invoice" element={<Billing />} />
              <Route path="customers" element={<Customers />} />
              <Route path="customers/:id/ledger" element={<CustomerLedger />} />
              <Route path="dealers" element={<Dealers />} />
              <Route path="dealers/:id/ledger" element={<DealerLedger />} />
              <Route path="purchases" element={<Purchases />} />
              <Route path="reports" element={<Reports />} />
              <Route path="daybook" element={<DayBook />} />
              <Route path="dealer-returns" element={<DealerReturns />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </div>
      </Router>
    </ThemeProvider>
  )
}

export default App
