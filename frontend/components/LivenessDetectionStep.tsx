import React, {useState, useRef, useEffect, useCallback} from 'react';
import {motion, AnimatePresence} from 'framer-motion';
import Spinner from './Spinner';

interface LivenessDetectionStepProps {
    onComplete: (file: File) => void;
    onBack: () => void;
    isLoading: boolean;
}

type Challenge = {
    id: string;
    instruction: string;
    icon: string;
    description: string;
    duration: number; // seconds to complete
};

const CHALLENGES: Challenge[] = [
    {
        id: 'tilt_left',
        instruction: 'Tilt the document to the LEFT',
        icon: '↖️',
        description: 'Slowly tilt your ID document to your left side',
        duration: 5
    },
    {
        id: 'tilt_right',
        instruction: 'Tilt the document to the RIGHT',
        icon: '↗️',
        description: 'Slowly tilt your ID document to your right side',
        duration: 5
    },
    {
        id: 'move_closer',
        instruction: 'Move the document CLOSER to camera',
        icon: '🔍',
        description: 'Bring your ID document closer while keeping it visible',
        duration: 5
    },
    {
        id: 'move_away',
        instruction: 'Move the document AWAY from camera',
        icon: '📏',
        description: 'Move your ID document a bit further while keeping it readable',
        duration: 5
    },
    {
        id: 'smile',
        instruction: 'SMILE while holding the document',
        icon: '😊',
        description: 'Give us a big smile while holding your ID next to your face',
        duration: 5
    },
    {
        id: 'show_hologram',
        instruction: 'Tilt to show any HOLOGRAM or security feature',
        icon: '✨',
        description: 'Angle the document to show reflective/holographic elements',
        duration: 6
    }
];

