import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Ticket, 
  Brain, 
  X, 
  Sparkles,
  Send,
  Users,
  LogOut,
  Edit2,
  Trash2,
  CheckSquare,
  Flag,
  HeartHandshake,
  BarChart3,
  Activity,
  Lock,
  Globe,
  Plus,
  Eye,
  EyeOff,
  MessageSquare,
  ThumbsUp,
  ShieldAlert
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
  PieChart,
  Pie,
  Cell
} from 'recharts';

// --- INITIAL DATA ENGINE ---
const initialUsers = [
  { username: 'Jessica', password: '123456', role: 'admin' },
  { username: 'Alex Rivera', password: '123', role: 'student' },
  { username: 'Tom', password: '123', role: 'student' }
];

const initialTickets = [
  { 
    id: "TK-402", 
    title: "Block-C 3rd Floor WiFi Routing Failure", 
    category: "Network & Connectivity", 
    priority: "High", 
    sentiment: "Frustrated 😡", 
    time: "10m ago", 
    status: "AI Routed",
    user: "Tom",
    description: "Entire floor reporting authentication timeouts on Nexus-Academic SSID since morning.",
    isPublic: true,
    votes: 14,
    votedUsers: ["Alex Rivera"], 
    flags: 0,
    flaggedUsers: [],
    tags: ["WiFi", "BlockC"],
    comments: [],
    timeline: [{ time: "10m ago", title: "AI Analysis Completed", desc: "Assigned to Network team.", type: "system" }]
  },
  {
    id: "TK-399",
    title: "Lab-2 Central Projector Lamp Burnt Out",
    category: "Facility & Infrastructure",
    priority: "Medium",
    sentiment: "Neutral 😐",
    time: "1h ago",
    status: "Grouped",
    user: "Alex Rivera",
    description: "The main bulb inside the overhead Epson projector went dark during mid-lecture.",
    isPublic: true,
    votes: 3,
    votedUsers: [],
    flags: 0,
    flaggedUsers: [],
    tags: ["Lab2", "Hardware"],
    comments: [],
    timeline: []
  },
  {
    id: "TK-395",
    title: "Hostel Room 204 Water Leakage",
    category: "Facility & Infrastructure",
    priority: "Urgent",
    sentiment: "Frustrated 😡",
    time: "2h ago",
    status: "In Progress",
    user: "Tom",
    description: "Bathroom roof valve is leaking clean water continuously onto the electrical heater block.",
    isPublic: false, 
    votes: 8,
    votedUsers: [],
    flags: 0,
    flaggedUsers: [],
    tags: ["Plumbing", "Hostel"],
    comments: [],
    timeline: []
  }
];

const initialTreeholePosts = [
  {
    id: "TH-101",
    title: "Feeling overwhelmed by the midterms...",
    content: "Just need a space to vent. The workload this semester feels twice as heavy as last year.",
    user: "Anonymous",
    votes: 25,
    votedUsers: [],
    comments: [{ id: "c1", user: "KindSoul", text: "Hang in there! You are not alone.", time: "5m ago" }],
    time: "2h ago"
  },
  {
    id: "TH-102",
    title: "Beautiful sunset from the library roof today",
    content: "Highly recommend taking a 5-minute break around 6 PM to just look out the west windows.",
    user: "Anonymous",
    votes: 42, 
    votedUsers: [],
    comments: [],
    time: "4h ago"
  }
];

const BLACKLISTED_KEYWORDS = [
  'porn', 'nsfw', 'sex', 'dick', 'pussy', 'cock', 'vagina', 'fuck', 'bitch', 'asshole', 'eat my', 'suck my',
  '色情', '赌博', '兼职', '上门', '做爱', '操你', '傻逼', '鸡巴', '嫖娼', '毒品', '翻墙', '逼'
];

