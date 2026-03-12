import { useState, useCallback, useRef, useEffect } from 'react';

export interface ChatMessage {
  id: string;
  content: string;
  sender: 'user' | 'support';
  timestamp: Date;
  status?: 'sending' | 'sent' | 'error';
}

interface LiveChatState {
  isConnected: boolean;
  isConnecting: boolean;
  messages: ChatMessage[];
  isTyping: boolean;
}

// Simulated support responses for demo
const supportResponses = [
  { ar: 'مرحباً! كيف يمكنني مساعدتك اليوم؟', en: 'Hello! How can I help you today?' },
  { ar: 'شكراً لتواصلك معنا. دعني أساعدك في ذلك.', en: 'Thank you for contacting us. Let me help you with that.' },
  { ar: 'أفهم مشكلتك. سأقوم بالتحقق من ذلك الآن.', en: 'I understand your concern. Let me check on that now.' },
  { ar: 'هل هناك أي شيء آخر يمكنني مساعدتك به؟', en: 'Is there anything else I can help you with?' },
  { ar: 'سيتم حل المشكلة خلال 24 ساعة. شكراً لصبرك.', en: 'The issue will be resolved within 24 hours. Thank you for your patience.' },
];

export const useLiveChat = (language: 'ar' | 'en' = 'ar') => {
  const [state, setState] = useState<LiveChatState>({
    isConnected: false,
    isConnecting: false,
    messages: [],
    isTyping: false,
  });
  
  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const responseIndexRef = useRef(0);

  // Simulate WebSocket connection (in production, connect to real WebSocket server)
  const connect = useCallback(async () => {
    if (state.isConnected || state.isConnecting) return;

    setState(prev => ({ ...prev, isConnecting: true }));

    // Simulate connection delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    setState(prev => ({
      ...prev,
      isConnected: true,
      isConnecting: false,
      messages: [
        {
          id: 'welcome',
          content: language === 'ar' 
            ? 'مرحباً بك في خدمة العملاء! كيف يمكننا مساعدتك؟' 
            : 'Welcome to customer support! How can we help you?',
          sender: 'support',
          timestamp: new Date(),
          status: 'sent',
        },
      ],
    }));

    return true;
  }, [state.isConnected, state.isConnecting, language]);

  // Disconnect from chat
  const disconnect = useCallback(() => {
    if (wsRef.current) {
      wsRef.current.close();
      wsRef.current = null;
    }

    if (reconnectTimeoutRef.current) {
      clearTimeout(reconnectTimeoutRef.current);
      reconnectTimeoutRef.current = null;
    }

    setState(prev => ({
      ...prev,
      isConnected: false,
      isConnecting: false,
    }));
  }, []);

  // Send a message
  const sendMessage = useCallback(async (content: string) => {
    if (!state.isConnected || !content.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      content: content.trim(),
      sender: 'user',
      timestamp: new Date(),
      status: 'sending',
    };

    // Add user message
    setState(prev => ({
      ...prev,
      messages: [...prev.messages, { ...userMessage, status: 'sent' }],
    }));

    // Simulate support typing
    setState(prev => ({ ...prev, isTyping: true }));

    // Simulate response delay (1-3 seconds)
    const delay = 1000 + Math.random() * 2000;
    await new Promise(resolve => setTimeout(resolve, delay));

    // Get simulated response
    const responseIndex = responseIndexRef.current % supportResponses.length;
    const response = supportResponses[responseIndex][language];
    responseIndexRef.current++;

    const supportMessage: ChatMessage = {
      id: `support-${Date.now()}`,
      content: response,
      sender: 'support',
      timestamp: new Date(),
      status: 'sent',
    };

    setState(prev => ({
      ...prev,
      isTyping: false,
      messages: [...prev.messages, supportMessage],
    }));
  }, [state.isConnected, language]);

  // Clear chat history
  const clearMessages = useCallback(() => {
    setState(prev => ({
      ...prev,
      messages: [],
    }));
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, [disconnect]);

  return {
    ...state,
    connect,
    disconnect,
    sendMessage,
    clearMessages,
  };
};
