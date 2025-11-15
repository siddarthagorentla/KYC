// components/Chatbot.tsx

import React, { useState, useEffect, useRef } from 'react';
import {motion, AnimatePresence} from 'framer-motion';
// 1. Import our NEW service function that talks to our backend
import { sendChatMessage } from '../services/geminiService'; 
// 2. Remove old imports that are no longer used
// import { createChatSession } from '../services/geminiService';
// import { Chat } from '@google/genai';
import XMarkIcon from './icons/XMarkIcon';
import PaperAirplaneIcon from './icons/PaperAirplaneIcon';
import Spinner from './Spinner';

interface ChatbotProps {
  onClose: () => void;
    currentStep?: number;
}

// 3. Update the Message type to match the format our backend uses for history
type Message = {
  role: 'user' | 'model'; // 'model' represents the AI
  parts: { text: string }[];
};

// Suggested questions based on KYC step
const suggestedQuestions: Record<number, string[]> = {
    0: [
        "What contact information do I need?",
        "Why do you need my email?",
        "Is my data secure?"
    ],
    1: [
        "What ID documents are accepted?",
        "Can I use a passport?",
        "What if my ID is expired?"
    ],
    2: [
        "How do I take a good selfie?",
        "Why do you need my photo?",
        "What is liveness detection?"
    ],
    3: [
        "What address proof is accepted?",
        "Can I use a bank statement?",
        "How recent should the document be?"
    ],
    4: [
        "What additional documents help?",
        "Are these documents required?",
        "Can I skip this step?"
    ],
    5: [
        "Can I edit my information?",
        "How long does review take?",
        "What happens after I submit?"
    ],
};

