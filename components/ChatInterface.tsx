import React, { useState, useEffect, useRef } from 'react';
import { DataService } from '../services/dataService';
import { ChatMessage, User } from '../types';
import { Send, User as UserIcon, Shield } from 'lucide-react';

interface ChatInterfaceProps {
    orderId: string;
    currentUser: User;
    readOnly?: boolean;
    className?: string;
}

export const ChatInterface: React.FC<ChatInterfaceProps> = ({ orderId, currentUser, readOnly = false, className = '' }) => {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const unsubscribe = DataService.subscribeToMessages(orderId, (msgs) => {
            setMessages(msgs);
            scrollToBottom();
        });

        // Mark as read when opening chat. Vendors use the Store (Admin) inbox.
        const readRole = (currentUser.role === 'ADMIN' || currentUser.role === 'VENDOR') ? 'ADMIN' : 'CUSTOMER';
        DataService.markMessagesAsRead(orderId, readRole);

        return () => unsubscribe();
    }, [orderId]);

    const scrollToBottom = () => {
        setTimeout(() => {
            messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        }, 100);
    };

    const handleSend = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || loading || readOnly) return;

        setLoading(true);
        try {
            const message: Omit<ChatMessage, 'id'> = {
                orderId,
                senderId: currentUser.id,
                senderName: currentUser.name,
                role: currentUser.role, // Pass precise role
                text: newMessage.trim(),
                timestamp: Date.now()
            };

            await DataService.sendMessage(orderId, message);
            setNewMessage('');
            scrollToBottom();
        } catch (error) {
            console.error("Failed to send message", error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className={`flex flex-col h-[400px] bg-white rounded-lg border border-gray-200 overflow-hidden ${className}`}>
            {/* Header */}
            <div className="bg-gray-50 px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                <h3 className="font-semibold text-gray-700 text-sm">Order Chat</h3>
                <span className="text-xs text-gray-400">
                    {readOnly ? 'Chat Closed' : 'Live Support'}
                </span>
            </div>

            {/* Messages Area */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50/50">
                {messages.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm">
                        No messages yet. Start a conversation!
                    </div>
                )}

                {messages.map(msg => {
                    const isMe = msg.senderId === currentUser.id;
                    const isStore = msg.role === 'ADMIN' || msg.role === 'VENDOR';

                    return (
                        <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] rounded-xl px-4 py-2 shadow-sm text-sm ${isMe
                                ? 'bg-emerald-600 text-white rounded-br-none'
                                : 'bg-white text-gray-800 border border-gray-100 rounded-bl-none'
                                }`}>
                                {!isMe && (
                                    <p className="text-[10px] font-bold mb-0.5 opacity-70 flex items-center gap-1">
                                        {isStore ? <Shield className="h-3 w-3" /> : <UserIcon className="h-3 w-3" />}
                                        {msg.senderName}
                                    </p>
                                )}
                                <p>{msg.text}</p>
                                <p className={`text-[10px] mt-1 text-right ${isMe ? 'text-emerald-100' : 'text-gray-400'}`}>
                                    {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </p>
                            </div>
                        </div>
                    );
                })}
                <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-3 bg-white border-t border-gray-100">
                {readOnly ? (
                    <div className="text-center text-sm text-gray-500 py-2 bg-gray-50 rounded-lg border border-dashed border-gray-200">
                        This conversation is closed because the order is completed.
                    </div>
                ) : (
                    <form onSubmit={handleSend} className="flex gap-2">
                        <input
                            type="text"
                            value={newMessage}
                            onChange={e => setNewMessage(e.target.value)}
                            placeholder="Type your message..."
                            className="flex-1 border border-gray-200 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent transition-all"
                            disabled={loading}
                        />
                        <button
                            type="submit"
                            disabled={!newMessage.trim() || loading}
                            className="bg-emerald-600 text-white p-2 rounded-lg hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                        >
                            <Send className="h-5 w-5" />
                        </button>
                    </form>
                )}
            </div>
        </div>
    );
};
