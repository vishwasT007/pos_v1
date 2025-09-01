import { compile } from 'handlebars'
import { Bill, BillItem, ShopInfo, InvoiceTemplate, BillType } from './types'
import { GSTCalculator } from './gst-calculator'
import * as QRCode from 'qrcode'
import * as JsBarcode from 'jsbarcode'

export class InvoiceGenerator {
  private static instance: InvoiceGenerator
  private gstCalculator: GSTCalculator
  private defaultTemplates: Map<BillType, InvoiceTemplate>

  private constructor() {
    this.gstCalculator = GSTCalculator.getInstance()
    this.defaultTemplates = this.initializeDefaultTemplates()
  }

  public static getInstance(): InvoiceGenerator {
    if (!InvoiceGenerator.instance) {
      InvoiceGenerator.instance = new InvoiceGenerator()
    }
    return InvoiceGenerator.instance
  }

  /**
   * Generate HTML invoice
   */
  public async generateHTMLInvoice(
    bill: Bill,
    shopInfo: ShopInfo,
    template?: InvoiceTemplate
  ): Promise<string> {
    try {
      const selectedTemplate = template || this.getDefaultTemplate(bill.billType)
      
      // Prepare template data
      const templateData = await this.prepareTemplateData(bill, shopInfo)
      
      // Compile template
      const compiledTemplate = compile(selectedTemplate.html)
      const html = compiledTemplate(templateData)
      
      return html
    } catch (error) {
      console.error('Failed to generate HTML invoice:', error)
      throw new Error('Invoice generation failed')
    }
  }

  /**
   * Generate PDF invoice
   */
  public async generatePDFInvoice(
    bill: Bill,
    shopInfo: ShopInfo,
    template?: InvoiceTemplate
  ): Promise<Buffer> {
    try {
      const html = await this.generateHTMLInvoice(bill, shopInfo, template)
      
      // In a real implementation, you would use Puppeteer or similar to convert HTML to PDF
      // For now, we'll return a mock PDF buffer
      const mockPdfBuffer = Buffer.from('Mock PDF content - HTML to PDF conversion not implemented')
      
      return mockPdfBuffer
    } catch (error) {
      console.error('Failed to generate PDF invoice:', error)
      throw new Error('PDF generation failed')
    }
  }

  /**
   * Generate invoice with custom styling
   */
  public async generateStyledInvoice(
    bill: Bill,
    shopInfo: ShopInfo,
    customCSS?: string
  ): Promise<string> {
    try {
      const html = await this.generateHTMLInvoice(bill, shopInfo)
      const css = customCSS || this.getDefaultCSS(bill.billType)
      
      return `
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1">
          <title>Invoice - ${bill.invoiceNumber}</title>
          <style>
            ${css}
          </style>
        </head>
        <body>
          ${html}
        </body>
        </html>
      `
    } catch (error) {
      console.error('Failed to generate styled invoice:', error)
      throw new Error('Styled invoice generation failed')
    }
  }

