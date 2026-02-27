import { useState } from 'react';
import { X, Send, Mic, Paperclip, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';
import Avatar from './Avatar';
import { api } from '../services/api';
import './Chatbot.css';

const languages = [
    { code: 'en', name: 'English', flag: '🇬🇧' },
    { code: 'hi', name: 'हिंदी', flag: '🇮🇳' },
    { code: 'ta', name: 'தமிழ்', flag: '🇮🇳' },
    { code: 'te', name: 'తెలుగు', flag: '🇮🇳' },
    { code: 'kn', name: 'ಕನ್ನಡ', flag: '🇮🇳' },
    { code: 'ml', name: 'മലയാളം', flag: '🇮🇳' },
    { code: 'mr', name: 'मराठी', flag: '🇮🇳' },
    { code: 'bn', name: 'বাংলা', flag: '🇮🇳' },
    { code: 'gu', name: 'ગુજરાતી', flag: '🇮🇳' },
    { code: 'pa', name: 'ਪੰਜਾਬੀ', flag: '🇮🇳' },
];

const quickReplies = [
    'Find my scholarships',
    'Document help',
    'How to apply',
    'Check deadline',
];

export default function Chatbot({ isOpen, onClose }) {
    const [messages, setMessages] = useState([
        {
            from: 'bot',
            text: "Namaste! I'm Sakhi, your personal scholarship guide.\n\nI can help you find scholarships, prepare documents, and answer any questions — in your language.\n\nWhat would you like to know?",
            time: 'Just now',
        },
    ]);
    const { i18n } = useTranslation();
    const [input, setInput] = useState('');
    const [showLang, setShowLang] = useState(false);
    const [lang, setLang] = useState(i18n.language || 'en');
    const [recording, setRecording] = useState(false);

    useEffect(() => {
        setLang(i18n.language || 'en');
    }, [i18n.language]);

    const handleLangChange = (code) => {
        setLang(code);
        i18n.changeLanguage(code);
        setShowLang(false);
    };

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            const base64 = reader.result.split(',')[1];
            sendMessage(`[Attached File]: ${file.name}\nAnalyze this document.`, { data: base64, mimeType: file.type });
        };
        reader.readAsDataURL(file);
    };

    const sendMessage = async (text, attachment = null) => {
        if (!text?.trim() && !attachment) return;
        const newMsg = { from: 'user', text: text.trim(), time: 'Just now' };
        setMessages(prev => [...prev, newMsg]);
        setInput('');

        try {
            const payload = { message: text.trim() || 'Analyze this document', lang };
            if (attachment) {
                payload.fileData = attachment.data;
                payload.fileMimeType = attachment.mimeType;
            }
            const res = await api.post('/chatbot/message', payload);
            const reply = { from: 'bot', text: res.data.reply || 'I am not sure how to answer that.', time: 'Just now' };
            setMessages(prev => [...prev, reply]);
        } catch (err) {
            setMessages(prev => [...prev, { from: 'bot', text: 'Sorry, I am having trouble connecting to the network right now. Please try again later.', time: 'Just now' }]);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="chatbot-overlay" onClick={onClose}>
            <div className="chatbot" onClick={e => e.stopPropagation()}>
                <div className="chatbot__header">
                    <div className="chatbot__header-left">
                        <div className="sakhi-avatar">S</div>
                        <div>
                            <div className="chatbot__name">Sakhi <span className="online-dot" /></div>
                            <div className="chatbot__subtitle">Your Scholarship Guide</div>
                        </div>
                    </div>
                    <div className="chatbot__header-right">
                        <button className="lang-btn" onClick={() => setShowLang(!showLang)}>
                            <Globe size={16} /> {lang.toUpperCase()}
                        </button>
                        <button className="chatbot__close" onClick={onClose}><X size={20} /></button>
                    </div>
                </div>

                {showLang && (
                    <div className="lang-dropdown">
                        {languages.map(l => (
                            <button key={l.code} className={`lang-option ${lang === l.code ? 'lang-option--active' : ''}`}
                                onClick={() => handleLangChange(l.code)}>
                                <span>{l.flag}</span> {l.name}
                            </button>
                        ))}
                    </div>
                )}

                <div className="chatbot__messages">
                    {messages.map((msg, i) => (
                        <div key={i} className={`chat-msg chat-msg--${msg.from}`}>
                            {msg.from === 'bot' && <Avatar name="Sakhi" size={32} />}
                            <div className={`chat-bubble chat-bubble--${msg.from}`}>
                                {msg.text.split('\n').map((line, j) => (
                                    <span key={j}>{line}<br /></span>
                                ))}
                            </div>
                        </div>
                    ))}

                    {messages.length === 1 && (
                        <div className="quick-replies">
                            {quickReplies.map(qr => (
                                <button key={qr} className="quick-reply-chip" onClick={() => sendMessage(qr)}>
                                    {qr}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                <div className="chatbot__input-bar">
                    {recording ? (
                        <div className="recording-state">
                            <div className="recording-pulse" />
                            <span>Listening...</span>
                            <button className="btn btn-sm btn-primary" onClick={() => setRecording(false)}>Stop</button>
                        </div>
                    ) : (
                        <>
                            <input
                                type="file"
                                id="chatbot-file"
                                style={{ display: 'none' }}
                                onChange={handleFileUpload}
                                accept="image/*,application/pdf"
                            />
                            <label htmlFor="chatbot-file" className="chatbot__action-btn" style={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}>
                                <Paperclip size={18} />
                            </label>
                            <input
                                className="chatbot__input"
                                placeholder="Type or speak..."
                                value={input}
                                onChange={e => setInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && sendMessage(input)}
                            />
                            <button className="chatbot__action-btn mic-btn" onClick={() => setRecording(true)}>
                                <Mic size={18} />
                            </button>
                            <button className="chatbot__send-btn" onClick={() => sendMessage(input)} disabled={!input.trim()}>
                                <Send size={18} />
                            </button>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}