const Chatbot: React.FC<ChatbotProps> = ({onClose, currentStep = 0}) => {
  // 4. Update initial state to use the new Message type
  const [messages, setMessages] = useState<Message[]>([
      {role: 'model', parts: [{text: "Hello! 👋 I'm your AI assistant. How can I help you with the KYC process today?"}]}
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  // 5. The 'chatSession' ref is no longer needed and has been removed
  const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

    // Auto-focus input on mount
    useEffect(() => {
        inputRef.current?.focus();
    }, []);

    // 6. Completely rewrite the message handling logic
    const handleSendMessage = async (messageText?: string) => {
        const textToSend = messageText || inputValue.trim();
        if (textToSend === '' || isTyping) return;

      const userMessage: Message = {role: 'user', parts: [{text: textToSend}]};
    
    // Add user's message to the chat immediately for a responsive feel
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    
    // The history sent to the API should not include the AI's initial greeting
    const history = messages.slice(1); 

    setInputValue('');
    setIsTyping(true);
      setError(null);

    try {
        // Call our new backend-facing service function
        const data = await sendChatMessage(textToSend, history);

        // Create a new AI message from the backend's response
        const aiMessage: Message = { role: 'model', parts: [{ text: data.response }] };

        // Add the AI's response to the chat
        setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error('Error sending message to backend:', error);
        setError("I'm having trouble connecting. Please try again.");
      const errorMessage: Message = { role: 'model', parts: [{ text: "Sorry, I'm having trouble connecting right now. Please try again later." }] };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        handleSendMessage();
    };

    const handleSuggestedQuestion = (question: string) => {
        setInputValue(question);
        handleSendMessage(question);
    };

    const handleClearChat = () => {
        setMessages([
            {role: 'model', parts: [{text: "Chat cleared! How can I help you?"}]}
        ]);
        setError(null);
    };

    const handleCopyMessage = (text: string, index: number) => {
        navigator.clipboard.writeText(text);
        setCopiedIndex(index);
        setTimeout(() => setCopiedIndex(null), 2000);
    };

    const currentSuggestions = suggestedQuestions[currentStep] || suggestedQuestions[0];
    const showSuggestions = messages.length <= 1;

    return (
    <motion.div
        initial={{opacity: 0, y: 50, scale: 0.95}}
        animate={{opacity: 1, y: 0, scale: 1}}
        exit={{opacity: 0, y: 50, scale: 0.95}}
        transition={{duration: 0.3, ease: "easeOut"}}
        className="fixed bottom-28 right-8 w-full max-w-md h-[75vh] bg-white dark:bg-gray-900 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden border-2 border-gray-200 dark:border-gray-800"
    >
        {/* Header */}
        <header
            className="flex items-center justify-between px-5 py-4 border-b border-gray-200 dark:border-gray-800 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600">
            <div className="flex items-center gap-3">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                    }}
                    transition={{
                        duration: 2,
                        repeat: Infinity,
                    }}
                    className="w-10 h-10 bg-white/20 backdrop-blur-sm rounded-full flex items-center justify-center"
                >
                    <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                    </svg>
                </motion.div>
                <div>
                    <h3 className="font-bold text-base text-white">AI Assistant</h3>
                    <div className="flex items-center gap-1.5">
                        <motion.div
                            animate={{scale: [1, 1.5, 1], opacity: [1, 0.5, 1]}}
                            transition={{duration: 1.5, repeat: Infinity}}
                            className="w-2 h-2 bg-green-400 rounded-full"
                        />
                        <span className="text-xs text-white/80">Online</span>
                    </div>
                </div>
            </div>
            <div className="flex items-center gap-2">
                <motion.button
                    whileHover={{scale: 1.1}}
                    whileTap={{scale: 0.9}}
                    onClick={handleClearChat}
                    className="p-2 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                    title="Clear chat"
                >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                              d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
                    </svg>
                </motion.button>
                <motion.button
                    whileHover={{scale: 1.1}}
                    whileTap={{scale: 0.9}}
                    onClick={onClose}
                    className="p-2 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
                >
                    <XMarkIcon className="h-5 w-5"/>
                </motion.button>
            </div>
        </header>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto bg-gray-50 dark:bg-gray-950">
            <div className="flex flex-col space-y-4">
                {/* Suggested Questions */}
                {showSuggestions && (
                    <motion.div
                        initial={{opacity: 0, y: 20}}
                        animate={{opacity: 1, y: 0}}
                        className="space-y-2"
                    >
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium">Suggested questions:</p>
                        <div className="flex flex-wrap gap-2">
                            {currentSuggestions.map((question, idx) => (
                                <motion.button
                                    key={idx}
                                    whileHover={{scale: 1.05}}
                                    whileTap={{scale: 0.95}}
                                    onClick={() => handleSuggestedQuestion(question)}
                                    className="px-3 py-2 bg-white dark:bg-gray-800 border border-gray-300 dark:border-gray-700 rounded-xl text-xs text-gray-700 dark:text-gray-300 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 hover:border-indigo-300 dark:hover:border-indigo-700 transition-all shadow-sm"
                                >
                                    {question}
                                </motion.button>
                            ))}
                        </div>
                    </motion.div>
                )}

                {/* Messages */}
                {messages.map((message, index) => (
                    <motion.div
                        key={index}
                        initial={{opacity: 0, y: 10}}
                        animate={{opacity: 1, y: 0}}
                        className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`group relative max-w-[85%] ${message.role === 'user' ? '' : 'flex gap-2'}`}>
                            {/* AI Avatar */}
                            {message.role === 'model' && (
                                <div
                                    className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                                    <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor"
                                         viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                                    </svg>
                                </div>
                            )}

                            <div className="flex flex-col gap-1">
                                <div className={`px-4 py-3 rounded-2xl shadow-md ${
                                    message.role === 'user'
                                        ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-br-md'
                                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 border border-gray-200 dark:border-gray-700 rounded-tl-md'
                                }`}>
                                    <p className="text-sm whitespace-pre-wrap leading-relaxed">{message.parts[0].text}</p>
                                </div>

                                {/* Copy button for AI messages */}
                                {message.role === 'model' && (
                                    <motion.button
                                        whileHover={{scale: 1.05}}
                                        whileTap={{scale: 0.95}}
                                        onClick={() => handleCopyMessage(message.parts[0].text, index)}
                                        className="self-start text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                    >
                                        {copiedIndex === index ? (
                                            <>
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor"
                                                     viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M5 13l4 4L19 7"/>
                                                </svg>
                                                Copied!
                                            </>
                                        ) : (
                                            <>
                                                <svg className="w-3 h-3" fill="none" stroke="currentColor"
                                                     viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                          d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                                                </svg>
                                                Copy
                                            </>
                                        )}
                                    </motion.button>
                                )}
                            </div>
                        </div>
                    </motion.div>
                ))}

                {/* Typing indicator */}
                {isTyping && (
                    <motion.div
                        initial={{opacity: 0, y: 10}}
                        animate={{opacity: 1, y: 0}}
                        className="flex justify-start"
                    >
                        <div className="flex gap-2">
                            <div
                                className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center flex-shrink-0 shadow-md">
                                <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor"
                                     viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/>
                                </svg>
                            </div>
                            <div
                                className="max-w-xs px-4 py-3 rounded-2xl bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 shadow-md">
                                <div className="flex items-center space-x-2">
                                    <motion.div
                                        animate={{scale: [1, 1.2, 1]}}
                                        transition={{duration: 0.6, repeat: Infinity, delay: 0}}
                                        className="w-2 h-2 bg-gray-400 rounded-full"
                                    />
                                    <motion.div
                                        animate={{scale: [1, 1.2, 1]}}
                                        transition={{duration: 0.6, repeat: Infinity, delay: 0.2}}
                                        className="w-2 h-2 bg-gray-400 rounded-full"
                                    />
                                    <motion.div
                                        animate={{scale: [1, 1.2, 1]}}
                                        transition={{duration: 0.6, repeat: Infinity, delay: 0.4}}
                                        className="w-2 h-2 bg-gray-400 rounded-full"
                                    />
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}

                {/* Error message */}
                {error && (
                    <motion.div
                        initial={{opacity: 0, y: 10}}
                        animate={{opacity: 1, y: 0}}
                        className="p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-center gap-2"
                    >
                        <svg className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0" fill="none"
                             stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <div className="flex-1">
                            <p className="text-xs text-red-700 dark:text-red-400">{error}</p>
                        </div>
                        <button
                            onClick={() => setError(null)}
                            className="text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-200"
                        >
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    </motion.div>
                )}
                 <div ref={messagesEndRef} />
            </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900">
            <form onSubmit={handleFormSubmit} className="space-y-2">
                <div className="flex items-end gap-2">
                    <div className="flex-1 relative">
                        <input
                            ref={inputRef}
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            placeholder="Type your question..."
                            disabled={isTyping}
                            maxLength={500}
                            className="w-full px-4 py-3 pr-12 text-sm text-gray-900 dark:text-gray-100 bg-gray-50 dark:bg-gray-800 border-2 border-gray-300 dark:border-gray-700 rounded-xl focus:outline-none focus:border-indigo-500 dark:focus:border-indigo-400 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                        />
                        {inputValue && (
                            <span className="absolute right-3 bottom-3 text-xs text-gray-400">
                                {inputValue.length}/500
                            </span>
                        )}
                    </div>
                    <motion.button
                        type="submit"
                        disabled={isTyping || !inputValue.trim()}
                        whileHover={{scale: isTyping ? 1 : 1.05}}
                        whileTap={{scale: isTyping ? 1 : 0.95}}
                        className="p-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-xl disabled:opacity-50 disabled:cursor-not-allowed hover:from-indigo-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-gray-900 shadow-lg disabled:shadow-none transition-all"
                    >
                        {isTyping ? (
                            <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                        strokeWidth="4"/>
                                <path className="opacity-75" fill="currentColor"
                                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"/>
                            </svg>
                        ) : (
                            <PaperAirplaneIcon className="h-5 w-5"/>
                        )}
                    </motion.button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                    💡 Tip: Ask about documents, process, or security
                </p>
            </form>
        </div>
    </motion.div>
  );
};

export default Chatbot;