export default function App() {
  // Database & Session States
  const [usersDatabase, setUsersDatabase] = useState(initialUsers);
  const [isGuest, setIsGuest] = useState(true);
  const [currentUser, setCurrentUser] = useState('Guest Node');
  const [role, setRole] = useState('student');
  const [adminViewMode, setAdminViewMode] = useState('student-panel'); 
  const [studentSection, setStudentSection] = useState('forum'); 

  // Master Repositories
  const [tickets, setTickets] = useState(initialTickets);
  const [treeholePosts, setTreeholePosts] = useState(initialTreeholePosts);

  // Modals & Navigation Control
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authMode, setAuthMode] = useState('login'); 
  const [usernameInput, setUsernameInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [selectedTreePost, setSelectedTreePost] = useState(null);
  const [showTreeholeModal, setShowTreeholeModal] = useState(false);
  const [interceptedPayload, setInterceptedPayload] = useState(null);

  // Form States - Standard Ticket
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newCategory, setNewCategory] = useState('Network & Connectivity');
  const [userSelectedPriority, setUserSelectedPriority] = useState('Medium');
  const [isPublic, setIsPublic] = useState(true);
  const [tagInput, setTagInput] = useState('');
  const [customTags, setCustomTags] = useState(['UrgentFix']);

  // Form States - Treehole Post
  const [treeTitle, setTreeTitle] = useState('');
  const [treeContent, setTreeContent] = useState('');

  // Form States - Editing Module
  const [editingTicket, setEditingTicket] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editPriority, setEditPriority] = useState('Medium');
  const [editCategory, setEditCategory] = useState('');
  const [editIsPublic, setEditIsPublic] = useState(true);

  // Form States - Treehole Editing Module (NEW FOR ADMIN)
  const [editingTreePost, setEditingTreePost] = useState(null);
  const [editTreeTitle, setEditTreeTitle] = useState('');
  const [editTreeContent, setEditTreeContent] = useState('');

  // Comment Interface States
  const [commentInput, setCommentInput] = useState('');
  const [treeCommentInput, setTreeCommentInput] = useState('');

  // Live Signals
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [liveAIPriority, setLiveAIPriority] = useState('Low');
  const [liveSentiment, setLiveSentiment] = useState('Calm 😊');

  // Trigger Toast Alert
  const showToastNotification = (msg, type = 'success') => {
    setToast({ show: true, message: msg, type });
    setTimeout(() => setToast(prev => ({ ...prev, show: false })), 4000);
  };

  // Real-Time NLP Listener
  useEffect(() => {
    const text = (newTitle + " " + newDesc).toLowerCase();
    if (!text.trim() || text.length < 3) {
      setLiveAIPriority('Low');
      setLiveSentiment('Calm 😊');
      return;
    }
    const isPureEmotional = text.includes('breakup') || text.includes('sad') || text.includes('love') || 
                            text.includes('失恋') || text.includes('难过') || text.includes('想哭') || text.includes('心情不好');
    const hasHardware = text.includes('broken') || text.includes('flood') || text.includes('fire') || text.includes('wifi') || text.includes('router') || text.includes('leak');

    if (isPureEmotional && !hasHardware) {
      setLiveAIPriority('Low');
      setLiveSentiment('Venting 🌊');
    } else if (text.includes('urgent') || text.includes('fire') || text.includes('smoke') || text.includes('leak')) {
      setLiveAIPriority('Urgent');
      setLiveSentiment('Frustrated 😡');
    } else if (text.includes('broken') || text.includes('fail') || text.includes('down')) {
      setLiveAIPriority('High');
      setLiveSentiment('Frustrated 😡');
    } else {
      setLiveAIPriority('Medium');
      setLiveSentiment('Neutral 😐');
    }
  }, [newTitle, newDesc]);

  // Content Interception & Guard Filter
  const validateContentSafety = (textBlock) => {
    const cleanText = textBlock.toLowerCase();
    const containsViolation = BLACKLISTED_KEYWORDS.some(keyword => cleanText.includes(keyword));
    if (containsViolation) {
      showToastNotification("🚨 Request Blocked: Inappropriate content detected.", 'error');
      return false;
    }
    return true;
  };

  // Custom Tag Mechanics
  const handleTagKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const val = tagInput.trim().replace(/,/g, '');
      if (val && !customTags.includes(val)) {
        setCustomTags([...customTags, val]);
      }
      setTagInput('');
    }
  };

  // Priority Weighting for Sorting Engine
  const priorityWeight = { 'Urgent': 4, 'High': 3, 'Medium': 2, 'Low': 1 };

  // --- CORE TICKETING PIPELINE MUTATORS ---
  const handleStudentSubmit = (e) => {
    e.preventDefault();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Please log in.", "error");
    if (!validateContentSafety(newTitle) || !validateContentSafety(newDesc)) return;

    const text = (newTitle + " " + newDesc).toLowerCase();
    const isPureEmotional = text.includes('breakup') || text.includes('sad') || text.includes('love') || 
                            text.includes('失恋') || text.includes('难过') || text.includes('想哭') || text.includes('心情不好');
    const hasHardware = text.includes('broken') || text.includes('flood') || text.includes('fire') || text.includes('wifi') || text.includes('router') || text.includes('leak');

    if (isPureEmotional && !hasHardware && newCategory !== 'Others') {
      setInterceptedPayload({ title: newTitle, desc: newDesc, tags: [...customTags], isPublic });
      setShowTreeholeModal(true);
      return;
    }

    commitTicketToLedger(newCategory, false);
  };

  const commitTicketToLedger = (finalCategory, sendToTreehole = false) => {
    const payloadTitle = interceptedPayload ? interceptedPayload.title : newTitle;
    const payloadDesc = interceptedPayload ? interceptedPayload.desc : newDesc;
    const payloadTags = interceptedPayload ? interceptedPayload.tags : [...customTags];
    const payloadVisibility = interceptedPayload ? interceptedPayload.isPublic : isPublic;

    if (sendToTreehole) {
      const generatedThId = `TH-${Math.floor(100 + Math.random() * 900)}`;
      const sampleThPost = {
        id: generatedThId,
        title: payloadTitle,
        content: payloadDesc,
        user: "Anonymous",
        votes: 0,
        votedUsers: [],
        comments: [],
        time: "Just now"
      };
      setTreeholePosts([sampleThPost, ...treeholePosts]);
      setStudentSection('treehole');
      showToastNotification("Redirected securely to Anonymous Treehole.");
    } else {
      const generatedId = `TK-${Math.floor(100 + Math.random() * 900)}`;
      const sampleTicket = {
        id: generatedId,
        title: payloadTitle,
        category: finalCategory,
        priority: userSelectedPriority,
        sentiment: liveSentiment,
        time: "Just now",
        status: "AI Routed",
        user: currentUser,
        description: payloadDesc,
        isPublic: payloadVisibility,
        votes: 0,
        votedUsers: [],
        flags: 0,
        flaggedUsers: [],
        tags: payloadTags,
        comments: [],
        timeline: [{ time: "Just now", title: "Ticket Initialized", desc: `Dispatched to pipeline.`, type: "user" }]
      };
      setTickets([sampleTicket, ...tickets]);
      setStudentSection('forum');
      showToastNotification("Ticket committed successfully.");
    }

    // Reset Fields
    setNewTitle('');
    setNewDesc('');
    setCustomTags(['UrgentFix']);
    setInterceptedPayload(null);
    setShowTreeholeModal(false);
  };

  // Reversible Voting & Flagging Stream
  const handleVoteToggle = (ticketId, e) => {
    if (e) e.stopPropagation();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Cannot vote.", "error");

    setTickets(prev => prev.map(tk => {
      if (tk.id === ticketId) {
        const hasVoted = tk.votedUsers.includes(currentUser);
        return {
          ...tk,
          votes: hasVoted ? Math.max(0, tk.votes - 1) : tk.votes + 1,
          votedUsers: hasVoted ? tk.votedUsers.filter(u => u !== currentUser) : [...tk.votedUsers, currentUser]
        };
      }
      return tk;
    }));
    showToastNotification("Vote array configuration adjusted.");
  };

  const handleFlagToggle = (ticket, e) => {
    if (e) e.stopPropagation();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Cannot report.", "error");

    if (ticket.priority === 'High' || ticket.priority === 'Urgent') {
      showToastNotification("🔒 SLA Protected: High priority issues cannot be hidden.", "warning");
      return;
    }

    setTickets(prev => prev.map(tk => {
      if (tk.id === ticket.id) {
        const hasFlagged = tk.flaggedUsers.includes(currentUser);
        const nextFlagged = hasFlagged ? tk.flaggedUsers.filter(u => u !== currentUser) : [...tk.flaggedUsers, currentUser];
        const nextFlags = hasFlagged ? Math.max(0, tk.flags - 1) : tk.flags + 1;

        if (nextFlags >= 3) {
          const generatedThId = `TH-${Math.floor(100 + Math.random() * 900)}`;
          setTimeout(() => {
            setTreeholePosts(prevTh => [{
              id: generatedThId,
              title: `[Moved] ${tk.title}`,
              content: tk.description,
              user: "Anonymous",
              votes: tk.votes,
              votedUsers: [],
              comments: [],
              time: "Just now"
            }, ...prevTh]);
          }, 50);
          return null; 
        }
        return { ...tk, flags: nextFlags, flaggedUsers: nextFlagged };
      }
      return tk;
    }).filter(Boolean));
    showToastNotification("Flag filter update sequence finalized.");
  };

  // Toggle Mark Resolved
  const handleToggleMarkResolved = (ticketId, e) => {
    if (e) e.stopPropagation();
    setTickets(prev => prev.map(t => {
      if (t.id === ticketId) {
        const isCurrentlyResolved = t.status === "Resolved ✔️";
        return { ...t, status: isCurrentlyResolved ? "AI Routed" : "Resolved ✔️" };
      }
      return t;
    }));
    showToastNotification("Ticket status resolution toggle completed.");
  };

  const handleDeleteTicket = (ticketId, e) => {
    if (e) e.stopPropagation();
    setTickets(tickets.filter(t => t.id !== ticketId));
    if (selectedTicket && selectedTicket.id === ticketId) setSelectedTicket(null);
    showToastNotification("Ticket deleted.", "warning");
  };

  const startEditing = (ticket, e) => {
    if (e) e.stopPropagation();
    setEditingTicket(ticket);
    setEditTitle(ticket.title);
    setEditDesc(ticket.description);
    setEditPriority(ticket.priority);
    setEditCategory(ticket.category);
    setEditIsPublic(ticket.isPublic);
  };

  const saveTicketEdits = (e) => {
    e.preventDefault();
    if (!validateContentSafety(editTitle) || !validateContentSafety(editDesc)) return;

    setTickets(prev => prev.map(t => {
      if (t.id === editingTicket.id) {
        return {
          ...t,
          title: editTitle,
          description: editDesc,
          priority: editPriority,
          category: editCategory,
          isPublic: editIsPublic
        };
      }
      return t;
    }));
    setEditingTicket(null);
    showToastNotification("Modifications synchronized.");
  };

  // --- TREEHOLE STANDALONE CREATION INTERFACE ---
  const handleCreateTreeholePost = (e) => {
    e.preventDefault();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Cannot post to treehole.", "error");
    if (!treeTitle.trim() || !treeContent.trim()) return;
    if (!validateContentSafety(treeTitle) || !validateContentSafety(treeContent)) return;

    const newThPost = {
      id: `TH-${Math.floor(100 + Math.random() * 900)}`,
      title: treeTitle,
      content: treeContent,
      user: "Anonymous",
      votes: 0,
      votedUsers: [],
      comments: [],
      time: "Just now"
    };

    setTreeholePosts([newThPost, ...treeholePosts]);
    setTreeTitle('');
    setTreeContent('');
    showToastNotification("Anonymous message floating into the safe-space tree.");
  };

  const handleTreeholeVoteToggle = (id, e) => {
    if (e) e.stopPropagation();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Cannot vote.", "error");

    setTreeholePosts(prev => prev.map(p => {
      if (p.id === id) {
        const voted = p.votedUsers.includes(currentUser);
        return {
          ...p,
          votes: voted ? Math.max(0, p.votes - 1) : p.votes + 1,
          votedUsers: voted ? p.votedUsers.filter(u => u !== currentUser) : [...p.votedUsers, currentUser]
        };
      }
      return p;
    }));
  };

  // NEW: ADMIN TREEHOLE ACTIONS
  const handleDeleteTreePost = (id, e) => {
    if (e) e.stopPropagation();
    setTreeholePosts(treeholePosts.filter(p => p.id !== id));
    if (selectedTreePost && selectedTreePost.id === id) setSelectedTreePost(null);
    showToastNotification("Treehole post removed by administrator.", "warning");
  };

  const startEditingTreePost = (post, e) => {
    if (e) e.stopPropagation();
    setEditingTreePost(post);
    setEditTreeTitle(post.title);
    setEditTreeContent(post.content);
  };

  const saveTreePostEdits = (e) => {
    e.preventDefault();
    if (!validateContentSafety(editTreeTitle) || !validateContentSafety(editTreeContent)) return;

    setTreeholePosts(prev => prev.map(p => {
      if (p.id === editingTreePost.id) {
        return { ...p, title: editTreeTitle, content: editTreeContent };
      }
      return p;
    }));
    setEditingTreePost(null);
    showToastNotification("Treehole post updated by administrator.");
  };

  // Comment Creation Engines
  const handleAddComment = (e) => {
    e.preventDefault();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Cannot comment.", "error");
    if (!commentInput.trim() || !validateContentSafety(commentInput)) return;

    const nextComment = {
      id: `c-${Date.now()}`,
      user: currentUser,
      text: commentInput,
      time: "Just now"
    };

    setTickets(prev => prev.map(tk => {
      if (tk.id === selectedTicket.id) {
        const updated = { ...tk, comments: [...(tk.comments || []), nextComment] };
        setSelectedTicket(updated);
        return updated;
      }
      return tk;
    }));
    setCommentInput('');
  };

  const handleAddTreeComment = (e) => {
    e.preventDefault();
    if (isGuest) return showToastNotification("⚠️ Guest Mode: Cannot comment.", "error");
    if (!treeCommentInput.trim() || !validateContentSafety(treeCommentInput)) return;

    const nextComment = {
      id: `tc-${Date.now()}`,
      user: "AnonymousVector",
      text: treeCommentInput,
      time: "Just now"
    };

    setTreeholePosts(prev => prev.map(p => {
      if (p.id === selectedTreePost.id) {
        const updated = { ...p, comments: [...(p.comments || []), nextComment] };
        setSelectedTreePost(updated);
        return updated;
      }
      return p;
    }));
    setTreeCommentInput('');
  };

  // Authentication Flow
  const handleAuthSubmit = (e) => {
    e.preventDefault();
    if (!usernameInput.trim() || !passwordInput.trim()) return;

    if (authMode === 'register') {
      const exists = usersDatabase.some(u => u.username.toLowerCase() === usernameInput.toLowerCase());
      if (exists) return showToastNotification("Profile signature collision. User exists.", "error");

      const newAccount = { username: usernameInput.trim(), password: passwordInput.trim(), role: 'student' };
      setUsersDatabase([...usersDatabase, newAccount]);
      showToastNotification("Registration complete. Proceed to initialize login session.");
      setAuthMode('login');
    } else {
      const match = usersDatabase.find(u => u.username === usernameInput && u.password === passwordInput);
      if (!match) return showToastNotification("Profile access authorization failed.", "error");

      setIsGuest(false);
      setCurrentUser(match.username);
      setRole(match.role);
      setShowAuthModal(false);

      if (match.role === 'admin') setAdminViewMode('admin-panel');
      else setStudentSection('forum');

      showToastNotification(`Node verified: welcome ${match.username}`);
      setUsernameInput('');
      setPasswordInput('');
    }
  };

  // Admin Analytics Generator
  const generateUltraAdminAnalytics = () => {
    const totalCount = tickets.length;
    const resolvedCount = tickets.filter(t => t.status.includes('Resolved')).length;
    const urgentCount = tickets.filter(t => t.priority === 'Urgent').length;
    const highCount = tickets.filter(t => t.priority === 'High').length;
    
    let net = 0, infra = 0, fallback = 0;
    tickets.forEach(t => {
      if (t.category.includes('Network')) net++;
      else if (t.category.includes('Facility')) infra++;
      else fallback++;
    });

    const categoryDistribution = [
      { name: 'Network / IT', value: net + 28 },
      { name: 'Infrastructure / Ops', value: infra + 34 },
      { name: 'Others / Fallback', value: fallback + 12 }
    ];

    const pipelineThroughputTrend = [
      { epoch: '00:00', 'Inflow Load': 4, 'SLA Cleared': 2 },
      { epoch: '06:00', 'Inflow Load': 9, 'SLA Cleared': 7 },
      { epoch: '12:00', 'Inflow Load': 31, 'SLA Cleared': 22 },
      { epoch: '18:00', 'Inflow Load': 48, 'SLA Cleared': 41 },
      { epoch: '23:59', 'Inflow Load': totalCount + 12, 'SLA Cleared': resolvedCount + 9 }
    ];

    return { totalCount, resolvedCount, urgentCount, highCount, categoryDistribution, pipelineThroughputTrend };
  };

  const adminStats = generateUltraAdminAnalytics();
  const COLORS = ['#8b5cf6', '#3b82f6', '#ec4899'];

  return (
    <div className="flex flex-col min-h-screen bg-[#030712] text-slate-100 antialiased selection:bg-indigo-500/30">
      
      {/* HUD HEADER ARCHITECTURE */}
      <header className="bg-[#090d16] border-b border-slate-800 px-6 py-3 flex flex-wrap items-center justify-between gap-4 text-xs font-mono">
        <div className="flex items-center gap-5">
          <div className="flex items-center gap-2 text-purple-400 font-bold tracking-wider">
            <Brain className="w-4 h-4 text-purple-500" />
            <span>NEXUS PLATFORM V2.5</span>
          </div>

          {/* DUAL MODE CONTROLLER SWITCHER */}
          {role === 'admin' && (
            <div className="bg-[#111827] p-1 rounded-xl border border-slate-800 flex gap-1">
              <button 
                onClick={() => setAdminViewMode('admin-panel')}
                className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${adminViewMode === 'admin-panel' ? 'bg-purple-600/30 text-purple-300 border border-purple-500/40' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <LayoutDashboard className="w-3.5 h-3.5" /> Admin Panel (Analytics)
              </button>
              <button 
                onClick={() => setAdminViewMode('student-panel')}
                className={`px-3 py-1 rounded-lg font-bold transition flex items-center gap-1.5 ${adminViewMode === 'student-panel' ? 'bg-indigo-600/30 text-indigo-300 border border-indigo-500/40' : 'text-slate-500 hover:text-slate-300'}`}
              >
                <Ticket className="w-3.5 h-3.5" /> Student View (Portal)
              </button>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {isGuest ? (
            <button onClick={() => { setAuthMode('login'); setShowAuthModal(true); }} className="bg-indigo-600 hover:bg-indigo-500 px-3 py-1.5 rounded-xl font-bold transition">
              Gateway Authenticate
            </button>
          ) : (
            <div className="flex items-center gap-2.5">
              <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg font-bold uppercase text-[10px]">
                Active Profile: {currentUser} ({role})
              </span>
              <button onClick={() => { setIsGuest(true); setCurrentUser('Guest Node'); setRole('student'); setAdminViewMode('student-panel'); setStudentSection('forum'); }} className="bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-1 rounded-lg transition flex items-center gap-1">
                <LogOut className="w-3 h-3" /> Terminate Session
              </button>
            </div>
          )}
        </div>
      </header>

      {/* BODY FRAMEWORK LINK */}
      <div className="flex flex-1">
        
        {/* LEFTSIDEBAR SUB-SECTIONS NAVIGATION */}
        {(role !== 'admin' || adminViewMode === 'student-panel') && (
          <aside className="w-64 bg-[#070b12] border-r border-slate-900 p-6 space-y-6 hidden md:block">
            <div className="p-4 bg-slate-900/40 rounded-2xl border border-slate-800/60">
              <span className="text-[10px] text-slate-500 block font-mono">Current Identity Block</span>
              <p className="text-xs text-slate-400 font-bold mt-1">
                {isGuest ? "🌍 Guest Environment" : `@${currentUser} [Verified]`}
              </p>
            </div>

            <nav className="space-y-1.5">
              {/* GUEST MODE LOCK: Hide logging tab entirely for Guest */}
              {!isGuest && (
                <button onClick={() => setStudentSection('portal')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition ${studentSection === 'portal' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800/40'}`}><Plus className="w-4 h-4" /> Log Complaint / Case</button>
              )}
              <button onClick={() => setStudentSection('forum')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition ${studentSection === 'forum' ? 'bg-indigo-600/20 text-indigo-300 border border-indigo-500/20' : 'text-slate-400 hover:bg-slate-800/40'}`}><MessageSquare className="w-4 h-4" /> Public Stream Pipeline</button>
              <button onClick={() => setStudentSection('treehole')} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition ${studentSection === 'treehole' ? 'bg-purple-600/20 text-purple-300 border border-purple-500/20' : 'text-slate-400 hover:bg-purple-800/40'}`}><HeartHandshake className="w-4 h-4" /> Safe Campus Treehole 🌳</button>
            </nav>
          </aside>
        )}

        {/* CONTAINER VIEWPORT PLATFORM */}
        <main className="flex-1 p-6 md:p-8 overflow-y-auto">

          {/* ================= CONDITION A: ADMIN TELEMETRY DASHBOARD ================= */}
          {role === 'admin' && adminViewMode === 'admin-panel' && (
            <div className="space-y-8 animate-fadeIn">
              
              <div className="border-b border-slate-800/60 pb-4 flex justify-between items-center">
                <div>
                  <h2 className="text-xl font-bold tracking-tight">System High-Fidelity Diagnostic Center</h2>
                  <p className="text-xs text-slate-400 mt-1">Real-time infrastructure cluster telemetry with deep analytical data granularity.</p>
                </div>
                <div className="bg-purple-950/20 text-purple-400 text-xs font-mono px-3 py-1.5 rounded-lg border border-purple-500/20 flex items-center gap-2">
                  <Activity className="w-4 h-4 animate-pulse" /> Telemetry Stream Stable
                </div>
              </div>

              {/* HIGH LEVEL STATS ARRAY METRICS */}
              <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="bg-[#0f1424] p-4 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Total System Inflow</span>
                  <div className="text-2xl font-bold font-mono mt-1 text-white">{adminStats.totalCount + 142}</div>
                </div>
                <div className="bg-[#0f1424] p-4 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Resolved Output Logs</span>
                  <div className="text-2xl font-bold font-mono mt-1 text-emerald-400">{adminStats.resolvedCount + 119}</div>
                </div>
                <div className="bg-[#0f1424] p-4 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">Urgent Action Triggers</span>
                  <div className="text-2xl font-bold font-mono mt-1 text-rose-500">{adminStats.urgentCount + 4}</div>
                </div>
                <div className="bg-[#0f1424] p-4 rounded-xl border border-slate-800/80">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">High Priority Load</span>
                  <div className="text-2xl font-bold font-mono mt-1 text-amber-500">{adminStats.highCount + 12}</div>
                </div>
                <div className="bg-[#0f1424] p-4 rounded-xl border border-slate-800/80 col-span-2 lg:col-span-1">
                  <span className="text-[10px] text-slate-400 font-mono uppercase block">AI Routing Confidence</span>
                  <div className="text-2xl font-bold font-mono mt-1 text-indigo-400">99.24%</div>
                </div>
              </div>

              {/* GRANULAR DETAIL LEVEL GRAPH ARRAYS */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* TIMELINE ANALYSIS */}
                <div className="bg-[#0f1424] p-5 rounded-2xl border border-slate-800 lg:col-span-2">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400 mb-4 flex items-center gap-1.5"><BarChart3 className="w-4 h-4 text-indigo-400" /> Chrono-Throughput Load Evaluation</h3>
                  <div className="h-[250px] text-xs">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={adminStats.pipelineThroughputTrend}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                        <XAxis dataKey="epoch" stroke="#64748b" />
                        <YAxis stroke="#64748b" />
                        <Tooltip contentStyle={{ backgroundColor: '#0f1424', borderColor: '#334155' }} />
                        <Legend />
                        <Line type="monotone" dataKey="Inflow Load" stroke="#8b5cf6" strokeWidth={2.5} dot={{ r: 4 }} />
                        <Line type="monotone" dataKey="SLA Cleared" stroke="#10b981" strokeWidth={2} strokeDasharray="3 3" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* PIE CHART */}
                <div className="bg-[#0f1424] p-5 rounded-2xl border border-slate-800 flex flex-col justify-between">
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-slate-400 mb-2">Category Load Share Weighting</h3>
                  <div className="h-[180px] text-xs flex justify-center items-center">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie data={adminStats.categoryDistribution} cx="50%" cy="50%" innerRadius={50} outerRadius={70} paddingAngle={4} dataKey="value">
                          {adminStats.categoryDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                  <div className="grid grid-cols-3 text-[10px] text-center font-mono text-slate-400 pt-2 border-t border-slate-800">
                    <div><span className="inline-block w-2 h-2 rounded-full bg-purple-500 mr-1"></span> IT/Net</div>
                    <div><span className="inline-block w-2 h-2 rounded-full bg-blue-500 mr-1"></span> Infra</div>
                    <div><span className="inline-block w-2 h-2 rounded-full bg-pink-500 mr-1"></span> Other</div>
                  </div>
                </div>

              </div>

              {/* CONSOLE TABLE CONTROL */}
              <div className="bg-[#0f1424] border border-slate-800 rounded-xl overflow-hidden">
                <div className="p-4 bg-slate-900 border-b border-slate-800 flex justify-between items-center">
                  <h3 className="text-xs font-bold font-mono tracking-wider uppercase text-slate-300">Centralized Admin Control Console Row</h3>
                </div>
                
                <div className="divide-y divide-slate-800/60">
                  {tickets.map(t => (
                    <div key={t.id} className="p-4 flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-xs hover:bg-slate-900/30 transition">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-bold text-indigo-400 bg-indigo-950/50 px-2 py-0.5 rounded border border-indigo-500/10">{t.id}</span>
                          <span className="font-bold text-slate-100">{t.title}</span>
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded ${t.priority === 'Urgent' || t.priority === 'High' ? 'bg-rose-500/10 text-rose-400' : 'bg-slate-800 text-slate-400'}`}>{t.priority}</span>
                          <span className="text-[10px] text-slate-500 flex items-center gap-1">{t.isPublic ? <Globe className="w-3 h-3 text-emerald-400" /> : <Lock className="w-3 h-3 text-amber-500" />}</span>
                        </div>
                        <p className="text-slate-400 text-[11px] line-clamp-1">{t.description}</p>
                        <div className="text-[10px] text-slate-500 font-mono">Logged by: @{t.user} | Category Route: {t.category} | State: <span className="text-slate-300 font-bold">{t.status}</span></div>
                      </div>

                      <div className="flex flex-wrap gap-2 items-center self-end sm:self-center">
                        <button onClick={(e) => startEditing(t, e)} className="px-2.5 py-1 bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-400 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"><Edit2 className="w-3 h-3" /> Edit</button>
                        <button onClick={(e) => handleToggleMarkResolved(t.id, e)} className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 transition ${t.status === "Resolved ✔️" ? 'bg-amber-500/20 text-amber-400' : 'bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20'}`}><CheckSquare className="w-3 h-3" /> {t.status === "Resolved ✔️" ? 'Reopen Case' : 'Mark Resolved'}</button>
                        <button onClick={(e) => handleDeleteTicket(t.id, e)} className="px-2.5 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 rounded-lg text-[11px] font-bold flex items-center gap-1 transition"><Trash2 className="w-3.5 h-3.5" /> Delete</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

          {/* ================= CONDITION B: STUDENT WORKFLOW PORTAL ================= */}
          {(role !== 'admin' || adminViewMode === 'student-panel') && (
            <div className="max-w-4xl mx-auto space-y-8 animate-fadeIn">
              
              {/* SUB-SECTION 1: DISPATCH SUBMISSION CONSOLE (PORTAL) */}
              {studentSection === 'portal' && !isGuest && (
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  <div className="lg:col-span-2 space-y-4">
                    <div className="bg-[#0f1424] p-6 rounded-2xl border border-slate-800 relative">
                      <h2 className="text-md font-bold mb-4 flex items-center gap-2 text-slate-100"><Plus className="w-4 h-4 text-indigo-400" /> Log a Smart Complaint / Request</h2>

                      <form onSubmit={handleStudentSubmit} className="space-y-4">
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-mono">Issue Heading / Location</label>
                          <input 
                            type="text" 
                            placeholder="e.g. Broken Water Pipe or WiFi dropping in Room 302" 
                            value={newTitle} 
                            onChange={(e) => setNewTitle(e.target.value)} 
                            className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none text-white focus:border-indigo-500" 
                            required 
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-mono">Category Choice</label>
                            <select value={newCategory} onChange={(e) => setNewCategory(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2.5 text-xs outline-none text-slate-200 focus:border-indigo-500">
                              <option value="Network & Connectivity">Network & Connectivity</option>
                              <option value="Facility & Infrastructure">Facility & Infrastructure</option>
                              <option value="Others">Others</option>
                            </select>
                          </div>
                          <div>
                            <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-mono">Priority Classification</label>
                            <select value={userSelectedPriority} onChange={(e) => setUserSelectedPriority(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2.5 text-xs outline-none text-amber-400 focus:border-indigo-500">
                              <option value="Low">Low</option>
                              <option value="Medium">Medium</option>
                              <option value="High">High</option>
                              <option value="Urgent">Urgent</option>
                            </select>
                          </div>
                        </div>

                        {/* VISIBILITY DIAL */}
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-mono">Visibility Status</label>
                          <div className="flex gap-4">
                            <button 
                              type="button" 
                              onClick={() => setIsPublic(true)}
                              className={`flex-1 py-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${isPublic ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30' : 'bg-[#141b30] border-slate-800 text-slate-400'}`}
                            >
                              <Globe className="w-4 h-4" /> Public Stream (Visible to Campus)
                            </button>
                            <button 
                              type="button" 
                              onClick={() => setIsPublic(false)}
                              className={`flex-1 py-2 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 ${!isPublic ? 'bg-amber-500/10 text-amber-400 border-amber-500/30' : 'bg-[#141b30] border-slate-800 text-slate-400'}`}
                            >
                              <Lock className="w-4 h-4" /> Private Logging (Admin & Self Only)
                            </button>
                          </div>
                        </div>

                        {/* CUSTOM TAG BUILDER */}
                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-mono">Add Custom Metadata Tags (Press Enter / Comma)</label>
                          <div className="w-full bg-[#141b30] border border-slate-800 rounded-xl p-2.5 flex flex-wrap gap-2 items-center">
                            {customTags.map((t, idx) => (
                              <span key={idx} className="bg-indigo-600/20 text-indigo-400 text-[10px] font-mono px-2 py-0.5 rounded border border-indigo-500/20 flex items-center gap-1">
                                #{t} <X onClick={() => setCustomTags(customTags.filter((_, i) => i !== idx))} className="w-2.5 h-2.5 cursor-pointer text-indigo-300 hover:text-white" />
                              </span>
                            ))}
                            <input 
                              type="text" 
                              placeholder="Type tag name..." 
                              value={tagInput}
                              onChange={(e) => setTagInput(e.target.value)}
                              onKeyDown={handleTagKeyDown}
                              className="bg-transparent border-none outline-none text-xs text-white flex-1 min-w-[70px]"
                            />
                          </div>
                        </div>

                        <div>
                          <label className="block text-[11px] uppercase tracking-wider text-slate-400 mb-1 font-mono">Detailed Request Logs</label>
                          <textarea 
                            rows="4" 
                            placeholder="State location vectors and equipment downtime specs..." 
                            value={newDesc} 
                            onChange={(e) => setNewDesc(e.target.value)} 
                            className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-4 py-2.5 text-xs outline-none text-white resize-none focus:border-indigo-500" 
                            required
                          ></textarea>
                        </div>

                        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 font-bold py-2.5 rounded-xl text-xs transition shadow-lg shadow-indigo-600/10">
                          Submit Ticket To Security Validation Engine ✨
                        </button>
                      </form>
                    </div>
                  </div>

                  {/* ACCOUNT BACKLOG ARCHIVE CORNER */}
                  <div className="space-y-3 bg-[#0b0f19] border border-slate-800 p-4 rounded-2xl h-fit">
                    <h4 className="text-[11px] font-mono font-bold text-slate-400 uppercase tracking-wider">Your Personal Open Queue</h4>
                    {tickets.filter(t => t.user === currentUser).length === 0 ? (
                      <p className="text-[11px] text-slate-600 italic py-4">No records found linked to your entity signature.</p>
                    ) : (
                      tickets.filter(t => t.user === currentUser).map(tk => (
                        <div key={tk.id} onClick={() => setSelectedTicket(tk)} className="p-3 bg-[#0f1424] border border-slate-800 rounded-xl cursor-pointer hover:border-indigo-500/30 transition space-y-2">
                          <div className="flex justify-between items-center text-[10px] font-mono">
                            <span className="text-slate-500">{tk.id}</span>
                            <span className="bg-indigo-950/40 text-indigo-400 px-1.5 py-0.2 rounded border border-indigo-500/10">{tk.status}</span>
                          </div>
                          <h5 className="text-xs font-bold text-slate-200 truncate">{tk.title}</h5>
                          <div className="flex justify-between items-center text-[10px]">
                            <span className="text-slate-500 font-mono">{tk.isPublic ? "🌐 Public" : "🔒 Private"}</span>
                            <div className="flex gap-1">
                              <button onClick={(e) => startEditing(tk, e)} className="p-1 bg-slate-800 text-slate-300 rounded"><Edit2 className="w-2.5 h-2.5" /></button>
                              <button onClick={(e) => handleToggleMarkResolved(tk.id, e)} className={`p-1 rounded ${tk.status === "Resolved ✔️" ? 'bg-amber-600/20 text-amber-400' : 'bg-emerald-600/20 text-emerald-400'}`}><CheckSquare className="w-2.5 h-2.5" /></button>
                              <button onClick={(e) => handleDeleteTicket(tk.id, e)} className="p-1 bg-rose-600/20 text-rose-400 rounded"><Trash2 className="w-2.5 h-2.5" /></button>
                            </div>
                          </div>
                        </div>
                      ))
                    )}
                  </div>

                </div>
              )}

              {/* SUB-SECTION 2: OPEN support matrix pipeline STREAM */}
              {studentSection === 'forum' && (
                <div className="space-y-4">
                  <div>
                    <h2 className="text-lg font-bold">Open Public Support Stream Matrix</h2>
                    <p className="text-xs text-slate-400">Strict sorting active: Ordered from Highest Priority downward.</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="md:col-span-2 space-y-3">
                      {tickets
                        .filter(t => t.isPublic) 
                        .sort((a, b) => (priorityWeight[b.priority] || 0) - (priorityWeight[a.priority] || 0))
                        .map(tk => {
                          const userVoted = tk.votedUsers?.includes(currentUser);
                          const userFlagged = tk.flaggedUsers?.includes(currentUser);

                          return (
                            <div key={tk.id} onClick={() => setSelectedTicket(tk)} className="bg-[#0f1424] border border-slate-800 rounded-xl p-4 space-y-3 hover:border-indigo-500/30 cursor-pointer transition">
                              <div className="flex justify-between items-start">
                                <div>
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-mono text-slate-500 bg-slate-900 px-1.5 py-0.5 rounded">{tk.id}</span>
                                    <h3 className="text-sm font-bold text-slate-100">{tk.title}</h3>
                                  </div>
                                  <p className="text-xs text-slate-400 line-clamp-2 mt-1">{tk.description}</p>
                                  <div className="flex flex-wrap gap-1 mt-2">
                                    {tk.tags?.map((tg, i) => (
                                      <span key={i} className="text-[10px] text-indigo-400 font-mono bg-indigo-500/5 px-1.5 py-0.2 rounded border border-indigo-500/10">#{tg}</span>
                                    ))}
                                  </div>
                                </div>
                                <span className={`text-[10px] font-mono px-2 py-0.5 rounded ${tk.priority === 'Urgent' || tk.priority === 'High' ? 'bg-rose-500/20 text-rose-400 border border-rose-500/30' : 'bg-slate-800 text-slate-400'}`}>{tk.priority} Priority</span>
                              </div>

                              <div className="pt-2 border-t border-slate-800/60 flex justify-between items-center text-[11px] text-slate-500 font-mono">
                                <div>Author: <span className="text-slate-300">@{tk.user}</span> | Status: <span className="text-slate-400 font-bold">{tk.status}</span></div>
                                
                                {/* GUEST MODE LOCK: Hide interactive buttons if Guest */}
                                {!isGuest && (
                                  <div className="flex gap-2">
                                    <button 
                                      onClick={(e) => handleFlagToggle(tk, e)}
                                      className={`px-2 py-0.5 text-[10px] font-bold rounded border transition flex items-center gap-1 ${userFlagged ? 'bg-rose-600 text-white border-rose-600' : 'bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20'}`}
                                    >
                                      <Flag className="w-3 h-3" /> {userFlagged ? 'Flagged' : 'Not a Ticket'} ({tk.flags})
                                    </button>

                                    <button 
                                      onClick={(e) => handleVoteToggle(tk.id, e)}
                                      className={`px-2 py-0.5 text-[10px] font-bold rounded border transition flex items-center gap-1 ${userVoted ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-indigo-600/10 border-indigo-500/20 text-indigo-400 hover:bg-indigo-600/20'}`}
                                    >
                                      <Users className="w-3 h-3" /> {userVoted ? 'Upvoted' : 'Upvote'} ({tk.votes})
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                      })}
                    </div>

                    <div className="bg-[#0b0f19] border border-slate-800 p-4 rounded-xl text-xs text-slate-400 h-fit space-y-2">
                      <h4 className="font-bold text-slate-200 font-mono uppercase">Vetting Priorities</h4>
                      <p className="leading-relaxed">Private tickets will never manifest here. Critical operational SLA parameters always hover dynamically near the vertex of the feed network matrix flow pattern.</p>
                    </div>
                  </div>
                </div>
              )}

              {/* SUB-SECTION 3: ANONYMOUS TREEHOLE CONTAINER */}
              {studentSection === 'treehole' && (
                <div className="space-y-6">
                  <div>
                    <h2 className="text-lg font-bold text-purple-400">Campus Treehole Safe-Space Zone 🌳</h2>
                    <p className="text-xs text-slate-400">Strict sorting active: Ordered from Highest Vote counts downward. Complete content filters applied.</p>
                  </div>

                  {/* INTEGRATED TREEHOLE POST CONSOLE - GUEST MODE LOCK */}
                  {!isGuest && (
                    <div className="bg-[#0f1424] border border-purple-500/10 p-5 rounded-2xl space-y-3">
                      <h4 className="text-xs font-bold uppercase font-mono tracking-wider text-purple-300">Create New Treehole Anonymous Entry</h4>
                      <form onSubmit={handleCreateTreeholePost} className="space-y-3">
                        <input 
                          type="text" 
                          placeholder="Thought summary heading..." 
                          value={treeTitle} 
                          onChange={(e) => setTreeTitle(e.target.value)}
                          className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-4 py-2 text-xs text-white outline-none focus:border-purple-500"
                          required
                        />
                        <textarea 
                          rows="2" 
                          placeholder="Float your emotion variables anonymously... (Content scanned by security filter)" 
                          value={treeContent} 
                          onChange={(e) => setTreeContent(e.target.value)}
                          className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-4 py-2 text-xs text-white outline-none resize-none focus:border-purple-500"
                          required
                        />
                        <div className="flex justify-end">
                          <button type="submit" className="bg-purple-600 hover:bg-purple-500 text-white font-bold px-4 py-1.5 rounded-xl text-xs transition">
                            Broadcast to Treehole Array
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {/* DISPLAY GRID MATRIX */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {treeholePosts
                      .sort((a, b) => b.votes - a.votes) 
                      .map(post => {
                        const hasVotedTh = post.votedUsers?.includes(currentUser);
                        return (
                          <div key={post.id} onClick={() => setSelectedTreePost(post)} className="bg-gradient-to-br from-[#0f1424] to-[#140b21] border border-purple-500/10 p-4 rounded-xl shadow-md flex flex-col justify-between hover:border-purple-500/40 cursor-pointer transition space-y-2">
                            <div>
                              <div className="flex justify-between items-center text-[10px] font-mono text-purple-400">
                                <span>🌳 {post.id}</span>
                                <div className="flex gap-2">
                                  <span>{post.time}</span>
                                  {/* ADMIN TREEHOLE CONTROLS */}
                                  {role === 'admin' && (
                                    <div className="flex gap-1.5" onClick={(e) => e.stopPropagation()}>
                                      <button onClick={(e) => startEditingTreePost(post, e)} className="text-indigo-400 hover:text-indigo-300"><Edit2 className="w-3 h-3" /></button>
                                      <button onClick={(e) => handleDeleteTreePost(post.id, e)} className="text-rose-400 hover:text-rose-300"><Trash2 className="w-3 h-3" /></button>
                                    </div>
                                  )}
                                </div>
                              </div>
                              <h4 className="text-xs font-bold text-slate-200 mt-1">{post.title}</h4>
                              <p className="text-xs text-slate-400 line-clamp-3">{post.content}</p>
                            </div>
                            
                            <div className="pt-2 border-t border-purple-900/40 flex justify-between items-center text-[11px]">
                              <span className="text-slate-500 font-mono">Comments: {(post.comments || []).length}</span>
                              
                              {/* GUEST MODE LOCK */}
                              {!isGuest && (
                                <button 
                                  onClick={(e) => handleTreeholeVoteToggle(post.id, e)}
                                  className={`px-2.5 py-0.5 rounded font-mono text-[10px] flex items-center gap-1 transition ${hasVotedTh ? 'bg-purple-600 text-white' : 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20'}`}
                                >
                                  <ThumbsUp className="w-3 h-3" /> {hasVotedTh ? 'Voted' : 'Vote'} ({post.votes})
                                </button>
                              )}
                            </div>
                          </div>
                        );
                    })}
                  </div>
                </div>
              )}

            </div>
          )}

        </main>
      </div>

      {/* TICKET MODAL DETAIL SCREEN */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f1424] border border-slate-800 max-w-lg w-full rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 bg-[#141b30] border-b border-slate-800 flex justify-between items-center">
              <span className="text-xs font-mono text-indigo-400 font-bold">{selectedTicket.id} - Case Node Stream</span>
              <button onClick={() => setSelectedTicket(null)} className="p-1 bg-slate-800 text-slate-400 rounded-md hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <h3 className="text-sm font-bold text-white mb-1">{selectedTicket.title}</h3>
                <div className="text-[10px] text-slate-500 mb-2 font-mono">Visibility Status: {selectedTicket.isPublic ? "🌐 Public View" : "🔒 Private Secure Vault"}</div>
                <p className="text-xs bg-slate-900 border border-slate-800 p-3 rounded-lg text-slate-300 leading-relaxed">{selectedTicket.description}</p>
              </div>

              {/* COMMENTS LOG SECTION */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wider block">Responses</span>
                <div className="space-y-1.5 max-h-[150px] overflow-y-auto">
                  {(selectedTicket.comments || []).length === 0 ? (
                    <p className="text-[11px] text-slate-600 italic">No feedback strings committed to this data node stack.</p>
                  ) : (
                    selectedTicket.comments.map(c => (
                      <div key={c.id} className="p-2 bg-slate-900 border border-slate-800/40 rounded-lg text-[11px]">
                        <div className="flex justify-between text-[10px] text-indigo-400 font-mono mb-0.5"><span>@{c.user}</span><span>{c.time}</span></div>
                        <p className="text-slate-300">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* GUEST MODE LOCK: Hide comment form if Guest */}
                {!isGuest ? (
                  <form onSubmit={handleAddComment} className="flex gap-2 pt-2">
                    <input type="text" placeholder="Add commentary block..." value={commentInput} onChange={(e) => setCommentInput(e.target.value)} className="flex-1 bg-[#141b30] border border-slate-800 text-xs rounded-xl px-3 py-1.5 outline-none text-white focus:border-indigo-500" required />
                    <button type="submit" className="bg-indigo-600 p-1.5 rounded-lg text-white"><Send className="w-3.5 h-3.5" /></button>
                  </form>
                ) : (
                  <p className="text-[10px] text-slate-500 italic text-center pt-2 border-t border-slate-800/40">🔒 Authenticate to unlock communication arrays.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TREEHOLE SPECIFIC MODAL INTERFACE VIEW */}
      {selectedTreePost && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f1424] border border-purple-900/40 max-w-lg w-full rounded-2xl overflow-hidden shadow-2xl flex flex-col">
            <div className="p-4 bg-[#140b21] border-b border-purple-950/60 flex justify-between items-center">
              <span className="text-xs font-mono text-purple-400 font-bold">{selectedTreePost.id} - Safe-Space Node Entry</span>
              <button onClick={() => setSelectedTreePost(null)} className="p-1 bg-slate-800 text-slate-400 rounded-md hover:text-white"><X className="w-4 h-4" /></button>
            </div>
            <div className="p-6 space-y-4 max-h-[70vh] overflow-y-auto">
              <div>
                <h3 className="text-sm font-bold text-slate-200">{selectedTreePost.title}</h3>
                <p className="text-xs bg-purple-950/10 border border-purple-900/30 p-3 rounded-lg text-slate-300 mt-2">{selectedTreePost.content}</p>
              </div>

              {/* TREE COMMENTS FEED */}
              <div className="space-y-2 pt-2 border-t border-purple-900/20">
                <span className="text-[10px] font-bold font-mono text-purple-400 block uppercase">Anonymous Response Stream</span>
                <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                  {(selectedTreePost.comments || []).length === 0 ? (
                    <p className="text-[11px] text-slate-600 italic">No notes floating here yet.</p>
                  ) : (
                    selectedTreePost.comments.map(c => (
                      <div key={c.id} className="p-2 bg-purple-950/20 border border-purple-900/20 rounded-lg text-[11px]">
                        <p className="text-slate-300">{c.text}</p>
                      </div>
                    ))
                  )}
                </div>

                {/* GUEST MODE LOCK */}
                {!isGuest ? (
                  <form onSubmit={handleAddTreeComment} className="flex gap-2 pt-1">
                    <input type="text" placeholder="Add anonymous response note..." value={treeCommentInput} onChange={(e) => setTreeCommentInput(e.target.value)} className="flex-1 bg-[#141b30] border border-slate-800 text-xs rounded-xl px-3 py-1.5 outline-none text-white focus:border-purple-500" required />
                    <button type="submit" className="bg-purple-600 p-1.5 rounded-lg text-white"><Send className="w-3.5 h-3.5" /></button>
                  </form>
                ) : (
                  <p className="text-[10px] text-slate-500 italic text-center pt-2">🔒 Authenticate to unlock response stream capabilities.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* EDITING TICKET DIALOG */}
      {editingTicket && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={saveTicketEdits} className="bg-[#0f1424] border border-slate-800 max-w-md w-full rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2"><Edit2 className="w-4 h-4 text-purple-400" /> Adjust Core Ticket Metadata Matrix</h3>
            
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Heading</label>
              <input type="text" value={editTitle} onChange={(e) => setEditTitle(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none" required />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Priority</label>
                <select value={editOriginalPriority => editPriority} onChange={(e) => setEditPriority(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-2 py-2 text-xs text-white">
                  <option value="Low">Low</option>
                  <option value="Medium">Medium</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-mono text-slate-400 mb-1">Visibility Matrix</label>
                <select value={editIsPublic ? "true" : "false"} onChange={(e) => setEditIsPublic(e.target.value === "true")} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-2 py-2 text-xs text-white">
                  <option value="true">Public</option>
                  <option value="false">Private</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Category Channel</label>
              <select value={editCategory} onChange={(e) => setEditCategory(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-2 py-2 text-xs text-white">
                <option value="Network & Connectivity">Network & Connectivity</option>
                <option value="Facility & Infrastructure">Facility & Infrastructure</option>
                <option value="Others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Detailed Log Summary</label>
              <textarea rows="3" value={editDesc} onChange={(e) => setEditDesc(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white resize-none" required />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setEditingTicket(null)} className="px-3 py-1.5 bg-slate-800 rounded-xl text-xs text-slate-400">Cancel</button>
              <button type="submit" className="px-4 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-bold">Apply Variable Edits</button>
            </div>
          </form>
        </div>
      )}

      {/* NEW: EDITING TREEHOLE DIALOG (FOR ADMIN) */}
      {editingTreePost && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <form onSubmit={saveTreePostEdits} className="bg-[#0f1424] border border-purple-500/30 max-w-md w-full rounded-2xl p-6 space-y-4 shadow-2xl">
            <h3 className="text-sm font-bold font-mono text-white flex items-center gap-2"><Edit2 className="w-4 h-4 text-purple-400" /> Admin Treehole Content Revision</h3>
            
            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Title</label>
              <input type="text" value={editTreeTitle} onChange={(e) => setEditTreeTitle(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none" required />
            </div>

            <div>
              <label className="block text-[11px] font-mono text-slate-400 mb-1">Content Text</label>
              <textarea rows="4" value={editTreeContent} onChange={(e) => setEditTreeContent(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white resize-none" required />
            </div>

            <div className="flex justify-end gap-2 pt-1">
              <button type="button" onClick={() => setEditingTreePost(null)} className="px-3 py-1.5 bg-slate-800 rounded-xl text-xs text-slate-400">Cancel</button>
              <button type="submit" className="px-4 py-1.5 bg-purple-600 text-white rounded-xl text-xs font-bold">Save Revision</button>
            </div>
          </form>
        </div>
      )}

      {/* AI REDIRECT POPUP */}
      {showTreeholeModal && interceptedPayload && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#111625] border-2 border-purple-500/40 max-w-md w-full rounded-2xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-purple-400 border-b border-purple-900/50 pb-3">
              <Brain className="w-6 h-6 text-purple-500 animate-pulse" />
              <div>
                <h3 className="text-sm font-bold text-white">AI Routing Engine Advisory</h3>
                <span className="text-[10px] text-purple-400 font-mono">Sentiment Analysis Parser</span>
              </div>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">🤖 <strong>Notice:</strong> High emotional load detected without physical asset telemetry indicators. We advise shifting this block securely to the anonymous **Campus Treehole Safe-Space**.</p>
            <div className="grid grid-cols-2 gap-3 pt-2">
              <button onClick={() => commitTicketToLedger(newCategory, false)} className="bg-slate-800 hover:bg-slate-700 text-[11px] py-2 rounded-xl text-slate-400">Force To Ops Queue</button>
              <button onClick={() => commitTicketToLedger("Campus Treehole 🌳", true)} className="bg-purple-600 hover:bg-purple-500 text-[11px] py-2 rounded-xl text-white font-bold">Redirect to Treehole 🌳</button>
            </div>
          </div>
        </div>
      )}

      {/* CLEAN AUTH DIALOG WALL */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#0f1424] border border-slate-800 max-sm w-full rounded-2xl p-6 space-y-4 relative">
            <button onClick={() => setShowAuthModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
            
            <div className="text-center">
              <h3 className="text-sm font-bold text-white font-mono">Authentication Access Gateway</h3>
              <p className="text-[10px] text-slate-500 font-mono mt-1">Please enter credentials to toggle session environment.</p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-3">
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Username Signature</label>
                <input type="text" value={usernameInput} onChange={(e) => setUsernameInput(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500" required />
              </div>
              <div>
                <label className="block text-[10px] font-mono text-slate-400 mb-1">Security Key Password</label>
                <input type="password" value={passwordInput} onChange={(e) => setPasswordInput(e.target.value)} className="w-full bg-[#141b30] border border-slate-800 rounded-xl px-3 py-2 text-xs text-white outline-none focus:border-indigo-500" required />
              </div>
              
              <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-2 rounded-xl text-xs font-bold font-mono tracking-wider transition uppercase">
                {authMode === 'login' ? 'Execute Session Link' : 'Register Account'}
              </button>
            </form>

            <div className="pt-2 border-t border-slate-800/80 text-center text-[11px] font-mono">
              {authMode === 'login' ? (
                <span className="text-slate-500">New node? <button onClick={() => setAuthMode('register')} className="text-indigo-400 underline hover:text-indigo-300">Create Account</button></span>
              ) : (
                <span className="text-slate-500">Registered? <button onClick={() => setAuthMode('login')} className="text-indigo-400 underline hover:text-indigo-300">Return to Log In</button></span>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}