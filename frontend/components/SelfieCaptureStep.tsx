//SelfieCaptureStep

import React, { useState, useRef, useEffect, useCallback } from 'react';
import {motion, AnimatePresence} from 'framer-motion';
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
    const [countdown, setCountdown] = useState<number | null>(null);
    const [isCameraReady, setIsCameraReady] = useState(false);

  const startCamera = useCallback(async () => {
    try {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setCameraError(null);
        setIsCameraReady(false);

        const mediaStream = await navigator.mediaDevices.getUserMedia({
            video: {
                facingMode: 'user',
                width: {ideal: 1280},
                height: {ideal: 720}
            },
        audio: false,
      });

        setStream(mediaStream);
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
              setIsCameraReady(true);
          };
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
  }, []);

    const startCountdown = () => {
        setCountdown(3);
    };

    useEffect(() => {
        if (countdown === null) return;

      if (countdown === 0) {
          capturePhoto();
          setCountdown(null);
          return;
      }

      const timer = setTimeout(() => {
          setCountdown(countdown - 1);
      }, 1000);

      return () => clearTimeout(timer);
  }, [countdown]);

    const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (context) {
        context.drawImage(video, 0, 0, canvas.width, canvas.height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
        setCapturedImage(dataUrl);
        canvas.toBlob(blob => {
          if (blob) {
            const file = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
            onSelfieCapture(file);
          }
        }, 'image/jpeg', 0.95);
      }
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
      setStream(null);
    }
  };

    const handleCapture = () => {
        startCountdown();
    };

    const handleRetake = () => {
    setCapturedImage(null);
    startCamera();
  };

  return (
      <motion.div
          initial={{opacity: 0, y: 20}}
          animate={{opacity: 1, y: 0}}
          className="w-full max-w-xl mx-auto flex flex-col items-center"
      >
          {/* Header */}
      <motion.div
          initial={{opacity: 0, y: -20}}
          animate={{opacity: 1, y: 0}}
          transition={{delay: 0.1}}
          className="text-center mb-6"
      >
          <motion.div
              initial={{scale: 0, rotate: -180}}
              animate={{scale: 1, rotate: 0}}
              transition={{delay: 0.2, type: "spring", stiffness: 200, damping: 15}}
              className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 rounded-xl mb-4 shadow-xl shadow-pink-500/20 relative"
          >
          <motion.div
              className="absolute inset-0 rounded-xl bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 blur-lg opacity-50"
              animate={{
                  scale: [1, 1.2, 1],
                  opacity: [0.5, 0.3, 0.5],
              }}
              transition={{
                  duration: 2,
                  repeat: Infinity,
                  ease: "easeInOut"
              }}
          />
            <CameraIcon className="w-7 h-7 text-white relative z-10"/>
        </motion.div>

          <motion.h2
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{delay: 0.3}}
              className="text-2xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent mb-2"
          >
              Selfie Verification
          </motion.h2>
          <motion.p
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              transition={{delay: 0.4}}
              className="text-sm text-gray-600 dark:text-gray-400 max-w-lg mx-auto"
          >
              Position your face inside the frame and smile! We'll verify it matches your ID photo.
          </motion.p>
      </motion.div>

        {/* Camera Container */}
        <motion.div
            initial={{opacity: 0, scale: 0.9}}
            animate={{opacity: 1, scale: 1}}
            transition={{delay: 0.5}}
            className="relative w-full max-w-sm"
        >
            {/* Decorative Corners */}
            <div
                className="absolute -top-2 -left-2 w-12 h-12 border-t-4 border-l-4 border-purple-500 rounded-tl-2xl z-20"/>
            <div
                className="absolute -top-2 -right-2 w-12 h-12 border-t-4 border-r-4 border-pink-500 rounded-tr-2xl z-20"/>
            <div
                className="absolute -bottom-2 -left-2 w-12 h-12 border-b-4 border-l-4 border-pink-500 rounded-bl-2xl z-20"/>
            <div
                className="absolute -bottom-2 -right-2 w-12 h-12 border-b-4 border-r-4 border-purple-500 rounded-br-2xl z-20"/>

          <div
              className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-xl border-4 border-gray-700">
              {/* Loading Overlay */}
              <AnimatePresence>
                  {isLoading && (
                      <motion.div
                          initial={{opacity: 0}}
                          animate={{opacity: 1}}
                          exit={{opacity: 0}}
                          className="absolute inset-0 bg-gradient-to-br from-purple-900/90 via-pink-900/90 to-red-900/90 backdrop-blur-md flex flex-col items-center justify-center z-30"
                      >
                          <motion.div
                              animate={{
                                  scale: [1, 1.2, 1],
                                  rotate: [0, 180, 360]
                              }}
                              transition={{
                                  duration: 2,
                                  repeat: Infinity,
                                  ease: "easeInOut"
                              }}
                              className="w-16 h-16 border-4 border-white/30 border-t-white rounded-full"
                          />
                          <motion.p
                              initial={{opacity: 0, y: 10}}
                              animate={{opacity: 1, y: 0}}
                              className="mt-4 text-base font-bold text-white"
                          >
                              Verifying your selfie...
                          </motion.p>
                          <p className="mt-1 text-xs text-purple-200">
                              Comparing with your ID photo
                          </p>
                      </motion.div>
            )}
          </AnimatePresence>

            {/* Camera Error State */}
            <AnimatePresence>
                {cameraError && (
                    <motion.div
                        initial={{opacity: 0, scale: 0.9}}
                        animate={{opacity: 1, scale: 1}}
                        exit={{opacity: 0, scale: 0.9}}
                        className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-red-900/90 to-rose-900/90 backdrop-blur-md z-20"
                    >
                        <motion.div
                            animate={{
                                scale: [1, 1.1, 1],
                                rotate: [0, 5, -5, 0]
                            }}
                            transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: "easeInOut"
                            }}
                >
                    <ExclamationTriangleIcon className="w-14 h-14 text-red-300"/>
                </motion.div>
                  <h3 className="mt-4 text-base font-bold text-white text-center">Camera Access Required</h3>
                  <p className="mt-2 text-xs text-red-200 text-center leading-relaxed px-4">
                      {cameraError}
                  </p>
                  <motion.button
                      whileHover={{scale: 1.05}}
                      whileTap={{scale: 0.95}}
                      onClick={startCamera}
                      className="mt-4 px-5 py-2 bg-white text-red-600 font-bold rounded-lg shadow-lg hover:shadow-xl transition-all duration-200 text-sm"
                  >
                      Try Again
                  </motion.button>
              </motion.div>
            )}
          </AnimatePresence>

            {/* Video Stream */}
            {!cameraError && (
                <>
                    <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                        className={`w-full h-full object-cover scale-x-[-1] ${
                            stream && !capturedImage ? 'block' : 'hidden'
                        }`}
                    />

                {/* Captured Image */}
                <AnimatePresence>
                    {capturedImage && (
                        <motion.img
                            initial={{opacity: 0, scale: 0.8}}
                            animate={{opacity: 1, scale: 1}}
                            exit={{opacity: 0, scale: 0.8}}
                            src={capturedImage}
                            alt="Captured selfie"
                            className="w-full h-full object-cover scale-x-[-1]"
                        />
                    )}
                </AnimatePresence>

                <canvas ref={canvasRef} className="hidden"/>

                {/* Face Guide Overlay */}
                <AnimatePresence>
                    {!capturedImage && !isLoading && stream && isCameraReady && (
                        <motion.div
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            exit={{opacity: 0}}
                            className="absolute inset-0 flex items-center justify-center pointer-events-none z-10"
                        >
                            {/* Animated Scanning Lines */}
                            <motion.div
                                className="absolute inset-0 overflow-hidden"
                                initial={{opacity: 0}}
                                animate={{opacity: 0.3}}
                            >
                                <motion.div
                                    className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-purple-500 to-transparent"
                                    animate={{
                                        top: ['0%', '100%']
                                    }}
                                    transition={{
                                        duration: 3,
                                        repeat: Infinity,
                                        ease: "linear"
                                    }}
                                />
                            </motion.div>

                      {/* Face Oval Guide */}
                      <motion.div
                          initial={{scale: 0.8, opacity: 0}}
                          animate={{scale: 1, opacity: 1}}
                          className="relative w-[70%] h-[85%]"
                      >
                          <svg viewBox="0 0 200 260" className="w-full h-full">
                              <defs>
                                  <linearGradient id="oval-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                      <stop offset="0%" stopColor="#a855f7" stopOpacity="0.8"/>
                                      <stop offset="50%" stopColor="#ec4899" stopOpacity="0.8"/>
                                      <stop offset="100%" stopColor="#ef4444" stopOpacity="0.8"/>
                                  </linearGradient>
                              </defs>
                              <motion.ellipse
                                  cx="100"
                                  cy="130"
                                  rx="80"
                                  ry="110"
                                  fill="none"
                                  stroke="url(#oval-gradient)"
                                  strokeWidth="3"
                                  strokeDasharray="10 5"
                                  animate={{
                                      strokeDashoffset: [0, -30],
                                      scale: [1, 1.02, 1]
                                  }}
                                  transition={{
                                      strokeDashoffset: {
                                          duration: 2,
                                          repeat: Infinity,
                                          ease: "linear"
                                      },
                                      scale: {
                                          duration: 2,
                                          repeat: Infinity,
                                          ease: "easeInOut"
                                      }
                                  }}
                              />
                          </svg>

                        {/* Instructions */}
                        <motion.div
                            initial={{opacity: 0, y: 10}}
                            animate={{opacity: 1, y: 0}}
                            transition={{delay: 0.5}}
                            className="absolute -bottom-10 left-1/2 transform -translate-x-1/2 whitespace-nowrap"
                        >
                            <div
                                className="px-3 py-1.5 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md rounded-full shadow-lg">
                                <p className="text-xs font-bold text-gray-800 dark:text-white">
                                    Position your face in the oval
                                </p>
                            </div>
                        </motion.div>
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

                {/* Countdown Overlay */}
                <AnimatePresence>
                    {countdown !== null && (
                        <motion.div
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            exit={{opacity: 0}}
                            className="absolute inset-0 flex items-center justify-center bg-black/60 backdrop-blur-sm z-20"
                        >
                            <motion.div
                                key={countdown}
                                initial={{scale: 2, opacity: 0}}
                                animate={{scale: 1, opacity: 1}}
                                exit={{scale: 0, opacity: 0}}
                                transition={{type: "spring", stiffness: 200, damping: 20}}
                                className="relative"
                            >
                                <div
                                    className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-500 via-pink-500 to-red-500 flex items-center justify-center shadow-2xl shadow-pink-500/50">
                        <span className="text-5xl font-black text-white">
                          {countdown}
                        </span>
                      </div>
                        <motion.div
                            className="absolute inset-0 rounded-full border-4 border-white"
                            animate={{
                                scale: [1, 1.3, 1.3],
                                opacity: [1, 0, 0]
                            }}
                            transition={{duration: 1, repeat: countdown > 0 ? Infinity : 0}}
                        />
                    </motion.div>
                  </motion.div>
                )}
              </AnimatePresence>

                {/* Camera Status Indicator */}
                <AnimatePresence>
                    {stream && isCameraReady && !capturedImage && !countdown && (
                        <motion.div
                            initial={{opacity: 0, y: -10}}
                            animate={{opacity: 1, y: 0}}
                            exit={{opacity: 0}}
                            className="absolute top-3 left-1/2 transform -translate-x-1/2 z-10"
                        >
                            <div
                                className="flex items-center gap-1.5 px-3 py-1.5 bg-green-500/90 backdrop-blur-md rounded-full shadow-md">
                                <motion.div
                                    className="w-1.5 h-1.5 bg-white rounded-full"
                                    animate={{
                                        scale: [1, 1.3, 1],
                                        opacity: [1, 0.7, 1]
                                    }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity,
                                        ease: "easeInOut"
                                    }}
                                />
                                <span className="text-xs font-bold text-white">Camera Active</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </>
          )}
        </div>
      </motion.div>

        {/* Action Buttons */}
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            transition={{delay: 0.6}}
            className="mt-6 w-full max-w-sm"
        >
            <AnimatePresence mode="wait">
                {isLoading ? (
                    <motion.div
                        key="loading"
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                        className="text-center text-gray-500 dark:text-gray-400"
            >
                <div className="flex items-center justify-center gap-2">
                    <Spinner/>
                    <span className="text-xs font-medium">Processing your selfie...</span>
                </div>
            </motion.div>
          ) : capturedImage ? (
              <motion.div
                  key="retake"
                  initial={{opacity: 0, x: -20}}
                  animate={{opacity: 1, x: 0}}
                  exit={{opacity: 0, x: 20}}
                  className="flex gap-3"
              >
                  <motion.button
                      onClick={handleRetake}
                      whileHover={{scale: 1.02, y: -2}}
                      whileTap={{scale: 0.98}}
                      className="flex-1 px-5 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold rounded-lg border-2 border-gray-300 dark:border-gray-600 hover:border-purple-500 dark:hover:border-purple-500 transition-all duration-200 shadow-lg hover:shadow-xl"
              >
                <span className="flex items-center justify-center gap-2 text-sm">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                          d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                  </svg>
                  Retake Photo
                </span>
              </motion.button>
            </motion.div>
          ) : (
              <motion.button
                  key="capture"
                  onClick={handleCapture}
                  disabled={!stream || !!cameraError || !isCameraReady}
                  whileHover={{scale: stream && isCameraReady ? 1.02 : 1, y: stream && isCameraReady ? -2 : 0}}
                  whileTap={{scale: stream && isCameraReady ? 0.98 : 1}}
                  initial={{opacity: 0, y: 20}}
                  animate={{opacity: 1, y: 0}}
                  exit={{opacity: 0, y: -20}}
                  className="relative w-full overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  <div
                      className="absolute inset-0 bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 rounded-lg transition-all duration-300 group-hover:shadow-xl group-hover:shadow-pink-500/40"/>

                  <motion.div
                      className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
                      initial={{x: "-100%"}}
                      whileHover={{x: "100%"}}
                      transition={{duration: 0.6}}
                  />

                  <span
                      className="relative flex items-center justify-center gap-2 px-6 py-3 text-white font-bold text-base">
                <CameraIcon className="w-5 h-5"/>
                Capture Selfie
              </span>
            </motion.button>
          )}
        </AnimatePresence>
      </motion.div>

        {/* Info Cards */}
        <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            transition={{delay: 0.7}}
            className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-sm"
        >
            {[
                {
                    icon: "👤",
                    text: "Face clearly visible",
                    color: "from-blue-100 to-cyan-100 dark:from-blue-900/30 dark:to-cyan-900/30"
                },
                {
                    icon: "💡",
                    text: "Good lighting",
                    color: "from-yellow-100 to-orange-100 dark:from-yellow-900/30 dark:to-orange-900/30"
                },
                {
                    icon: "🚫",
                    text: "No sunglasses",
                    color: "from-red-100 to-rose-100 dark:from-red-900/30 dark:to-rose-900/30"
                }
            ].map((item, index) => (
                <motion.div
                    key={index}
                    initial={{opacity: 0, y: 20}}
                    animate={{opacity: 1, y: 0}}
                    transition={{delay: 0.8 + index * 0.1}}
                    className={`flex items-center gap-2 p-2 bg-gradient-to-br ${item.color} rounded-lg border border-gray-200 dark:border-gray-700 shadow-sm`}
                >
                    <div
                        className="flex-shrink-0 w-8 h-8 bg-white/50 dark:bg-gray-800/50 rounded-md flex items-center justify-center">
                        <span className="text-base">{item.icon}</span>
                    </div>
                    <p className="text-xs font-medium text-gray-700 dark:text-gray-300">
                        {item.text}
                    </p>
                </motion.div>
            ))}
        </motion.div>
    </motion.div>
  );
};

export default SelfieCaptureStep;