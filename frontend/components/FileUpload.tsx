import React, { useState, useCallback, useEffect } from 'react';
import ArrowUpTrayIcon from './icons/ArrowUpTrayIcon';
import Spinner from './Spinner';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  title: string;
  description: string;
  isLoading: boolean;
}

// --- START: Added for validation ---
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp'];
// --- END: Added for validation ---

const loadingMessages = [
    "Securely uploading document...",
    "Analyzing image quality...",
    "Extracting key information...",
    "Running validation checks...",
];

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, title, description, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
  const [fileError, setFileError] = useState<string | null>(null); // State for validation errors
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  // This is the primary function for handling new files
  const handleNewFileSelection = (file: File | null) => {
    setFileError(null); // Reset error on any new selection

    if (file && !isLoading) {
      // --- START: Validation Logic ---
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
        setFileError('Invalid file type. Please upload a PNG, JPG, or WEBP image.');
        return; // Stop processing if the file type is invalid
      }
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`File is too large. The maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`);
        return; // Stop processing if the file is too large
      }
      // --- END: Validation Logic ---

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
        setFileName(file.name);
      };
      reader.readAsDataURL(file);
      onFileSelect(file); // Immediately call the callback with the valid file
    }
  };

  const onDrop = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    if (event.dataTransfer.files && event.dataTransfer.files[0]) {
      handleNewFileSelection(event.dataTransfer.files[0]);
    }
  }, [isLoading]); // Dependency updated for correctness

  const onDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
  };

  const onFileInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      handleNewFileSelection(event.target.files[0]);
    }
  };

  const handleChangeFileClick = () => {
    // When changing a file, we should clear any previous error
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.click();
    }
  }

  return (
    <div className="w-full max-w-lg mx-auto">
        <h2 className="text-xl font-semibold text-center text-gray-800 dark:text-gray-200">{title}</h2>
        <p className="mt-1 text-sm text-center text-gray-500 dark:text-gray-400">{description}</p>
        
        {/* --- START: Added Error Display Block --- */}
        {fileError && (
            <div className="mt-4 p-3 text-sm font-medium text-red-800 bg-red-100 dark:bg-red-900/30 dark:text-red-300 rounded-md text-center">
                {fileError}
            </div>
        )}
        {/* --- END: Added Error Display Block --- */}

        <div
            className="mt-6 relative flex justify-center rounded-lg border border-dashed border-gray-900/25 dark:border-gray-400/25 px-6 py-10"
            onDrop={onDrop}
            onDragOver={onDragOver}
        >
            {isLoading && (
                <div className="absolute inset-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex flex-col items-center justify-center z-10 rounded-lg">
                    <Spinner />
                    <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">{loadingMessages[loadingMessageIndex]}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">This may take a moment.</p>
                </div>
            )}
            
            {preview ? (
                 <div className="w-full text-center">
                    <img src={preview} alt="Document preview" className="max-h-60 mx-auto rounded-lg shadow-md" />
                    <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 truncate">{fileName}</p>
                </div>
            ) : (
                <div className="text-center">
                    <ArrowUpTrayIcon className="mx-auto h-12 w-12 text-gray-400" />
                    <div className="mt-4 flex text-sm leading-6 text-gray-600 dark:text-gray-400">
                    <label
                        htmlFor="file-upload"
                        className="relative cursor-pointer rounded-md bg-white dark:bg-slate-800 font-semibold text-indigo-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-indigo-600 focus-within:ring-offset-2 hover:text-indigo-500"
                    >
                        <span>Upload a file</span>
                        <input id="file-upload" name="file-upload" type="file" ref={fileInputRef} className="sr-only" onChange={onFileInputChange} accept={ACCEPTED_FILE_TYPES.join(',')} disabled={isLoading} />
                    </label>
                    <p className="pl-1">or drag and drop</p>
                    </div>
                    <p className="text-xs leading-5 text-gray-600 dark:text-gray-400">PNG, JPG, WEBP up to 10MB</p>
                </div>
            )}
        </div>
        {preview && !isLoading && (
             <div className="mt-4 flex justify-center">
                <button
                    type="button"
                    onClick={handleChangeFileClick}
                    className="rounded-md bg-white dark:bg-slate-600 px-3 py-2 text-sm font-semibold text-gray-900 dark:text-gray-200 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-slate-500 hover:bg-gray-50 dark:hover:bg-slate-500"
                >
                    Change File
                </button>
            </div>
        )}
    </div>
  );
};

export default FileUpload;