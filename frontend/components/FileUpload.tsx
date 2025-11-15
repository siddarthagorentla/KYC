import React, {useState, useCallback, useEffect, useRef} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import ArrowUpTrayIcon from './icons/ArrowUpTrayIcon';
import Spinner from './Spinner';
import {Upload, X, FileText, CheckCircle, File} from 'lucide-react';

interface FileUploadProps {
  onFileSelect: (file: File) => void;
  title: string;
  description: string;
  isLoading: boolean;
}

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 MB
const ACCEPTED_FILE_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'application/pdf'];
const loadingMessages = [
    "Securely uploading document...",
    "Analyzing image quality...",
    "Extracting key information...",
    "Running validation checks...",
];

const FileUpload: React.FC<FileUploadProps> = ({ onFileSelect, title, description, isLoading }) => {
  const [preview, setPreview] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
    const [fileType, setFileType] = useState<string | null>(null);
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0);
    const [fileError, setFileError] = useState<string | null>(null);
    const [isRetryable, setIsRetryable] = useState<boolean>(false);
    const [lastFile, setLastFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isLoading) {
      const interval = setInterval(() => {
        setLoadingMessageIndex((prevIndex) => (prevIndex + 1) % loadingMessages.length);
      }, 2000);
      return () => clearInterval(interval);
    }
  }, [isLoading]);

  const handleNewFileSelection = (file: File | null) => {
      setFileError(null);
      setIsRetryable(false);

      if (file && !isLoading) {
      if (!ACCEPTED_FILE_TYPES.includes(file.type)) {
          setFileError('Invalid file type. Please upload a PNG, JPG, WEBP image or PDF file.');
          return;
      }
      if (file.size > MAX_FILE_SIZE) {
        setFileError(`File is too large. The maximum size is ${MAX_FILE_SIZE / 1024 / 1024}MB.`);
          return;
      }

          setFileType(file.type);
          setFileName(file.name);
          setLastFile(file);

          // Handle image preview
          if (file.type.startsWith('image/')) {
              const reader = new FileReader();
              reader.onloadend = () => {
                  setPreview(reader.result as string);
              };
              reader.readAsDataURL(file);
          } else if (file.type === 'application/pdf') {
              // For PDF, we'll show a PDF icon instead of preview
              setPreview('pdf');
          }

          onFileSelect(file);
    }
  };

    const handleDragOver = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragLeave = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();
  };

    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault();
        e.stopPropagation();

        const files = e.dataTransfer.files;
        if (files && files.length > 0) {
            handleNewFileSelection(files[0]);
    }
  };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const files = e.target.files;
        if (files && files.length > 0) {
            handleNewFileSelection(files[0]);
        }
    };

    const handleRemove = () => {
        setPreview(null);
        setFileType(null);
        setFileName(null);
        setIsRetryable(false);
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

    const handleRetry = () => {
        if (lastFile) {
            handleNewFileSelection(lastFile);
        }
    };

    const formatFileSize = (bytes: number): string => {
        if (bytes < 1024) return bytes + ' B';
        if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
        return (bytes / (1024 * 1024)).toFixed(1) + ' MB';
    };

    return (
    <div className="w-full max-w-lg mx-auto">
        <h2 className="text-xl font-semibold text-center text-gray-800 dark:text-gray-200">{title}</h2>
        <p className="mt-1 text-sm text-center text-gray-500 dark:text-gray-400">{description}</p>

        {fileError && (
            <div
                className="mt-4 p-3 text-sm font-medium text-red-800 bg-red-100 dark:bg-red-900/30 dark:text-red-300 rounded-md text-center">
                {fileError}
                {isRetryable && (
                    <button
                        type="button"
                        onClick={handleRetry}
                        className="ml-2 text-blue-600 hover:text-blue-900"
                    >
                        Retry
                    </button>
                )}
            </div>
        )}

        <AnimatePresence mode="wait">
            {!preview ? (
                <motion.div
                    key="upload"
                    initial={{opacity: 0, y: 10}}
                    animate={{opacity: 1, y: 0}}
                    exit={{opacity: 0, y: -10}}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    className={`relative border-2 border-dashed rounded-2xl p-8 text-center cursor-pointer transition-all duration-300 ${
                        isLoading
                            ? 'border-gray-300 bg-white'
                            : 'border-gray-300 bg-white hover:border-purple-400 hover:bg-gradient-to-br hover:from-purple-50/50 hover:via-pink-50/50 hover:to-indigo-50/50'
                    }`}
                >
                    {/* Gradient Glow on Hover */}
                    <div
                        className="absolute inset-0 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-0 blur-xl transition-opacity duration-300 group-hover:opacity-20"/>

                    <div className="relative z-10">
                        <motion.div
                            animate={{
                                y: isLoading ? -10 : 0,
                                scale: isLoading ? 1.1 : 1,
                            }}
                            transition={{duration: 0.3}}
                            className="flex justify-center mb-4"
                        >
                            <div
                                className="p-4 bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 rounded-full">
                                <ArrowUpTrayIcon className="w-8 h-8 text-purple-600"/>
                            </div>
                        </motion.div>

                        <p className="text-base font-semibold text-gray-700 mb-2">
                            {isLoading ? 'Uploading...' : 'Click to upload or drag and drop'}
                        </p>
                        <p className="text-sm text-gray-500">
                            PNG, JPG, WEBP, PDF up to 10MB
                        </p>
            </div>

            {isLoading && (
                <div className="absolute inset-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex flex-col items-center justify-center z-10 rounded-lg">
                    <Spinner />
                    <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">{loadingMessages[loadingMessageIndex]}</p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">This may take a moment.</p>
                </div>
            )}
              <input
                  ref={fileInputRef}
                  type="file"
                  accept={ACCEPTED_FILE_TYPES.join(',')}
                  onChange={handleFileChange}
                  className="hidden"
                  disabled={isLoading}
              />
          </motion.div>
        ) : (
            <motion.div
                key="preview"
                initial={{opacity: 0, scale: 0.9}}
                animate={{opacity: 1, scale: 1}}
                exit={{opacity: 0, scale: 0.9}}
                className="backdrop-blur-xl bg-gradient-to-br from-white/90 via-purple-50/50 to-pink-50/50 border border-gray-200/50 rounded-2xl p-4 shadow-lg"
            >
                <div className="flex items-center gap-4">
                    {/* File Preview/Icon */}
                    <div className="flex-shrink-0">
                        {preview === 'pdf' ? (
                            <motion.div
                                initial={{scale: 0.8}}
                                animate={{scale: 1}}
                                className="w-20 h-20 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl border-2 border-red-300 shadow-md flex items-center justify-center"
                            >
                                <File className="w-10 h-10 text-white"/>
                            </motion.div>
                        ) : (
                            <motion.img
                                initial={{scale: 0.8}}
                                animate={{scale: 1}}
                                src={preview}
                                alt="Preview"
                                className="w-20 h-20 object-cover rounded-xl border-2 border-purple-200 shadow-md"
                            />
                        )}
                    </div>

                    {/* File Info */}
                    <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                            <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0"/>
                            <p className="text-sm font-semibold text-gray-800 truncate">
                                {fileName}
                            </p>
                        </div>
                        <p className="text-xs text-gray-500">
                            {fileType === 'application/pdf' ? 'PDF Document' : 'Image File'}
                        </p>
              </div>

                {/* Remove Button */}
                <motion.button
                    whileHover={{scale: 1.1, rotate: 90}}
                    whileTap={{scale: 0.9}}
                    onClick={handleRemove}
                    className="flex-shrink-0 p-2 bg-gradient-to-br from-red-100 to-rose-100 hover:from-red-200 hover:to-rose-200 text-red-600 rounded-full transition-all duration-200"
                >
                    <X className="w-5 h-5"/>
                </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
        {preview && !isLoading && (
            <div className="mt-4 flex justify-center">
                <button
                    type="button"
                    onClick={() => handleRemove()}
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