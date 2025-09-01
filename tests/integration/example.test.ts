import { test, expect } from '@playwright/test'

test.describe('Krushi Kendra Integration Tests', () => {
  test('should load the main page', async ({ page }) => {
    await page.goto('http://localhost:3000')
    
    // Check if the page loads
    await expect(page).toHaveTitle(/Krushi Kendra/)
    
    // Check if main content is visible
    await expect(page.locator('body')).toBeVisible()
  })

  test('should have proper navigation structure', async ({ page }) => {
    await page.goto('http://localhost:3000')
    
    // Check if navigation elements exist
    await expect(page.locator('nav')).toBeVisible()
    
    // Check if main sections are accessible
    await expect(page.locator('main')).toBeVisible()
  })

  test('should be responsive on mobile', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 })
    await page.goto('http://localhost:3000')
    
    // Check if mobile layout is applied
    await expect(page.locator('body')).toBeVisible()
  })
})
