import React from 'react'

interface HeaderProps {
  user: any
}

const Header: React.FC<HeaderProps> = ({ user }) => {
  return (
    <div className="bg-white shadow-sm border-b px-6 py-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-800">Header</h1>
        <div className="text-sm text-gray-600">
          Welcome, {user?.name || 'User'}
        </div>
      </div>
    </div>
  )
}

export default Header
