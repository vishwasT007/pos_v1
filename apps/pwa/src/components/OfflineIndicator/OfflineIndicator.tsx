import React, { useState, useEffect } from 'react'
import { Wifi, WifiOff, RefreshCw, AlertTriangle, CheckCircle, Clock } from 'lucide-react'

interface OfflineIndicatorProps {
  className?: string
}

interface SyncStatus {
  isOnline: boolean
  isSyncing: boolean
  pendingItems: number
  lastSync: number | null
  syncErrors: string[]
}

const OfflineIndicator: React.FC<OfflineIndicatorProps> = ({ className = '' }) => {
  const [isOnline, setIsOnline] = useState(navigator.onLine)
  const [syncStatus, setSyncStatus] = useState<SyncStatus>({
    isOnline: navigator.onLine,
    isSyncing: false,
    pendingItems: 0,
    lastSync: null,
    syncErrors: []
  })
  const [showDetails, setShowDetails] = useState(false)
  const [lastUpdate, setLastUpdate] = useState(Date.now())

  useEffect(() => {
    const handleOnline = () => setIsOnline(true)
    const handleOffline = () => setIsOnline(false)

    window.addEventListener('online', handleOnline)
    window.addEventListener('offline', handleOffline)

    // Update sync status periodically
    const updateInterval = setInterval(updateSyncStatus, 5000)
    updateSyncStatus() // Initial update

    return () => {
      window.removeEventListener('online', handleOnline)
      window.removeEventListener('offline', handleOffline)
      clearInterval(updateInterval)
    }
  }, [])

  const updateSyncStatus = async () => {
    try {
      // In a real app, this would call the sync service
      // For now, we'll simulate the status
      const mockStatus: SyncStatus = {
        isOnline: navigator.onLine,
        isSyncing: Math.random() > 0.8, // Randomly show syncing
        pendingItems: Math.floor(Math.random() * 10),
        lastSync: Date.now() - Math.random() * 300000, // Random time within 5 minutes
        syncErrors: Math.random() > 0.9 ? ['Sample sync error'] : []
      }
      
      setSyncStatus(mockStatus)
      setLastUpdate(Date.now())
    } catch (error) {
      console.error('Failed to update sync status:', error)
    }
  }

  const handleManualSync = async () => {
    try {
      setSyncStatus(prev => ({ ...prev, isSyncing: true }))
      
      // Simulate sync process
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      // Update status after sync
      await updateSyncStatus()
    } catch (error) {
      console.error('Manual sync failed:', error)
    }
  }

  const formatTimeAgo = (timestamp: number): string => {
    const now = Date.now()
    const diff = now - timestamp
    const minutes = Math.floor(diff / 60000)
    
    if (minutes < 1) return 'Just now'
    if (minutes === 1) return '1 minute ago'
    if (minutes < 60) return `${minutes} minutes ago`
    
    const hours = Math.floor(minutes / 60)
    if (hours === 1) return '1 hour ago'
    if (hours < 24) return `${hours} hours ago`
    
    const days = Math.floor(hours / 24)
    if (days === 1) return '1 day ago'
    return `${days} days ago`
  }

  const getStatusColor = (): string => {
    if (!isOnline) return 'text-red-600 bg-red-100'
    if (syncStatus.syncErrors.length > 0) return 'text-orange-600 bg-orange-100'
    if (syncStatus.pendingItems > 0) return 'text-blue-600 bg-blue-100'
    return 'text-green-600 bg-green-100'
  }

  const getStatusIcon = () => {
    if (!isOnline) return <WifiOff className="w-4 h-4" />
    if (syncStatus.syncErrors.length > 0) return <AlertTriangle className="w-4 h-4" />
    if (syncStatus.pendingItems > 0) return <Clock className="w-4 h-4" />
    return <CheckCircle className="w-4 h-4" />
  }

  const getStatusText = (): string => {
    if (!isOnline) return 'Offline'
    if (syncStatus.syncErrors.length > 0) return 'Sync Errors'
    if (syncStatus.pendingItems > 0) return `${syncStatus.pendingItems} Pending`
    return 'All Synced'
  }

  if (isOnline && syncStatus.pendingItems === 0 && syncStatus.syncErrors.length === 0) {
    return null // Don't show indicator when everything is fine
  }

  return (
    <div className={`fixed bottom-4 right-4 z-50 ${className}`}>
      {/* Main Indicator */}
      <div
        className={`flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg cursor-pointer transition-all duration-200 hover:scale-105 ${getStatusColor()}`}
        onClick={() => setShowDetails(!showDetails)}
      >
        {getStatusIcon()}
        <span className="text-sm font-medium">{getStatusText()}</span>
        
        {syncStatus.isSyncing && (
          <RefreshCw className="w-4 h-4 animate-spin" />
        )}
      </div>

      {/* Detailed Status Panel */}
      {showDetails && (
        <div className="absolute bottom-full right-0 mb-2 w-80 bg-white rounded-lg shadow-xl border border-gray-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-900">Connection Status</h3>
            <button
              onClick={() => setShowDetails(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>

          {/* Connection Status */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Status:</span>
              <div className="flex items-center gap-2">
                {isOnline ? (
                  <>
                    <Wifi className="w-4 h-4 text-green-600" />
                    <span className="text-sm text-green-600 font-medium">Online</span>
                  </>
                ) : (
                  <>
                    <WifiOff className="w-4 h-4 text-red-600" />
                    <span className="text-sm text-red-600 font-medium">Offline</span>
                  </>
                )}
              </div>
            </div>

            {/* Sync Status */}
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Sync Status:</span>
              <div className="flex items-center gap-2">
                {syncStatus.isSyncing ? (
                  <>
                    <RefreshCw className="w-4 h-4 text-blue-600 animate-spin" />
                    <span className="text-sm text-blue-600 font-medium">Syncing...</span>
                  </>
                ) : (
                  <span className="text-sm text-gray-900 font-medium">Idle</span>
                )}
              </div>
            </div>

            {/* Pending Items */}
            {syncStatus.pendingItems > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Pending Items:</span>
                <span className="text-sm text-blue-600 font-medium">
                  {syncStatus.pendingItems}
                </span>
              </div>
            )}

            {/* Last Sync */}
            {syncStatus.lastSync && (
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Last Sync:</span>
                <span className="text-sm text-gray-900">
                  {formatTimeAgo(syncStatus.lastSync)}
                </span>
              </div>
            )}

            {/* Sync Errors */}
            {syncStatus.syncErrors.length > 0 && (
              <div className="mt-3 p-3 bg-red-50 rounded-lg border border-red-200">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  <span className="text-sm font-medium text-red-800">Sync Errors</span>
                </div>
                <div className="space-y-1">
                  {syncStatus.syncErrors.slice(0, 3).map((error, index) => (
                    <div key={index} className="text-xs text-red-700">
                      {error}
                    </div>
                  ))}
                  {syncStatus.syncErrors.length > 3 && (
                    <div className="text-xs text-red-600">
                      +{syncStatus.syncErrors.length - 3} more errors
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Last Update */}
            <div className="text-xs text-gray-400 text-center pt-2 border-t">
              Last updated: {formatTimeAgo(lastUpdate)}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 mt-4">
            <button
              onClick={handleManualSync}
              disabled={syncStatus.isSyncing || !isOnline}
              className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-blue-600 text-white text-sm font-medium rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              <RefreshCw className={`w-4 h-4 ${syncStatus.isSyncing ? 'animate-spin' : ''}`} />
              {syncStatus.isSyncing ? 'Syncing...' : 'Sync Now'}
            </button>
            
            <button
              onClick={updateSyncStatus}
              className="px-3 py-2 bg-gray-100 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-200 transition-colors"
            >
              Refresh
            </button>
          </div>

          {/* Offline Mode Info */}
          {!isOnline && (
            <div className="mt-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
              <div className="text-xs text-blue-800">
                <strong>Offline Mode:</strong> You can continue using the app with cached data. 
                Changes will be synced when you're back online.
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default OfflineIndicator
