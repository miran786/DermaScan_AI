import { Button } from '@/components/ui/Button';
import { Container } from '@/components/ui/Container';
import { Header } from '@/components/ui/Header';
import { Input } from '@/components/ui/Input';
import { Colors, Spacing, Typography } from '@/constants/theme';
import { FIREBASE_DB } from '@/firebaseConfig';
import { useAuth } from '@/hooks/useAuth';
import { Ionicons } from '@expo/vector-icons';
import { addDoc, collection, doc, onSnapshot, orderBy, query, serverTimestamp, setDoc } from 'firebase/firestore';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    FlatList,
    KeyboardAvoidingView,
    Platform,
    StyleSheet,
    Text,
    View,
    useColorScheme
} from 'react-native';

const DOCTOR_ID = "doctor_admin_01";

export default function ChatScreen() {
    const { user } = useAuth();
    const [messages, setMessages] = useState<any[]>([]);
    const [newMessage, setNewMessage] = useState('');
    const [loading, setLoading] = useState(true);
    const flatListRef = useRef<FlatList>(null);
    const colorScheme = useColorScheme();
    const theme = Colors[colorScheme ?? 'dark'];

    const chatId = user ? `${user.uid}_${DOCTOR_ID}` : null;

    useEffect(() => {
        if (!chatId || !user) return;

        const q = query(
            collection(FIREBASE_DB, 'conversations', chatId, 'messages'),
            orderBy('timestamp', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setMessages(msgs);
            setLoading(false);
            // Scroll to bottom on new message
            setTimeout(() => flatListRef.current?.scrollToEnd({ animated: true }), 100);
        }, (error) => {
            console.error("Error fetching messages:", error);
            setLoading(false);
        });

        return () => unsubscribe();
    }, [chatId, user]);

    const handleSendMessage = async () => {
        if (newMessage.trim() === '' || !chatId || !user) return;

        const messageText = newMessage;
        setNewMessage(''); // Clear input immediately

        try {
            // Ensure parent conversation document exists
            const conversationRef = doc(FIREBASE_DB, 'conversations', chatId);

            // We use setDoc with merge to create or update the conversation metadata
            await setDoc(conversationRef, {
                patientName: user.displayName || user.email, // Use available name
                lastMessage: messageText,
                timestamp: serverTimestamp(),
                patientId: user.uid,
                doctorId: DOCTOR_ID
            }, { merge: true });

            // Add message to sub-collection
            await addDoc(collection(FIREBASE_DB, 'conversations', chatId, 'messages'), {
                text: messageText,
                senderId: user.uid,
                timestamp: serverTimestamp()
            });

        } catch (error) {
            console.error("Error sending message: ", error);
            // Optionally show error to user
        }
    };

    const renderMessage = ({ item }: { item: any }) => {
        const isMe = item.senderId === user?.uid;
        return (
            <View style={[
                styles.messageContainer,
                isMe ? styles.myMessage : styles.theirMessage,
                { backgroundColor: isMe ? theme.primary : theme.surfaceHighlight }
            ]}>
                <Text style={[
                    styles.messageText,
                    { color: isMe ? theme.primaryForeground : theme.text }
                ]}>
                    {item.text}
                </Text>
                {item.timestamp && (
                    <Text style={[
                        styles.timestamp,
                        { color: isMe ? 'rgba(255,255,255,0.7)' : theme.textSecondary }
                    ]}>
                        {new Date(item.timestamp.toDate()).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </Text>
                )}
            </View>
        );
    };

    return (
        <Container useSafeArea={false}>
            <Header title="Chat with Doctor" />
            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : undefined}
                keyboardVerticalOffset={Platform.OS === 'ios' ? 90 : 0}
                style={{ flex: 1 }}
            >
                {loading ? (
                    <View style={styles.loadingContainer}>
                        <ActivityIndicator size="large" color={theme.primary} />
                    </View>
                ) : (
                    <FlatList
                        ref={flatListRef}
                        data={messages}
                        renderItem={renderMessage}
                        keyExtractor={item => item.id}
                        contentContainerStyle={styles.listContent}
                        onContentSizeChange={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        onLayout={() => flatListRef.current?.scrollToEnd({ animated: true })}
                        ListEmptyComponent={
                            <View style={styles.emptyContainer}>
                                <Ionicons name="chatbubbles-outline" size={64} color={theme.muted} />
                                <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
                                    Start a conversation with your doctor.
                                </Text>
                            </View>
                        }
                    />
                )}

                <View style={[styles.inputContainer, { backgroundColor: theme.surface, borderTopColor: theme.border }]}>
                    <Input
                        placeholder="Type a message..."
                        value={newMessage}
                        onChangeText={setNewMessage}
                        containerStyle={styles.inputWrapper}
                        returnKeyType="send"
                        onSubmitEditing={handleSendMessage}
                    />
                    <Button
                        onPress={handleSendMessage}
                        disabled={!newMessage.trim()}
                        style={styles.sendButton}
                        size="md"
                        icon="send"
                    />
                </View>
            </KeyboardAvoidingView>
        </Container>
    );
}

const styles = StyleSheet.create({
    loadingContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    listContent: {
        padding: Spacing.md,
        paddingBottom: Spacing.xl,
    },
    messageContainer: {
        maxWidth: '80%',
        padding: Spacing.md,
        borderRadius: 16,
        marginBottom: Spacing.sm,
    },
    myMessage: {
        alignSelf: 'flex-end',
        borderBottomRightRadius: 4,
    },
    theirMessage: {
        alignSelf: 'flex-start',
        borderBottomLeftRadius: 4,
    },
    messageText: {
        ...Typography.body,
    },
    timestamp: {
        ...Typography.caption,
        marginTop: 4,
        alignSelf: 'flex-end',
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: Spacing.sm,
        borderTopWidth: 1,
    },
    inputWrapper: {
        flex: 1,
        marginBottom: 0, // Override default input margin
        marginRight: Spacing.sm,
    },
    sendButton: {
        width: 48,
        height: 48,
        paddingHorizontal: 0, // Reset button padding for icon-only
        justifyContent: 'center',
        alignItems: 'center',
    },
    emptyContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 100,
    },
    emptyText: {
        ...Typography.body,
        marginTop: Spacing.md,
    }
});