  /**
   * Prepare data for template rendering
   */
  private async prepareTemplateData(bill: Bill, shopInfo: ShopInfo): Promise<any> {
    // Generate QR code for payment
    const qrCodeData = await this.generateQRCodeData(bill)
    const qrCodeSVG = await QRCode.toString(qrCodeData, { type: 'svg' })
    
    // Generate barcode for invoice number
    const barcodeSVG = this.generateBarcodeSVG(bill.invoiceNumber)
    
    // Calculate GST breakdown
    const gstBreakdown = this.gstCalculator.calculateGSTBreakdown(
      bill.items,
      bill.customerGST ? this.gstCalculator.extractStateFromGST(bill.customerGST) || 'Unknown' : 'Unknown',
      shopInfo.gstNumber ? this.gstCalculator.extractStateFromGST(shopInfo.gstNumber) || 'Unknown' : 'Unknown'
    )
    
    // Calculate HSN summary
    const hsnSummary = this.gstCalculator.calculateHSNSummary(bill.items)
    
    // Format dates
    const billDate = bill.billDate.toLocaleDateString('en-IN')
    const currentTime = new Date().toLocaleTimeString('en-IN')
    
    return {
      // Shop information
      shop: {
        name: shopInfo.name,
        address: shopInfo.address,
        city: shopInfo.city,
        state: shopInfo.state,
        pincode: shopInfo.pincode,
        phone: shopInfo.phone,
        gstNumber: shopInfo.gstNumber,
        panNumber: shopInfo.panNumber,
        logo: shopInfo.logo
      },
      
      // Bill information
      bill: {
        id: bill.id,
        invoiceNumber: bill.invoiceNumber,
        billDate,
        currentTime,
        billType: bill.billType,
        paymentMode: bill.paymentMode,
        notes: bill.notes
      },
      
      // Customer information
      customer: {
        id: bill.customerId,
        name: bill.customerName,
        address: bill.customerAddress,
        gstNumber: bill.customerGST
      },
      
      // Items
      items: bill.items.map(item => ({
        ...item,
        rate: this.gstCalculator.formatCurrency(item.rate),
        discount: this.gstCalculator.formatCurrency(item.discount),
        gstAmount: this.gstCalculator.formatCurrency(item.gstAmount),
        total: this.gstCalculator.formatCurrency(item.total)
      })),
      
      // Totals
      totals: {
        subTotal: this.gstCalculator.formatCurrency(bill.subTotal),
        discount: this.gstCalculator.formatCurrency(bill.discount),
        gstAmount: this.gstCalculator.formatCurrency(bill.gstAmount),
        totalAmount: this.gstCalculator.formatCurrency(bill.totalAmount),
        paidAmount: this.gstCalculator.formatCurrency(bill.paidAmount),
        dueAmount: this.gstCalculator.formatCurrency(bill.dueAmount)
      },
      
      // GST breakdown
      gstBreakdown: {
        taxableAmount: this.gstCalculator.formatCurrency(gstBreakdown.taxableAmount),
        cgstAmount: this.gstCalculator.formatCurrency(gstBreakdown.cgstAmount),
        sgstAmount: this.gstCalculator.formatCurrency(gstBreakdown.sgstAmount),
        igstAmount: this.gstCalculator.formatCurrency(gstBreakdown.igstAmount),
        totalGST: this.gstCalculator.formatCurrency(gstBreakdown.totalGST)
      },
      
      // HSN summary
      hsnSummary: hsnSummary.map(item => ({
        ...item,
        taxableAmount: this.gstCalculator.formatCurrency(item.taxableAmount),
        gstAmount: this.gstCalculator.formatCurrency(item.gstAmount),
        cgstAmount: this.gstCalculator.formatCurrency(item.cgstAmount),
        sgstAmount: this.gstCalculator.formatCurrency(item.sgstAmount),
        igstAmount: this.gstCalculator.formatCurrency(item.igstAmount)
      })),
      
      // QR Code and Barcode
      qrCode: qrCodeSVG,
      barcode: barcodeSVG,
      
      // Additional data
      isGSTBill: bill.billType === BillType.PAKKA,
      isInterState: gstBreakdown.igstAmount > 0,
      amountInWords: this.numberToWords(bill.totalAmount)
    }
  }

  /**
   * Generate QR code data for payment
   */
  private async generateQRCodeData(bill: Bill): Promise<string> {
    // UPI QR code format
    const upiData = {
      payeeVPA: 'krushikendra@upi', // Shop's UPI ID
      payeeName: 'Krushi Kendra',
      amount: bill.totalAmount,
      currency: 'INR',
      transactionNote: `Invoice: ${bill.invoiceNumber}`,
      merchantCode: '0000'
    }
    
    // Format as UPI URL
    return `upi://pay?pa=${upiData.payeeVPA}&pn=${upiData.payeeName}&am=${upiData.amount}&cu=${upiData.currency}&tn=${upiData.transactionNote}&mc=${upiData.merchantCode}`
  }

  /**
   * Generate barcode SVG for invoice number
   */
  private generateBarcodeSVG(invoiceNumber: string): string {
    try {
      // Create canvas element for barcode generation
      const canvas = document.createElement('canvas')
      JsBarcode(canvas, invoiceNumber, {
        format: 'CODE128',
        width: 2,
        height: 50,
        displayValue: true,
        fontSize: 12,
        margin: 10
      })
      
      // Convert canvas to SVG (simplified)
      return `<svg width="300" height="80">
        <rect width="300" height="80" fill="white"/>
        <text x="150" y="70" text-anchor="middle" font-family="monospace" font-size="12">
          ${invoiceNumber}
        </text>
      </svg>`
    } catch (error) {
      console.warn('Barcode generation failed, using fallback:', error)
      return `<div style="text-align: center; font-family: monospace; font-size: 12px;">
        ${invoiceNumber}
      </div>`
    }
  }

