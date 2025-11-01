//SelfieCaptureStep

import React, { useState, useRef, useEffect, useCallback } from 'react';
import Spinner from './Spinner';
import CameraIcon from './icons/CameraIcon';
import ExclamationTriangleIcon from './icons/ExclamationTriangleIcon';

interface SelfieCaptureStepProps {
  onSelfieCapture: (file: File) => void;
  isLoading: boolean;
}

const SelfieCaptureStep: React.FC<SelfieCaptureStepProps> = ({ onSelfieCapture, isLoading }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setCameraError(null);
      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user' },
        audio: false,
      });
      setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
      }
    } catch (err) {
      console.error("Error accessing camera:", err);
      if (err instanceof DOMException) {
        if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
          setCameraError('Camera permission denied. Please enable it in your browser settings.');
        } else {
          setCameraError('Could not access the camera. Please ensure it is not in use by another application.');
        }
      } else {
        setCameraError('An unexpected error occurred while accessing the camera.');
      }
    }
  }, [stream]);

  useEffect(() => {
    startCamera();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []); // Run only once on mount

  const handleCapture = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        canvas.toBlob(blob => {
          if (blob) {
            const file = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
            onSelfieCapture(file);
          }
        }, 'image/jpeg');
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setStream(null);
    }
  };

  const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  }

  return (
    <div className="w-full max-w-lg mx-auto flex flex-col items-center">
      <h2 className="text-xl font-semibold text-center text-gray-800 dark:text-gray-200">Selfie Verification</h2>
      <p className="mt-1 text-sm text-center text-gray-500 dark:text-gray-400">Please position your face inside the oval and take a clear picture.</p>

      <div className="mt-6 w-full aspect-square max-w-sm relative rounded-full overflow-hidden border-4 border-slate-200 dark:border-slate-600 shadow-lg flex items-center justify-center bg-gray-900">
        {isLoading ? (
            <div className="absolute inset-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm flex flex-col items-center justify-center z-20">
                <Spinner />
                <p className="mt-4 text-sm font-medium text-gray-700 dark:text-gray-300">Verifying selfie...</p>
            </div>
        ) : null}
        {cameraError && (
          <div className="p-4 text-center z-10">
            <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-400" />
            <p className="mt-2 text-sm font-medium text-red-700 dark:text-red-300">{cameraError}</p>
          </div>
        )}
        {!cameraError && (
          <>
            <video ref={videoRef} autoPlay playsInline muted className={`w-full h-full object-cover scale-x-[-1] ${stream && !capturedImage ? 'block' : 'hidden'}`} />
            {capturedImage && <img src={capturedImage} alt="Captured selfie" className="w-full h-full object-cover scale-x-[-1]" />}
            <canvas ref={canvasRef} className="hidden" />
            {/* Guidance Overlay */}
            {!capturedImage && !isLoading && stream && (
                 <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-10">
                    <div className="w-[65%] h-[80%] rounded-[50%] border-4 border-dashed border-white/70 shadow-lg" />
                 </div>
            )}
          </>
        )}
      </div>

      <div className="mt-6 w-full max-w-sm">
        {isLoading ? (
            <div className="text-center text-sm text-gray-500">Processing...</div>
        ) : capturedImage ? (
            <div className="flex gap-4">
                <button
                    onClick={handleRetake}
                    className="w-full rounded-md bg-white dark:bg-slate-600 px-3.5 py-2.5 text-sm font-semibold text-gray-900 dark:text-gray-200 shadow-sm ring-1 ring-inset ring-gray-300 dark:ring-slate-500 hover:bg-gray-50 dark:hover:bg-slate-500"
                >
                    Retake
                </button>
            </div>
        ) : (
            <button
                onClick={handleCapture}
                disabled={!stream || !!cameraError || isLoading}
                className="w-full flex items-center justify-center gap-2 rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:bg-indigo-400 disabled:cursor-not-allowed"
            >
                <CameraIcon className="w-5 h-5" />
                Capture Photo
            </button>
        )}
      </div>
    </div>
  );
};

export default SelfieCaptureStep;