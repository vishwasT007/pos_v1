import React from 'react'
import { Grid, List } from 'lucide-react'
import { ViewMode } from '../types/customer.types'

interface ViewToggleProps {
  viewMode: ViewMode
  onViewModeChange: (mode: ViewMode) => void
}

const ViewToggle: React.FC<ViewToggleProps> = ({ viewMode, onViewModeChange }) => {
  return (
    <div className="flex items-center space-x-1 bg-gray-100 p-1 rounded-lg">
      <button
        onClick={() => onViewModeChange('cards')}
        className={`p-2 rounded-md transition-colors ${
          viewMode === 'cards'
            ? 'bg-white text-green-600 shadow-sm'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
        }`}
        title="Card View"
      >
        <Grid className="w-4 h-4" />
      </button>
      <button
        onClick={() => onViewModeChange('list')}
        className={`p-2 rounded-md transition-colors ${
          viewMode === 'list'
            ? 'bg-white text-green-600 shadow-sm'
            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'
        }`}
        title="List View"
      >
        <List className="w-4 h-4" />
      </button>
    </div>
  )
}

export default ViewToggle
