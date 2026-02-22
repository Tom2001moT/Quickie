import React, { useEffect, useRef } from 'react';
import { useAuth } from '../context/AuthContext';
import { DataService } from '../services/dataService';
import { Order, UserRole, ChatMessage } from '../types';

export const NotificationManager: React.FC = () => {
    const { user } = useAuth();
    const lastProcessedMessageId = useRef<string | null>(null);
    const initialLoadDone = useRef(false);

    useEffect(() => {
        if (!user) return;

        // Request permission on mount
        if (Notification.permission === 'default') {
            Notification.requestPermission();
        }

        const checkForNewMessages = (orders: Order[]) => {
            // Skip notification on first load
            if (!initialLoadDone.current) {
                initialLoadDone.current = true;
                // Set the last processed message to the most recent one found to avoid blasting notifications
                const allMessages = orders
                    .map(o => o.lastMessage)
                    .filter((m): m is ChatMessage => !!m)
                    .sort((a, b) => b.timestamp - a.timestamp);

                if (allMessages.length > 0) {
                    lastProcessedMessageId.current = allMessages[0].id;
                }
                return;
            }

            orders.forEach(order => {
                const msg = order.lastMessage;
                if (!msg) return;

                // If message is new and NOT sent by current user
                if (msg.id !== lastProcessedMessageId.current && msg.senderId !== user.id) {

                    // Check if we should notify based on role
                    const isRelevant =
                        (user.role === UserRole.ADMIN && msg.role === 'CUSTOMER') ||
                        (user.role === UserRole.CUSTOMER && msg.role === 'ADMIN');

                    if (isRelevant) {
                        // Show Notification
                        if (Notification.permission === 'granted') {
                            const notification = new Notification(`New Message from ${msg.senderName}`, {
                                body: msg.text,
                                icon: '/vite.svg', // Replace with app icon if available
                                tag: order.id // Prevent duplicate notifications for same order if multiple updates come fast
                            });

                            notification.onclick = () => {
                                window.focus();
                                // Ideally navigate to the order, but for now focusing the window is good
                            };
                        }
                        lastProcessedMessageId.current = msg.id;
                    }
                }
            });
        };

        // Poll for order updates to check for new messages
        // Real-time listener would be better but expensive for 'all orders' query on admin side constantly
        // Re-using the existing polling mechanism or adding a lightweight listener

        let interval: NodeJS.Timeout;

        if (user.role === UserRole.ADMIN) {
            // For Admin: Poll all orders (optimized: could query only orders with unreadCountAdmin > 0)
            interval = setInterval(() => {
                DataService.getOrders().then(checkForNewMessages);
            }, 5000);
        } else {
            // For Customer: Poll my orders
            interval = setInterval(() => {
                DataService.getOrdersByUser(user.id).then(checkForNewMessages);
            }, 5000);
        }

        return () => clearInterval(interval);
    }, [user]);

    return null; // Headless component
};
