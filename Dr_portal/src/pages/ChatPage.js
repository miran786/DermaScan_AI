import React, { useState, useEffect, useRef } from 'react';
import {
    Box,
    Grid,
    Paper,
    Typography,
    List,
    ListItem,
    ListItemAvatar,
    Avatar,
    ListItemText,
    Divider,
    TextField,
    IconButton,
    Container,
    Badge
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import PersonIcon from '@mui/icons-material/Person';
import { db } from '../firebase/firebase';
import {
    collection,
    query,
    onSnapshot,
    orderBy,
    addDoc,
    doc,
    updateDoc,
    setDoc,
    serverTimestamp
} from 'firebase/firestore';
import { format } from 'date-fns';
import { usePatient } from '../context/PatientContext';

const ChatPage = ({ userProfile }) => {
    const { patients, selectedPatient } = usePatient();
    const [conversations, setConversations] = useState([]);
    const [selectedChat, setSelectedChat] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef(null);

    const DOCTOR_ID = "doctor_admin_01";

    // 1. Fetch Conversations List (Real-time)
    useEffect(() => {
        const q = query(collection(db, 'conversations'), orderBy('timestamp', 'desc'));
        const unsubscribe = onSnapshot(q, (snapshot) => {
            const convs = snapshot.docs
                .map(doc => {
                    const data = doc.data();
                    // Handle both old schema (patientId) and new schema (patientId_doctorId)
                    let patientId = doc.id;
                    let doctorId = null;

                    if (doc.id.includes('_')) {
                        [patientId, doctorId] = doc.id.split('_');
                    }

                    // Find patient info from context
                    const patient = patients.find(p => p.id === patientId);

                    return {
                        id: doc.id,
                        patientId: patientId,
                        doctorId: doctorId,
                        ...data,
                        // Use name from patient profile if available, otherwise fallback to stored name or "Unknown"
                        patientName: patient?.displayName || patient?.name || data.patientName || "Unknown Patient"
                    };
                })
                // Filter: Must match current doctor ID (if composite key used) or be a valid patient
                .filter(chat => {
                    // If it's a composite key, ensure it belongs to this doctor
                    if (chat.doctorId && chat.doctorId !== DOCTOR_ID) return false;

                    // Ensure it's a valid patient and not the doctor themselves
                    const isPatient = patients.some(p => p.id === chat.patientId);
                    const isNotSelf = chat.patientId !== userProfile?.uid;
                    return isPatient && isNotSelf;
                });

            setConversations(convs);
        });

        return () => unsubscribe();
    }, [userProfile, patients]);

    // Effect to auto-select chat based on selectedPatient
    useEffect(() => {
        if (selectedPatient && userProfile?.role === 'doctor') {
            const expectedChatId = `${selectedPatient.id}_${DOCTOR_ID}`;
            // Check for existing chat with new schema or fallback to old schema (just patientId)
            const existingChat = conversations.find(c => c.id === expectedChatId || c.id === selectedPatient.id);

            if (existingChat) {
                setSelectedChat(existingChat);
            } else {
                // Prepare a temporary chat object for a new conversation
                setSelectedChat({
                    id: expectedChatId,
                    patientId: selectedPatient.id,
                    patientName: selectedPatient.displayName || selectedPatient.name || "Unknown Patient",
                    isNew: true // Flag to indicate it's not in DB yet
                });
            }
        }
    }, [selectedPatient, conversations, userProfile]);

    // 2. Fetch Messages for Selected Chat (Real-time)
    useEffect(() => {
        if (!selectedChat) return;

        // If it's a new (temporary) chat, don't try to fetch messages yet
        if (selectedChat.isNew) {
            setMessages([]);
            return;
        }

        const q = query(
            collection(db, 'conversations', selectedChat.id, 'messages'),
            orderBy('timestamp', 'asc')
        );

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const msgs = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setMessages(msgs);
            scrollToBottom();
        });

        return () => unsubscribe();
    }, [selectedChat]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    const handleSendMessage = async () => {
        if (newMessage.trim() === '' || !selectedChat) return;

        try {
            // Ensure parent conversation document exists
            const conversationRef = doc(db, 'conversations', selectedChat.id);

            await setDoc(conversationRef, {
                patientName: selectedChat.patientName,
                lastMessage: newMessage,
                timestamp: serverTimestamp(),
                patientId: selectedChat.patientId || selectedChat.id.split('_')[0],
                doctorId: DOCTOR_ID
            }, { merge: true });

            // Add message to sub-collection
            await addDoc(collection(db, 'conversations', selectedChat.id, 'messages'), {
                text: newMessage,
                senderId: DOCTOR_ID,
                timestamp: serverTimestamp()
            });

            setNewMessage('');

            // If it was new, remove the flag locally so we start fetching messages
            if (selectedChat.isNew) {
                setSelectedChat(prev => ({ ...prev, isNew: false }));
            }

        } catch (error) {
            console.error("Error sending message: ", error);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    return (
        <Container maxWidth="lg" sx={{ py: 4, height: '85vh' }}>
            <Paper elevation={3} sx={{ height: '100%', width: '100%', display: 'flex', overflow: 'hidden', borderRadius: 4 }}>
                <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, height: '100%', width: '100%' }}>
                    {/* Sidebar - Conversation List */}
                    <Box sx={{ width: { xs: '100%', md: '320px' }, borderRight: '1px solid #e0e0e0', height: '100%', display: 'flex', flexDirection: 'column', flexShrink: 0 }}>
                        <Box sx={{ p: 2, bgcolor: 'primary.main', color: 'white' }}>
                            <Typography variant="h6" fontWeight="bold">Conversations</Typography>
                        </Box>
                        <List sx={{ overflowY: 'auto', flexGrow: 1, p: 0 }}>
                            {conversations.map((chat) => (
                                <React.Fragment key={chat.id}>
                                    <ListItem
                                        button
                                        selected={selectedChat?.id === chat.id}
                                        onClick={() => setSelectedChat(chat)}
                                        sx={{
                                            '&.Mui-selected': {
                                                bgcolor: 'action.selected',
                                                borderLeft: '4px solid',
                                                borderColor: 'primary.main'
                                            },
                                            py: 2
                                        }}
                                    >
                                        <ListItemAvatar>
                                            <Avatar sx={{ bgcolor: 'secondary.main' }}>
                                                <PersonIcon />
                                            </Avatar>
                                        </ListItemAvatar>
                                        <ListItemText
                                            primary={
                                                <Typography variant="subtitle1" fontWeight="bold">
                                                    {chat.patientName || "Unknown Patient"}
                                                </Typography>
                                            }
                                            secondary={
                                                <Typography variant="body2" color="text.secondary" noWrap>
                                                    {chat.lastMessage || "No messages yet"}
                                                </Typography>
                                            }
                                        />
                                        {chat.timestamp && (
                                            <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'flex-start', mt: 1 }}>
                                                {format(chat.timestamp.toDate(), 'MMM dd')}
                                            </Typography>
                                        )}
                                    </ListItem>
                                    <Divider component="li" />
                                </React.Fragment>
                            ))}
                            {conversations.length === 0 && (
                                <Box sx={{ p: 3, textAlign: 'center' }}>
                                    <Typography variant="body2" color="text.secondary">No active conversations.</Typography>
                                </Box>
                            )}
                        </List>
                    </Box>

                    {/* Chat Area */}
                    <Box sx={{ flex: 1, height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.default', minWidth: 0 }}>
                        {selectedChat ? (
                            <>
                                {/* Chat Header */}
                                <Box sx={{ p: 2, bgcolor: 'background.paper', borderBottom: '1px solid #e0e0e0', display: 'flex', alignItems: 'center' }}>
                                    <Avatar sx={{ mr: 2, bgcolor: 'secondary.main' }}><PersonIcon /></Avatar>
                                    <Typography variant="h6">{selectedChat.patientName}</Typography>
                                </Box>

                                {/* Messages List */}
                                <Box sx={{ flexGrow: 1, overflowY: 'auto', p: 3, display: 'flex', flexDirection: 'column', gap: 2 }}>
                                    {messages.map((msg) => {
                                        const isMe = msg.senderId === DOCTOR_ID;
                                        return (
                                            <Box
                                                key={msg.id}
                                                sx={{
                                                    alignSelf: isMe ? 'flex-end' : 'flex-start',
                                                    maxWidth: '70%',
                                                    display: 'flex',
                                                    flexDirection: 'column',
                                                    alignItems: isMe ? 'flex-end' : 'flex-start'
                                                }}
                                            >
                                                <Paper
                                                    elevation={1}
                                                    sx={{
                                                        p: 2,
                                                        bgcolor: isMe ? 'primary.main' : 'background.paper',
                                                        color: isMe ? 'white' : 'text.primary',
                                                        borderRadius: 2,
                                                        borderTopRightRadius: isMe ? 0 : 2,
                                                        borderTopLeftRadius: isMe ? 2 : 0
                                                    }}
                                                >
                                                    <Typography variant="body1">{msg.text}</Typography>
                                                </Paper>
                                                <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, px: 1 }}>
                                                    {msg.timestamp ? format(msg.timestamp.toDate(), 'p') : 'Sending...'}
                                                </Typography>
                                            </Box>
                                        );
                                    })}
                                    <div ref={messagesEndRef} />
                                </Box>

                                {/* Input Area */}
                                <Box sx={{ p: 2, bgcolor: 'background.paper', borderTop: '1px solid #e0e0e0' }}>
                                    <Box sx={{ display: 'flex', gap: 1 }}>
                                        <TextField
                                            fullWidth
                                            placeholder="Type a message..."
                                            variant="outlined"
                                            size="small"
                                            value={newMessage}
                                            onChange={(e) => setNewMessage(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                            sx={{ bgcolor: 'background.default' }}
                                        />
                                        <IconButton color="primary" onClick={handleSendMessage} disabled={!newMessage.trim()}>
                                            <SendIcon />
                                        </IconButton>
                                    </Box>
                                </Box>
                            </>
                        ) : (
                            <Box sx={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', color: 'text.secondary' }}>
                                <Typography variant="h5" gutterBottom>Select a conversation</Typography>
                                <Typography variant="body1">Choose a patient from the list to start chatting.</Typography>
                            </Box>
                        )}
                    </Box>
                </Box>
            </Paper>
        </Container>
    );
};

export default ChatPage;
