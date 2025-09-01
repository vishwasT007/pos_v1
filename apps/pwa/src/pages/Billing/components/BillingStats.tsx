import { InvoiceStats as InvoiceStatsType } from '../types/billing.types'
import { formatCurrency } from '../utils/billingHelpers'
import { TrendingUp, TrendingDown, DollarSign, FileText, AlertTriangle } from 'lucide-react'

interface BillingStatsProps {
  stats: InvoiceStatsType
}

const BillingStats: React.FC<BillingStatsProps> = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Invoices',
      value: stats.totalInvoices.toString(),
      icon: FileText,
      color: 'bg-blue-500',
      change: null
    },
    {
      title: 'Total Amount',
      value: formatCurrency(stats.totalAmount),
      icon: DollarSign,
      color: 'bg-green-500',
      change: null
    },
    {
      title: 'Total Paid',
      value: formatCurrency(stats.totalPaid),
      icon: TrendingUp,
      color: 'bg-emerald-500',
      change: null
    },
    {
      title: 'Total Outstanding',
      value: formatCurrency(stats.totalOutstanding),
      icon: TrendingDown,
      color: 'bg-orange-500',
      change: null
    },
    {
      title: 'Total Advance',
      value: formatCurrency(stats.totalAdvance),
      icon: TrendingUp,
      color: 'bg-purple-500',
      change: null
    },
    {
      title: 'Overdue',
      value: `${stats.overdueInvoices} invoices`,
      subValue: formatCurrency(stats.overdueAmount),
      icon: AlertTriangle,
      color: 'bg-red-500',
      change: null
    }
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-600 mb-1">
                {stat.title}
              </p>
              <p className="text-2xl font-bold text-gray-900">
                {stat.value}
              </p>
              {stat.subValue && (
                <p className="text-sm text-gray-500 mt-1">
                  {stat.subValue}
                </p>
              )}
            </div>
            <div className={`${stat.color} p-3 rounded-full`}>
              <stat.icon className="h-6 w-6 text-white" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export default BillingStats
