import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

interface ExportOptions {
  filename?: string;
  quality?: number;
  format?: 'a4' | 'letter' | 'legal';
  orientation?: 'portrait' | 'landscape';
}

export const exportCanvasToPDF = async (
  canvasElement: HTMLElement,
  options: ExportOptions = {}
): Promise<void> => {
  const {
    filename = `template_${new Date().getTime()}.pdf`,
    quality = 0.95,
    format = 'a4',
    orientation = 'portrait'
  } = options;

  try {
    // Show loading indicator
    const loadingDiv = document.createElement('div');
    loadingDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: rgba(0, 0, 0, 0.8);
      color: white;
      padding: 20px 40px;
      border-radius: 10px;
      z-index: 9999;
      font-family: sans-serif;
      font-size: 16px;
    `;
    loadingDiv.textContent = 'Generating PDF...';
    document.body.appendChild(loadingDiv);

    // Capture canvas as image
    const canvas = await html2canvas(canvasElement, {
      scale: 2, // Higher quality
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      imageTimeout: 0,
      removeContainer: true,
    });

    // Get canvas dimensions
    const imgWidth = canvas.width;
    const imgHeight = canvas.height;

    // Calculate PDF dimensions based on format
    let pdfWidth: number;
    let pdfHeight: number;

    if (format === 'a4') {
      pdfWidth = orientation === 'portrait' ? 210 : 297;
      pdfHeight = orientation === 'portrait' ? 297 : 210;
    } else if (format === 'letter') {
      pdfWidth = orientation === 'portrait' ? 215.9 : 279.4;
      pdfHeight = orientation === 'portrait' ? 279.4 : 215.9;
    } else {
      pdfWidth = orientation === 'portrait' ? 215.9 : 355.6;
      pdfHeight = orientation === 'portrait' ? 355.6 : 215.9;
    }

    // Calculate scaling to fit canvas in PDF
    const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
    const scaledWidth = imgWidth * ratio;
    const scaledHeight = imgHeight * ratio;

    // Center image in PDF
    const xOffset = (pdfWidth - scaledWidth) / 2;
    const yOffset = (pdfHeight - scaledHeight) / 2;

    // Create PDF
    const pdf = new jsPDF({
      orientation,
      unit: 'mm',
      format,
      compress: true,
    });

    // Convert canvas to data URL
    const imgData = canvas.toDataURL('image/jpeg', quality);

    // Add image to PDF
    pdf.addImage(
      imgData,
      'JPEG',
      xOffset,
      yOffset,
      scaledWidth,
      scaledHeight,
      undefined,
      'FAST'
    );

    // Add metadata
    pdf.setProperties({
      title: filename.replace('.pdf', ''),
      subject: 'Template Export',
      author: 'SmartBase School Management System',
      keywords: 'template, grade sheet',
      creator: 'SmartBase Template Designer',
    });

    // Save PDF
    pdf.save(filename);

    // Remove loading indicator
    document.body.removeChild(loadingDiv);

    // Success notification
    const successDiv = document.createElement('div');
    successDiv.style.cssText = `
      position: fixed;
      bottom: 20px;
      right: 20px;
      background: #10b981;
      color: white;
      padding: 15px 25px;
      border-radius: 8px;
      z-index: 9999;
      font-family: sans-serif;
      font-size: 14px;
      box-shadow: 0 4px 6px rgba(0, 0, 0, 0.1);
      animation: slideIn 0.3s ease-out;
    `;
    successDiv.textContent = '✓ PDF exported successfully!';
    
    // Add animation
    const style = document.createElement('style');
    style.textContent = `
      @keyframes slideIn {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
    `;
    document.head.appendChild(style);
    
    document.body.appendChild(successDiv);
    
    setTimeout(() => {
      successDiv.style.animation = 'slideIn 0.3s ease-out reverse';
      setTimeout(() => document.body.removeChild(successDiv), 300);
    }, 3000);

    return Promise.resolve();
  } catch (error) {
    console.error('PDF export error:', error);
    
    // Show error notification
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: #ef4444;
      color: white;
      padding: 20px 40px;
      border-radius: 10px;
      z-index: 9999;
      font-family: sans-serif;
      font-size: 16px;
    `;
    errorDiv.textContent = '✗ Failed to export PDF. Please try again.';
    document.body.appendChild(errorDiv);
    
    setTimeout(() => document.body.removeChild(errorDiv), 3000);
    
    return Promise.reject(error);
  }
};

export const exportCanvasToPNG = async (
  canvasElement: HTMLElement,
  filename: string = `template_${new Date().getTime()}.png`
): Promise<void> => {
  try {
    const canvas = await html2canvas(canvasElement, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
    });

    // Convert to blob and download
    canvas.toBlob((blob) => {
      if (blob) {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        link.click();
        URL.revokeObjectURL(url);
      }
    }, 'image/png');

    return Promise.resolve();
  } catch (error) {
    console.error('PNG export error:', error);
    return Promise.reject(error);
  }
};
