import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { Member, Message } from './types';
import { UserPlusIcon, PencilIcon, TrashIcon, EyeIcon, MessageIcon, XIcon, SearchIcon, ChevronUpIcon, ChevronDownIcon, SendIcon, UsersIcon, ChartBarIcon, IdentificationIcon, EyeOffIcon, ExternalLinkIcon, CalendarIcon, LockClosedIcon } from './components/icons';

// UTILITY FUNCTIONS
const formatDateForId = (dateString: string): string => {
    if (!dateString) return '';
    return dateString.replace(/[-/]/g, '');
};

const generateMemberId = (serial: number, dob: string, joiningDate: string): string => {
    const currentYear = new Date().getFullYear();
    const formattedDob = formatDateForId(dob);
    const formattedJoiningDate = formatDateForId(joiningDate);
    return `MrRTime${serial}${currentYear}${formattedDob}${formattedJoiningDate}`;
};

const initialMembers: Member[] = [
    {
        serial: 1, id: 'MrRTime120241990031520240110', name: 'John Doe', dob: '1990-03-15', joiningDate: '2024-01-10', email: 'john.d@example.com', password: 'password123'
    },
    {
        serial: 2, id: 'MrRTime220241985072220240220', name: 'Jane Smith', dob: '1985-07-22', joiningDate: '2024-02-20', email: 'jane.s@example.com', password: 'password456'
    }
];

const initialMessages: Message[] = [
    { id: 1, senderId: 'MrRTime220241985072220240220', senderName: 'Jane Smith', text: 'Hi, I have a question about my membership.', timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(), read: false },
    { id: 2, senderId: 'admin', senderName: 'Admin', text: 'Hello Jane, I am here to help. What is your question?', timestamp: new Date(Date.now() - 1000 * 60 * 4).toISOString(), read: true },
    { id: 3, senderId: 'MrRTime220241985072220240220', senderName: 'Jane Smith', text: 'I need to update my contact information.', timestamp: new Date(Date.now() - 1000 * 60 * 3).toISOString(), read: false },
    { id: 4, senderId: 'admin', senderName: 'Admin', text: 'Certainly. You can do that through the member portal or I can assist you here. Which field needs updating?', timestamp: new Date(Date.now() - 1000 * 60 * 2).toISOString(), read: true },
];


// --- REUSABLE UI COMPONENTS ---

interface ModalProps {
    isOpen: boolean;
    onClose: () => void;
    children: React.ReactNode;
    title: string;
}
const Modal: React.FC<ModalProps> = ({ isOpen, onClose, children, title }) => {
    if (!isOpen) return null;

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-75 flex justify-center items-center z-50 transition-opacity duration-300"
            onClick={onClose}
        >
            <div 
                className="bg-slate-800 rounded-lg shadow-xl w-full max-w-md m-4 p-6 relative transform transition-all duration-300 scale-95 opacity-0 animate-scale-in"
                onClick={e => e.stopPropagation()}
            >
                <div className="flex justify-between items-center mb-4 border-b border-slate-700 pb-3">
                    <h3 className="text-xl font-semibold text-cyan-400">{title}</h3>
                    <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors">
                        <XIcon />
                    </button>
                </div>
                {children}
            </div>
            <style>{`
                @keyframes scale-in {
                    to {
                        transform: scale(1);
                        opacity: 1;
                    }
                }
                .animate-scale-in {
                    animation: scale-in 0.3s forwards;
                }
            `}</style>
        </div>
    );
};

