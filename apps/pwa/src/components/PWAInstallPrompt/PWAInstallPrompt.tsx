import React, { useState, useEffect } from 'react'
import { Download, X, Smartphone, Monitor, Tablet } from 'lucide-react'

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[]
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed'
    platform: string
  }>
  prompt(): Promise<void>
}

interface PWAInstallPromptProps {
  className?: string
}

const PWAInstallPrompt: React.FC<PWAInstallPromptProps> = ({ className = '' }) => {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null)
  const [showPrompt, setShowPrompt] = useState(false)
  const [isInstalled, setIsInstalled] = useState(false)
  const [isInstalling, setIsInstalling] = useState(false)

  useEffect(() => {
    // Check if app is already installed
    const checkIfInstalled = () => {
      if (window.matchMedia('(display-mode: standalone)').matches ||
          (window.navigator as any).standalone === true) {
        setIsInstalled(true)
        return
      }
      
      // Check if app is in home screen (iOS)
      if (window.navigator.userAgent.includes('iPhone') || 
          window.navigator.userAgent.includes('iPad')) {
        // For iOS, we can't detect if it's installed, so we'll show the prompt
        // but with iOS-specific instructions
      }
    }

    checkIfInstalled()

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault()
      setDeferredPrompt(e as BeforeInstallPromptEvent)
      setShowPrompt(true)
    }

    // Listen for appinstalled event
    const handleAppInstalled = () => {
      setIsInstalled(true)
      setShowPrompt(false)
      setDeferredPrompt(null)
      
      // Show success message
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(registration => {
          registration.showNotification('Krushi Kendra', {
            body: 'App installed successfully! You can now access it from your home screen.',
            icon: '/icon-192x192.png',
            badge: '/icon-72x72.png'
          })
        })
      }
    }

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
    window.addEventListener('appinstalled', handleAppInstalled)

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt)
      window.removeEventListener('appinstalled', handleAppInstalled)
    }
  }, [])

  const handleInstallClick = async () => {
    if (!deferredPrompt) return

    try {
      setIsInstalling(true)
      
      // Show the install prompt
      deferredPrompt.prompt()
      
      // Wait for the user to respond to the prompt
      const { outcome } = await deferredPrompt.userChoice
      
      if (outcome === 'accepted') {
        console.log('User accepted the install prompt')
      } else {
        console.log('User dismissed the install prompt')
      }
      
      // Clear the deferredPrompt
      setDeferredPrompt(null)
      setShowPrompt(false)
    } catch (error) {
      console.error('Error during installation:', error)
    } finally {
      setIsInstalling(false)
    }
  }

  const handleDismiss = () => {
    setShowPrompt(false)
    
    // Store dismissal in localStorage to avoid showing again for a while
    localStorage.setItem('pwa-prompt-dismissed', Date.now().toString())
  }

  const handleManualInstall = () => {
    // Show manual installation instructions
    const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent)
    const isAndroid = /Android/.test(navigator.userAgent)
    
    if (isIOS) {
      alert(
        'To install Krushi Kendra on your iPhone/iPad:\n\n' +
        '1. Tap the Share button (square with arrow up)\n' +
        '2. Scroll down and tap "Add to Home Screen"\n' +
        '3. Tap "Add" to confirm\n\n' +
        'The app will now appear on your home screen!'
      )
    } else if (isAndroid) {
      alert(
        'To install Krushi Kendra on your Android device:\n\n' +
        '1. Tap the menu button (three dots)\n' +
        '2. Tap "Add to Home screen"\n' +
        '3. Tap "Add" to confirm\n\n' +
        'The app will now appear on your home screen!'
      )
    } else {
      alert(
        'To install Krushi Kendra on your computer:\n\n' +
        '1. Look for the install icon in your browser\'s address bar\n' +
        '2. Click it and follow the installation prompts\n' +
        '3. The app will be installed and accessible from your desktop!'
      )
    }
  }

  // Don't show if already installed or if user recently dismissed
  if (isInstalled || !showPrompt) {
    return null
  }

  // Check if user recently dismissed (within last 24 hours)
  const lastDismissed = localStorage.getItem('pwa-prompt-dismissed')
  if (lastDismissed) {
    const timeSinceDismissed = Date.now() - parseInt(lastDismissed)
    if (timeSinceDismissed < 24 * 60 * 60 * 1000) { // 24 hours
      return null
    }
  }

  return (
    <div className={`fixed bottom-4 left-4 right-4 z-50 ${className}`}>
      <div className="bg-white rounded-lg shadow-xl border border-gray-200 p-4 max-w-md mx-auto">
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-green-600 rounded-lg flex items-center justify-center">
              <Download className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">
                Install Krushi Kendra
              </h3>
              <p className="text-sm text-gray-600">
                Get quick access to your business management
              </p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Benefits */}
        <div className="space-y-2 mb-4">
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Works offline - no internet required
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Fast access from home screen
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-700">
            <div className="w-2 h-2 bg-green-500 rounded-full"></div>
            Native app experience
          </div>
        </div>

        {/* Device Icons */}
        <div className="flex items-center justify-center gap-4 mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Smartphone className="w-5 h-5" />
            Mobile
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Tablet className="w-5 h-5" />
            Tablet
          </div>
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Monitor className="w-5 h-5" />
            Desktop
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-2">
          {deferredPrompt ? (
            <button
              onClick={handleInstallClick}
              disabled={isInstalling}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {isInstalling ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  Installing...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  Install Now
                </>
              )}
            </button>
          ) : (
            <button
              onClick={handleManualInstall}
              className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4" />
              Install Instructions
            </button>
          )}
          
          <button
            onClick={handleDismiss}
            className="px-4 py-2 text-gray-600 font-medium rounded-lg hover:bg-gray-100 transition-colors"
          >
            Maybe Later
          </button>
        </div>

        {/* Footer */}
        <div className="text-xs text-gray-400 text-center mt-3">
          You can install this app to your device for better experience
        </div>
      </div>
    </div>
  )
}

export default PWAInstallPrompt
