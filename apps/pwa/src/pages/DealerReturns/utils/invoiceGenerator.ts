import { DealerReturnData } from '../Products/utils/productHelpers'

export const generateDealerReturnInvoice = (returnData: DealerReturnData): string => {
  const invoiceHTML = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>Dealer Return Invoice - ${returnData.returnNumber}</title>
      <style>
        body {
          font-family: Arial, sans-serif;
          margin: 0;
          padding: 20px;
          background-color: #f5f5f5;
        }
        .invoice-container {
          max-width: 800px;
          margin: 0 auto;
          background-color: white;
          padding: 30px;
          border-radius: 8px;
          box-shadow: 0 2px 10px rgba(0,0,0,0.1);
        }
        .header {
          text-align: center;
          border-bottom: 2px solid #e5e7eb;
          padding-bottom: 20px;
          margin-bottom: 30px;
        }
        .company-name {
          font-size: 24px;
          font-weight: bold;
          color: #1f2937;
          margin-bottom: 5px;
        }
        .invoice-title {
          font-size: 18px;
          color: #6b7280;
          margin-bottom: 10px;
        }
        .invoice-number {
          font-size: 16px;
          color: #374151;
          font-weight: bold;
        }
        .return-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 30px;
          margin-bottom: 30px;
        }
        .detail-section h3 {
          font-size: 16px;
          font-weight: bold;
          color: #374151;
          margin-bottom: 10px;
          border-bottom: 1px solid #e5e7eb;
          padding-bottom: 5px;
        }
        .detail-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
        }
        .detail-label {
          font-weight: 500;
          color: #6b7280;
        }
        .detail-value {
          color: #374151;
        }
        .items-table {
          width: 100%;
          border-collapse: collapse;
          margin-bottom: 30px;
        }
        .items-table th {
          background-color: #f9fafb;
          padding: 12px;
          text-align: left;
          font-weight: bold;
          color: #374151;
          border-bottom: 2px solid #e5e7eb;
        }
        .items-table td {
          padding: 12px;
          border-bottom: 1px solid #e5e7eb;
          color: #374151;
        }
        .items-table tr:nth-child(even) {
          background-color: #f9fafb;
        }
        .total-section {
          text-align: right;
          margin-top: 20px;
          padding-top: 20px;
          border-top: 2px solid #e5e7eb;
        }
        .total-row {
          display: flex;
          justify-content: space-between;
          margin-bottom: 10px;
          font-size: 16px;
        }
        .total-label {
          font-weight: bold;
          color: #374151;
        }
        .total-value {
          font-weight: bold;
          color: #1f2937;
          font-size: 18px;
        }
        .notes {
          margin-top: 30px;
          padding: 20px;
          background-color: #f9fafb;
          border-radius: 6px;
        }
        .notes h3 {
          margin-top: 0;
          color: #374151;
          font-size: 16px;
          margin-bottom: 10px;
        }
        .footer {
          margin-top: 40px;
          text-align: center;
          color: #6b7280;
          font-size: 14px;
          border-top: 1px solid #e5e7eb;
          padding-top: 20px;
        }
        @media print {
          body {
            background-color: white;
          }
          .invoice-container {
            box-shadow: none;
            border: 1px solid #e5e7eb;
          }
        }
      </style>
    </head>
    <body>
      <div class="invoice-container">
        <div class="header">
          <div class="company-name">Krushi Kendra</div>
          <div class="invoice-title">DEALER RETURN INVOICE</div>
          <div class="invoice-number">Return #: ${returnData.returnNumber}</div>
        </div>

        <div class="return-details">
          <div class="detail-section">
            <h3>Return Information</h3>
            <div class="detail-row">
              <span class="detail-label">Return Date:</span>
              <span class="detail-value">${new Date(returnData.returnDate).toLocaleDateString()}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Status:</span>
              <span class="detail-value">${returnData.status.toUpperCase()}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Created:</span>
              <span class="detail-value">${new Date(returnData.createdAt).toLocaleDateString()}</span>
            </div>
          </div>

          <div class="detail-section">
            <h3>Dealer Information</h3>
            <div class="detail-row">
              <span class="detail-label">Dealer Name:</span>
              <span class="detail-value">${returnData.dealerName}</span>
            </div>
            <div class="detail-row">
              <span class="detail-label">Dealer ID:</span>
              <span class="detail-value">${returnData.dealerId}</span>
            </div>
          </div>
        </div>

        <table class="items-table">
          <thead>
            <tr>
              <th>Product Name</th>
              <th>Batch Number</th>
              <th>Quantity</th>
              <th>Unit</th>
              <th>Purchase Rate</th>
              <th>Return Value</th>
              <th>Reason</th>
            </tr>
          </thead>
          <tbody>
            ${returnData.items.map(item => `
              <tr>
                <td>
                  <strong>${item.productName}</strong><br>
                  <small style="color: #6b7280;">Expires: ${new Date(item.expiryDate).toLocaleDateString()}</small>
                </td>
                <td>${item.batchNumber}</td>
                <td>${item.quantity}</td>
                <td>${item.unit}</td>
                <td>₹${item.purchaseRate.toFixed(2)}</td>
                <td>₹${item.returnValue.toFixed(2)}</td>
                <td>${item.returnReason}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div class="total-section">
          <div class="total-row">
            <span class="total-label">Total Return Value:</span>
            <span class="total-value">₹${returnData.totalValue.toFixed(2)}</span>
          </div>
        </div>

        ${returnData.notes ? `
          <div class="notes">
            <h3>Notes</h3>
            <p>${returnData.notes}</p>
          </div>
        ` : ''}

        <div class="footer">
          <p>This is a computer generated return invoice. Please contact us for any queries.</p>
          <p>Generated on: ${new Date().toLocaleString()}</p>
        </div>
      </div>
    </body>
    </html>
  `

  return invoiceHTML
}

export const printDealerReturnInvoice = (returnData: DealerReturnData) => {
  const invoiceHTML = generateDealerReturnInvoice(returnData)
  
  const printWindow = window.open('', '_blank')
  if (printWindow) {
    printWindow.document.write(invoiceHTML)
    printWindow.document.close()
    printWindow.focus()
    printWindow.print()
  }
}

export const downloadDealerReturnInvoice = (returnData: DealerReturnData) => {
  const invoiceHTML = generateDealerReturnInvoice(returnData)
  
  const blob = new Blob([invoiceHTML], { type: 'text/html' })
  const url = URL.createObjectURL(blob)
  
  const link = document.createElement('a')
  link.href = url
  link.download = `dealer-return-${returnData.returnNumber}.html`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
