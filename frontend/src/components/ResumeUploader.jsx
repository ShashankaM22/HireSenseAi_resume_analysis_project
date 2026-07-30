import { useState, useRef } from 'react';
import { uploadResume } from '../services/api';

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5 MB

export default function ResumeUploader({ onUploadStart, onUploadSuccess, onUploadError }) {
  const [isDragging, setIsDragging] = useState(false);
  const [progress, setProgress] = useState(0);
  const [loading, setLoading] = useState(false);
  const [fileName, setFileName] = useState('');
  const [localError, setLocalError] = useState('');
  const fileInputRef = useRef(null);

  const validateFile = (file) => {
    if (!file) return false;
    
    // Validate MIME type and extension
    const isPDF = file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf');
    if (!isPDF) {
      const errMsg = 'Invalid file type. Only PDF files are allowed.';
      setLocalError(errMsg);
      onUploadError && onUploadError(errMsg);
      return false;
    }
    
    // Validate file size
    if (file.size > MAX_FILE_SIZE) {
      const errMsg = 'File size exceeds the maximum limit of 5 MB.';
      setLocalError(errMsg);
      onUploadError && onUploadError(errMsg);
      return false;
    }
    
    setLocalError('');
    return true;
  };

  const handleFile = async (file) => {
    if (!validateFile(file)) return;
    
    setFileName(file.name);
    setLoading(true);
    setProgress(0);
    onUploadStart && onUploadStart();

    try {
      const data = await uploadResume(file, (progressEvent) => {
        const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
        setProgress(percentCompleted);
      });
      
      setLoading(false);
      onUploadSuccess && onUploadSuccess(data);
    } catch (err) {
      setLoading(false);
      const errMsg = err.response?.data?.detail || err.message || 'Server unavailable or network error';
      setLocalError(errMsg);
      onUploadError && onUploadError(errMsg);
    }
  };

  const onDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const onDragLeave = () => {
    setIsDragging(false);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const onFileSelect = (e) => {
    const files = e.target.files;
    if (files.length > 0) {
      handleFile(files[0]);
    }
  };

  const triggerBrowse = () => {
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  return (
    <div className="w-full max-w-xl mx-auto space-y-4">
      <div
        onDragOver={onDragOver}
        onDragLeave={onDragLeave}
        onDrop={onDrop}
        onClick={triggerBrowse}
        className={`relative border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
          isDragging
            ? 'border-indigo-500 bg-indigo-500/10 shadow-lg shadow-indigo-550/10 scale-[1.01]'
            : 'border-slate-800 hover:border-slate-700 bg-slate-900/20 hover:bg-slate-900/40'
        }`}
      >
        <input
          type="file"
          ref={fileInputRef}
          onChange={onFileSelect}
          accept=".pdf,application/pdf"
          className="hidden"
        />

        <div className="flex flex-col items-center justify-center space-y-4">
          <div className={`p-4 rounded-full ${isDragging ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800/80 text-slate-400'} transition-colors duration-300`}>
            <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
            </svg>
          </div>

          <div className="space-y-1">
            <p className="text-base font-semibold text-slate-200">
              Drag & drop resume, or <span className="text-indigo-450 text-indigo-400 hover:underline">browse</span>
            </p>
            <p className="text-xs text-slate-500">Supports PDF format (Max 5 MB)</p>
          </div>
        </div>

        {/* Upload & Progress Overlay */}
        {loading && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm rounded-2xl flex flex-col items-center justify-center space-y-4 p-6">
            <div className="relative flex items-center justify-center">
              <div className="h-12 w-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin" />
              <span className="absolute text-xs font-semibold text-indigo-400">{progress}%</span>
            </div>
            <div className="w-48 bg-slate-800 rounded-full h-2 overflow-hidden">
              <div
                className="bg-gradient-to-r from-indigo-500 to-purple-500 h-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-sm font-medium text-slate-300">
              Uploading {fileName}...
            </p>
          </div>
        )}
      </div>

      {localError && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-sm flex items-center gap-2">
          <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{localError}</span>
        </div>
      )}
    </div>
  );
}
