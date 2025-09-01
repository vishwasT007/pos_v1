import { 
  ReportFilters,
  DateRange 
} from '../types/reports.types'

// Formatting Functions
export const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount)
}

export const formatNumber = (num: number): string => {
  return new Intl.NumberFormat('en-IN').format(num)
}

export const formatPercentage = (value: number): string => {
  return `${value.toFixed(1)}%`
}

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  })
}

export const formatDateTime = (dateString: string): string => {
  const date = new Date(dateString)
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

// Date Range Functions
export const getDateRangeFromOption = (option: string): DateRange => {
  const now = new Date()
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  
  switch (option) {
    case 'today':
      return {
        startDate: today.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'yesterday':
      const yesterday = new Date(today)
      yesterday.setDate(yesterday.getDate() - 1)
      return {
        startDate: yesterday.toISOString().split('T')[0],
        endDate: yesterday.toISOString().split('T')[0]
      }
    case 'last7days':
      const last7Days = new Date(today)
      last7Days.setDate(last7Days.getDate() - 7)
      return {
        startDate: last7Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'last30days':
      const last30Days = new Date(today)
      last30Days.setDate(last30Days.getDate() - 30)
      return {
        startDate: last30Days.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'thisMonth':
      const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1)
      return {
        startDate: thisMonth.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'lastMonth':
      const lastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1)
      const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0)
      return {
        startDate: lastMonth.toISOString().split('T')[0],
        endDate: lastMonthEnd.toISOString().split('T')[0]
      }
    case 'thisQuarter':
      const quarter = Math.floor(now.getMonth() / 3)
      const quarterStart = new Date(now.getFullYear(), quarter * 3, 1)
      return {
        startDate: quarterStart.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    case 'thisYear':
      const thisYear = new Date(now.getFullYear(), 0, 1)
      return {
        startDate: thisYear.toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
    default:
      return {
        startDate: new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        endDate: today.toISOString().split('T')[0]
      }
  }
}

export const getDaysBetween = (startDate: string, endDate: string): number => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  const diffTime = Math.abs(end.getTime() - start.getTime())
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24))
}

// Calculation Functions
export const calculateGrowthRate = (current: number, previous: number): number => {
  if (previous === 0) return current > 0 ? 100 : 0
  return ((current - previous) / previous) * 100
}

export const calculatePercentage = (part: number, total: number): number => {
  if (total === 0) return 0
  return (part / total) * 100
}

export const calculateAverage = (values: number[]): number => {
  if (values.length === 0) return 0
  return values.reduce((sum, value) => sum + value, 0) / values.length
}

export const calculateMedian = (values: number[]): number => {
  if (values.length === 0) return 0
  const sorted = [...values].sort((a, b) => a - b)
  const middle = Math.floor(sorted.length / 2)
  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2
  }
  return sorted[middle]
}

export const calculateStandardDeviation = (values: number[]): number => {
  if (values.length === 0) return 0
  const mean = calculateAverage(values)
  const squaredDiffs = values.map(value => Math.pow(value - mean, 2))
  const avgSquaredDiff = calculateAverage(squaredDiffs)
  return Math.sqrt(avgSquaredDiff)
}

// Data Processing Functions
export const sortByValue = <T extends Record<string, any>>(
  data: T[], 
  key: keyof T, 
  order: 'asc' | 'desc' = 'desc'
): T[] => {
  return [...data].sort((a, b) => {
    if (order === 'asc') {
      return a[key] > b[key] ? 1 : -1
    }
    return a[key] < b[key] ? 1 : -1
  })
}

export const limitArray = <T>(array: T[], limit: number): T[] => {
  return array.slice(0, limit)
}

export const filterByDateRange = <T extends { date?: string; createdAt?: string; purchaseDate?: string }>(
  data: T[], 
  startDate: string, 
  endDate: string
): T[] => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  return data.filter(item => {
    const itemDate = new Date(item.date || item.createdAt || item.purchaseDate || '')
    return itemDate >= start && itemDate <= end
  })
}

export const groupBy = <T, K extends keyof T>(
  data: T[], 
  key: K
): Record<string, T[]> => {
  return data.reduce((groups, item) => {
    const groupKey = String(item[key])
    if (!groups[groupKey]) {
      groups[groupKey] = []
    }
    groups[groupKey].push(item)
    return groups
  }, {} as Record<string, T[]>)
}

export const aggregateByKey = <T>(
  data: T[], 
  key: keyof T, 
  valueKey: keyof T
): Record<string, number> => {
  return data.reduce((aggregated, item) => {
    const groupKey = String(item[key])
    const value = Number(item[valueKey]) || 0
    
    if (!aggregated[groupKey]) {
      aggregated[groupKey] = 0
    }
    aggregated[groupKey] += value
    
    return aggregated
  }, {} as Record<string, number>)
}

// Chart Data Preparation Functions
export const prepareChartData = (data: any[], xKey: string, yKey: string) => {
  return data.map(item => ({
    x: item[xKey],
    y: item[yKey]
  }))
}

export const preparePieChartData = (data: any[], labelKey: string, valueKey: string) => {
  return data.map(item => ({
    label: item[labelKey],
    value: item[valueKey]
  }))
}

export const prepareBarChartData = (data: any[], xKey: string, yKey: string) => {
  return data.map(item => ({
    category: item[xKey],
    value: item[yKey]
  }))
}

// Export Functions
export const exportToCSV = (data: any[], filename: string) => {
  if (data.length === 0) return
  
  const headers = Object.keys(data[0])
  const csvContent = [
    headers.join(','),
    ...data.map(row => 
      headers.map(header => {
        const value = row[header]
        return typeof value === 'string' && value.includes(',') ? `"${value}"` : value
      }).join(',')
    )
  ].join('\n')
  
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.csv`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

export const exportToJSON = (data: any, filename: string) => {
  const jsonContent = JSON.stringify(data, null, 2)
  const blob = new Blob([jsonContent], { type: 'application/json' })
  const link = document.createElement('a')
  const url = URL.createObjectURL(blob)
  link.setAttribute('href', url)
  link.setAttribute('download', `${filename}.json`)
  link.style.visibility = 'hidden'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

// Validation Functions
export const validateDateRange = (startDate: string, endDate: string): boolean => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  return start <= end
}

export const validateFilters = (filters: ReportFilters): boolean => {
  if (!filters.dateRange.startDate || !filters.dateRange.endDate) {
    return false
  }
  return validateDateRange(filters.dateRange.startDate, filters.dateRange.endDate)
}

// Utility Functions
export const debounce = <T extends (...args: any[]) => any>(
  func: T, 
  wait: number
): ((...args: Parameters<T>) => void) => {
  let timeout: NodeJS.Timeout
  return (...args: Parameters<T>) => {
    clearTimeout(timeout)
    timeout = setTimeout(() => func(...args), wait)
  }
}

export const throttle = <T extends (...args: any[]) => any>(
  func: T, 
  limit: number
): ((...args: Parameters<T>) => void) => {
  let inThrottle: boolean
  return (...args: Parameters<T>) => {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

export const generateId = (): string => {
  return Math.random().toString(36).substr(2, 9)
}

export const formatFileSize = (bytes: number): string => {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
}