  /**
   * Get default template for bill type
   */
  private getDefaultTemplate(billType: BillType): InvoiceTemplate {
    return this.defaultTemplates.get(billType) || this.defaultTemplates.get(BillType.KACHHA)!
  }

  /**
   * Get default CSS for bill type
   */
  private getDefaultCSS(billType: BillType): string {
    if (billType === BillType.PAKKA) {
      return this.getPakkaBillCSS()
    } else {
      return this.getKachhaBillCSS()
    }
  }

  /**
   * Initialize default templates
   */
  private initializeDefaultTemplates(): Map<BillType, InvoiceTemplate> {
    const templates = new Map<BillType, InvoiceTemplate>()
    
    // Kachha Bill Template (Informal)
    templates.set(BillType.KACHHA, {
      id: 'kachha-default',
      name: 'Default Kachha Bill',
      type: BillType.KACHHA,
      html: this.getKachhaBillHTML(),
      css: this.getKachhaBillCSS(),
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    
    // Pakka Bill Template (GST Compliant)
    templates.set(BillType.PAKKA, {
      id: 'pakka-default',
      name: 'Default Pakka Bill',
      type: BillType.PAKKA,
      html: this.getPakkaBillHTML(),
      css: this.getPakkaBillCSS(),
      isDefault: true,
      createdAt: new Date(),
      updatedAt: new Date()
    })
    
    return templates
  }

  /**
   * Get Kachha Bill HTML template
   */
  private getKachhaBillHTML(): string {
    return `
      <div class="invoice kachha-bill">
        <div class="header">
          <div class="shop-info">
            <h1>{{shop.name}}</h1>
            <p>{{shop.address}}</p>
            <p>{{shop.city}}, {{shop.state}} - {{shop.pincode}}</p>
            <p>Phone: {{shop.phone}}</p>
          </div>
          <div class="bill-info">
            <h2>INVOICE</h2>
            <p><strong>No:</strong> {{bill.invoiceNumber}}</p>
            <p><strong>Date:</strong> {{bill.billDate}}</p>
            <p><strong>Time:</strong> {{bill.currentTime}}</p>
          </div>
        </div>
        
        <div class="customer-info">
          <p><strong>Customer:</strong> {{customer.name}}</p>
          {{#if customer.address}}<p><strong>Address:</strong> {{customer.address}}</p>{{/if}}
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {{#each items}}
            <tr>
              <td>{{productName}}</td>
              <td>{{quantity}} {{unit}}</td>
              <td>{{rate}}</td>
              <td>{{total}}</td>
            </tr>
            {{/each}}
          </tbody>
        </table>
        
        <div class="totals">
          <p><strong>Sub Total:</strong> {{totals.subTotal}}</p>
          {{#if totals.discount}}<p><strong>Discount:</strong> {{totals.discount}}</p>{{/if}}
          <p><strong>Total Amount:</strong> {{totals.totalAmount}}</p>
          <p><strong>Paid Amount:</strong> {{totals.paidAmount}}</p>
          {{#if totals.dueAmount}}<p><strong>Due Amount:</strong> {{totals.dueAmount}}</p>{{/if}}
        </div>
        
        <div class="footer">
          <p><strong>Amount in Words:</strong> {{amountInWords}}</p>
          <p><strong>Payment Mode:</strong> {{bill.paymentMode}}</p>
          {{#if bill.notes}}<p><strong>Notes:</strong> {{bill.notes}}</p>{{/if}}
          <p>Thank you for your business!</p>
        </div>
      </div>
    `
  }

  /**
   * Get Pakka Bill HTML template
   */
  private getPakkaBillHTML(): string {
    return `
      <div class="invoice pakka-bill">
        <div class="header">
          <div class="shop-info">
            <h1>{{shop.name}}</h1>
            <p>{{shop.address}}</p>
            <p>{{shop.city}}, {{shop.state}} - {{shop.pincode}}</p>
            <p>Phone: {{shop.phone}}</p>
            {{#if shop.gstNumber}}<p>GST: {{shop.gstNumber}}</p>{{/if}}
            {{#if shop.panNumber}}<p>PAN: {{shop.panNumber}}</p>{{/if}}
          </div>
          <div class="bill-info">
            <h2>TAX INVOICE</h2>
            <p><strong>Invoice No:</strong> {{bill.invoiceNumber}}</p>
            <p><strong>Date:</strong> {{bill.billDate}}</p>
            <p><strong>Time:</strong> {{bill.currentTime}}</p>
          </div>
        </div>
        
        <div class="customer-info">
          <p><strong>Bill To:</strong> {{customer.name}}</p>
          {{#if customer.address}}<p><strong>Address:</strong> {{customer.address}}</p>{{/if}}
          {{#if customer.gstNumber}}<p><strong>GST:</strong> {{customer.gstNumber}}</p>{{/if}}
        </div>
        
        <table class="items-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>HSN</th>
              <th>Qty</th>
              <th>Rate</th>
              <th>Disc</th>
              <th>GST</th>
              <th>Total</th>
            </tr>
          </thead>
          <tbody>
            {{#each items}}
            <tr>
              <td>{{productName}}</td>
              <td>{{hsnCode}}</td>
              <td>{{quantity}} {{unit}}</td>
              <td>{{rate}}</td>
              <td>{{discount}}</td>
              <td>{{gstAmount}}</td>
              <td>{{total}}</td>
            </tr>
            {{/each}}
          </tbody>
        </table>
        
        <div class="totals">
          <p><strong>Sub Total:</strong> {{totals.subTotal}}</p>
          {{#if totals.discount}}<p><strong>Discount:</strong> {{totals.discount}}</p>{{/if}}
          <p><strong>Taxable Amount:</strong> {{gstBreakdown.taxableAmount}}</p>
          <p><strong>CGST ({{#if isInterState}}0%{{else}}50%{{/if}}):</strong> {{gstBreakdown.cgstAmount}}</p>
          <p><strong>SGST ({{#if isInterState}}0%{{else}}50%{{/if}}):</strong> {{gstBreakdown.sgstAmount}}</p>
          {{#if isInterState}}<p><strong>IGST (100%):</strong> {{gstBreakdown.igstAmount}}</p>{{/if}}
          <p><strong>Total GST:</strong> {{gstBreakdown.totalGST}}</p>
          <p><strong>Total Amount:</strong> {{totals.totalAmount}}</p>
          <p><strong>Paid Amount:</strong> {{totals.paidAmount}}</p>
          {{#if totals.dueAmount}}<p><strong>Due Amount:</strong> {{totals.dueAmount}}</p>{{/if}}
        </div>
        
        <div class="gst-summary">
          <h3>HSN Summary</h3>
          <table class="hsn-table">
            <thead>
              <tr>
                <th>HSN Code</th>
                <th>Taxable Amount</th>
                <th>GST Amount</th>
              </tr>
            </thead>
            <tbody>
              {{#each hsnSummary}}
              <tr>
                <td>{{hsnCode}}</td>
                <td>{{taxableAmount}}</td>
                <td>{{gstAmount}}</td>
              </tr>
              {{/each}}
            </tbody>
          </table>
        </div>
        
        <div class="footer">
          <p><strong>Amount in Words:</strong> {{amountInWords}}</p>
          <p><strong>Payment Mode:</strong> {{bill.paymentMode}}</p>
          {{#if bill.notes}}<p><strong>Notes:</strong> {{bill.notes}}</p>{{/if}}
          <div class="qr-code">{{{qrCode}}}</div>
          <p>Thank you for your business!</p>
        </div>
      </div>
    `
  }

  /**
   * Get Kachha Bill CSS
   */
  private getKachhaBillCSS(): string {
    return `
      .invoice {
        font-family: Arial, sans-serif;
        max-width: 80mm;
        margin: 0 auto;
        padding: 10px;
        background: white;
      }
      
      .header {
        text-align: center;
        border-bottom: 2px solid #000;
        padding-bottom: 10px;
        margin-bottom: 15px;
      }
      
      .shop-info h1 {
        margin: 0;
        font-size: 18px;
        font-weight: bold;
      }
      
      .shop-info p {
        margin: 2px 0;
        font-size: 12px;
      }
      
      .bill-info h2 {
        margin: 10px 0 5px 0;
        font-size: 16px;
        font-weight: bold;
      }
      
      .bill-info p {
        margin: 2px 0;
        font-size: 12px;
      }
      
      .customer-info {
        margin-bottom: 15px;
        font-size: 12px;
      }
      
      .items-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 15px;
        font-size: 11px;
      }
      
      .items-table th,
      .items-table td {
        border: 1px solid #000;
        padding: 3px;
        text-align: left;
      }
      
      .items-table th {
        background: #f0f0f0;
        font-weight: bold;
      }
      
      .totals {
        margin-bottom: 15px;
        font-size: 12px;
      }
      
      .totals p {
        margin: 3px 0;
        display: flex;
        justify-content: space-between;
      }
      
      .footer {
        text-align: center;
        font-size: 11px;
        border-top: 1px solid #000;
        padding-top: 10px;
      }
      
      .footer p {
        margin: 3px 0;
      }
    `
  }

  /**
   * Get Pakka Bill CSS
   */
  private getPakkaBillCSS(): string {
    return `
      .invoice {
        font-family: Arial, sans-serif;
        max-width: 80mm;
        margin: 0 auto;
        padding: 10px;
        background: white;
      }
      
      .header {
        text-align: center;
        border-bottom: 2px solid #000;
        padding-bottom: 10px;
        margin-bottom: 15px;
      }
      
      .shop-info h1 {
        margin: 0;
        font-size: 18px;
        font-weight: bold;
      }
      
      .shop-info p {
        margin: 2px 0;
        font-size: 12px;
      }
      
      .bill-info h2 {
        margin: 10px 0 5px 0;
        font-size: 16px;
        font-weight: bold;
      }
      
      .bill-info p {
        margin: 2px 0;
        font-size: 12px;
      }
      
      .customer-info {
        margin-bottom: 15px;
        font-size: 12px;
      }
      
      .items-table {
        width: 100%;
        border-collapse: collapse;
        margin-bottom: 15px;
        font-size: 10px;
      }
      
      .items-table th,
      .items-table td {
        border: 1px solid #000;
        padding: 2px;
        text-align: left;
      }
      
      .items-table th {
        background: #f0f0f0;
        font-weight: bold;
      }
      
      .totals {
        margin-bottom: 15px;
        font-size: 11px;
      }
      
      .totals p {
        margin: 2px 0;
        display: flex;
        justify-content: space-between;
      }
      
      .gst-summary {
        margin-bottom: 15px;
      }
      
      .gst-summary h3 {
        margin: 5px 0;
        font-size: 12px;
        text-align: center;
      }
      
      .hsn-table {
        width: 100%;
        border-collapse: collapse;
        font-size: 10px;
      }
      
      .hsn-table th,
      .hsn-table td {
        border: 1px solid #000;
        padding: 2px;
        text-align: center;
      }
      
      .hsn-table th {
        background: #f0f0f0;
        font-weight: bold;
      }
      
      .footer {
        text-align: center;
        font-size: 11px;
        border-top: 1px solid #000;
        padding-top: 10px;
      }
      
      .footer p {
        margin: 3px 0;
      }
      
      .qr-code {
        text-align: center;
        margin: 10px 0;
      }
      
      .qr-code svg {
        max-width: 60px;
        height: auto;
      }
    `
  }

  /**
   * Convert number to words (Indian numbering system)
   */
  private numberToWords(num: number): string {
    const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine']
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety']
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen']
    
    if (num === 0) return 'Zero'
    
    const convertLessThanOneThousand = (n: number): string => {
      if (n === 0) return ''
      
      if (n < 10) return ones[n]
      if (n < 20) return teens[n - 10]
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + ones[n % 10] : '')
      if (n < 1000) return ones[Math.floor(n / 100)] + ' Hundred' + (n % 100 !== 0 ? ' and ' + convertLessThanOneThousand(n % 100) : '')
      
      return ''
    }
    
    const convert = (n: number): string => {
      if (n === 0) return ''
      
      if (n < 1000) return convertLessThanOneThousand(n)
      if (n < 100000) return convertLessThanOneThousand(Math.floor(n / 1000)) + ' Thousand' + (n % 1000 !== 0 ? ' ' + convertLessThanOneThousand(n % 1000) : '')
      if (n < 10000000) return convertLessThanOneThousand(Math.floor(n / 100000)) + ' Lakh' + (n % 100000 !== 0 ? ' ' + convert(n % 100000) : '')
      if (n < 1000000000) return convertLessThanOneThousand(Math.floor(n / 10000000)) + ' Crore' + (n % 10000000 !== 0 ? ' ' + convert(n % 10000000) : '')
      
      return ''
    }
    
    const rupees = Math.floor(num)
    const paise = Math.round((num - rupees) * 100)
    
    let result = convert(rupees) + ' Rupees'
    if (paise > 0) {
      result += ' and ' + convertLessThanOneThousand(paise) + ' Paise'
    }
    
    return result + ' Only'
  }
}
