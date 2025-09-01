import React from 'react'
import { Building2, TrendingUp, DollarSign, Users } from 'lucide-react'
import { DealerStats as DealerStatsType } from '../types/dealer.types'
import { formatCurrency } from '../utils/dealerHelpers'

interface DealerStatsProps {
  stats: DealerStatsType
}

const DealerStats: React.FC<DealerStatsProps> = ({ stats }) => {
  const statCards = [
    {
      title: 'Total Dealers',
      value: stats.totalDealers,
      icon: Building2,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Active Dealers',
      value: stats.activeDealers,
      icon: Users,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    },
    {
      title: 'Total Outstanding',
      value: formatCurrency(stats.totalOutstanding),
      icon: DollarSign,
      color: 'text-red-600',
      bgColor: 'bg-red-50'
    },
    {
      title: 'Total Advance',
      value: formatCurrency(stats.totalAdvance),
      icon: TrendingUp,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    }
  ]

  return (
    <div className="space-y-6">
      {/* Main Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <div key={index} className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-full ${stat.bgColor}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Dealers Summary */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-blue-600" />
            <h3 className="text-lg font-medium text-gray-900">Dealers Summary</h3>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <span className="text-gray-700">Dealers with Credit</span>
              <span className="font-semibold text-blue-600">{stats.dealersWithCredit}</span>
            </div>
            <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
              <span className="text-gray-700">Dealers with Advance</span>
              <span className="font-semibold text-orange-600">{stats.dealersWithAdvance}</span>
            </div>
          </div>
        </div>


      </div>


    </div>
  )
}

export default DealerStats
