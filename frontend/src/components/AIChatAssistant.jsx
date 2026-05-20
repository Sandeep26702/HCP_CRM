import React, { useState, useRef, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { sendMessage } from '../store/chatSlice';
import { Send, Bot } from 'lucide-react';

export default function AIChatAssistant() {
  const dispatch = useDispatch();
  const messages = useSelector(state => state.chat.messages);
  const status = useSelector(state => state.chat.status);
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, status]);

  const handleSend = (e) => {
    e.preventDefault();
    if (input.trim() && status !== 'loading') {
      dispatch(sendMessage(input));
      setInput('');
    }
  };

  return (
    <div className="chat-container glass-panel">
      <div className="chat-header">
        <div className="header-title">
            <Bot size={20} className="bot-icon text-accent" />
            <h2>AI Assistant</h2>
        </div>
        <div className="chat-subtitle">Log interaction via chat</div>
      </div>
      
      <div className="chat-messages">
        {messages.map((msg, index) => (
          <div key={index} className={`message-wrapper ${msg.role === 'user' ? 'user' : 'assistant'}`}>
            {msg.role === 'assistant' && <div className="avatar bot-avatar"><Bot size={14}/></div>}
            <div className="message-bubble">
              {msg.content}
            </div>
          </div>
        ))}
        {status === 'loading' && (
          <div className="message-wrapper assistant">
             <div className="avatar bot-avatar"><Bot size={14}/></div>
            <div className="message-bubble typing">
              <span className="dot"></span><span className="dot"></span><span className="dot"></span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input-wrapper">
          <form className="chat-input-form" onSubmit={handleSend}>
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Describe interaction..."
              disabled={status === 'loading'}
            />
            <button type="submit" disabled={!input.trim() || status === 'loading'} className="send-btn">
               <span className="icon-wrapper">
                 <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 2L11 13"></path><path d="M22 2L15 22L11 13L2 9L22 2Z"></path></svg>
               </span>
               Log
            </button>
          </form>
      </div>
    </div>
  );
}
