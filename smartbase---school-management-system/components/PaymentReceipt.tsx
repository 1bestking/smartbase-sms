import React, { useRef } from 'react';
import { PaymentReceipt as ReceiptType } from '../types/paymentSecurity';
import { Printer, Download, CheckCircle } from 'lucide-react';

interface PaymentReceiptProps {
  receipt: ReceiptType;
  schoolName?: string;
  schoolLogo?: string;
  onClose: () => void;
}

export default function PaymentReceipt({
  receipt,
  schoolName = 'School Management System',
  schoolLogo,
  onClose,
}: PaymentReceiptProps) {
  const receiptRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow || !receiptRef.current) return;

    const content = receiptRef.current.innerHTML;
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt ${receipt.receiptNumber}</title>
          <style>
            body {
              font-family: Arial, sans-serif;
              padding: 20px;
              max-width: 800px;
              margin: 0 auto;
            }
            .receipt-container {
              border: 2px solid #000;
              padding: 30px;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid #000;
              padding-bottom: 20px;
              margin-bottom: 20px;
            }
            .logo {
              max-width: 100px;
              margin-bottom: 10px;
            }
            .school-name {
              font-size: 24px;
              font-weight: bold;
              margin: 10px 0;
            }
            .receipt-title {
              font-size: 20px;
              font-weight: bold;
              margin: 10px 0;
            }
            .receipt-number {
              font-size: 14px;
              color: #666;
            }
            .details-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 15px;
              margin: 20px 0;
            }
            .detail-item {
              padding: 10px;
              border-bottom: 1px solid #ddd;
            }
            .detail-label {
              font-size: 12px;
              color: #666;
              margin-bottom: 5px;
            }
            .detail-value {
              font-size: 14px;
              font-weight: bold;
            }
            .amount-section {
              background: #f0f0f0;
              padding: 20px;
              margin: 20px 0;
              text-align: center;
            }
            .amount-label {
              font-size: 14px;
              color: #666;
            }
            .amount-value {
              font-size: 32px;
              font-weight: bold;
              margin: 10px 0;
            }
            .qr-section {
              text-align: center;
              margin: 20px 0;
              padding: 20px;
              border: 1px solid #ddd;
            }
            .footer {
              margin-top: 30px;
              padding-top: 20px;
              border-top: 2px solid #000;
              text-align: center;
              font-size: 12px;
              color: #666;
            }
            .signature-section {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 40px;
              margin: 30px 0;
            }
            .signature-line {
              border-top: 1px solid #000;
              padding-top: 10px;
              text-align: center;
            }
            @media print {
              body {
                padding: 0;
              }
              .no-print {
                display: none;
              }
            }
          </style>
        </head>
        <body>
          ${content}
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
      printWindow.close();
    }, 250);
  };

  const handleDownload = () => {
    // Simple download as HTML file
    const content = receiptRef.current?.innerHTML || '';
    const blob = new Blob([`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Receipt ${receipt.receiptNumber}</title>
          <meta charset="utf-8">
        </head>
        <body>
          ${content}
        </body>
      </html>
    `], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `receipt-${receipt.receiptNumber}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[95vh] overflow-y-auto">
        {/* Action Bar */}
        <div className="p-4 bg-gray-50 border-b flex items-center justify-between no-print sticky top-0 z-10">
          <h2 className="text-lg font-bold text-gray-800">Payment Receipt</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
            >
              <Printer className="w-4 h-4" />
              Print
            </button>
            <button
              onClick={handleDownload}
              className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <Download className="w-4 h-4" />
              Download
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
            >
              Close
            </button>
          </div>
        </div>

        {/* Receipt Content */}
        <div ref={receiptRef} className="p-8">
          <div className="border-2 border-black p-8">
            {/* Header */}
            <div className="text-center border-b-2 border-black pb-6 mb-6">
              {schoolLogo && (
                <img src={schoolLogo} alt="School Logo" className="w-24 h-24 mx-auto mb-4" />
              )}
              <h1 className="text-3xl font-bold mb-2">{schoolName}</h1>
              <h2 className="text-2xl font-bold text-green-600 mb-2">PAYMENT RECEIPT</h2>
              <div className="text-gray-600">Receipt No: {receipt.receiptNumber}</div>
            </div>

            {/* Amount Section */}
            <div className="bg-gray-100 p-6 mb-6 text-center">
              <div className="text-gray-600 mb-2">AMOUNT PAID</div>
              <div className="text-5xl font-bold text-green-600">
                ${receipt.amount.toFixed(2)}
              </div>
            </div>

            {/* Details Grid */}
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="border-b border-gray-300 pb-3">
                <div className="text-xs text-gray-600 mb-1">Student ID</div>
                <div className="font-bold">{receipt.studentId}</div>
              </div>
              <div className="border-b border-gray-300 pb-3">
                <div className="text-xs text-gray-600 mb-1">Payment Method</div>
                <div className="font-bold capitalize">{receipt.method}</div>
              </div>
              <div className="border-b border-gray-300 pb-3">
                <div className="text-xs text-gray-600 mb-1">Payment Date</div>
                <div className="font-bold">
                  {new Date(receipt.timestamp).toLocaleDateString()}
                </div>
              </div>
              <div className="border-b border-gray-300 pb-3">
                <div className="text-xs text-gray-600 mb-1">Payment Time</div>
                <div className="font-bold">
                  {new Date(receipt.timestamp).toLocaleTimeString()}
                </div>
              </div>
              <div className="border-b border-gray-300 pb-3">
                <div className="text-xs text-gray-600 mb-1">Issued By</div>
                <div className="font-bold">{receipt.issuedBy.userName}</div>
                <div className="text-xs text-gray-500 capitalize">{receipt.issuedBy.userRole}</div>
              </div>
              <div className="border-b border-gray-300 pb-3">
                <div className="text-xs text-gray-600 mb-1">Issue Date</div>
                <div className="font-bold">
                  {new Date(receipt.issuedAt).toLocaleDateString()}
                </div>
              </div>
            </div>

            {/* Additional Notes */}
            {receipt.additionalNotes && (
              <div className="mb-6 p-4 bg-yellow-50 border border-yellow-200 rounded">
                <div className="text-sm font-semibold text-gray-700 mb-2">Notes:</div>
                <div className="text-sm text-gray-800">{receipt.additionalNotes}</div>
              </div>
            )}

            {/* QR Code Section */}
            <div className="text-center mb-6 p-6 border border-gray-300">
              <div className="text-sm text-gray-600 mb-3">Verification QR Code</div>
              <div className="inline-block p-4 bg-white border-2 border-gray-300">
                {/* In production, render actual QR code */}
                <div className="w-32 h-32 bg-gray-200 flex items-center justify-center text-xs text-gray-500">
                  QR Code
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2">Scan to verify receipt authenticity</div>
            </div>

            {/* Status Badge */}
            <div className="flex items-center justify-center gap-2 mb-6 p-3 bg-green-50 border border-green-200 rounded">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span className="font-bold text-green-700">PAYMENT CONFIRMED</span>
            </div>

            {/* Signature Section */}
            <div className="grid grid-cols-2 gap-12 mb-6">
              <div className="text-center">
                <div className="border-t-2 border-black pt-2 mt-16">
                  <div className="text-sm font-medium">Cashier Signature</div>
                  <div className="text-xs text-gray-500">{receipt.issuedBy.userName}</div>
                </div>
              </div>
              <div className="text-center">
                <div className="border-t-2 border-black pt-2 mt-16">
                  <div className="text-sm font-medium">Student/Parent Signature</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="text-center pt-6 border-t-2 border-black text-xs text-gray-600">
              <div className="mb-2">
                This is an official receipt issued by {schoolName}
              </div>
              <div>
                Please retain this receipt for your records. Contact the administration office for any discrepancies.
              </div>
              <div className="mt-2 font-mono text-xs text-gray-400">
                Receipt ID: {receipt.id}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