interface MemberFormProps {
    isOpen: boolean;
    onClose: () => void;
    onSave: (member: Omit<Member, 'id' | 'serial'>, existingMember?: Member) => void;
    memberToEdit?: Member | null;
}
const MemberForm: React.FC<MemberFormProps> = ({ isOpen, onClose, onSave, memberToEdit }) => {
    const [name, setName] = useState('');
    const [dob, setDob] = useState('');
    const [joiningDate, setJoiningDate] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    useEffect(() => {
        if (memberToEdit) {
            setName(memberToEdit.name);
            setDob(memberToEdit.dob);
            setJoiningDate(memberToEdit.joiningDate);
            setEmail(memberToEdit.email || '');
            setPassword(memberToEdit.password || '');
        } else {
            setName('');
            setDob('');
            setJoiningDate(new Date().toISOString().split('T')[0]);
            setEmail('');
            setPassword('');
        }
        setIsPasswordVisible(false);
    }, [memberToEdit, isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({ name, dob, joiningDate, email, password }, memberToEdit || undefined);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title={memberToEdit ? 'Edit Member' : 'Add New Member'}>
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label htmlFor="name" className="block text-sm font-medium text-slate-400">Full Name</label>
                    <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"/>
                </div>
                <div>
                    <label htmlFor="dob" className="block text-sm font-medium text-slate-400">Date of Birth</label>
                     <div className="mt-1 relative rounded-md shadow-sm group cursor-pointer">
                        <div className={`flex items-center justify-between w-full h-[42px] bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 transition ${!!memberToEdit ? 'bg-slate-600 opacity-70 cursor-not-allowed' : 'group-focus-within:ring-1 group-focus-within:ring-cyan-500 group-focus-within:border-cyan-500'}`}>
                            <span>
                                {dob ? dob.split('-').reverse().join('/') : <span className="text-slate-500">DD/MM/YYYY</span>}
                            </span>
                            <span className="text-slate-400"><CalendarIcon /></span>
                        </div>
                        <input
                            id="dob"
                            type="date"
                            value={dob}
                            onChange={e => setDob(e.target.value)}
                            required
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            disabled={!!memberToEdit}
                        />
                    </div>
                </div>
                <div>
                    <label htmlFor="joiningDate" className="block text-sm font-medium text-slate-400">Joining Date</label>
                    <div className="mt-1 relative rounded-md shadow-sm group cursor-pointer">
                        <div className={`flex items-center justify-between w-full h-[42px] bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 transition ${!!memberToEdit ? 'bg-slate-600 opacity-70 cursor-not-allowed' : 'group-focus-within:ring-1 group-focus-within:ring-cyan-500 group-focus-within:border-cyan-500'}`}>
                            <span>
                                {joiningDate ? joiningDate.split('-').reverse().join('/') : <span className="text-slate-500">DD/MM/YYYY</span>}
                            </span>
                            <span className="text-slate-400"><CalendarIcon /></span>
                        </div>
                        <input
                            id="joiningDate"
                            type="date"
                            value={joiningDate}
                            onChange={e => setJoiningDate(e.target.value)}
                            required
                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-not-allowed"
                            disabled={!!memberToEdit}
                        />
                    </div>
                </div>
                <div>
                    <label htmlFor="email" className="block text-sm font-medium text-slate-400">Email</label>
                    <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} required className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition" />
                </div>
                 <div>
                    <label className="block text-sm font-medium text-slate-400">Password</label>
                    <div className="relative">
                        <input
                            type={isPasswordVisible ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-3 pr-10 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                            placeholder="Set a password"
                            required
                        />
                        <button 
                            type="button"
                            onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                            className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                        >
                            {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                        </button>
                    </div>
                </div>
                <div className="flex justify-end pt-4">
                    <button type="button" onClick={onClose} className="bg-slate-600 text-white py-2 px-4 rounded-md mr-2 hover:bg-slate-500 transition-colors">Cancel</button>
                    <button type="submit" className="bg-cyan-600 text-white py-2 px-4 rounded-md hover:bg-cyan-500 transition-colors">Save Member</button>
                </div>
            </form>
        </Modal>
    );
};

interface MemberProfileProps {
    member: Member | null;
    onClose: () => void;
}
const MemberProfile: React.FC<MemberProfileProps> = ({ member, onClose }) => {
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);

    useEffect(() => {
        if (!member) {
            setIsPasswordVisible(false);
        }
    }, [member]);

    return (
        <Modal isOpen={!!member} onClose={onClose} title="Member Profile">
            {member && (
                <div className="space-y-4 text-slate-300">
                    <div className="flex items-center space-x-4">
                        <div className="bg-cyan-500/20 text-cyan-400 rounded-full p-3">
                            <UsersIcon/>
                        </div>
                        <div>
                            <h4 className="text-xl font-bold text-white">{member.name}</h4>
                            <p className="text-sm text-slate-400">Serial No: {member.serial}</p>
                        </div>
                    </div>
                    
                    <div className="bg-slate-700/50 p-4 rounded-lg space-y-3">
                        <div className="flex items-center space-x-3">
                            <IdentificationIcon /> <span><strong className="font-medium text-slate-400">ID:</strong> {member.id}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                            <ChartBarIcon /> <span><strong className="font-medium text-slate-400">Date of Birth:</strong> {member.dob.split('-').reverse().join('/')}</span>
                        </div>
                         <div className="flex items-center space-x-3">
                            <ChartBarIcon /> <span><strong className="font-medium text-slate-400">Joining Date:</strong> {member.joiningDate.split('-').reverse().join('/')}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                            <MessageIcon /> <span><strong className="font-medium text-slate-400">Email:</strong> {member.email || 'N/A'}</span>
                        </div>
                        <div className="flex items-center space-x-3">
                            <LockClosedIcon />
                            <div className="flex items-center justify-between w-full">
                                <span>
                                    <strong className="font-medium text-slate-400">Password:</strong>{' '}
                                    {isPasswordVisible ? member.password : '••••••••••'}
                                </span>
                                <button onClick={() => setIsPasswordVisible(!isPasswordVisible)} className="p-1 text-slate-400 hover:text-white transition-colors">
                                    {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                                </button>
                            </div>
                        </div>
                    </div>

                    <div className="pt-2">
                        <h5 className="text-lg font-semibold mb-2 text-slate-200">Activity (Placeholder)</h5>
                        <div className="bg-slate-700/50 p-4 rounded-lg flex items-center justify-center h-32">
                            <p className="text-slate-500">No activity data yet.</p>
                        </div>
                    </div>
                </div>
            )}
        </Modal>
    );
};

interface MessagingSystemProps {
    isOpen: boolean;
    onClose: () => void;
    messages: Message[];
    onSendMessage: (text: string) => void;
    onToggleReadStatus: (messageId: number) => void;
}

const MessagingSystem: React.FC<MessagingSystemProps> = ({ isOpen, onClose, messages, onSendMessage, onToggleReadStatus }) => {
    const [newMessage, setNewMessage] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        if(isOpen) {
            scrollToBottom();
        }
    }, [messages, isOpen]);

    const handleSend = (e: React.FormEvent) => {
        e.preventDefault();
        if (newMessage.trim()) {
            onSendMessage(newMessage.trim());
            setNewMessage('');
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed bottom-24 right-4 md:right-8 w-[calc(100%-2rem)] max-w-sm h-[60vh] max-h-[500px] bg-slate-800/80 backdrop-blur-md rounded-xl shadow-2xl flex flex-col z-40 transform transition-all duration-300 scale-95 opacity-0 animate-scale-in">
            <header className="flex justify-between items-center p-4 border-b border-slate-700">
                <h3 className="font-bold text-cyan-400">Admin Messages</h3>
                <button onClick={onClose} className="text-slate-400 hover:text-white transition-colors"><XIcon /></button>
            </header>
            
            <main className="flex-1 overflow-y-auto p-4 space-y-4">
                {messages.map(msg => (
                    <div key={msg.id} className={`flex items-end gap-2 group ${msg.senderId === 'admin' ? 'justify-end' : 'justify-start'}`}>
                       {!msg.read && msg.senderId !== 'admin' && <div className="w-2 h-2 bg-cyan-400 rounded-full self-center flex-shrink-0"></div>}
                        
                        {msg.senderId === 'admin' && (
                            <button onClick={() => onToggleReadStatus(msg.id)} title={msg.read ? 'Mark as unread' : 'Mark as read'} className="p-1 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                {msg.read ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        )}
                        
                        <div className={`max-w-xs p-3 rounded-xl ${msg.senderId === 'admin' ? 'bg-cyan-900/70 rounded-br-none' : 'bg-slate-700/80 rounded-bl-none'}`}>
                            <p className="text-sm font-bold text-slate-300">{msg.senderName}</p>
                            <p className="text-white break-words">{msg.text}</p>
                            <p className="text-xs text-slate-400 text-right mt-1">{new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</p>
                        </div>

                        {msg.senderId !== 'admin' && (
                            <button onClick={() => onToggleReadStatus(msg.id)} title={msg.read ? 'Mark as unread' : 'Mark as read'} className="p-1 text-slate-500 opacity-0 group-hover:opacity-100 transition-opacity">
                                {msg.read ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        )}
                        
                        {!msg.read && msg.senderId === 'admin' && <div className="w-2 h-2 bg-cyan-400 rounded-full self-center flex-shrink-0"></div>}
                    </div>
                ))}
                <div ref={messagesEndRef} />
            </main>
            
            <footer className="p-2 border-t border-slate-700">
                <form onSubmit={handleSend} className="flex items-center gap-2">
                    <input
                        type="text"
                        value={newMessage}
                        onChange={e => setNewMessage(e.target.value)}
                        placeholder="Type a message..."
                        className="flex-1 bg-slate-700 border border-slate-600 rounded-full py-2 px-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                    />
                    <button type="submit" className="bg-cyan-600 text-white rounded-full p-2 hover:bg-cyan-500 transition-colors transform hover:scale-110">
                        <SendIcon />
                    </button>
                </form>
            </footer>
             <style>{`
                @keyframes scale-in {
                    to {
                        transform: scale(1);
                        opacity: 1;
                    }
                }
                .animate-scale-in {
                    animation: scale-in 0.2s ease-out forwards;
                }
            `}</style>
        </div>
    );
};


// --- MAIN DASHBOARD & APP COMPONENTS ---

const Dashboard: React.FC<{ 
    onLogout: () => void;
    members: Member[];
    setMembers: React.Dispatch<React.SetStateAction<Member[]>>;
}> = ({ onLogout, members, setMembers }) => {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingMember, setEditingMember] = useState<Member | null>(null);
    const [viewingMember, setViewingMember] = useState<Member | null>(null);
    const [searchTerm, setSearchTerm] = useState('');
    const [sortConfig, setSortConfig] = useState<{ key: keyof Member; direction: 'asc' | 'desc' } | null>({key: 'serial', direction: 'asc'});
    const [isChatOpen, setIsChatOpen] = useState(false);

    useEffect(() => {
        try {
            const storedMessages = localStorage.getItem('messages');
            setMessages(storedMessages ? JSON.parse(storedMessages) : initialMessages);
        } catch (error) {
            console.error("Failed to parse messages from localStorage", error);
            setMessages(initialMessages);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('messages', JSON.stringify(messages));
        } catch (error) {
            console.error("Failed to save messages to localStorage", error);
        }
    }, [messages]);

    const handleSaveMember = (newMemberData: Omit<Member, 'id' | 'serial'>, existingMember?: Member) => {
        if (existingMember) {
            setMembers(members.map(m => m.id === existingMember.id ? { ...existingMember, ...newMemberData } : m));
        } else {
            const newSerial = members.length > 0 ? Math.max(...members.map(m => m.serial)) + 1 : 1;
            const newId = generateMemberId(newSerial, newMemberData.dob, newMemberData.joiningDate);
            const memberWithId: Member = { ...newMemberData, id: newId, serial: newSerial };
            setMembers([...members, memberWithId]);
        }
    };
    
    const handleDeleteMember = (id: string) => {
        if (window.confirm('Are you sure you want to delete this member?')) {
            setMembers(members.filter(m => m.id !== id));
        }
    };

    const handleSort = (key: keyof Member) => {
        let direction: 'asc' | 'desc' = 'asc';
        if (sortConfig && sortConfig.key === key && sortConfig.direction === 'asc') {
            direction = 'desc';
        }
        setSortConfig({ key, direction });
    };

    const handleSendMessage = (text: string) => {
        const newMessage: Message = {
            id: messages.length > 0 ? Math.max(...messages.map(m => m.id)) + 1 : 1,
            senderId: 'admin',
            senderName: 'Admin',
            text,
            timestamp: new Date().toISOString(),
            read: true
        };
        setMessages([...messages, newMessage]);
    };

    const handleToggleReadStatus = (messageId: number) => {
        setMessages(messages.map(msg => msg.id === messageId ? { ...msg, read: !msg.read } : msg));
    };

    const sortedAndFilteredMembers = useMemo(() => {
        let filtered = members.filter(member =>
            member.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            member.id.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (sortConfig !== null) {
            filtered.sort((a, b) => {
                if (a[sortConfig.key] < b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? -1 : 1;
                }
                if (a[sortConfig.key] > b[sortConfig.key]) {
                    return sortConfig.direction === 'asc' ? 1 : -1;
                }
                return 0;
            });
        }
        return filtered;
    }, [members, searchTerm, sortConfig]);

    const unreadCount = useMemo(() => messages.filter(msg => !msg.read).length, [messages]);

    const getSortIcon = (key: keyof Member) => {
        if (!sortConfig || sortConfig.key !== key) {
            return <ChevronDownIcon />;
        }
        return sortConfig.direction === 'asc' ? <ChevronUpIcon /> : <ChevronDownIcon />;
    };
    
    return (
        <div className="min-h-screen bg-slate-900 text-slate-200">
            <header className="bg-slate-800/50 backdrop-blur-sm p-4 flex justify-between items-center sticky top-0 z-10 border-b border-slate-700">
                <h1 className="text-2xl font-bold text-cyan-400 tracking-wider">MrTime Global Hub</h1>
                <div className="flex items-center gap-4">
                     <button
                        onClick={() => window.open(window.location.href, '_blank', 'noopener,noreferrer')}
                        className="flex items-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300"
                        title="Open a live preview of the app in a new tab"
                    >
                        <ExternalLinkIcon />
                        Preview
                    </button>
                    <button onClick={onLogout} className="bg-slate-700 hover:bg-red-500/80 text-white font-bold py-2 px-4 rounded-lg transition-colors duration-300">
                        Logout
                    </button>
                </div>
            </header>

            <main className="p-4 md:p-8">
                <div className="max-w-7xl mx-auto">
                    <div className="bg-slate-800 rounded-lg shadow-lg p-6">
                        <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                            <div className="relative w-full md:w-1/3">
                                <input
                                    type="text"
                                    placeholder="Search members..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full bg-slate-700 border border-slate-600 rounded-lg py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-cyan-500 transition"
                                />
                                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                    <SearchIcon />
                                </div>
                            </div>
                            <button
                                onClick={() => { setEditingMember(null); setIsFormOpen(true); }}
                                className="w-full md:w-auto flex items-center justify-center gap-2 bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold py-2 px-6 rounded-lg hover:opacity-90 transition-opacity transform hover:scale-105 duration-300"
                            >
                                <UserPlusIcon/> Add New Member
                            </button>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-slate-300">
                                <thead className="text-xs text-cyan-400 uppercase bg-slate-700/50">
                                    <tr>
                                        {['serial', 'name', 'id', 'dob', 'joiningDate'].map(key => (
                                            <th key={key} scope="col" className="px-6 py-3 cursor-pointer" onClick={() => handleSort(key as keyof Member)}>
                                                <div className="flex items-center gap-2">
                                                    {key.replace(/([A-Z])/g, ' $1').toUpperCase()}
                                                    {getSortIcon(key as keyof Member)}
                                                </div>
                                            </th>
                                        ))}
                                        <th scope="col" className="px-6 py-3">Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {sortedAndFilteredMembers.map(member => (
                                        <tr key={member.id} className="bg-slate-800 border-b border-slate-700 hover:bg-slate-700/50 transition-colors duration-200">
                                            <td className="px-6 py-4 font-medium">{member.serial}</td>
                                            <td className="px-6 py-4 font-semibold text-white">{member.name}</td>
                                            <td className="px-6 py-4 font-mono text-xs">{member.id}</td>
                                            <td className="px-6 py-4">{member.dob.split('-').reverse().join('/')}</td>
                                            <td className="px-6 py-4">{member.joiningDate.split('-').reverse().join('/')}</td>
                                            <td className="px-6 py-4">
                                                <div className="flex space-x-2">
                                                    <button onClick={() => setViewingMember(member)} className="p-2 text-blue-400 hover:text-blue-300 transition-colors"><EyeIcon /></button>
                                                    <button onClick={() => { setEditingMember(member); setIsFormOpen(true); }} className="p-2 text-yellow-400 hover:text-yellow-300 transition-colors"><PencilIcon /></button>
                                                    <button onClick={() => handleDeleteMember(member.id)} className="p-2 text-red-400 hover:text-red-300 transition-colors"><TrashIcon /></button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                        {sortedAndFilteredMembers.length === 0 && <p className="text-center py-8 text-slate-500">No members found.</p>}
                    </div>
                </div>
            </main>
            
            <MemberForm isOpen={isFormOpen} onClose={() => setIsFormOpen(false)} onSave={handleSaveMember} memberToEdit={editingMember} />
            <MemberProfile member={viewingMember} onClose={() => setViewingMember(null)} />
            
            <MessagingSystem 
                isOpen={isChatOpen}
                onClose={() => setIsChatOpen(false)}
                messages={messages}
                onSendMessage={handleSendMessage}
                onToggleReadStatus={handleToggleReadStatus}
            />

            <button
                onClick={() => setIsChatOpen(true)}
                className="fixed bottom-4 right-4 md:bottom-8 md:right-8 bg-cyan-600 text-white rounded-full p-4 shadow-lg hover:bg-cyan-500 transition-colors transform hover:scale-110 duration-200 z-30"
                aria-label="Open Messages"
            >
                <MessageIcon />
                {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 bg-red-500 rounded-full text-xs w-6 h-6 flex items-center justify-center border-2 border-slate-900 animate-pulse">
                        {unreadCount}
                    </span>
                )}
            </button>
        </div>
    );
};

const getPasswordStrength = (password: string) => {
    if (!password) {
        return { level: '', color: 'bg-slate-700', width: '0%' };
    }
    
    // Any password is now considered 'Strong' for signup purposes
    return { level: 'Strong', color: 'bg-green-500', width: '100%' };
};


const ForgotPasswordModal: React.FC<{isOpen: boolean; onClose: () => void;}> = ({isOpen, onClose}) => {
    const [email, setEmail] = useState('');
    const [submitted, setSubmitted] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setEmail('');
            setSubmitted(false);
        }
    }, [isOpen]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log(`Password reset requested for email: ${email}`);
        setSubmitted(true);
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Reset Password">
            {submitted ? (
                <div className="text-center">
                    <p className="text-slate-300 mb-4">
                        If an account with that email exists, a password reset link has been sent.
                    </p>
                    <button onClick={onClose} className="bg-cyan-600 text-white py-2 px-4 rounded-md hover:bg-cyan-500 transition-colors">
                        Close
                    </button>
                </div>
            ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                    <p className="text-sm text-slate-400">Enter your email below and we'll send you a link to reset your password.</p>
                    <div>
                        <label htmlFor="reset-email" className="block text-sm font-medium text-slate-400">Email</label>
                        <input 
                            type="email" 
                            id="reset-email" 
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            required 
                            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                            placeholder="Your email"
                        />
                    </div>
                    <div className="flex justify-end pt-4">
                        <button type="button" onClick={onClose} className="bg-slate-600 text-white py-2 px-4 rounded-md mr-2 hover:bg-slate-500 transition-colors">Cancel</button>
                        <button type="submit" className="bg-cyan-600 text-white py-2 px-4 rounded-md hover:bg-cyan-500 transition-colors">Send Reset Link</button>
                    </div>
                </form>
            )}
        </Modal>
    );
};


const LoginScreen: React.FC<{ onLogin: () => void; onNavigateToSignup: () => void; }> = ({ onLogin, onNavigateToSignup }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [isForgotModalOpen, setIsForgotModalOpen] = useState(false);

    const handleLoginAttempt = (e: React.FormEvent) => {
        e.preventDefault();
        setError(''); // Reset error on new attempt

        // Simple hardcoded credentials for demonstration
        if (username !== 'admin') {
            setError('User not found');
        } else if (password !== 'password') {
            setError('Incorrect password');
        } else {
            onLogin();
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
            <div className="w-full max-w-sm bg-slate-800 rounded-xl shadow-2xl p-8 space-y-6 transform transition-all duration-500 hover:scale-105">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-cyan-400">MrTime Global Hub</h1>
                    <p className="text-slate-400 mt-2">Admin Panel Login</p>
                </div>
                <form className="space-y-5" onSubmit={handleLoginAttempt}>
                    <div>
                        <label className="block text-sm font-medium text-slate-400">Username</label>
                        <input
                            type="text"
                            value={username}
                            onChange={(e) => setUsername(e.target.value)}
                            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                            placeholder="admin"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400">Password</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                            placeholder="password"
                            required
                        />
                         <div className="text-right mt-2">
                             <button
                                type="button"
                                onClick={() => setIsForgotModalOpen(true)}
                                className="text-sm font-medium text-cyan-400 hover:underline focus:outline-none"
                            >
                                Forgot Password?
                            </button>
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                    <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:opacity-90 transition-all duration-300 transform hover:scale-105 !mt-8">
                        Login
                    </button>
                </form>
                <p className="text-sm text-center text-slate-400">
                    Don't have an account?{' '}
                    <button onClick={onNavigateToSignup} className="font-medium text-cyan-400 hover:underline focus:outline-none">
                        Sign Up
                    </button>
                </p>
            </div>
            <ForgotPasswordModal isOpen={isForgotModalOpen} onClose={() => setIsForgotModalOpen(false)} />
        </div>
    );
};

const SignupScreen: React.FC<{ 
    onSignupSuccess: (data: { name: string; email: string; dob: string; password: string }) => void; 
    onNavigateToLogin: () => void; 
}> = ({ onSignupSuccess, onNavigateToLogin }) => {
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [dob, setDob] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [isPasswordVisible, setIsPasswordVisible] = useState(false);
    const [error, setError] = useState('');
    const passwordStrength = getPasswordStrength(password);

    const handleSignupAttempt = (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (password !== confirmPassword) {
            setError('Passwords do not match.');
            return;
        }

        // Pass data to the App component to handle user creation
        onSignupSuccess({ name, email, dob, password });
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-slate-900 p-4">
            <div className="w-full max-w-sm bg-slate-800 rounded-xl shadow-2xl p-8 space-y-6">
                <div className="text-center">
                    <h1 className="text-3xl font-bold text-cyan-400">Create Account</h1>
                    <p className="text-slate-400 mt-2">Join MrTime Global Hub</p>
                </div>
                <form className="space-y-5" onSubmit={handleSignupAttempt}>
                    <div>
                        <label className="block text-sm font-medium text-slate-400">Full Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                            placeholder="Enter your full name"
                            required
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400">Email</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 px-3 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                            placeholder="Enter your email"
                            required
                        />
                    </div>
                    <div>
                        <label htmlFor="dob-signup" className="block text-sm font-medium text-slate-400">Date of Birth</label>
                        <div className="mt-1 relative rounded-md shadow-sm group cursor-pointer">
                            <div 
                                className="flex items-center justify-between w-full h-[42px] bg-slate-700 border border-slate-600 rounded-md py-2 px-3 text-slate-200 group-focus-within:ring-1 group-focus-within:ring-cyan-500 group-focus-within:border-cyan-500 transition"
                            >
                                <span>
                                    {dob ? dob.split('-').reverse().join('/') : <span className="text-slate-500">DD/MM/YYYY</span>}
                                </span>
                                <span className="text-slate-400"><CalendarIcon /></span>
                            </div>
                            <input
                                id="dob-signup"
                                type="date"
                                value={dob}
                                onChange={(e) => setDob(e.target.value)}
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                required
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400">Password</label>
                        <div className="relative">
                            <input
                                type={isPasswordVisible ? "text" : "password"}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-3 pr-10 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                                placeholder="Create a password"
                                required
                            />
                            <button 
                                type="button"
                                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                                aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                            >
                                {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        </div>
                         {password.length > 0 && (
                            <div className="mt-2">
                                <div className="flex justify-between items-center mb-1">
                                    <span className="text-xs font-medium text-slate-400">Strength</span>
                                    <span className={`text-xs font-bold text-green-400`}>
                                        Strong
                                    </span>
                                </div>
                                <div className="w-full bg-slate-600 rounded-full h-2">
                                    <div
                                        className={`h-2 rounded-full transition-all duration-300 bg-green-500`}
                                        style={{ width: '100%' }}
                                    ></div>
                                </div>
                            </div>
                        )}
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-slate-400">Confirm Password</label>
                         <div className="relative">
                            <input
                                type={isPasswordVisible ? "text" : "password"}
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="mt-1 block w-full bg-slate-700 border border-slate-600 rounded-md py-2 pl-3 pr-10 focus:outline-none focus:ring-cyan-500 focus:border-cyan-500 transition"
                                placeholder="Confirm your password"
                                required
                            />
                             <button 
                                type="button"
                                onClick={() => setIsPasswordVisible(!isPasswordVisible)}
                                className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-slate-200"
                                aria-label={isPasswordVisible ? "Hide password" : "Show password"}
                            >
                                {isPasswordVisible ? <EyeOffIcon /> : <EyeIcon />}
                            </button>
                        </div>
                    </div>
                    {error && <p className="text-sm text-red-400 text-center">{error}</p>}
                    <button type="submit" className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:opacity-90 transition-all duration-300 transform hover:scale-105 !mt-8">
                        Sign Up
                    </button>
                </form>
                 <p className="text-sm text-center text-slate-400">
                    Already have an account?{' '}
                    <button onClick={onNavigateToLogin} className="font-medium text-cyan-400 hover:underline focus:outline-none">
                        Login
                    </button>
                </p>
            </div>
        </div>
    );
};


const App: React.FC = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [currentView, setCurrentView] = useState<'login' | 'signup'>('login');
    const [members, setMembers] = useState<Member[]>(() => {
        try {
            const storedMembers = localStorage.getItem('members');
            return storedMembers ? JSON.parse(storedMembers) : initialMembers;
        } catch (error) {
            console.error("Failed to parse members from localStorage", error);
            return initialMembers;
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem('members', JSON.stringify(members));
        } catch (error) {
            console.error("Failed to save members to localStorage", error);
        }
    }, [members]);

    const handleLogin = () => setIsAuthenticated(true);
    const handleLogout = () => {
        setIsAuthenticated(false);
        setCurrentView('login');
    };

    const handleSignup = (signupData: {name: string, email: string, dob: string, password: string}) => {
        const { name, email, dob, password } = signupData;
        const newSerial = members.length > 0 ? Math.max(...members.map(m => m.serial)) + 1 : 1;
        const joiningDate = new Date().toISOString().split('T')[0];
        const newId = generateMemberId(newSerial, dob, joiningDate);
        const newMember: Member = {
            id: newId,
            serial: newSerial,
            name,
            dob,
            joiningDate,
            email,
            password,
        };
        setMembers(prev => [...prev, newMember]);
        alert('Signup successful! Please log in.');
        setCurrentView('login');
    };
    
    if (isAuthenticated) {
        return <Dashboard onLogout={handleLogout} members={members} setMembers={setMembers} />;
    }

    switch (currentView) {
        case 'signup':
            return <SignupScreen onSignupSuccess={handleSignup} onNavigateToLogin={() => setCurrentView('login')} />;
        case 'login':
        default:
            return <LoginScreen onLogin={handleLogin} onNavigateToSignup={() => setCurrentView('signup')} />;
    }
};

export default App;