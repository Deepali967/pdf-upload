import React, { useState } from 'react';
import PDFUpload from './components/PDFUpload';
import PDFViewer from './components/PDFViewer';
import './App.css';

function App() {
  const [signedPdf, setSignedPdf] = useState(null);
  const [fileName, setFileName] = useState('');

  const handleUploadSuccess = (pdfBlob, originalFileName) => {
    setSignedPdf(pdfBlob);
    setFileName(originalFileName);
  };

  const handleBack = () => {
    setSignedPdf(null);
    setFileName('');
  };

  return (
    <div className="App">
      {!signedPdf ? (
        <PDFUpload onUploadSuccess={handleUploadSuccess} />
      ) : (
        <PDFViewer 
          pdfBlob={signedPdf} 
          fileName={fileName}
          onBack={handleBack}
        />
      )}
    </div>
  );
}

export default App;