const LivenessDetectionStep: React.FC<LivenessDetectionStepProps> = ({
                                                                         onComplete,
                                                                         onBack,
                                                                         isLoading
                                                                     }) => {
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [cameraError, setCameraError] = useState<string | null>(null);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [countdown, setCountdown] = useState<number | null>(null);
    const [isCameraReady, setIsCameraReady] = useState(false);

    // Challenge-Response State
    const [currentChallenge, setCurrentChallenge] = useState<Challenge | null>(null);
    const [challengeTimer, setChallengeTimer] = useState<number>(0);
    const [showChallenge, setShowChallenge] = useState(false);
    const [challengePrepTime, setChallengePrepTime] = useState<number>(3);
    const [isPreparingChallenge, setIsPreparingChallenge] = useState(false);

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
                width: {ideal: 1920},
                height: {ideal: 1080},
                aspectRatio: {ideal: 16 / 9}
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
        console.error('Error accessing camera:', err);
        setCameraError('Could not access camera. Please enable camera permissions.');
    }
  }, [stream]);

    useEffect(() => {
        startCamera();

        // Select random challenge when component mounts
        const randomChallenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        setCurrentChallenge(randomChallenge);

        return () => {
            if (stream) {
                stream.getTracks().forEach(track => track.stop());
            }
        };
    }, []);

    // Preparation countdown before showing challenge
    useEffect(() => {
        if (isPreparingChallenge && challengePrepTime > 0) {
            const timer = setTimeout(() => {
                setChallengePrepTime(prev => prev - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (isPreparingChallenge && challengePrepTime === 0) {
            setIsPreparingChallenge(false);
            setShowChallenge(true);
            if (currentChallenge) {
                setChallengeTimer(currentChallenge.duration);
            }
        }
    }, [isPreparingChallenge, challengePrepTime, currentChallenge]);

    // Challenge timer countdown
    useEffect(() => {
        if (showChallenge && challengeTimer > 0) {
            const timer = setTimeout(() => {
                setChallengeTimer(prev => prev - 1);
            }, 1000);
            return () => clearTimeout(timer);
        } else if (showChallenge && challengeTimer === 0) {
            // Time's up! Capture photo
            startCountdown();
        }
    }, [showChallenge, challengeTimer]);

    const startChallengeSequence = () => {
        setIsPreparingChallenge(true);
        setChallengePrepTime(3);
    };

    const startCountdown = () => {
        setShowChallenge(false);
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
                        const file = new File([blob], 'liveness-check.jpg', {type: 'image/jpeg'});
                        onComplete(file);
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
        startChallengeSequence();
    };

    const handleRetake = () => {
        setCapturedImage(null);
        setShowChallenge(false);
        setIsPreparingChallenge(false);
        setChallengeTimer(0);
        setCountdown(null);

        // Select new random challenge
        const randomChallenge = CHALLENGES[Math.floor(Math.random() * CHALLENGES.length)];
        setCurrentChallenge(randomChallenge);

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
                className="text-center mb-6"
            >
        <motion.div
            initial={{scale: 0}}
            animate={{scale: 1}}
            transition={{type: "spring", stiffness: 200}}
            className="inline-flex items-center justify-center w-14 h-14 bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 rounded-xl mb-4 shadow-2xl relative"
        >
            <motion.div
                className="absolute inset-0 rounded-xl bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 blur-xl opacity-60"
                animate={{
                    scale: [1, 1.3, 1],
                    opacity: [0.6, 0.3, 0.6],
                }}
                transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                }}
            />
            <svg className="w-7 h-7 text-white relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                      d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/>
            </svg>
        </motion.div>

          <motion.h2
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              className="text-2xl font-bold bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 bg-clip-text text-transparent mb-2"
          >
              🔴 Liveness Detection with Challenge
          </motion.h2>
          <motion.p
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              className="text-sm text-gray-600 dark:text-gray-400 max-w-lg mx-auto mb-4"
          >
              Hold your ID document next to your face and follow the instructions
          </motion.p>

          {/* Challenge Preview (before starting) */}
          {!showChallenge && !isPreparingChallenge && !countdown && currentChallenge && !capturedImage && (
              <motion.div
                  initial={{opacity: 0, scale: 0.9}}
                  animate={{opacity: 1, scale: 1}}
                  className="p-4 bg-gradient-to-br from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 border-2 border-orange-300 dark:border-orange-700 rounded-xl"
              >
                  <div className="flex items-center gap-3 mb-2">
                      <span className="text-3xl">{currentChallenge.icon}</span>
                      <div className="text-left">
                          <p className="text-sm font-bold text-orange-900 dark:text-orange-300">
                              Your Challenge:
                          </p>
                          <p className="text-lg font-bold text-red-700 dark:text-red-400">
                              {currentChallenge.instruction}
                          </p>
                      </div>
                  </div>
                  <p className="text-xs text-orange-700 dark:text-orange-400">
                      You'll have {currentChallenge.duration} seconds to complete this action
                  </p>
              </motion.div>
          )}
      </motion.div>

        {/* Camera Container */}
        <motion.div
            initial={{opacity: 0, scale: 0.9}}
            animate={{opacity: 1, scale: 1}}
            className="relative w-full max-w-3xl"
        >
            {/* Decorative Corners - Red/Orange Theme */}
            <div
                className="absolute -top-2 -left-2 w-12 h-12 border-t-4 border-l-4 border-orange-500 rounded-tl-2xl z-20"/>
            <div
                className="absolute -top-2 -right-2 w-12 h-12 border-t-4 border-r-4 border-red-500 rounded-tr-2xl z-20"/>
            <div
                className="absolute -bottom-2 -left-2 w-12 h-12 border-b-4 border-l-4 border-red-500 rounded-bl-2xl z-20"/>
            <div
                className="absolute -bottom-2 -right-2 w-12 h-12 border-b-4 border-r-4 border-orange-500 rounded-br-2xl z-20"/>

          <div
              className="relative aspect-[16/9] rounded-2xl overflow-hidden bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 shadow-2xl border-4 border-gray-700">
              {/* Loading Overlay */}
              <AnimatePresence>
                  {isLoading && (
                      <motion.div
                          initial={{opacity: 0}}
                          animate={{opacity: 1}}
                          exit={{opacity: 0}}
                          className="absolute inset-0 bg-gradient-to-br from-orange-900/90 via-red-900/90 to-pink-900/90 backdrop-blur-md flex flex-col items-center justify-center z-30"
                      >
                          <Spinner size="lg" variant="danger"/>
                          <motion.p className="mt-6 text-base font-bold text-white">
                              Verifying liveness...
                          </motion.p>
                          <p className="mt-1 text-xs text-orange-200">
                              Analyzing your challenge response
                          </p>
                      </motion.div>
                  )}
              </AnimatePresence>

            {/* Camera Error State */}
            <AnimatePresence>
                {cameraError && (
                    <motion.div
                        initial={{opacity: 0}}
                        animate={{opacity: 1}}
                        exit={{opacity: 0}}
                        className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gradient-to-br from-red-900/90 to-rose-900/90 backdrop-blur-md z-20"
                    >
                        <svg className="w-14 h-14 text-red-300 mb-4" fill="none" stroke="currentColor"
                             viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"/>
                        </svg>
                        <h3 className="text-base font-bold text-white text-center mb-2">Camera Access Required</h3>
                        <p className="text-xs text-red-200 text-center mb-4">
                            {cameraError}
                        </p>
                        <button
                            onClick={startCamera}
                            className="px-5 py-2 bg-white text-red-600 font-bold rounded-lg shadow-lg hover:shadow-xl transition-all"
                        >
                            Try Again
                        </button>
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
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            src={capturedImage}
                            alt="Liveness check"
                            className="w-full h-full object-cover scale-x-[-1]"
                        />
                    )}
                </AnimatePresence>

                <canvas ref={canvasRef} className="hidden"/>

                {/* Preparation Countdown Overlay */}
                <AnimatePresence>
                    {isPreparingChallenge && (
                        <motion.div
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            exit={{opacity: 0}}
                            className="absolute inset-0 bg-gradient-to-br from-blue-900/90 to-indigo-900/90 backdrop-blur-md flex flex-col items-center justify-center z-20"
                        >
                            <motion.div
                                key={challengePrepTime}
                                initial={{scale: 2, opacity: 0}}
                                animate={{scale: 1, opacity: 1}}
                                exit={{scale: 0, opacity: 0}}
                                className="mb-4"
                            >
                                <div
                                    className="w-24 h-24 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-2xl">
                                    <span className="text-5xl font-black text-white">{challengePrepTime}</span>
                                </div>
                            </motion.div>
                            <motion.p
                                animate={{scale: [1, 1.1, 1]}}
                                transition={{duration: 1, repeat: Infinity}}
                                className="text-xl font-bold text-white text-center px-6"
                            >
                                Get Ready!
                            </motion.p>
                            <p className="text-sm text-blue-200 text-center px-6 mt-2">
                                Position your face and ID document
                            </p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* Challenge Display Overlay - REMOVED FROM CAMERA */}

                {/* Countdown Overlay */}
                <AnimatePresence>
                    {countdown !== null && (
                        <motion.div
                            initial={{opacity: 0}}
                            animate={{opacity: 1}}
                            exit={{opacity: 0}}
                            className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm z-20"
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
                                    className="w-24 h-24 rounded-full bg-gradient-to-br from-orange-500 via-red-500 to-pink-600 flex items-center justify-center shadow-2xl">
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
                      <motion.p className="mt-4 text-white font-bold">
                          Hold your position!
                      </motion.p>
                  </motion.div>
                )}
              </AnimatePresence>

                {/* Camera Status */}
                <AnimatePresence>
                    {stream && isCameraReady && !capturedImage && !countdown && !showChallenge && !isPreparingChallenge && (
                        <motion.div
                            initial={{opacity: 0, y: -10}}
                            animate={{opacity: 1, y: 0}}
                            exit={{opacity: 0}}
                            className="absolute top-3 left-1/2 transform -translate-x-1/2 z-10"
                        >
                            <div
                                className="flex items-center gap-2 px-3 py-1.5 bg-red-500/90 backdrop-blur-md rounded-full shadow-md">
                                <motion.div
                                    className="w-2 h-2 bg-white rounded-full"
                                    animate={{
                                        scale: [1, 1.5, 1],
                                        opacity: [1, 0.5, 1]
                                    }}
                                    transition={{
                                        duration: 1.5,
                                        repeat: Infinity
                                    }}
                                />
                                <span className="text-xs font-bold text-white">LIVE</span>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </>
          )}
        </div>
      </motion.div>

        {/* Challenge Banner - Outside Camera Area - Professional Design */}
            <AnimatePresence>
                {showChallenge && currentChallenge && (
                    <motion.div
                        initial={{opacity: 0, y: 20}}
                        animate={{opacity: 1, y: 0}}
                        exit={{opacity: 0, y: -20}}
                        className="mt-6 w-full max-w-3xl"
                    >
                        <div
                            className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 via-blue-900 to-indigo-900 border-2 border-blue-400/30 shadow-2xl">
                            {/* Animated background effect */}
                            <div
                                className="absolute inset-0 bg-gradient-to-r from-blue-500/10 via-purple-500/10 to-pink-500/10 animate-pulse"/>

                            <div className="relative p-6">
                                <div className="flex items-center justify-between gap-4">
                                    {/* Left: Challenge Icon and Text */}
                                    <div className="flex items-center gap-4 flex-1">
                                        <motion.div
                                            animate={{
                                                scale: [1, 1.2, 1],
                                                rotate: [0, 5, -5, 0]
                                            }}
                                            transition={{
                                                duration: 2,
                                                repeat: Infinity,
                                                ease: "easeInOut"
                                            }}
                                            className="flex-shrink-0 w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg"
                                        >
                                            <span className="text-4xl">{currentChallenge.icon}</span>
                                        </motion.div>

                                        <div className="flex-1">
                                            <p className="text-sm font-semibold text-blue-300 uppercase tracking-wider mb-1">
                                                Challenge Instruction
                                            </p>
                                            <p className="text-xl font-bold text-white leading-tight">
                                                {currentChallenge.instruction}
                                            </p>
                                            <p className="text-sm text-blue-200 mt-1">
                                                {currentChallenge.description}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Right: Timer Display */}
                                    <div className="flex-shrink-0 text-center">
                                        <div className="relative">
                                            <motion.div
                                                animate={{
                                                    scale: challengeTimer <= 3 ? [1, 1.1, 1] : 1,
                                                }}
                                                transition={{
                                                    duration: 0.5,
                                                    repeat: challengeTimer <= 3 ? Infinity : 0
                                                }}
                                                className={`w-20 h-20 rounded-full flex items-center justify-center shadow-2xl ${
                                                    challengeTimer <= 3
                                                        ? 'bg-gradient-to-br from-red-500 to-pink-600'
                                                        : 'bg-gradient-to-br from-green-500 to-emerald-600'
                                                }`}
                                            >
                                            <span className="text-3xl font-black text-white">
                                                {challengeTimer}
                                            </span>
                                            </motion.div>
                                            <motion.div
                                                className="absolute inset-0 rounded-full border-4 border-white/30"
                                                animate={{
                                                    scale: [1, 1.3],
                                                    opacity: [0.5, 0]
                                                }}
                                                transition={{
                                                    duration: 1,
                                                    repeat: Infinity,
                                                    ease: "easeOut"
                                                }}
                                            />
                                        </div>
                                        <p className="text-xs font-semibold text-blue-300 mt-2 uppercase tracking-wide">
                                            Seconds Left
                                        </p>
                                    </div>
                                </div>

                                {/* Progress Bar */}
                                <div className="mt-5">
                                    <div className="h-2 bg-slate-700/50 rounded-full overflow-hidden">
                                        <motion.div
                                            className={`h-full rounded-full ${
                                                challengeTimer <= 3
                                                    ? 'bg-gradient-to-r from-red-500 to-pink-600'
                                                    : 'bg-gradient-to-r from-green-500 to-emerald-600'
                                            }`}
                                            initial={{width: '100%'}}
                                            animate={{width: `${(challengeTimer / currentChallenge.duration) * 100}%`}}
                                            transition={{duration: 0.3, ease: "linear"}}
                                        />
                                    </div>
                                </div>

                                {/* Warning for low time */}
                                {challengeTimer <= 3 && (
                                    <motion.p
                                        initial={{opacity: 0}}
                                        animate={{opacity: 1}}
                                        className="mt-3 text-center text-sm font-bold text-red-300"
                                    >
                                        ⚠️ Complete the action now!
                                    </motion.p>
                                )}
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>

        {/* Action Buttons */}
        <motion.div
            initial={{opacity: 0, y: 20}}
            animate={{opacity: 1, y: 0}}
            className="mt-6 w-full max-w-sm space-y-3"
        >
            <AnimatePresence mode="wait">
                {capturedImage ? (
                    <motion.button
                        key="retake"
                        onClick={handleRetake}
                        whileHover={{scale: 1.02}}
                        whileTap={{scale: 0.98}}
                        className="w-full px-6 py-3 bg-white dark:bg-gray-800 text-gray-900 dark:text-white font-bold rounded-xl border-2 border-gray-300 dark:border-gray-600 hover:border-red-500 transition-all shadow-lg"
            >
                🔄 Retake Challenge
            </motion.button>
          ) : (
              <motion.button
                  key="capture"
                  onClick={handleCapture}
                  disabled={!stream || !!cameraError || !isCameraReady || showChallenge || isPreparingChallenge}
                  whileHover={{scale: stream && isCameraReady && !showChallenge && !isPreparingChallenge ? 1.02 : 1}}
                  whileTap={{scale: stream && isCameraReady && !showChallenge && !isPreparingChallenge ? 0.98 : 1}}
                  className="relative w-full overflow-hidden group disabled:opacity-50 disabled:cursor-not-allowed"
              >
                  <div
                      className="absolute inset-0 bg-gradient-to-r from-orange-600 via-red-600 to-pink-600 rounded-xl"/>
                  <span className="relative flex items-center justify-center gap-2 px-6 py-3 text-white font-bold">
                {currentChallenge?.icon} Start Challenge
              </span>
            </motion.button>
          )}
        </AnimatePresence>

          {/* Back Button */}
          <motion.button
              onClick={onBack}
              whileHover={{scale: 1.02}}
              whileTap={{scale: 0.98}}
              className="w-full px-6 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-white font-semibold rounded-xl hover:bg-gray-300 dark:hover:bg-gray-600 transition-all"
          >
              ← Go Back
          </motion.button>
      </motion.div>

        {/* Challenge Information Card */}
        {currentChallenge && !showChallenge && !isPreparingChallenge && !capturedImage && (
            <motion.div
                initial={{opacity: 0}}
                animate={{opacity: 1}}
                transition={{delay: 0.5}}
                className="mt-6 p-4 bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20 border border-blue-200 dark:border-blue-800 rounded-xl max-w-sm"
            >
                <h4 className="font-bold text-blue-900 dark:text-blue-300 mb-2 flex items-center gap-2">
                    <span>🎯</span>
                    How Challenge-Response Works
                </h4>
                <ul className="text-xs space-y-1.5 text-blue-800 dark:text-blue-400">
                    <li className="flex items-start gap-2">
                        <span>•</span>
                        <span>You'll be given a random action to perform</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span>•</span>
                        <span>Complete the action within the time limit</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span>•</span>
                        <span>This prevents fake photos and ensures you're a real person</span>
                    </li>
                    <li className="flex items-start gap-2">
                        <span>•</span>
                        <span>Follow the on-screen instructions carefully</span>
                    </li>
                </ul>
        </motion.div>
      )}
    </motion.div>
  );
};

export default LivenessDetectionStep;