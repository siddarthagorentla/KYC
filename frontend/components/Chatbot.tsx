// components/Chatbot.tsx

import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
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
}

// 3. Update the Message type to match the format our backend uses for history
type Message = {
  role: 'user' | 'model'; // 'model' represents the AI
  parts: { text: string }[];
};

const Chatbot: React.FC<ChatbotProps> = ({ onClose }) => {
  // 4. Update initial state to use the new Message type
  const [messages, setMessages] = useState<Message[]>([
    { role: 'model', parts: [{ text: "Hello! I'm your AI assistant. How can I help you with the KYC process today?" }] }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  // 5. The 'chatSession' ref is no longer needed and has been removed
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // 6. Completely rewrite the message handling logic
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (inputValue.trim() === '' || isTyping) return;

    const userMessage: Message = { role: 'user', parts: [{ text: inputValue }] };
    
    // Add user's message to the chat immediately for a responsive feel
    const newMessages = [...messages, userMessage];
    setMessages(newMessages);
    
    // The history sent to the API should not include the AI's initial greeting
    const history = messages.slice(1); 

    setInputValue('');
    setIsTyping(true);

    try {
        // Call our new backend-facing service function
        const data = await sendChatMessage(inputValue, history);

        // Create a new AI message from the backend's response
        const aiMessage: Message = { role: 'model', parts: [{ text: data.response }] };

        // Add the AI's response to the chat
        setMessages(prev => [...prev, aiMessage]);

    } catch (error) {
      console.error('Error sending message to backend:', error);
      const errorMessage: Message = { role: 'model', parts: [{ text: "Sorry, I'm having trouble connecting right now. Please try again later." }] };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 50 }}
        transition={{ duration: 0.3 }}
        className="fixed bottom-24 right-6 w-full max-w-sm h-[60vh] bg-white dark:bg-slate-800 rounded-2xl shadow-2xl flex flex-col z-50 overflow-hidden border border-slate-200 dark:border-slate-700"
    >
        {/* Header */}
        <header className="flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">AI Assistant</h3>
            <button onClick={onClose} className="p-1 text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-100 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500">
                <XMarkIcon className="h-6 w-6" />
            </button>
        </header>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto">
            <div className="flex flex-col space-y-4">
                {/* 7. Update the JSX to use the new message structure */}
                {messages.map((message, index) => (
                    <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div className={`max-w-xs md:max-w-md px-4 py-2 rounded-2xl ${message.role === 'user' ? 'bg-indigo-600 text-white rounded-br-lg' : 'bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-lg'}`}>
                           <p className="text-sm whitespace-pre-wrap">{message.parts[0].text}</p>
                        </div>
                    </div>
                ))}
                {isTyping && (
                    <div className="flex justify-start">
                         <div className="max-w-xs md:max-w-md px-4 py-2 rounded-2xl bg-slate-200 dark:bg-slate-700 text-slate-800 dark:text-slate-200 rounded-bl-lg">
                            <div className="flex items-center space-x-1">
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-2 w-2 bg-slate-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                )}
                 <div ref={messagesEndRef} />
            </div>
        </div>

        {/* Input */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50">
            <form onSubmit={handleSendMessage} className="flex items-center space-x-2">
                <input
                    type="text"
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    placeholder="Ask a question..."
                    disabled={isTyping}
                    className="flex-1 w-full px-4 py-2 text-sm text-slate-900 dark:text-slate-100 bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button type="submit" disabled={isTyping || !inputValue.trim()} className="p-2.5 bg-indigo-600 text-white rounded-full disabled:bg-indigo-400 disabled:cursor-not-allowed hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 dark:focus:ring-offset-slate-800">
                    <PaperAirplaneIcon className="h-5 w-5" />
                </button>
            </form>
        </div>
    </motion.div>
  );
};

export default Chatbot;