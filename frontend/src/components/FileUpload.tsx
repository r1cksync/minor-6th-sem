'use client';

import { useCallback, useState } from 'react';
import { useDropzone, FileRejection } from 'react-dropzone';
import { Upload, Music, X, Loader2, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface FileUploadProps {
  label: string;
  description?: string;
  accept?: Record<string, string[]>;
  maxSize?: number;
  onFileSelect: (file: File) => void;
  onUpload?: (file: File) => Promise<{ id: string; url: string }>;
  uploadedFile?: { id: string; url: string; filename: string } | null;
  onRemove?: () => void;
  disabled?: boolean;
}

export function FileUpload({
  label,
  description = 'Drag & drop an audio file here, or click to select',
  accept = {
    'audio/*': ['.mp3', '.wav', '.flac', '.ogg', '.m4a'],
  },
  maxSize = 100 * 1024 * 1024, // 100MB
  onFileSelect,
  onUpload,
  uploadedFile,
  onRemove,
  disabled = false,
}: FileUploadProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  const onDrop = useCallback(
    async (acceptedFiles: File[], rejectedFiles: FileRejection[]) => {
      setError(null);

      if (rejectedFiles.length > 0) {
        const rejection = rejectedFiles[0];
        if (rejection.errors[0]?.code === 'file-too-large') {
          setError('File is too large. Maximum size is 100MB.');
        } else if (rejection.errors[0]?.code === 'file-invalid-type') {
          setError('Invalid file type. Please upload an audio file.');
        }
        return;
      }

      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0];
        setSelectedFile(file);
        onFileSelect(file);

        if (onUpload) {
          setIsUploading(true);
          try {
            await onUpload(file);
          } catch (err: any) {
            setError(err.message || 'Upload failed');
            setSelectedFile(null);
          } finally {
            setIsUploading(false);
          }
        }
      }
    },
    [onFileSelect, onUpload]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept,
    maxSize,
    multiple: false,
    disabled: disabled || isUploading,
  });

  const handleRemove = (e: React.MouseEvent) => {
    e.stopPropagation();
    setSelectedFile(null);
    setError(null);
    onRemove?.();
  };

  return (
    <div className="space-y-2">
      <label className="label">{label}</label>
      
      {uploadedFile ? (
        <div className="bg-secondary-50 border-2 border-secondary-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-secondary-600" />
              <div>
                <p className="font-medium text-secondary-800">
                  {uploadedFile.filename}
                </p>
                <p className="text-sm text-secondary-600">Uploaded successfully</p>
              </div>
            </div>
            <button
              onClick={handleRemove}
              className="p-2 hover:bg-secondary-100 rounded-full transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>
        </div>
      ) : (
        <div
          {...getRootProps()}
          className={cn(
            'border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors',
            isDragActive
              ? 'border-primary-500 bg-primary-50'
              : 'border-gray-300 hover:border-primary-400 hover:bg-gray-50',
            (disabled || isUploading) && 'opacity-50 cursor-not-allowed',
            error && 'border-red-400 bg-red-50'
          )}
        >
          <input {...getInputProps()} />
          
          {isUploading ? (
            <div className="flex flex-col items-center">
              <Loader2 className="w-12 h-12 text-primary-500 animate-spin mb-3" />
              <p className="text-gray-600">Uploading...</p>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              {selectedFile ? (
                <>
                  <Music className="w-12 h-12 text-primary-500 mb-3" />
                  <p className="font-medium text-gray-800">{selectedFile.name}</p>
                  <p className="text-sm text-gray-500 mt-1">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </>
              ) : (
                <>
                  <Upload className="w-12 h-12 text-gray-400 mb-3" />
                  <p className="text-gray-600">{description}</p>
                  <p className="text-sm text-gray-400 mt-1">
                    MP3, WAV, FLAC, OGG, M4A up to 100MB
                  </p>
                </>
              )}
            </div>
          )}
        </div>
      )}
      
      {error && <p className="error-text">{error}</p>}
    </div>
  );
}
