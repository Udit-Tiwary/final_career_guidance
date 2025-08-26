import React from 'react';
import Navigation from '@/components/Navigation';
import ChatInterface from '@/components/ChatInterface';

const Chat = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      <div className="container mx-auto px-4 py-8 pt-24">
        <div className="max-w-4xl mx-auto">
          <h1 className="text-3xl font-bold text-center mb-8">AI Career Chat</h1>
          <ChatInterface />
        </div>
      </div>
    </div>
  );
};

export default Chat;