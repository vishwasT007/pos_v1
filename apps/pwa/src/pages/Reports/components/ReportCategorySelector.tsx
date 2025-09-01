import React from 'react'
import { TrendingUp, Package, DollarSign, Users, FileText } from 'lucide-react'
import { REPORT_CATEGORIES } from '../types/reports.types'

interface ReportCategorySelectorProps {
  selectedCategory: string
  onSelectCategory: (category: string) => void
}

const ReportCategorySelector: React.FC<ReportCategorySelectorProps> = ({
  selectedCategory,
  onSelectCategory
}) => {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'TrendingUp':
        return <TrendingUp className="w-6 h-6" />
      case 'Package':
        return <Package className="w-6 h-6" />
      case 'DollarSign':
        return <DollarSign className="w-6 h-6" />
      case 'Users':
        return <Users className="w-6 h-6" />
      case 'FileText':
        return <FileText className="w-6 h-6" />
      default:
        return <TrendingUp className="w-6 h-6" />
    }
  }

  const getCategoryDescription = (categoryId: string) => {
    switch (categoryId) {
      case 'sales':
        return 'Track sales performance, revenue trends, and customer behavior'
      case 'inventory':
        return 'Monitor stock levels, low stock alerts, and inventory value'
      case 'financial':
        return 'Analyze profitability, cash flow, and outstanding dues'
      case 'customer':
        return 'Understand customer segments, retention, and lifetime value'
      case 'gst':
        return 'GST compliance reports, GSTR-1, GSTR-2, GSTR-3B, and HSN summaries'
      default:
        return ''
    }
  }

  return (
    <div className="mb-6">
      <h3 className="text-lg font-medium text-gray-900 mb-4">Select Report Category</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {REPORT_CATEGORIES.map((category) => (
          <button
            key={category.id}
            onClick={() => onSelectCategory(category.id)}
            className={`p-6 rounded-lg border-2 transition-all duration-200 hover:shadow-md ${
              selectedCategory === category.id
                ? 'border-green-500 bg-green-50 shadow-md'
                : 'border-gray-200 bg-white hover:border-gray-300'
            }`}
          >
            <div className="text-center">
              <div className={`mx-auto mb-3 p-3 rounded-full ${
                selectedCategory === category.id
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-600'
              }`}>
                {getIcon(category.icon)}
              </div>
              <h4 className={`font-medium mb-2 ${
                selectedCategory === category.id
                  ? 'text-green-800'
                  : 'text-gray-900'
              }`}>
                {category.name}
              </h4>
              <p className={`text-sm ${
                selectedCategory === category.id
                  ? 'text-green-700'
                  : 'text-gray-600'
              }`}>
                {getCategoryDescription(category.id)}
              </p>
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

export default ReportCategorySelector
