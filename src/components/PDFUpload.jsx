import React, { useState } from 'react';
import './PDFUpload.scss';

const PDFUpload = ({ onUploadSuccess }) => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    
    if (!selectedFile) {
      return;
    }

    // Validate file type
    if (selectedFile.type !== 'application/pdf') {
      setError('Please upload a PDF file only');
      return;
    }

    // Validate file size (max 10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setFile(selectedFile);
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!file) {
      setError('Please select a PDF file');
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Simulate sending to mock server
      const formData = new FormData();
      formData.append('pdf', file);

      // Mock server call - simulating a delay
      await new Promise(resolve => setTimeout(resolve, 2000));

      // Read the file as ArrayBuffer for signing simulation
      const arrayBuffer = await file.arrayBuffer();
      
      // Call the mock signing function
      const signedPdfBlob = await mockSignPDF(arrayBuffer);
      
      // Pass the signed PDF back to parent component
      onUploadSuccess(signedPdfBlob, file.name);
      
      // Reset form
      setFile(null);
    } catch (err) {
      setError('Failed to sign PDF. Please try again.');
      console.error('Upload error:', err);
    } finally {
      setLoading(false);
    }
  };

  const mockSignPDF = async (arrayBuffer) => {
    // Import pdf-lib dynamically
    const { PDFDocument, rgb, StandardFonts } = await import('pdf-lib');
    
    // Load the PDF
    const pdfDoc = await PDFDocument.load(arrayBuffer);
    
    // Get the first page
    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const { width } = firstPage.getSize();
    
    // Embed a standard font
    const font = await pdfDoc.embedFont(StandardFonts.HelveticaBold);
    
    // Add signature text to the first page
    const signatureText = 'DIGITALLY SIGNED';
    const fontSize = 12;
    const textWidth = font.widthOfTextAtSize(signatureText, fontSize);
    
    firstPage.drawText(signatureText, {
      x: width - textWidth - 50,
      y: 50,
      size: fontSize,
      font: font,
      color: rgb(0.95, 0.1, 0.1),
    });
    
    // Add timestamp
    const timestamp = new Date().toLocaleString();
    const timestampFontSize = 8;
    firstPage.drawText(`Signed on: ${timestamp}`, {
      x: width - 200,
      y: 35,
      size: timestampFontSize,
      font: font,
      color: rgb(0.5, 0.5, 0.5),
    });
    
    // Save the PDF
    const signedPdfBytes = await pdfDoc.save();
    
    // Convert to Blob
    return new Blob([signedPdfBytes], { type: 'application/pdf' });
  };

  return (
    <div className="pdf-upload-container">
      <div className="upload-header">
        <h1>PDF Signer</h1>
        <p>Upload your PDF to get it digitally signed</p>
      </div>

      <form onSubmit={handleSubmit} className="upload-form">
        <div
          className={`upload-area ${dragActive ? 'drag-active' : ''} ${file ? 'has-file' : ''}`}
          onDragEnter={handleDrag}
          onDragLeave={handleDrag}
          onDragOver={handleDrag}
          onDrop={handleDrop}
        >
          <input
            type="file"
            id="pdf-input"
            accept="application/pdf"
            onChange={handleFileChange}
            className="file-input"
            disabled={loading}
          />
          <label htmlFor="pdf-input" className="upload-label">
            {file ? (
              <div className="file-info">
                <div className="file-details">
                  <p className="file-name">{file.name}</p>
                  <p className="file-size">
                    {(file.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              </div>
            ) : (
              <div className="upload-prompt">
                <p className="upload-text">
                  Click to select or drag and drop your PDF here
                </p>
                <p className="upload-hint">Maximum file size: 10MB</p>
              </div>
            )}
          </label>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        <button
          type="submit"
          className="submit-button"
          disabled={!file || loading}
        >
          {loading ? (
            <>
              <span className="spinner"></span>
              Signing PDF...
            </>
          ) : (
            'Sign PDF'
          )}
        </button>
      </form>
    </div>
  );
};

export default PDFUpload;

