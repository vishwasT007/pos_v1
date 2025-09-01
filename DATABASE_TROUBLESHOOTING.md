# 🔧 Database Troubleshooting Guide

## 🚨 Common Issues and Solutions

### 1. **VersionError: The requested version (1) is less than the existing version (2)**

**Problem**: Database version mismatch between different parts of the application.

**Solution**: 
- ✅ **Fixed**: Updated `productStorage.ts` to use version 2
- ✅ **Fixed**: Added proper database upgrade handling
- ✅ **Fixed**: Added database health checks

**If you still see this error**:
1. Clear your browser's IndexedDB storage:
   - Open Developer Tools (F12)
   - Go to Application/Storage tab
   - Find IndexedDB
   - Delete the `krushi-kendra-products` database
   - Refresh the page

### 2. **Database Connection Errors**

**Problem**: Unable to connect to IndexedDB.

**Solutions**:
- Check if IndexedDB is supported in your browser
- Clear browser cache and cookies
- Try in incognito/private mode
- Check if browser storage is full

### 3. **Data Not Loading**

**Problem**: Products or batches not appearing.

**Solutions**:
- Check console for error messages
- Verify database health using the health check function
- Try resetting the database (see below)

## 🛠️ Database Utilities

### Database Health Check
```javascript
import { checkDatabaseHealth } from './utils/productStorage'

const health = await checkDatabaseHealth()
console.log('Database health:', health)
```

### Reset Database (Use with caution!)
```javascript
import { resetDatabase } from './utils/productStorage'

const success = await resetDatabase()
if (success) {
  console.log('Database reset successfully')
  // Refresh the page to reload sample data
  window.location.reload()
}
```

### Manual Database Reset (Browser)
1. Open Developer Tools (F12)
2. Go to Application/Storage tab
3. Find IndexedDB
4. Right-click on `krushi-kendra-products`
5. Select "Delete database"
6. Refresh the page

## 📊 Database Structure

**Database Name**: `krushi-kendra-products`
**Version**: 2

**Object Stores**:
- `products` - Product information
- `batches` - Product batch information  
- `dealer-returns` - Dealer return records

## 🔍 Debugging Tips

### 1. **Check Console Logs**
Look for these messages:
- ✅ "Data loaded successfully" - Everything is working
- ⚠️ "Database health check failed" - Database issues
- ❌ "Error in loadProducts" - Specific loading errors

### 2. **Verify Database Content**
```javascript
// In browser console
const db = await openDB('krushi-kendra-products', 2)
const products = await db.getAll('products')
const batches = await db.getAll('batches')
console.log('Products:', products.length)
console.log('Batches:', batches.length)
```

### 3. **Test Database Operations**
```javascript
// Test adding a product
import { addProduct } from './utils/productStorage'

const testProduct = {
  id: 'test-' + Date.now(),
  name: 'Test Product',
  hsnCode: '123456',
  gstRate: 18,
  unit: 'kg',
  category: 'Fertilizers',
  brand: 'Test Brand',
  description: 'Test Description',
  reorderLevel: 10,
  isActive: true,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString()
}

await addProduct(testProduct)
console.log('Test product added successfully')
```

## 🚀 Current Status

### ✅ Fixed Issues
1. **Database Version Mismatch** - Updated to version 2
2. **Missing Object Stores** - Added dealer-returns store
3. **Error Handling** - Enhanced with health checks
4. **Fallback Data** - Sample data loads if database fails

### 🔄 Working Features
- ✅ Add Product (with validation)
- ✅ Update Product (with validation)
- ✅ Delete Product (with error handling)
- ✅ Add Batch (with validation)
- ✅ Database health monitoring
- ✅ Automatic fallback to sample data

## 📝 Notes

- The database automatically upgrades from version 1 to version 2
- Sample data is loaded if no existing data is found
- All database operations include error handling and logging
- Database health is checked on application startup
- Reset utilities are available for troubleshooting
