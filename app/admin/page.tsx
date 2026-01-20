'use client';

import { useState, useEffect } from 'react';
import { useAuthGuard } from '@/lib/useAuthGuard';
import { useAuth } from '@/components/layout/AuthProvider';
import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import MarkdownInput from '@/components/ui/MarkdownInput';
import MarkdownRenderer from '@/components/ui/MarkdownRenderer';
import { createCourse, deleteCourse, getAllCourses, updateCourse } from '@/services/admin.service';
import { forceUpdateAllUsers } from '@/services/users.service';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { db } from '@/lib/firebase';
import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  doc,
  getDoc,
  setDoc,
  query,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import {
  Plus,
  Trash2,
  ExternalLink,
  FileText,
  HelpCircle,
  Edit,
  X,
  Clock,
  Megaphone,
  Calendar,
  Users,
  Video,
  Link as LinkIcon,
  Github,
  Terminal,
  MessageCircle,
  Search,
  Shield,
  Ban,
  Gift,
  TrendingUp,
  UserCheck,
  UserX,
  Crown,
  Star,
  Activity,
  ShieldCheck,
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Flag,
  LayoutList,
  Zap,
  Upload,
  Trophy as TrophyIcon,
  Timer,
  Pencil,
  UserPlus,
  Power,
  Sparkles,
  Rocket,
  Sword,
  Send,
  Mail,
} from 'lucide-react';
import {
  getAllUsers,
  updateUserRole,
  banUser,
  unbanUser,
  deleteUser,
  giveUserXP,
  removeUserXP,
  getUserStatistics,
  type User,
} from '@/services/users.service';
import {
  getHackathonConfig,
  updateHackathonConfig,
  getTimelineEvents,
  updateTimelineEvents,
  type HackathonConfig,
  type TimelineEvent,
} from '@/services/hackathon.service';
// ✅ IMPORTED NEW SERVICE FOR BOOKINGS
import {
  getAllBookings,
  updateBookingStatus,
  type Booking,
  type BookingType,
} from '@/services/booking.service';

// 🔒 SECURITY
const ADMIN_EMAILS = ['krishgupta0072@gmail.com', 'sahilmishra03032005@gmail.com'];

// --- TYPES ---
type Resource = { title: string; type: string; link: string; desc: string };
type FAQ = { question: string; answer: string };
type ToastType = { message: string; type: 'success' | 'error'; id: number };

// Leaderboard Type Definition
interface LeaderboardTeam {
  rank: number;
  teamName: string;
  members: string;
  score: number;
  projectLink?: string;
}

// Community Types
interface ProjectSpotlight {
  title: string;
  description: string;
  demoLink: string;
  sourceLink: string;
}

interface NewCourse {
  title: string;
  level: string;
  type: 'ai' | 'design' | 'web';
}

interface CommunityConfig {
  isActive: boolean;
  spotlight: ProjectSpotlight;
  courses: NewCourse[];
}

export default function AdminDashboard() {
  const auth = useAuth();
  const user = useAuthGuard();
  const router = useRouter();

  // --- UI STATE ---
  const [toasts, setToasts] = useState<ToastType[]>([]);
  const [confirmModal, setConfirmModal] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    actionLabel: string;
    isDestructive?: boolean;
    onConfirm: () => Promise<void>;
  } | null>(null);

  // --- TABS STATE ---
  // ✅ Added 'plus' and 'subscription' to activeTab type
  const [activeTab, setActiveTab] = useState<
    'courses' | 'users' | 'hackathon' | 'community' | 'plus' | 'visibility' | 'subscription'
  >('courses');

  // --- HACKATHON SUB-TABS STATE ---
  const [activeHackathonTab, setActiveHackathonTab] = useState<
    'timeline' | 'join' | 'submit' | 'leaderboard' | 'current'
  >('current');

  // --- COMMUNITY SUB-TABS STATE ---
  const [activeCommunityTab, setActiveCommunityTab] = useState<
    'spotlight' | 'new_courses' | 'announcements' | 'events'
  >('spotlight');

  // --- COURSES STATE ---
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Course Form State
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [startDate, setStartDate] = useState('');
  const [duration, setDuration] = useState('');
  const [language, setLanguage] = useState('Hinglish');
  const [thumbnailUrl, setThumbnailUrl] = useState('/course-placeholder.jpeg');
  const [videoUrl, setVideoUrl] = useState('');
  const [prereqsInput, setPrereqsInput] = useState('');
  const [outcomes, setOutcomes] = useState<string[]>([]);
  const [currOutcome, setCurrOutcome] = useState('');
  const [resources, setResources] = useState<Resource[]>([]);
  const [resForm, setResForm] = useState<Resource>({
    title: '',
    type: 'github',
    link: '',
    desc: '',
  });
  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [faqForm, setFaqForm] = useState<FAQ>({ question: '', answer: '' });
  const [editingCourse, setEditingCourse] = useState<any>(null);

  // --- ANNOUNCEMENTS STATE ---
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [annForm, setAnnForm] = useState({
    title: '',
    message: '',
    type: 'info',
    link: '',
    linkLabel: '',
    date: '',
  });
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // --- EVENTS STATE ---
  const [events, setEvents] = useState<any[]>([]);
  const [eventForm, setEventForm] = useState({
    title: '',
    host: '',
    time: '',
    type: 'live_class',
    link: '',
  });

  // --- USERS STATE ---
  const [users, setUsers] = useState<User[]>([]);
  const [filteredUsers, setFilteredUsers] = useState<User[]>([]);
  const [usersLoading, setUsersLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [statistics, setStatistics] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 7;

  // --- XP MODAL STATE ---
  const [showXPModal, setShowXPModal] = useState(false);
  const [xpAmount, setXpAmount] = useState('');
  const [xpReason, setXpReason] = useState('');
  const [xpAction, setXpAction] = useState<'give' | 'remove'>('give');

  // --- HACKATHON STATE ---
  const [hackathonConfig, setHackathonConfig] = useState<HackathonConfig | null>(null);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [leaderboardTeams, setLeaderboardTeams] = useState<LeaderboardTeam[]>([]);
  const [resultsLive, setResultsLive] = useState(false);

  // Timeline Edit State
  const [timelineForm, setTimelineForm] = useState<TimelineEvent>({
    title: '',
    date: '',
    desc: '',
    status: 'upcoming',
  });
  const [editingTimelineIndex, setEditingTimelineIndex] = useState<number | null>(null);

  // Leaderboard Edit State
  const [leaderboardForm, setLeaderboardForm] = useState<LeaderboardTeam>({
    rank: 0,
    teamName: '',
    members: '',
    score: 0,
    projectLink: '',
  });

  // Community State
  const [communityConfig, setCommunityConfig] = useState<CommunityConfig | null>(null);
  const [courseForm, setCourseForm] = useState<NewCourse>({ title: '', level: '', type: 'web' });

  // --- PAGE VISIBILITY STATE ---
  const [pageVisibility, setPageVisibility] = useState({
    community: true,
    bpl: true,
  });

  // --- BABUA PLUS STATE (NEW) ---
  const [activePlusTab, setActivePlusTab] = useState<BookingType>('mock-interview');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [meetingLinkInput, setMeetingLinkInput] = useState<string>('');
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(null);

  // --- SUBSCRIPTION MANAGER STATE ---
  const [subscriptionEvents, setSubscriptionEvents] = useState<any[]>([]);
  const [subscriptionForm, setSubscriptionForm] = useState({
    title: '',
    description: '',
    type: 'meeting', // 'meeting' or 'live'
    date: '',
    time: '',
    meetingLink: '',
    isPlusOnly: true,
    status: 'upcoming',
  });
  const [editingSubscriptionId, setEditingSubscriptionId] = useState<string | null>(null);

  // --- HELPERS ---
  const showToast = (message: string, type: 'success' | 'error') => {
    const id = Date.now();
    setToasts(prev => [...prev, { message, type, id }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'github':
        return <Github className="w-3 h-3" />;
      case 'notes':
        return <FileText className="w-3 h-3" />;
      case 'coding':
        return <Terminal className="w-3 h-3" />;
      case 'discord':
        return <MessageCircle className="w-3 h-3" />;
      default:
        return <LinkIcon className="w-3 h-3" />;
    }
  };

  // --- FETCH DATA ---
  const fetchAllData = async () => {
    try {
      const [
        coursesRes,
        annSnap,
        eventSnap,
        usersData,
        userStats,
        hackConfig,
        timeline,
        lbSnap,
        communitySnap,
        visibilitySnap,
        bookingsRes, // ✅ Added Fetch
        subscriptionSnap, // ✅ Added Subscription Events Fetch
      ] = await Promise.all([
        getAllCourses(),
        getDocs(query(collection(db, 'announcements'), orderBy('timestamp', 'desc'))),
        getDocs(query(collection(db, 'events'), orderBy('timestamp', 'desc'))),
        getAllUsers(),
        getUserStatistics(),
        getHackathonConfig(),
        getTimelineEvents(),
        getDoc(doc(db, 'hackathon', 'results')),
        getDoc(doc(db, 'community', 'metadata')),
        getDoc(doc(db, 'pageVisibility', 'settings')),
        getAllBookings(), // ✅ Fetch bookings
        getDocs(query(collection(db, 'subscriptionEvents'), orderBy('timestamp', 'desc'))), // ✅ Fetch subscription events
      ]);

      setCourses(coursesRes);
      setAnnouncements(annSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setEvents(eventSnap.docs.map(d => ({ id: d.id, ...d.data() })));
      setUsers(usersData);
      setFilteredUsers(usersData);
      setStatistics(userStats);
      setHackathonConfig(hackConfig);
      setTimelineEvents(timeline);
      if (lbSnap.exists()) setLeaderboardTeams(lbSnap.data().teams || []);

      // Set Bookings
      setBookings(bookingsRes);

      // Set Subscription Events
      setSubscriptionEvents(subscriptionSnap.docs.map(d => ({ id: d.id, ...d.data() })));

      // Community Data
      if (communitySnap.exists()) {
        setCommunityConfig(communitySnap.data() as CommunityConfig);
      } else {
        const defaultComm: CommunityConfig = {
          isActive: true,
          spotlight: {
            title: 'Babua LMS Dashboard',
            description: 'A clean, scalable LMS built with Next.js.',
            demoLink: '',
            sourceLink: '',
          },
          courses: [],
        };
        await setDoc(doc(db, 'community', 'metadata'), defaultComm);
        setCommunityConfig(defaultComm);
      }

      // Page Visibility Data
      if (visibilitySnap.exists()) {
        setPageVisibility(visibilitySnap.data() as typeof pageVisibility);
      } else {
        const defaultVisibility = {
          community: true,
          bpl: true,
        };
        await setDoc(doc(db, 'pageVisibility', 'settings'), defaultVisibility);
        setPageVisibility(defaultVisibility);
      }

      setLoading(false);
      setUsersLoading(false);
    } catch (e) {
      console.error(e);
    }
  };

  // --- NEW HANDLER: Send Meeting Link ---
  const handleSendMeetingLink = async (booking: Booking) => {
    if (!meetingLinkInput) {
      return showToast('Enter meeting link', 'error');
    }

    try {
      await updateBookingStatus(booking.id!, {
        meetingLink: meetingLinkInput,
        status: 'confirmed',
      });

      await fetch('/api/send-meeting-email', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: booking.userEmail,
          userName: booking.userName,
          serviceName: booking.serviceName,
          meetingLink: meetingLinkInput,
          bookingDate: booking.bookingDate,
          bookingTime: booking.bookingTime,
        }),
      });

      showToast('Meeting confirmed & email sent', 'success');

      setMeetingLinkInput('');
      fetchAllData();
    } catch {
      showToast('Failed to send email', 'error');
    }
  };

  // --- SUBSCRIPTION MANAGER HANDLERS ---
  const handleSubscriptionEventSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subscriptionForm.title || !subscriptionForm.date || !subscriptionForm.time) {
      showToast('Title, date and time are required', 'error');
      return;
    }
    setIsSubmitting(true);
    try {
      const eventData = {
        ...subscriptionForm,
        timestamp: serverTimestamp(),
        createdAt: new Date().toISOString(),
      };

      if (editingSubscriptionId) {
        await updateDoc(doc(db, 'subscriptionEvents', editingSubscriptionId), eventData);
        showToast('Event updated successfully', 'success');
        setEditingSubscriptionId(null);
      } else {
        await addDoc(collection(db, 'subscriptionEvents'), eventData);
        showToast('Event created successfully', 'success');
      }

      setSubscriptionForm({
        title: '',
        description: '',
        type: 'meeting',
        date: '',
        time: '',
        meetingLink: '',
        isPlusOnly: true,
        status: 'upcoming',
      });
      fetchAllData();
    } catch (error) {
      showToast('Failed to save event', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubscriptionEvent = (event: any) => {
    setSubscriptionForm({
      title: event.title || '',
      description: event.description || '',
      type: event.type || 'meeting',
      date: event.date || '',
      time: event.time || '',
      meetingLink: event.meetingLink || '',
      isPlusOnly: event.isPlusOnly !== false,
      status: event.status || 'upcoming',
    });
    setEditingSubscriptionId(event.id);
  };

  const handleDeleteSubscriptionEvent = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Event',
      message: 'Are you sure you want to delete this event?',
      actionLabel: 'Delete',
      isDestructive: true,
      onConfirm: async () => {
        await deleteDoc(doc(db, 'subscriptionEvents', id));
        fetchAllData();
        showToast('Event deleted successfully', 'success');
        setConfirmModal(null);
      },
    });
  };

  const handleCancelSubscriptionEdit = () => {
    setEditingSubscriptionId(null);
    setSubscriptionForm({
      title: '',
      description: '',
      type: 'meeting',
      date: '',
      time: '',
      meetingLink: '',
      isPlusOnly: true,
      status: 'upcoming',
    });
  };
  const handleSendCustomEmail = (booking: Booking) => {
    const subject = encodeURIComponent(`Review Feedback: ${booking.serviceName}`);
    const body = encodeURIComponent(
      `Hi ${booking.userName},\n\nThank you for booking a ${booking.serviceName} with us.\n\nWe have reviewed your submission:\n\n${booking.details.resumeLink ? `Resume: ${booking.details.resumeLink}` : ''}\n${booking.details.projectLink ? `\nProject: ${booking.details.projectLink}` : ''}\n${booking.details.linkedinProfile ? `\nLinkedIn: ${booking.details.linkedinProfile}` : ''}\n${booking.details.notes ? `\nNotes: ${booking.details.notes}` : ''}\n\n[Add your feedback here]\n\nBest regards,\nCTO Bhaiya Team`
    );

    window.open(`mailto:${booking.userEmail}?subject=${subject}&body=${body}`);
    showToast('Email client opened', 'success');
  };

  const handleConfirmJobApply = async (booking: Booking) => {
    if (!meetingLinkInput) {
      return showToast('Meeting link required', 'error');
    }

    try {
      // 1️⃣ Update Firestore (THIS FIXES PENDING ISSUE)
      await updateBookingStatus(booking.id!, {
        status: 'confirmed',
        meetingLink: meetingLinkInput,
      });

      // 2️⃣ Open Gmail with meeting link
      const subject = encodeURIComponent(`Job Discussion Scheduled – ${booking.serviceName}`);

      const body = encodeURIComponent(
        `Hi ${booking.userName},

Your job application discussion has been scheduled.

Date: ${booking.bookingDate}
Time: ${booking.bookingTime}

Meeting Link:
${meetingLinkInput}

Please join on time.

Babua Plus Team`
      );

      window.open(
        `https://mail.google.com/mail/?view=cm&to=${booking.userEmail}&su=${subject}&body=${body}`,
        '_blank'
      );

      showToast('Job apply confirmed', 'success');
      setMeetingLinkInput('');
      fetchAllData();
    } catch (error) {
      console.error(error);
      showToast('Failed to confirm job apply', 'error');
    }
  };

  const handleConfirmReview = async (booking: Booking) => {
    try {
      // 1️⃣ Update Firestore status
      await updateBookingStatus(booking.id!, {
        status: 'confirmed',
      });

      // 2️⃣ Open Gmail (optional, your current behavior)
      const subject = encodeURIComponent(`${booking.serviceName} Review Confirmed`);

      const body = encodeURIComponent(
        `Hi ${booking.userName},

Your ${booking.serviceName} has been reviewed.

We will share feedback shortly.

Thanks,
Babua Plus Team`
      );

      window.open(
        `https://mail.google.com/mail/?view=cm&to=${booking.userEmail}&su=${subject}&body=${body}`,
        '_blank'
      );

      showToast('Review confirmed', 'success');
      fetchAllData();
    } catch (error) {
      console.error(error);
      showToast('Failed to confirm review', 'error');
    }
  };

  // --- NEW HANDLER: Approve Weekly Guidance Subscription ---
  const handleApproveSubscription = async (booking: Booking) => {
    try {
      // Update booking status to confirmed
      await updateBookingStatus(booking.id!, {
        status: 'confirmed',
      });

      // Send confirmation email
      const subject = encodeURIComponent(`Subscription Approved: ${booking.serviceName}`);
      const body = encodeURIComponent(
        `Hi ${booking.userName},\n\nGreat news! Your subscription for ${booking.serviceName} has been approved.\n\nYou now have access to weekly guidance sessions and support.\n\nWe'll be in touch soon with scheduling details.\n\nBest regards,\nCTO Bhaiya Team`
      );

      window.open(`mailto:${booking.userEmail}?subject=${subject}&body=${body}`);

      showToast('Subscription approved & Email sent', 'success');
      fetchAllData();
    } catch (e) {
      showToast('Error approving subscription', 'error');
    }
  };

  // --- HACKATHON HANDLERS ---
  const handleHackathonConfigUpdate = async (updates: Partial<HackathonConfig>) => {
    try {
      await updateHackathonConfig(updates);
      setHackathonConfig(prev => (prev ? { ...prev, ...updates } : null));
      showToast('Settings updated successfully', 'success');
    } catch (error) {
      console.error('Failed to update hackathon config:', error);
      showToast('Failed to update settings', 'error');
    }
  };

  const handleToggleResultsLive = async () => {
    try {
      const newResultsLive = !resultsLive;
      const docRef = doc(db, 'hackathon', 'results');
      await setDoc(docRef, { resultsLive: newResultsLive }, { merge: true });
      setResultsLive(newResultsLive);
      showToast(`Results ${newResultsLive ? 'published' : 'hidden'} successfully`, 'success');
    } catch (error) {
      console.error('Failed to toggle results visibility:', error);
      showToast('Failed to update results visibility', 'error');
    }
  };

  // --- TIMELINE HANDLERS ---
  const handleTimelineSave = async () => {
    if (!timelineForm.title || !timelineForm.date) {
      showToast('Title and Date are required', 'error');
      return;
    }

    try {
      const newEvents = [...timelineEvents];

      if (editingTimelineIndex !== null) {
        newEvents[editingTimelineIndex] = timelineForm;
      } else {
        newEvents.push(timelineForm);
      }
      // Sort by date automatically
      newEvents.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
      await updateTimelineEvents(newEvents);
      setTimelineEvents(newEvents);
      setTimelineForm({ title: '', date: '', desc: '', status: 'upcoming' });
      setEditingTimelineIndex(null);
      showToast(editingTimelineIndex !== null ? 'Event updated' : 'Event added', 'success');
    } catch (error) {
      showToast('Failed to save event', 'error');
    }
  };

  const handleEditTimelineEvent = (event: TimelineEvent, index: number) => {
    setTimelineForm(event);
    setEditingTimelineIndex(index);
    document
      .getElementById('timeline-form-card')
      ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const handleCancelTimelineEdit = () => {
    setTimelineForm({ title: '', date: '', desc: '', status: 'upcoming' });
    setEditingTimelineIndex(null);
  };

  const handleDeleteTimelineEvent = async (indexToDelete: number) => {
    if (!confirm('Are you sure you want to delete this event?')) return;
    try {
      const newEvents = timelineEvents.filter((_, index) => index !== indexToDelete);
      await updateTimelineEvents(newEvents);
      setTimelineEvents(newEvents);
      if (editingTimelineIndex === indexToDelete) handleCancelTimelineEdit();
      showToast('Event removed', 'success');
    } catch (error) {
      showToast('Failed to remove event', 'error');
    }
  };

  // --- LEADERBOARD HANDLERS ---
  const handleSaveLeaderboardTeam = async () => {
    if (!leaderboardForm.teamName || leaderboardForm.rank <= 0) {
      showToast('Team Name and Rank are required', 'error');
      return;
    }

    try {
      const newTeams = [...leaderboardTeams, leaderboardForm];
      // Sort by rank
      newTeams.sort((a, b) => a.rank - b.rank);

      const docRef = doc(db, 'hackathon', 'results');
      await setDoc(docRef, { teams: newTeams }, { merge: true });

      setLeaderboardTeams(newTeams);
      setLeaderboardForm({ rank: 0, teamName: '', members: '', score: 0, projectLink: '' });
      showToast('Team added to leaderboard', 'success');
    } catch (error) {
      showToast('Failed to save team', 'error');
    }
  };

  const handleDeleteLeaderboardTeam = async (index: number) => {
    if (!confirm('Remove team?')) return;
    try {
      const newTeams = leaderboardTeams.filter((_, i) => i !== index);
      const docRef = doc(db, 'hackathon', 'results');
      await setDoc(docRef, { teams: newTeams }, { merge: true });
      setLeaderboardTeams(newTeams);
      showToast('Team removed', 'success');
    } catch (error) {
      showToast('Failed to remove team', 'error');
    }
  };

  // Community Handlers
  const updateCommunityMetadata = async (newData: Partial<CommunityConfig>) => {
    try {
      const updatedConfig = { ...communityConfig, ...newData } as CommunityConfig;
      await setDoc(doc(db, 'community', 'metadata'), updatedConfig);
      setCommunityConfig(updatedConfig);
      showToast('Community updated', 'success');
    } catch (error) {
      showToast('Failed to update', 'error');
    }
  };

  const handleAddCourse = async () => {
    if (!courseForm.title) return;
    const newCourses = [...(communityConfig?.courses || []), courseForm];
    await updateCommunityMetadata({ courses: newCourses });
    setCourseForm({ title: '', level: '', type: 'web' });
  };

  const handleDeleteCourse = async (index: number) => {
    const newCourses = communityConfig?.courses.filter((_, i) => i !== index);
    await updateCommunityMetadata({ courses: newCourses });
  };

  // --- PAGE VISIBILITY HANDLERS ---
  const handlePageVisibilityToggle = async (page: keyof typeof pageVisibility) => {
    try {
      const newVisibility = { ...pageVisibility, [page]: !pageVisibility[page] };
      await setDoc(doc(db, 'pageVisibility', 'settings'), newVisibility);
      setPageVisibility(newVisibility);
      showToast(
        `${page.charAt(0).toUpperCase() + page.slice(1)} ${newVisibility[page] ? 'activated' : 'set to coming soon'}`,
        'success'
      );
    } catch (error) {
      showToast('Failed to update page visibility', 'error');
    }
  };

  useEffect(() => {
    fetchAllData();
  }, []);

  // --- COURSE / USER / EVENT HANDLERS ---
  const addOutcome = () => {
    if (currOutcome.trim()) {
      setOutcomes([...outcomes, currOutcome]);
      setCurrOutcome('');
    }
  };
  const addResource = () => {
    if (resForm.title && resForm.link) {
      setResources([...resources, resForm]);
      setResForm({ title: '', type: 'github', link: '', desc: '' });
    }
  };
  const addFaq = () => {
    if (faqForm.question && faqForm.answer) {
      setFaqs([...faqs, faqForm]);
      setFaqForm({ question: '', answer: '' });
    }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !startDate) return showToast('Title and Date required', 'error');
    setIsSubmitting(true);
    const start = new Date(startDate);
    const status = start > new Date() ? 'Coming Soon' : 'Active';
    const prerequisitesArray = prereqsInput
      .split('\n')
      .map(l => l.trim())
      .filter(l => l.length > 0);
    await createCourse({
      title: newTitle,
      description: newDesc,
      difficulty: 'Beginner',
      startDate,
      duration,
      status,
      isPublished: false,
      language,
      thumbnailUrl,
      launchVideoUrl: videoUrl,
      prerequisites: prerequisitesArray,
      learningOutcomes: outcomes,
      resources,
      faq: faqs,
    });
    setNewTitle('');
    setNewDesc('');
    setStartDate('');
    setDuration('');
    setPrereqsInput('');
    setOutcomes([]);
    setResources([]);
    setFaqs([]);
    setIsSubmitting(false);
    showToast('Course created successfully', 'success');
    fetchAllData();
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;
    const start = new Date(editingCourse.startDate);
    const status = start > new Date() ? 'Coming Soon' : 'Active';
    const prereqs = editingCourse.prerequisitesInput
      .split('\n')
      .map((l: string) => l.trim())
      .filter((l: string) => l.length > 0);
    await updateCourse(editingCourse.id, {
      title: editingCourse.title || '',
      description: editingCourse.description || '',
      startDate: editingCourse.startDate || '',
      duration: editingCourse.duration || '',
      status: status,
      language: editingCourse.language || 'Hinglish',
      thumbnailUrl: editingCourse.thumbnailUrl || '',
      launchVideoUrl: editingCourse.launchVideoUrl || '',
      prerequisites: prereqs,
      learningOutcomes: editingCourse.learningOutcomes || [],
      resources: editingCourse.resources || [],
      faq: editingCourse.faq || [],
    });
    setEditingCourse(null);
    showToast('Course updated successfully', 'success');
    fetchAllData();
  };

  const handleEditClick = (course: any) => {
    setEditingCourse({
      ...course,
      title: course.title || '',
      description: course.description || '',
      language: course.language || 'Hinglish',
      thumbnailUrl: course.thumbnailUrl || '',
      launchVideoUrl: course.launchVideoUrl || '',
      startDate: course.startDate || '',
      duration: course.duration || '',
      prerequisitesInput: (course.prerequisites || []).join('\n'),
      learningOutcomes: course.learningOutcomes || [],
      resources: course.resources || [],
      faq: course.faq || [],
    });
  };

  const handleAnnouncementSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!annForm.title || !annForm.message) return;
    setIsSubmitting(true);
    try {
      if (editingAnnId) {
        await updateDoc(doc(db, 'announcements', editingAnnId), {
          ...annForm,
          timestamp: annForm.date ? new Date(annForm.date) : serverTimestamp(),
        });
        setEditingAnnId(null);
        showToast('Announcement updated', 'success');
      } else {
        await addDoc(collection(db, 'announcements'), {
          ...annForm,
          timestamp: annForm.date ? new Date(annForm.date) : serverTimestamp(),
        });
        showToast('Announcement posted', 'success');
      }
      setAnnForm({ title: '', message: '', type: 'info', link: '', linkLabel: '', date: '' });
      fetchAllData();
    } catch (error) {
      showToast('Failed to post announcement', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };
  const handleEditAnnouncement = (ann: any) => {
    setAnnForm({
      title: ann.title || '',
      message: ann.message || '',
      type: ann.type || 'info',
      link: ann.link || '',
      linkLabel: ann.linkLabel || '',
      date: ann.timestamp
        ? ann.timestamp.toDate
          ? ann.timestamp.toDate().toISOString().split('T')[0]
          : new Date(ann.timestamp).toISOString().split('T')[0]
        : '',
    });
    setEditingAnnId(ann.id);
  };
  const handleDeleteAnnouncement = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Announcement',
      message: 'Are you sure?',
      actionLabel: 'Delete',
      isDestructive: true,
      onConfirm: async () => {
        await deleteDoc(doc(db, 'announcements', id));
        fetchAllData();
        showToast('Deleted', 'success');
        setConfirmModal(null);
      },
    });
  };
  const handleCancelAnnEdit = () => {
    setEditingAnnId(null);
    setAnnForm({ title: '', message: '', type: 'info', link: '', linkLabel: '', date: '' });
  };
  const handleCreateEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eventForm.title || !eventForm.time) return;
    setIsSubmitting(true);
    await addDoc(collection(db, 'events'), { ...eventForm, timestamp: serverTimestamp() });
    setEventForm({ title: '', host: '', time: '', type: 'live_class', link: '' });
    setIsSubmitting(false);
    showToast('Event scheduled', 'success');
    fetchAllData();
  };
  const handleDeleteEvent = async (id: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete Event',
      message: 'Are you sure?',
      actionLabel: 'Delete',
      isDestructive: true,
      onConfirm: async () => {
        await deleteDoc(doc(db, 'events', id));
        fetchAllData();
        showToast('Deleted', 'success');
        setConfirmModal(null);
      },
    });
  };
  const handleToggleRole = async (user: User) => {
    const newRole = user.role === 'admin' ? 'user' : 'admin';
    setConfirmModal({
      isOpen: true,
      title: 'Change Role?',
      message: `Promote/Demote ${user.displayName}?`,
      actionLabel: 'Confirm',
      isDestructive: false,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          await updateUserRole(user.uid, newRole);
          fetchAllData();
          showToast(`Role updated`, 'success');
          setConfirmModal(null);
        } catch (error) {
          showToast('Failed', 'error');
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };
  const handleBanToggle = async (user: User) => {
    if (user.banned) {
      setConfirmModal({
        isOpen: true,
        title: 'Unban User',
        message: 'Unban this user?',
        actionLabel: 'Unban',
        isDestructive: false,
        onConfirm: async () => {
          try {
            setIsSubmitting(true);
            await unbanUser(user.uid);
            fetchAllData();
            showToast('Unbanned', 'success');
            setConfirmModal(null);
          } catch (e) {
            showToast('Failed', 'error');
          } finally {
            setIsSubmitting(false);
          }
        },
      });
    } else {
      const reason = prompt('Ban reason:');
      if (!reason) return;
      try {
        setIsSubmitting(true);
        await banUser(user.uid, reason);
        fetchAllData();
        showToast('Banned', 'success');
      } catch (e) {
        showToast('Failed', 'error');
      } finally {
        setIsSubmitting(false);
      }
    }
  };
  const handleDeleteUser = async (userId: string) => {
    setConfirmModal({
      isOpen: true,
      title: 'Delete User',
      message: 'Permanently delete?',
      actionLabel: 'Delete',
      isDestructive: true,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          await deleteUser(userId);
          fetchAllData();
          showToast('Deleted', 'success');
          setConfirmModal(null);
        } catch (error) {
          showToast('Failed', 'error');
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };
  const handleXPAction = async () => {
    if (!selectedUser || !xpAmount) return;
    try {
      setIsSubmitting(true);
      if (xpAction === 'give') await giveUserXP(selectedUser.uid, Number(xpAmount));
      else await removeUserXP(selectedUser.uid, Number(xpAmount));
      fetchAllData();
      setShowXPModal(false);
      setXpAmount('');
      setXpReason('');
      showToast('XP Updated', 'success');
    } catch {
      showToast('Failed', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  // --- FORCE UPDATE HANDLER ---
  const handleForceUpdate = async () => {
    setConfirmModal({
      isOpen: true,
      title: 'Force Update All Users',
      message:
        'This will update all users with "Anonymous" display names to show their email addresses. This action cannot be undone. Continue?',
      actionLabel: 'Update Users',
      isDestructive: false,
      onConfirm: async () => {
        try {
          setIsSubmitting(true);
          const result = await forceUpdateAllUsers();
          fetchAllData(); // Refresh user data
          showToast(
            `Successfully updated ${result.updatedCount} users (${result.skippedCount} skipped, ${result.noEmailCount || 0} had no email)`,
            'success'
          );
          setConfirmModal(null);
        } catch (error) {
          console.error('Force update failed:', error);
          showToast('Update failed. Check console for details.', 'error');
        } finally {
          setIsSubmitting(false);
        }
      },
    });
  };

  // Filtering logic
  const [roleFilter, setRoleFilter] = useState<'all' | 'user' | 'admin'>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'banned'>('all');
  const getRoleBadge = (role: string) => {
    const styles: Record<string, string> = {
      admin: 'bg-red-500/10 text-red-500 border-red-500/20',
      user: 'bg-zinc-500/10 text-zinc-400 border-zinc-500/20',
    };
    return (
      <span
        className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider border ${styles[role] || styles.user}`}
      >
        {role === 'admin' ? <Crown className="w-3 h-3 mr-1" /> : <Users className="w-3 h-3 mr-1" />}{' '}
        {role}
      </span>
    );
  };

  useEffect(() => {
    let filtered = users;
    if (searchTerm)
      filtered = filtered.filter(
        u =>
          u.displayName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          u.email.toLowerCase().includes(searchTerm.toLowerCase())
      );
    if (roleFilter !== 'all') filtered = filtered.filter(u => u.role === roleFilter);
    if (statusFilter !== 'all')
      filtered = filtered.filter(u => (statusFilter === 'active' ? !u.banned : u.banned));
    setFilteredUsers(filtered);
    setCurrentPage(1);
  }, [users, searchTerm, roleFilter, statusFilter]);
  const indexOfLastItem = currentPage * ITEMS_PER_PAGE;
  const indexOfFirstItem = indexOfLastItem - ITEMS_PER_PAGE;
  const currentUsers = filteredUsers.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(filteredUsers.length / ITEMS_PER_PAGE);

  if (auth.loading)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500">
        Loading...
      </div>
    );
  if (user === undefined)
    return (
      <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500">
        Checking permissions...
      </div>
    );
  if (!user || !ADMIN_EMAILS.includes(user.email || ''))
    return (
      <AppShell>
        <Container className="pt-32 text-center">
          <div className="max-w-md mx-auto">
            <Shield className="w-16 h-16 text-red-500 mx-auto mb-6" />
            <h1 className="text-3xl font-bold text-red-500 mb-4">Access Denied</h1>
            <div className="bg-zinc-900 border border-zinc-700 rounded-lg p-6 mb-6">
              <p className="text-zinc-300 mb-2">
                {user ? (
                  <>
                    Logged in as: <span className="text-white font-mono">{user.email}</span>
                  </>
                ) : (
                  <>Not logged in</>
                )}
              </p>
              <p className="text-zinc-400 text-sm">
                This area is restricted to administrators only.
              </p>
            </div>
            <div className="flex gap-4 justify-center">
              <Link href="/">
                <Button
                  variant="primary"
                  className="bg-yellow-500 text-black hover:bg-yellow-400 shadow-lg shadow-yellow-500/20 ring-1 ring-yellow-400/20"
                >
                  Go Home
                </Button>
              </Link>
              {user && (
                <Link href="/auth/login">
                  <Button
                    variant="secondary"
                    className="border border-zinc-600 bg-zinc-800/50 text-white hover:bg-zinc-700 backdrop-blur-sm"
                  >
                    Switch Account
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </Container>
      </AppShell>
    );

  return (
    <AppShell>
      {/* --- TOASTS --- */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 pointer-events-none">
        {toasts.map(toast => (
          <div
            key={toast.id}
            className={`pointer-events-auto px-4 py-3 rounded-xl shadow-2xl border flex items-center gap-3 animate-in slide-in-from-right-full duration-300 ${toast.type === 'success' ? 'bg-zinc-900 border-green-500/20 text-green-400' : 'bg-zinc-900 border-red-500/20 text-red-400'}`}
          >
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-5 h-5" />
            ) : (
              <AlertCircle className="w-5 h-5" />
            )}
            <span className="text-sm font-bold">{toast.message}</span>
          </div>
        ))}
      </div>

      <Container className="pt-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-zinc-800 pb-6">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-zinc-400 text-sm mt-1">Manage platform content.</p>
          </div>
          <div className="px-3 py-1 rounded-full bg-red-900/20 text-red-400 text-xs font-bold border border-red-900/30 flex items-center w-fit">
            <span className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></span> Admin Mode
          </div>
        </div>

        {/* --- MAIN TABS --- */}
        <div className="flex gap-2 mb-8 bg-zinc-900/50 p-1.5 rounded-xl w-fit border border-zinc-800 overflow-x-auto">
          {['courses', 'users', 'hackathon', 'community', 'plus', 'subscription', 'visibility'].map(
            tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab as any)}
                className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${activeTab === tab ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'}`}
              >
                {tab === 'plus'
                  ? 'Babua Plus'
                  : tab === 'subscription'
                    ? 'Subscription Manager'
                    : tab}
              </button>
            )
          )}
        </div>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          {/* ======================= COURSES TAB ======================= */}
          {activeTab === 'courses' && (
            <>
              <div className="lg:col-span-6">
                <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl max-h-[85vh] overflow-y-auto custom-scrollbar">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Plus className="w-5 h-5 text-red-500" /> Create Course
                  </h3>
                  <form onSubmit={handleCreateCourse} className="space-y-6">
                    <div className="space-y-4 border-b border-zinc-800 pb-4">
                      <Input
                        label="Course Title"
                        placeholder="e.g. System Design Cohort"
                        value={newTitle}
                        onChange={e => setNewTitle(e.target.value)}
                        required
                      />
                      <div className="grid grid-cols-2 gap-4">
                        <Input
                          label="Date"
                          type="date"
                          value={startDate}
                          onChange={e => setStartDate(e.target.value)}
                          required
                        />
                        <Input
                          label="Duration"
                          placeholder="e.g. 10 Weeks"
                          value={duration}
                          onChange={e => setDuration(e.target.value)}
                        />
                      </div>
                      <Input
                        label="Language"
                        value={language}
                        onChange={e => setLanguage(e.target.value)}
                      />
                      <MarkdownInput
                        label="Description"
                        value={newDesc}
                        onChange={setNewDesc}
                        placeholder="Course description with **markdown** support..."
                        rows={4}
                        previewPosition="bottom"
                      />
                    </div>
                    <div className="space-y-4 border-b border-zinc-800 pb-4">
                      <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Thumbnail URL</label>
                        <Input
                          value={thumbnailUrl}
                          onChange={e => setThumbnailUrl(e.target.value)}
                          placeholder="/thumbnail/1.jpeg or https://..."
                        />
                      </div>

                      <Input
                        label="Trailer Video URL"
                        value={videoUrl}
                        onChange={e => setVideoUrl(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2 border-b border-zinc-800 pb-4">
                      <label className="text-xs font-bold text-zinc-400 uppercase">
                        Prerequisites
                      </label>
                      <MarkdownInput
                        label="Prerequisites"
                        value={prereqsInput}
                        onChange={setPrereqsInput}
                        placeholder="List prerequisites using markdown:\n- Basic programming knowledge\n- Understanding of databases"
                        rows={4}
                        previewPosition="bottom"
                      />
                    </div>
                    <div className="space-y-2 border-b border-zinc-800 pb-4">
                      <label className="text-xs font-bold text-zinc-400 uppercase">Outcomes</label>
                      <div className="flex gap-2">
                        <Input
                          value={currOutcome}
                          onChange={e => setCurrOutcome(e.target.value)}
                          placeholder="Add outcome"
                        />
                        <Button type="button" onClick={addOutcome} size="sm">
                          +
                        </Button>
                      </div>
                      <div className="space-y-1 mt-2">
                        {outcomes.map((o, i) => (
                          <div
                            key={i}
                            className="text-xs bg-zinc-800 p-1 px-2 rounded flex justify-between"
                          >
                            {o}{' '}
                            <button
                              type="button"
                              onClick={() => setOutcomes(outcomes.filter((_, idx) => idx !== i))}
                              className="text-red-500"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3 border-b border-zinc-800 pb-4">
                      <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest flex items-center gap-2">
                        <FileText className="w-3 h-3" /> Resources
                      </h4>
                      <div className="grid grid-cols-2 gap-2">
                        <Input
                          placeholder="Title"
                          value={resForm.title}
                          onChange={e => setResForm({ ...resForm, title: e.target.value })}
                        />
                        <select
                          className="bg-black border border-zinc-700 text-white text-sm rounded-xl px-3 outline-none focus:border-red-500"
                          value={resForm.type}
                          onChange={e => setResForm({ ...resForm, type: e.target.value })}
                        >
                          <option value="github">GitHub</option>
                          <option value="notes">Notes</option>
                          <option value="coding">Coding</option>
                          <option value="discord">Discord</option>
                        </select>
                      </div>
                      <Input
                        placeholder="Link"
                        value={resForm.link}
                        onChange={e => setResForm({ ...resForm, link: e.target.value })}
                      />
                      <Input
                        placeholder="Description"
                        value={resForm.desc}
                        onChange={e => setResForm({ ...resForm, desc: e.target.value })}
                      />
                      <Button
                        type="button"
                        onClick={addResource}
                        size="sm"
                        fullWidth
                        variant="secondary"
                      >
                        Add Resource
                      </Button>
                      <div className="space-y-2 mt-2">
                        {resources.map((r, i) => (
                          <div
                            key={i}
                            className="text-xs bg-zinc-800 p-2 rounded flex justify-between items-center border border-zinc-700/50 text-zinc-300"
                          >
                            <span className="flex items-center gap-2">
                              {getResourceIcon(r.type)} <b>{r.title}</b>
                            </span>
                            <button
                              type="button"
                              onClick={() => setResources(resources.filter((_, idx) => idx !== i))}
                              className="text-red-500"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="space-y-3 border-b border-zinc-800 pb-4">
                      <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest flex items-center gap-2">
                        <HelpCircle className="w-3 h-3" /> FAQ
                      </h4>
                      <Input
                        placeholder="Question"
                        value={faqForm.question}
                        onChange={e => setFaqForm({ ...faqForm, question: e.target.value })}
                      />
                      <MarkdownInput
                        label="Answer"
                        value={faqForm.answer}
                        onChange={value => setFaqForm({ ...faqForm, answer: value })}
                        placeholder="Answer using markdown..."
                        rows={3}
                        previewPosition="bottom"
                      />
                      <Button
                        type="button"
                        onClick={addFaq}
                        size="sm"
                        fullWidth
                        variant="secondary"
                      >
                        Add FAQ
                      </Button>
                      <div className="space-y-2 mt-2">
                        {faqs.map((f, i) => (
                          <div
                            key={i}
                            className="text-xs bg-zinc-800 p-2 rounded flex justify-between border border-zinc-700/50 text-zinc-300"
                          >
                            <span className="line-clamp-1">{f.question}</span>
                            <button
                              type="button"
                              onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))}
                              className="text-red-500"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Button type="submit" disabled={isSubmitting} fullWidth>
                      {isSubmitting ? 'Creating...' : 'Create Course'}
                    </Button>
                  </form>
                </Card>
              </div>
              <div className="lg:col-span-6 space-y-6">
                <h3 className="text-lg font-bold text-white mb-4">
                  Existing Courses ({courses.length})
                </h3>
                {courses.map(course => (
                  <div
                    key={course.id}
                    className="group p-6 rounded-2xl border border-zinc-800 bg-zinc-900 hover:border-zinc-700 transition-all flex flex-col justify-between gap-6 shadow-sm hover:shadow-md"
                  >
                    <div className="flex-1 space-y-2">
                      <div className="flex items-center gap-3">
                        <h4 className="font-bold text-white text-xl tracking-tight">
                          {course.title}
                        </h4>
                        <span
                          className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${course.status === 'Coming Soon' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'}`}
                        >
                          {course.status || 'Active'}
                        </span>
                      </div>
                      <div className="text-sm text-zinc-400 line-clamp-2">
                        <MarkdownRenderer
                          content={course.description || ''}
                          className="line-clamp-2"
                        />
                      </div>
                      <div className="flex items-center gap-3 text-xs font-mono text-zinc-500 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {course.duration || 'Self Paced'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 pt-4 border-t border-zinc-800/50">
                      <button
                        onClick={() => router.push(`/admin/courses/${course.id}`)}
                        className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold uppercase tracking-wider py-2.5 rounded-lg transition-colors"
                      >
                        Manage <ExternalLink className="w-3 h-3" />
                      </button>
                      <button
                        onClick={() => handleEditClick(course)}
                        className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg border border-zinc-700 transition-colors"
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm('Delete?')) {
                            await deleteCourse(course.id);
                            fetchAllData();
                          }
                        }}
                        className="p-2.5 bg-zinc-800 hover:bg-red-900/20 text-zinc-300 hover:text-red-500 rounded-lg border border-zinc-700 hover:border-red-900/50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}

          {/* ======================= USERS TAB ======================= */}
          {activeTab === 'users' && (
            <div className="lg:col-span-12 space-y-6">
              {statistics && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    {
                      label: 'Total Users',
                      value: statistics.totalUsers,
                      icon: Users,
                      color: 'text-blue-500',
                    },
                    {
                      label: 'Active',
                      value: statistics.activeUsers,
                      icon: UserCheck,
                      color: 'text-green-500',
                    },
                    {
                      label: 'Banned',
                      value: statistics.bannedUsers,
                      icon: UserX,
                      color: 'text-red-500',
                    },
                    {
                      label: 'Total XP',
                      value: statistics.totalXP.toLocaleString(),
                      icon: Star,
                      color: 'text-yellow-500',
                    },
                    {
                      label: 'Avg XP',
                      value: statistics.averageXP,
                      icon: TrendingUp,
                      color: 'text-purple-500',
                    },
                  ].map((stat, i) => (
                    <Card
                      key={i}
                      className="p-4 border-zinc-800 bg-zinc-900/50 hover:bg-zinc-900 transition-colors"
                    >
                      <div className="flex items-start justify-between mb-2">
                        <stat.icon className={`w-5 h-5 ${stat.color}`} />
                      </div>
                      <div className="text-2xl font-bold text-white">{stat.value}</div>
                      <div className="text-xs text-zinc-500 font-medium uppercase tracking-wide">
                        {stat.label}
                      </div>
                    </Card>
                  ))}
                </div>
              )}

              {/* Force Update Users Button */}
              <div className="flex justify-end">
                <button
                  onClick={handleForceUpdate}
                  disabled={isSubmitting}
                  className="flex items-center gap-2 px-4 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 hover:text-orange-400 border border-orange-500/20 hover:border-orange-500/30 rounded-lg font-medium text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Power className="w-4 h-4" />
                  {isSubmitting ? 'Updating...' : 'Force Update Users'}
                </button>
              </div>

              <div className="flex flex-col md:flex-row gap-4 p-4 bg-zinc-900/50 border border-zinc-800 rounded-xl backdrop-blur-sm">
                <div className="flex-1 relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-500" />
                  <input
                    type="text"
                    placeholder="Search users by name or email..."
                    value={searchTerm}
                    onChange={e => setSearchTerm(e.target.value)}
                    className="w-full bg-black border border-zinc-800 text-white text-base rounded-lg pl-12 pr-4 py-3 focus:border-red-500 focus:ring-1 focus:ring-red-500 outline-none transition-all placeholder:text-zinc-600"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    value={roleFilter}
                    onChange={e => setRoleFilter(e.target.value as any)}
                    className="bg-black border border-zinc-800 text-white text-sm rounded-lg px-4 py-3 outline-none focus:border-red-500 min-w-[120px]"
                  >
                    <option value="all">All Roles</option>
                    <option value="user">Users</option>
                    <option value="admin">Admins</option>
                  </select>
                  <select
                    value={statusFilter}
                    onChange={e => setStatusFilter(e.target.value as any)}
                    className="bg-black border border-zinc-800 text-white text-sm rounded-lg px-4 py-3 outline-none focus:border-red-500 min-w-[120px]"
                  >
                    <option value="all">All Status</option>
                    <option value="active">Active</option>
                    <option value="banned">Banned</option>
                  </select>
                </div>
              </div>
              {usersLoading ? (
                <div className="space-y-4">
                  {[...Array(5)].map((_, i) => (
                    <div key={i} className="h-16 bg-zinc-900/50 rounded-xl animate-pulse" />
                  ))}
                </div>
              ) : filteredUsers.length === 0 ? (
                <div className="text-center py-20 border border-dashed border-zinc-800 rounded-xl">
                  <Search className="w-12 h-12 text-zinc-700 mx-auto mb-4" />
                  <h3 className="text-xl font-bold text-white">No users found</h3>
                  <p className="text-zinc-500">Try adjusting your search or filters.</p>
                </div>
              ) : (
                <>
                  <div className="hidden md:block overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/30">
                    <table className="w-full text-left text-sm">
                      <thead className="bg-zinc-900/80 text-zinc-400 uppercase text-xs font-bold tracking-wider">
                        <tr>
                          <th className="px-6 py-4">User</th>
                          <th className="px-6 py-4">Role</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Stats</th>
                          <th className="px-6 py-4 text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-zinc-800">
                        {currentUsers.map(user => (
                          <tr
                            key={user.uid}
                            className="hover:bg-zinc-900/50 transition-colors group"
                          >
                            <td className="px-6 py-4">
                              <div>
                                <div className="font-medium text-white">{user.displayName}</div>
                                <div className="text-zinc-500 text-xs">{user.email}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">{getRoleBadge(user.role)}</td>
                            <td className="px-6 py-4">
                              {user.banned ? (
                                <span className="inline-flex items-center text-xs font-bold text-red-500 bg-red-500/10 px-2 py-1 rounded">
                                  Banned
                                </span>
                              ) : (
                                <span className="inline-flex items-center text-xs font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded">
                                  Active
                                </span>
                              )}
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-1 text-xs text-zinc-400">
                                <span className="flex items-center gap-1">
                                  <Star className="w-3 h-3 text-yellow-500" />{' '}
                                  {user.xp.toLocaleString()}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Activity className="w-3 h-3 text-green-500" /> {user.streak} days
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 text-right">
                              <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <button
                                  onClick={() => {
                                    setSelectedUser(user);
                                    setShowXPModal(true);
                                  }}
                                  className="p-2 hover:bg-yellow-900/20 rounded-lg text-zinc-400 hover:text-yellow-500 transition-colors"
                                  title="Manage XP"
                                >
                                  <Gift className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleToggleRole(user)}
                                  className="p-2 hover:bg-blue-900/20 rounded-lg text-zinc-400 hover:text-blue-500 transition-colors"
                                  title="Change Role"
                                >
                                  <Crown className="w-4 h-4" />
                                </button>
                                <button
                                  onClick={() => handleBanToggle(user)}
                                  className={`p-2 rounded-lg text-zinc-400 ${user.banned ? 'hover:bg-green-900/20 hover:text-green-500' : 'hover:bg-red-900/20 hover:text-red-500'} transition-colors`}
                                  title={user.banned ? 'Unban' : 'Ban'}
                                >
                                  {user.banned ? (
                                    <ShieldCheck className="w-4 h-4" />
                                  ) : (
                                    <Ban className="w-4 h-4" />
                                  )}
                                </button>
                                <button
                                  onClick={() => handleDeleteUser(user.uid)}
                                  className="p-2 hover:bg-red-900/20 rounded-lg text-zinc-400 hover:text-red-500 transition-colors"
                                  title="Delete User"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <div className="md:hidden space-y-4">
                    {currentUsers.map(user => (
                      <Card key={user.uid} className="p-5 border-zinc-800 bg-zinc-900">
                        <div className="flex justify-between items-start mb-4">
                          <div>
                            <h3 className="font-bold text-white text-sm">{user.displayName}</h3>
                            <p className="text-xs text-zinc-500">{user.email}</p>
                          </div>
                          {getRoleBadge(user.role)}
                        </div>
                        <div className="grid grid-cols-2 gap-2 mb-4 text-xs">
                          <div className="bg-zinc-950/50 p-2 rounded flex items-center gap-2 text-zinc-300">
                            <Star className="w-3 h-3 text-yellow-500" /> {user.xp.toLocaleString()}{' '}
                            XP
                          </div>
                          <div className="bg-zinc-950/50 p-2 rounded flex items-center gap-2 text-zinc-300">
                            <Activity className="w-3 h-3 text-green-500" /> {user.streak} Streak
                          </div>
                        </div>
                        <div className="flex gap-2 border-t border-zinc-800 pt-3">
                          <button
                            onClick={() => {
                              setSelectedUser(user);
                              setShowXPModal(true);
                            }}
                            className="flex-1 py-2 bg-zinc-800 rounded text-xs font-bold text-zinc-300"
                          >
                            XP
                          </button>
                          <button
                            onClick={() => handleToggleRole(user)}
                            className="flex-1 py-2 bg-zinc-800 rounded text-xs font-bold text-zinc-300"
                          >
                            Role
                          </button>
                          <button
                            onClick={() => handleBanToggle(user)}
                            className={`flex-1 py-2 rounded text-xs font-bold ${user.banned ? 'bg-green-900/20 text-green-500' : 'bg-red-900/20 text-red-500'}`}
                          >
                            {user.banned ? 'Unban' : 'Ban'}
                          </button>
                        </div>
                      </Card>
                    ))}
                  </div>
                  {totalPages > 1 && (
                    <div className="flex justify-center items-center gap-4 mt-8">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="p-2 rounded-lg bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 text-white transition-colors"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <span className="text-sm font-medium text-zinc-400">
                        Page <span className="text-white">{currentPage}</span> of{' '}
                        <span className="text-white">{totalPages}</span>
                      </span>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="p-2 rounded-lg bg-zinc-800 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-zinc-700 text-white transition-colors"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* ======================= HACKATHON TAB ======================= */}
          {activeTab === 'hackathon' && (
            <div className="lg:col-span-12">
              <div className="flex gap-2 mb-8 border-b border-zinc-800 pb-4 overflow-x-auto">
                {['timeline', 'join', 'submit', 'leaderboard', 'current'].map(ht => (
                  <button
                    key={ht}
                    onClick={() => setActiveHackathonTab(ht as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${activeHackathonTab === ht ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    {ht === 'timeline' && <LayoutList className="w-3 h-3" />}
                    {ht === 'join' && <Zap className="w-3 h-3" />}
                    {ht === 'submit' && <Upload className="w-3 h-3" />}
                    {ht === 'leaderboard' && <TrophyIcon className="w-3 h-3" />}
                    {ht === 'current' && <Flag className="w-3 h-3" />}
                    {ht.replace('-', ' ')}
                  </button>
                ))}
              </div>

              <div className="grid gap-8">
                {/* --- 1. CURRENT HACKATHON CONFIG --- */}
                {activeHackathonTab === 'current' && (
                  <Card className="p-6 border-zinc-800 bg-zinc-900">
                    <div className="flex justify-between items-start mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Flag className="w-5 h-5 text-red-500" /> Current Hackathon Problem
                      </h3>
                    </div>
                    <div className="space-y-6">
                      <Input
                        label="Problem Title"
                        value={hackathonConfig?.problemTitle || ''}
                        onChange={e =>
                          setHackathonConfig(prev =>
                            prev ? { ...prev, problemTitle: e.target.value } : null
                          )
                        }
                        placeholder="e.g. Build an LMS"
                      />
                      <MarkdownInput
                        label="Description"
                        value={hackathonConfig?.problemDesc || ''}
                        onChange={value =>
                          setHackathonConfig(prev =>
                            prev ? { ...prev, problemDesc: value } : null
                          )
                        }
                        placeholder="Hackathon problem description with **markdown** support..."
                        rows={6}
                        previewPosition="right"
                      />

                      {/* NEW: Requirements Editor */}
                      <MarkdownInput
                        label="Key Requirements"
                        value={hackathonConfig?.problemRequirements?.join('\n') || ''}
                        onChange={value =>
                          setHackathonConfig(prev =>
                            prev
                              ? {
                                  ...prev,
                                  problemRequirements: value.split('\n').filter(req => req.trim()),
                                }
                              : null
                          )
                        }
                        placeholder="Enter requirements using markdown:\n- **Must have**: User authentication\n- **Should have**: Real-time collaboration\n- **Could have**: Advanced analytics"
                        rows={6}
                        previewPosition="right"
                      />

                      <div className="grid md:grid-cols-2 gap-4">
                        <Input
                          label="Deadline"
                          type="date"
                          value={hackathonConfig?.deadline || ''}
                          onChange={e =>
                            setHackathonConfig(prev =>
                              prev ? { ...prev, deadline: e.target.value } : null
                            )
                          }
                        />
                        <Input
                          label="PDF Link"
                          placeholder="https://..."
                          value={hackathonConfig?.problemPdf || ''}
                          onChange={e =>
                            setHackathonConfig(prev =>
                              prev ? { ...prev, problemPdf: e.target.value } : null
                            )
                          }
                        />
                      </div>
                      <Input
                        label="Team Size"
                        placeholder="e.g. 2 Members"
                        value={hackathonConfig?.teamSize || ''}
                        onChange={e =>
                          setHackathonConfig(prev =>
                            prev ? { ...prev, teamSize: e.target.value } : null
                          )
                        }
                      />
                      <Button
                        onClick={() =>
                          hackathonConfig &&
                          handleHackathonConfigUpdate({
                            problemTitle: hackathonConfig.problemTitle,
                            problemDesc: hackathonConfig.problemDesc,
                            problemRequirements: hackathonConfig.problemRequirements,
                            deadline: hackathonConfig.deadline,
                            problemPdf: hackathonConfig.problemPdf,
                            teamSize: hackathonConfig.teamSize,
                          })
                        }
                        fullWidth
                      >
                        Update Problem Statement
                      </Button>
                    </div>
                  </Card>
                )}

                {/* --- 2. JOIN SETTINGS --- */}
                {activeHackathonTab === 'join' && (
                  <Card className="p-6 border-zinc-800 bg-zinc-900">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Zap className="w-5 h-5 text-yellow-500" /> Registration Settings
                    </h3>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                        <div>
                          <h4 className="font-bold text-white text-sm">Registration Status</h4>
                          <p className="text-xs text-zinc-500">
                            Enable or disable new team registrations.
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            hackathonConfig &&
                            handleHackathonConfigUpdate({
                              isRegistrationOpen: !hackathonConfig.isRegistrationOpen,
                            })
                          }
                          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${hackathonConfig?.isRegistrationOpen ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}
                        >
                          {hackathonConfig?.isRegistrationOpen ? 'OPEN' : 'CLOSED'}
                        </button>
                      </div>
                      <Input
                        label="Registration Form Link"
                        placeholder="https://forms.google..."
                        value={hackathonConfig?.joinLink || ''}
                        onChange={e =>
                          setHackathonConfig(prev =>
                            prev ? { ...prev, joinLink: e.target.value } : null
                          )
                        }
                      />
                      <Button
                        onClick={() =>
                          hackathonConfig &&
                          handleHackathonConfigUpdate({ joinLink: hackathonConfig.joinLink })
                        }
                        fullWidth
                      >
                        Save Settings
                      </Button>
                    </div>
                  </Card>
                )}

                {/* --- 3. SUBMIT SETTINGS --- */}
                {activeHackathonTab === 'submit' && (
                  <Card className="p-6 border-zinc-800 bg-zinc-900">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Upload className="w-5 h-5 text-blue-500" /> Submission Settings
                    </h3>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between bg-zinc-950 p-4 rounded-xl border border-zinc-800">
                        <div>
                          <h4 className="font-bold text-white text-sm">Project Submission</h4>
                          <p className="text-xs text-zinc-500">
                            Allow teams to submit their projects.
                          </p>
                        </div>
                        <button
                          onClick={() =>
                            hackathonConfig &&
                            handleHackathonConfigUpdate({
                              isSubmissionOpen: !hackathonConfig.isSubmissionOpen,
                            })
                          }
                          className={`px-4 py-2 rounded-lg text-xs font-bold uppercase transition-colors ${hackathonConfig?.isSubmissionOpen ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-red-500/10 text-red-500 border border-red-500/20'}`}
                        >
                          {hackathonConfig?.isSubmissionOpen ? 'OPEN' : 'CLOSED'}
                        </button>
                      </div>
                      <Input
                        label="Submission Form Link"
                        placeholder="https://forms.google..."
                        value={hackathonConfig?.submitLink || ''}
                        onChange={e =>
                          setHackathonConfig(prev =>
                            prev ? { ...prev, submitLink: e.target.value } : null
                          )
                        }
                      />
                      <Button
                        onClick={() =>
                          hackathonConfig &&
                          handleHackathonConfigUpdate({ submitLink: hackathonConfig.submitLink })
                        }
                        fullWidth
                      >
                        Save Settings
                      </Button>
                    </div>
                  </Card>
                )}

                {/* --- 4. TIMELINE --- */}
                {activeHackathonTab === 'timeline' && (
                  <div className="grid lg:grid-cols-2 gap-8">
                    <div id="timeline-form-card">
                      <Card className="p-6 border-zinc-800 bg-zinc-900 h-fit">
                        <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                          <Timer className="w-5 h-5 text-purple-500" />{' '}
                          {editingTimelineIndex !== null ? 'Edit Event' : 'Add Event'}
                        </h3>
                        <div className="space-y-4">
                          <Input
                            label="Event Title"
                            placeholder="e.g. Opening Ceremony"
                            value={timelineForm.title}
                            onChange={e =>
                              setTimelineForm({ ...timelineForm, title: e.target.value })
                            }
                          />
                          <Input
                            label="Date"
                            type="date"
                            value={timelineForm.date}
                            onChange={e =>
                              setTimelineForm({ ...timelineForm, date: e.target.value })
                            }
                          />
                          <div className="space-y-2">
                            <label className="text-xs font-bold text-zinc-400 uppercase">
                              Status
                            </label>
                            <select
                              className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none"
                              value={timelineForm.status}
                              onChange={e =>
                                setTimelineForm({ ...timelineForm, status: e.target.value as any })
                              }
                            >
                              <option value="upcoming">Upcoming</option>
                              <option value="active">Active</option>
                              <option value="completed">Completed</option>
                            </select>
                          </div>
                          <MarkdownInput
                            label="Description"
                            value={timelineForm.desc}
                            onChange={value => setTimelineForm({ ...timelineForm, desc: value })}
                            placeholder="Event description with **markdown** support..."
                            rows={3}
                            previewPosition="bottom"
                          />
                          <div className="flex gap-2">
                            {editingTimelineIndex !== null && (
                              <Button
                                fullWidth
                                variant="secondary"
                                onClick={handleCancelTimelineEdit}
                              >
                                Cancel
                              </Button>
                            )}
                            <Button fullWidth onClick={handleTimelineSave}>
                              {editingTimelineIndex !== null ? 'Update Event' : 'Add Event'}
                            </Button>
                          </div>
                        </div>
                      </Card>
                    </div>
                    <div className="space-y-4">
                      <h4 className="text-sm font-bold text-zinc-400 uppercase">Existing Events</h4>
                      <div className="space-y-3">
                        {timelineEvents.map((event, index) => (
                          <div
                            key={index}
                            className="border border-zinc-800 bg-zinc-900/50 p-4 rounded-xl group relative hover:border-zinc-600 transition-colors"
                          >
                            <div className="flex items-center justify-between mb-2 pr-16">
                              <h5 className="font-bold text-white text-sm">{event.title}</h5>
                              <span
                                className={`text-xs px-2 py-1 rounded ${event.status === 'completed' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : event.status === 'active' ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20' : 'bg-zinc-500/10 text-zinc-500 border border-zinc-500/20'}`}
                              >
                                {event.status}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-400 mb-2">
                              <MarkdownRenderer content={event.desc || ''} className="text-xs" />
                            </div>
                            <p className="text-xs text-zinc-500">
                              {new Date(event.date).toLocaleDateString()}
                            </p>
                            <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-all">
                              <button
                                onClick={() => handleEditTimelineEvent(event, index)}
                                className="p-2 bg-zinc-900 rounded-lg text-zinc-500 hover:text-white border border-zinc-700 hover:border-white transition-colors"
                                title="Edit"
                              >
                                <Pencil className="w-3 h-3" />
                              </button>
                              <button
                                onClick={() => handleDeleteTimelineEvent(index)}
                                className="p-2 bg-zinc-900 rounded-lg text-zinc-500 hover:text-red-500 border border-zinc-700 hover:border-red-500 transition-colors"
                                title="Delete"
                              >
                                <Trash2 className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* --- 5. LEADERBOARD --- */}
                {activeHackathonTab === 'leaderboard' && (
                  <div className="space-y-6">
                    <Card className="p-6 border-zinc-800 bg-zinc-900">
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <TrophyIcon className="w-5 h-5 text-yellow-500" /> Manage Winners
                        </h3>
                        <button
                          onClick={handleToggleResultsLive}
                          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
                            resultsLive
                              ? 'bg-green-600 text-white hover:bg-green-700'
                              : 'bg-zinc-700 text-zinc-400 hover:bg-zinc-600'
                          }`}
                        >
                          <div
                            className={`w-2 h-2 rounded-full ${resultsLive ? 'bg-green-400 animate-pulse' : 'bg-zinc-500'}`}
                          />
                          {resultsLive ? 'Results Live' : 'Results Hidden'}
                        </button>
                      </div>
                      <div className="space-y-4">
                        <div className="grid md:grid-cols-4 gap-4">
                          <Input
                            placeholder="Rank (e.g. 1)"
                            type="number"
                            value={leaderboardForm.rank || ''}
                            onChange={e =>
                              setLeaderboardForm({
                                ...leaderboardForm,
                                rank: Number(e.target.value),
                              })
                            }
                          />
                          <Input
                            placeholder="Team Name"
                            value={leaderboardForm.teamName}
                            onChange={e =>
                              setLeaderboardForm({ ...leaderboardForm, teamName: e.target.value })
                            }
                          />
                          <Input
                            placeholder="Score"
                            type="number"
                            value={leaderboardForm.score || ''}
                            onChange={e =>
                              setLeaderboardForm({
                                ...leaderboardForm,
                                score: Number(e.target.value),
                              })
                            }
                          />
                          <Input
                            placeholder="Members (e.g. John, Jane)"
                            value={leaderboardForm.members}
                            onChange={e =>
                              setLeaderboardForm({ ...leaderboardForm, members: e.target.value })
                            }
                          />
                        </div>
                        <div className="flex gap-4 items-end">
                          <div className="flex-1">
                            <Input
                              placeholder="Project Link"
                              value={leaderboardForm.projectLink}
                              onChange={e =>
                                setLeaderboardForm({
                                  ...leaderboardForm,
                                  projectLink: e.target.value,
                                })
                              }
                            />
                          </div>
                          <Button onClick={handleSaveLeaderboardTeam}>Add Winner</Button>
                        </div>
                      </div>
                    </Card>
                    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900/30">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-zinc-900/80 text-zinc-400 uppercase text-xs font-bold tracking-wider">
                          <tr>
                            <th className="px-6 py-4">Rank</th>
                            <th className="px-6 py-4">Team</th>
                            <th className="px-6 py-4">Members</th>
                            <th className="px-6 py-4">Score</th>
                            <th className="px-6 py-4 text-right">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-zinc-800">
                          {leaderboardTeams.length === 0 ? (
                            <tr>
                              <td className="px-6 py-4 text-zinc-500" colSpan={5} align="center">
                                No winners added yet.
                              </td>
                            </tr>
                          ) : (
                            leaderboardTeams.map((team, index) => (
                              <tr key={index} className="hover:bg-zinc-900/50">
                                <td className="px-6 py-4 font-bold text-white">#{team.rank}</td>
                                <td className="px-6 py-4 text-white">{team.teamName}</td>
                                <td className="px-6 py-4 text-zinc-400">{team.members}</td>
                                <td className="px-6 py-4 text-yellow-500 font-mono font-bold">
                                  {team.score}
                                </td>
                                <td className="px-6 py-4 text-right">
                                  <button
                                    onClick={() => handleDeleteLeaderboardTeam(index)}
                                    className="text-zinc-500 hover:text-red-500"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ======================= COMMUNITY TAB ======================= */}
          {activeTab === 'community' && (
            <div className="lg:col-span-12">
              <div className="flex gap-2 mb-8 border-b border-zinc-800 pb-4 overflow-x-auto">
                <button
                  onClick={() => setActiveCommunityTab('spotlight')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${activeCommunityTab === 'spotlight' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}
                >
                  <Star className="w-3 h-3" /> Project Spotlight
                </button>
                <button
                  onClick={() => setActiveCommunityTab('new_courses')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${activeCommunityTab === 'new_courses' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}
                >
                  <Rocket className="w-3 h-3" /> New Courses
                </button>
                <button
                  onClick={() => setActiveCommunityTab('announcements')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${activeCommunityTab === 'announcements' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}
                >
                  <Megaphone className="w-3 h-3" /> Announcements
                </button>
                <button
                  onClick={() => setActiveCommunityTab('events')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${activeCommunityTab === 'events' ? 'bg-zinc-800 text-white' : 'text-zinc-500'}`}
                >
                  <Calendar className="w-3 h-3" /> Events
                </button>
              </div>

              {activeCommunityTab === 'spotlight' && (
                <Card className="p-6 border-zinc-800 bg-zinc-900">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-yellow-500" /> Spotlight Project
                  </h3>
                  <div className="space-y-4">
                    <Input
                      label="Project Title"
                      value={communityConfig?.spotlight.title || ''}
                      onChange={e =>
                        setCommunityConfig(prev =>
                          prev
                            ? { ...prev, spotlight: { ...prev.spotlight, title: e.target.value } }
                            : null
                        )
                      }
                    />
                    <MarkdownInput
                      label="Description"
                      value={communityConfig?.spotlight.description || ''}
                      onChange={value =>
                        setCommunityConfig(prev =>
                          prev
                            ? {
                                ...prev,
                                spotlight: { ...prev.spotlight, description: value },
                              }
                            : null
                        )
                      }
                      placeholder="Project description with **markdown** support..."
                      rows={4}
                      previewPosition="bottom"
                    />
                    <div className="grid md:grid-cols-2 gap-4">
                      <Input
                        label="Demo Link"
                        value={communityConfig?.spotlight.demoLink || ''}
                        onChange={e =>
                          setCommunityConfig(prev =>
                            prev
                              ? {
                                  ...prev,
                                  spotlight: { ...prev.spotlight, demoLink: e.target.value },
                                }
                              : null
                          )
                        }
                      />
                      <Input
                        label="Source Code Link"
                        value={communityConfig?.spotlight.sourceLink || ''}
                        onChange={e =>
                          setCommunityConfig(prev =>
                            prev
                              ? {
                                  ...prev,
                                  spotlight: { ...prev.spotlight, sourceLink: e.target.value },
                                }
                              : null
                          )
                        }
                      />
                    </div>
                    <Button
                      onClick={() =>
                        updateCommunityMetadata({ spotlight: communityConfig?.spotlight })
                      }
                      fullWidth
                    >
                      Update Spotlight
                    </Button>
                  </div>
                </Card>
              )}

              {activeCommunityTab === 'new_courses' && (
                <div className="space-y-6">
                  <Card className="p-6 border-zinc-800 bg-zinc-900">
                    <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                      <Rocket className="w-5 h-5 text-purple-500" /> Add New Course Highlight
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4 items-end">
                      <Input
                        placeholder="Course Title"
                        value={courseForm.title}
                        onChange={e => setCourseForm({ ...courseForm, title: e.target.value })}
                      />
                      <Input
                        placeholder="Level (e.g. Beginner)"
                        value={courseForm.level}
                        onChange={e => setCourseForm({ ...courseForm, level: e.target.value })}
                      />
                      <div className="flex gap-2">
                        <select
                          className="bg-black border border-zinc-700 rounded-lg px-3 py-2.5 text-white text-sm flex-1"
                          value={courseForm.type}
                          onChange={e =>
                            setCourseForm({ ...courseForm, type: e.target.value as any })
                          }
                        >
                          <option value="web">Web Dev (Green)</option>
                          <option value="ai">AI / ML (Blue)</option>
                          <option value="design">Design (Purple)</option>
                        </select>
                        <Button onClick={handleAddCourse}>Add</Button>
                      </div>
                    </div>
                  </Card>

                  <div className="space-y-3">
                    {communityConfig?.courses.map((c, i) => (
                      <div
                        key={i}
                        className="flex items-center justify-between p-4 border border-zinc-800 bg-zinc-900/50 rounded-xl"
                      >
                        <div>
                          <h4 className="font-bold text-white">{c.title}</h4>
                          <p className="text-xs text-zinc-500">
                            {c.level} • {c.type.toUpperCase()}
                          </p>
                        </div>
                        <button
                          onClick={() => handleDeleteCourse(i)}
                          className="text-zinc-500 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {activeCommunityTab === 'announcements' && (
                <div className="grid gap-10 lg:grid-cols-12 items-start">
                  <div className="lg:col-span-6">
                    <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Megaphone className="w-5 h-5 text-red-500" />{' '}
                          {editingAnnId ? 'Edit Announcement' : 'Post Announcement'}
                        </h3>
                        {editingAnnId && (
                          <button
                            onClick={handleCancelAnnEdit}
                            className="text-xs text-zinc-500 hover:text-white"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                      <form onSubmit={handleAnnouncementSubmit} className="space-y-6">
                        <Input
                          label="Title"
                          placeholder="e.g. System Maintenance"
                          value={annForm.title}
                          onChange={e => setAnnForm({ ...annForm, title: e.target.value })}
                          required
                        />
                        <MarkdownInput
                          label="Message"
                          value={annForm.message}
                          onChange={value => setAnnForm({ ...annForm, message: value })}
                          placeholder="Announcement message with **markdown** support..."
                          rows={5}
                          previewPosition="bottom"
                          required
                        />
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-400 uppercase">Type</label>
                          <select
                            className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none"
                            value={annForm.type}
                            onChange={e => setAnnForm({ ...annForm, type: e.target.value })}
                          >
                            <option value="info">Info (Blue)</option>
                            <option value="alert">Alert (Red)</option>
                            <option value="success">Success (Green)</option>
                          </select>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            label="Link URL"
                            placeholder="https://..."
                            value={annForm.link}
                            onChange={e => setAnnForm({ ...annForm, link: e.target.value })}
                          />
                          <Input
                            label="Link Text"
                            placeholder="e.g. Join Now"
                            value={annForm.linkLabel}
                            onChange={e => setAnnForm({ ...annForm, linkLabel: e.target.value })}
                          />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-400 uppercase">
                            Announcement Date
                          </label>
                          <input
                            type="date"
                            className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none"
                            value={annForm.date}
                            onChange={e => setAnnForm({ ...annForm, date: e.target.value })}
                          />
                          <p className="text-xs text-zinc-500">Leave empty to use current date</p>
                        </div>
                        <Button type="submit" disabled={isSubmitting} fullWidth>
                          {isSubmitting
                            ? 'Saving...'
                            : editingAnnId
                              ? 'Update Announcement'
                              : 'Post Announcement'}
                        </Button>
                      </form>
                    </Card>
                  </div>
                  <div className="lg:col-span-6 space-y-4">
                    {announcements.map(ann => (
                      <div
                        key={ann.id}
                        className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex justify-between items-start gap-4 hover:border-zinc-700 transition-colors"
                      >
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-1">
                            <span
                              className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${ann.type === 'alert' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : ann.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'}`}
                            >
                              {ann.type}
                            </span>
                            <h4 className="text-white font-bold">{ann.title}</h4>
                          </div>
                          <div className="text-sm text-zinc-400">
                            <MarkdownRenderer content={ann.message || ''} className="text-sm" />
                          </div>
                          {ann.link && (
                            <a
                              href={ann.link}
                              target="_blank"
                              className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 mt-2 font-bold uppercase tracking-wider"
                            >
                              <LinkIcon className="w-3 h-3" /> {ann.linkLabel || 'View Link'}
                            </a>
                          )}
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => handleEditAnnouncement(ann)}
                            className="text-zinc-500 hover:text-white bg-zinc-800 p-2 rounded-lg"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => handleDeleteAnnouncement(ann.id)}
                            className="text-zinc-500 hover:text-red-500 bg-zinc-800 p-2 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                    {announcements.length === 0 && (
                      <div className="text-zinc-500 text-center py-10">No announcements yet.</div>
                    )}
                  </div>
                </div>
              )}

              {activeCommunityTab === 'events' && (
                <div className="grid gap-10 lg:grid-cols-12 items-start">
                  <div className="lg:col-span-5">
                    <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl">
                      <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-red-500" /> Schedule Event
                      </h3>
                      <form onSubmit={handleCreateEvent} className="space-y-6">
                        <Input
                          label="Event Title"
                          placeholder="e.g. Weekly QA"
                          value={eventForm.title}
                          onChange={e => setEventForm({ ...eventForm, title: e.target.value })}
                          required
                        />
                        <Input
                          label="Host Name"
                          placeholder="e.g. CTO Bhaiya"
                          value={eventForm.host}
                          onChange={e => setEventForm({ ...eventForm, host: e.target.value })}
                          required
                        />
                        <Input
                          label="Time Display"
                          placeholder="e.g. Tomorrow, 8:00 PM"
                          value={eventForm.time}
                          onChange={e => setEventForm({ ...eventForm, time: e.target.value })}
                          required
                        />
                        <Input
                          label="Join Link"
                          placeholder="https://..."
                          value={eventForm.link}
                          onChange={e => setEventForm({ ...eventForm, link: e.target.value })}
                        />
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-zinc-400 uppercase">Type</label>
                          <select
                            className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none"
                            value={eventForm.type}
                            onChange={e => setEventForm({ ...eventForm, type: e.target.value })}
                          >
                            <option value="live_class">Live Class</option>
                            <option value="meeting">Meeting</option>
                          </select>
                        </div>
                        <Button type="submit" disabled={isSubmitting} fullWidth>
                          {isSubmitting ? 'Scheduling...' : 'Schedule Event'}
                        </Button>
                      </form>
                    </Card>
                  </div>
                  <div className="lg:col-span-7 space-y-4">
                    {events.map(ev => (
                      <div
                        key={ev.id}
                        className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex justify-between items-center gap-4"
                      >
                        <div className="flex items-center gap-4">
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center border ${ev.type === 'live_class' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-blue-500/10 border-blue-500/20 text-blue-500'}`}
                          >
                            {ev.type === 'live_class' ? (
                              <Video className="w-6 h-6" />
                            ) : (
                              <Users className="w-6 h-6" />
                            )}
                          </div>
                          <div>
                            <h4 className="text-white font-bold">{ev.title}</h4>
                            <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                              <span className="flex items-center gap-1">
                                <Users className="w-3 h-3" /> {ev.host}
                              </span>
                              <span className="flex items-center gap-1">
                                <Clock className="w-3 h-3" /> {ev.time}
                              </span>
                            </div>
                          </div>
                        </div>
                        <button
                          onClick={() => handleDeleteEvent(ev.id)}
                          className="text-zinc-500 hover:text-red-500"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {events.length === 0 && (
                      <div className="text-zinc-500 text-center py-10">No upcoming events.</div>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* ======================= VISIBILITY TAB ======================= */}
          {activeTab === 'visibility' && (
            <div className="lg:col-span-12">
              <div className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-2">Page Visibility Control</h2>
                <p className="text-zinc-400">
                  Toggle pages between &quot;Coming Soon&quot; and &quot;Live&quot; state
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {/* Community Toggle */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-red-500/10 rounded-lg">
                        <Users className="w-5 h-5 text-red-500" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Community</h3>
                        <p className="text-xs text-zinc-500">Community page and features</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handlePageVisibilityToggle('community')}
                    className={`w-full py-3 px-4 rounded-lg font-bold text-sm transition-all ${
                      pageVisibility.community
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
                    }`}
                  >
                    {pageVisibility.community ? '✓ Live' : 'Coming Soon'}
                  </button>
                </div>

                {/* BPL Toggle */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-orange-500/10 rounded-lg">
                        <TrophyIcon className="w-5 h-5 text-orange-500" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">BPL Hackathon</h3>
                        <p className="text-xs text-zinc-500">Premier League hackathon</p>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => handlePageVisibilityToggle('bpl')}
                    className={`w-full py-3 px-4 rounded-lg font-bold text-sm transition-all ${
                      pageVisibility.bpl
                        ? 'bg-green-600 hover:bg-green-700 text-white'
                        : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-400'
                    }`}
                  >
                    {pageVisibility.bpl ? '✓ Live' : 'Coming Soon'}
                  </button>
                </div>

                {/* Quick Actions */}
                <div className="bg-zinc-900/50 border border-zinc-800 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-zinc-500/10 rounded-lg">
                        <Zap className="w-5 h-5 text-zinc-500" />
                      </div>
                      <div>
                        <h3 className="font-bold text-white">Quick Actions</h3>
                        <p className="text-xs text-zinc-500">Bulk operations</p>
                      </div>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <button
                      onClick={() => {
                        const allOff = {
                          dashboard: false,
                          community: false,
                          bpl: false,
                        };
                        setDoc(doc(db, 'pageVisibility', 'settings'), allOff);
                        setPageVisibility(allOff);
                        showToast('All pages set to Coming Soon', 'success');
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-400 text-xs font-medium transition-colors"
                    >
                      Set All to Coming Soon
                    </button>
                    <button
                      onClick={() => {
                        const allOn = {
                          dashboard: true,
                          community: true,
                          bpl: true,
                        };
                        setDoc(doc(db, 'pageVisibility', 'settings'), allOn);
                        setPageVisibility(allOn);
                        showToast('All pages set to Live', 'success');
                      }}
                      className="w-full py-2 px-3 rounded-lg bg-green-600/20 hover:bg-green-600/30 text-green-500 text-xs font-medium transition-colors"
                    >
                      Set All to Live
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ======================= BABUA PLUS TAB (NEW) ======================= */}
          {activeTab === 'plus' && (
            <div className="lg:col-span-12">
              {/* SUB TABS */}
              <div className="flex gap-2 mb-8 border-b border-zinc-800 pb-4 overflow-x-auto">
                {[
                  { id: 'mock-interview', label: 'Interviews' },
                  { id: 'resume-review', label: 'Resume & Project Review' },
                  { id: 'weekly-guidance', label: 'Weekly Guidance' },
                  { id: 'live-job-apply', label: 'Job Apply' },
                ].map(ft => (
                  <button
                    key={ft.id}
                    onClick={() => setActivePlusTab(ft.id as any)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 whitespace-nowrap ${activePlusTab === ft.id ? 'bg-zinc-800 text-white border border-zinc-700' : 'text-zinc-500 hover:text-zinc-300'}`}
                  >
                    {ft.label}
                  </button>
                ))}
              </div>

              {/* BOOKINGS TABLE */}
              <Card className="border-zinc-800 bg-zinc-900 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-zinc-950 text-zinc-400 uppercase text-xs font-bold tracking-wider">
                      <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Booking Info</th>
                        <th className="px-6 py-4">Links / Details</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-800">
                      {bookings
                        .filter(b => b.type === activePlusTab)
                        .map(booking => (
                          <tr key={booking.id} className="hover:bg-zinc-800/50 transition-colors">
                            <td className="px-6 py-4">
                              <div>
                                <div className="font-bold text-white">{booking.userName}</div>
                                <div className="text-xs text-zinc-500">{booking.userEmail}</div>
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-zinc-300 font-medium">
                                {booking.bookingDate || 'N/A'} at {booking.bookingTime || 'N/A'}
                              </div>
                              <div className="text-xs text-zinc-500">
                                Booked:{' '}
                                {new Date(booking.createdAt?.seconds * 1000).toLocaleDateString()}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="flex flex-col gap-2">
                                {activePlusTab === 'resume-review' ? (
                                  // Resume & Project Review - Show all details prominently
                                  <div className="space-y-2">
                                    {booking.details.resumeLink && (
                                      <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                                        <div className="flex items-center gap-2 text-xs text-blue-400 mb-1">
                                          <FileText className="w-3 h-3" /> Resume
                                        </div>
                                        <a
                                          href={booking.details.resumeLink}
                                          target="_blank"
                                          className="text-xs text-zinc-300 hover:text-white break-all"
                                        >
                                          {booking.details.resumeLink}
                                        </a>
                                      </div>
                                    )}
                                    {booking.details.projectLink && (
                                      <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                                        <div className="flex items-center gap-2 text-xs text-green-400 mb-1">
                                          <Github className="w-3 h-3" /> Project
                                        </div>
                                        <a
                                          href={booking.details.projectLink}
                                          target="_blank"
                                          className="text-xs text-zinc-300 hover:text-white break-all"
                                        >
                                          {booking.details.projectLink}
                                        </a>
                                      </div>
                                    )}
                                    {booking.details.linkedinProfile && (
                                      <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                                        <div className="flex items-center gap-2 text-xs text-blue-500 mb-1">
                                          <LinkIcon className="w-3 h-3" /> LinkedIn
                                        </div>
                                        <a
                                          href={booking.details.linkedinProfile}
                                          target="_blank"
                                          className="text-xs text-zinc-300 hover:text-white break-all"
                                        >
                                          {booking.details.linkedinProfile}
                                        </a>
                                      </div>
                                    )}
                                    {booking.details.notes && (
                                      <div className="bg-zinc-950 p-2 rounded border border-zinc-800">
                                        <div className="text-xs text-zinc-400 mb-1">Notes:</div>
                                        <div className="text-xs text-zinc-300 italic">
                                          "{booking.details.notes}"
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                ) : (
                                  // Mock Interview - Show compact links
                                  <>
                                    {booking.details.resumeLink && (
                                      <a
                                        href={booking.details.resumeLink}
                                        target="_blank"
                                        className="flex items-center gap-2 text-xs text-blue-400 hover:underline"
                                      >
                                        <FileText className="w-3 h-3" /> Resume
                                      </a>
                                    )}
                                    {booking.details.projectLink && (
                                      <a
                                        href={booking.details.projectLink}
                                        target="_blank"
                                        className="flex items-center gap-2 text-xs text-green-400 hover:underline"
                                      >
                                        <Github className="w-3 h-3" /> Project
                                      </a>
                                    )}
                                    {booking.details.linkedinProfile && (
                                      <a
                                        href={booking.details.linkedinProfile}
                                        target="_blank"
                                        className="flex items-center gap-2 text-xs text-blue-500 hover:underline"
                                      >
                                        <LinkIcon className="w-3 h-3" /> LinkedIn
                                      </a>
                                    )}
                                    {booking.details.notes && (
                                      <div className="text-xs text-zinc-400 italic mt-1 bg-zinc-950 p-2 rounded border border-zinc-800 max-w-[200px]">
                                        "{booking.details.notes}"
                                      </div>
                                    )}
                                  </>
                                )}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <span
                                className={`px-2 py-1 rounded text-[10px] uppercase font-bold tracking-wider ${
                                  booking.status === 'confirmed'
                                    ? 'bg-green-500/10 text-green-500 border border-green-500/20'
                                    : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                                }`}
                              >
                                {booking.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 text-right">
                              {activePlusTab === 'resume-review' ? (
                                // Resume & Project Review - Show custom email button
                                <button
                                  onClick={() => handleConfirmReview(booking)}
                                  className="flex items-center gap-2 text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded font-bold transition-colors"
                                >
                                  <Mail className="w-3 h-3" /> Send Email
                                </button>
                              ) : activePlusTab === 'weekly-guidance' ? (
                                // Weekly Guidance - Show subscription approval button
                                booking.status === 'pending' ? (
                                  <button
                                    onClick={() => handleApproveSubscription(booking)}
                                    className="flex items-center gap-2 text-xs bg-green-600 hover:bg-green-500 text-white px-3 py-1.5 rounded font-bold transition-colors"
                                  >
                                    <CheckCircle2 className="w-3 h-3" /> Approve Subscription
                                  </button>
                                ) : (
                                  <div className="text-xs text-zinc-500 flex items-center justify-end gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-green-500" /> Subscription
                                    Active
                                  </div>
                                )
                              ) : activePlusTab === 'live-job-apply' ? (
                                // Job Apply - Show meeting link input (same as mock interview)
                                selectedBookingId === booking.id ? (
                                  <div className="flex items-center gap-2 justify-end animate-in fade-in slide-in-from-right-4">
                                    <input
                                      type="text"
                                      placeholder="Paste meeting link..."
                                      className="bg-black border border-zinc-700 rounded px-2 py-1 text-xs text-white w-40 outline-none focus:border-green-500"
                                      value={meetingLinkInput}
                                      onChange={e => setMeetingLinkInput(e.target.value)}
                                    />
                                    <button
                                      onClick={() => handleSendMeetingLink(booking)}
                                      className="p-1.5 bg-green-600 rounded text-white hover:bg-green-500"
                                      title="Send Mail"
                                    >
                                      <Send className="w-3 h-3" />
                                    </button>
                                    <button
                                      onClick={() => setSelectedBookingId(null)}
                                      className="p-1.5 bg-zinc-800 rounded text-zinc-400 hover:text-white"
                                    >
                                      <X className="w-3 h-3" />
                                    </button>
                                  </div>
                                ) : booking.status === 'pending' ? (
                                  <button
                                    onClick={() => setSelectedBookingId(booking.id!)}
                                    className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded font-bold transition-colors"
                                  >
                                    Confirm & Send Link
                                  </button>
                                ) : (
                                  <div className="text-xs text-zinc-500 flex items-center justify-end gap-1">
                                    <CheckCircle2 className="w-3 h-3 text-green-500" /> Confirmed
                                  </div>
                                )
                              ) : selectedBookingId === booking.id ? (
                                // Mock Interview - Show meeting link input
                                <div className="flex items-center gap-2 justify-end animate-in fade-in slide-in-from-right-4">
                                  <input
                                    type="text"
                                    placeholder="Paste meeting link..."
                                    className="bg-black border border-zinc-700 rounded px-2 py-1 text-xs text-white w-40 outline-none focus:border-green-500"
                                    value={meetingLinkInput}
                                    onChange={e => setMeetingLinkInput(e.target.value)}
                                  />
                                  <button
                                    onClick={() => handleSendMeetingLink(booking)}
                                    className="p-1.5 bg-green-600 rounded text-white hover:bg-green-500"
                                    title="Send Mail"
                                  >
                                    <Send className="w-3 h-3" />
                                  </button>
                                  <button
                                    onClick={() => setSelectedBookingId(null)}
                                    className="p-1.5 bg-zinc-800 rounded text-zinc-400 hover:text-white"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </div>
                              ) : booking.status === 'pending' ? (
                                <button
                                  onClick={() => setSelectedBookingId(booking.id!)}
                                  className="text-xs bg-blue-600 hover:bg-blue-500 text-white px-3 py-1.5 rounded font-bold transition-colors"
                                >
                                  Confirm & Send Link
                                </button>
                              ) : (
                                <div className="text-xs text-zinc-500 flex items-center justify-end gap-1">
                                  <CheckCircle2 className="w-3 h-3 text-green-500" /> Confirmed
                                </div>
                              )}
                            </td>
                          </tr>
                        ))}
                      {bookings.filter(b => b.type === activePlusTab).length === 0 && (
                        <tr>
                          <td colSpan={5} className="px-6 py-8 text-center text-zinc-500 italic">
                            No bookings found for this category.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </Card>
            </div>
          )}

          {/* ======================= SUBSCRIPTION MANAGER TAB ======================= */}
          {activeTab === 'subscription' && (
            <div className="lg:col-span-12">
              <div className="grid lg:grid-cols-4 gap-8">
                {/* Event Form */}
                <div className="lg:col-span-2">
                  <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl max-h-[85vh] overflow-y-auto custom-scrollbar">
                    <div className="flex items-center justify-between mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-purple-500" />{' '}
                        {editingSubscriptionId ? 'Edit Event' : 'Create Event'}
                      </h3>
                      {editingSubscriptionId && (
                        <button
                          onClick={handleCancelSubscriptionEdit}
                          className="p-2 bg-zinc-800 rounded-lg text-zinc-400 hover:text-white border border-zinc-700 hover:border-white transition-colors"
                          title="Cancel Edit"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                    <form onSubmit={handleSubscriptionEventSubmit} className="space-y-4">
                      <Input
                        label="Event Title"
                        placeholder="e.g. Advanced React Workshop"
                        value={subscriptionForm.title}
                        onChange={e =>
                          setSubscriptionForm({ ...subscriptionForm, title: e.target.value })
                        }
                        required
                      />

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase flex items-center gap-2">
                          Event Type
                        </label>
                        <select
                          className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-base text-white placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                          value={subscriptionForm.type}
                          onChange={e =>
                            setSubscriptionForm({ ...subscriptionForm, type: e.target.value })
                          }
                        >
                          <option value="meeting">🤝 Meeting</option>
                          <option value="live">🔴 Live Session</option>
                        </select>
                      </div>

                      <MarkdownInput
                        label="Description"
                        value={subscriptionForm.description}
                        onChange={value =>
                          setSubscriptionForm({ ...subscriptionForm, description: value })
                        }
                        placeholder="Event description with **markdown** support..."
                        rows={4}
                        previewPosition="bottom"
                      />

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Date & Time</label>
                        <div className="grid grid-cols-2 gap-4">
                          <Input
                            label="Date"
                            type="date"
                            value={subscriptionForm.date}
                            onChange={e =>
                              setSubscriptionForm({ ...subscriptionForm, date: e.target.value })
                            }
                            required
                          />
                          <Input
                            label="Time"
                            type="time"
                            value={subscriptionForm.time}
                            onChange={e =>
                              setSubscriptionForm({ ...subscriptionForm, time: e.target.value })
                            }
                            required
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <label className="text-sm font-medium text-white">Meeting Link</label>
                        <Input
                          placeholder="https://meet.google.com/..."
                          value={subscriptionForm.meetingLink}
                          onChange={e =>
                            setSubscriptionForm({
                              ...subscriptionForm,
                              meetingLink: e.target.value,
                            })
                          }
                        />
                      </div>

                      <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase flex items-center gap-2">
                          <Activity className="w-3 h-3" /> Status
                        </label>
                        <select
                          className="w-full rounded-xl border border-zinc-700 bg-black px-4 py-3 text-base text-white placeholder:text-zinc-500 focus:border-purple-500 focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                          value={subscriptionForm.status}
                          onChange={e =>
                            setSubscriptionForm({ ...subscriptionForm, status: e.target.value })
                          }
                        >
                          <option value="upcoming">📅 Upcoming</option>
                          <option value="live">🔴 Live Now</option>
                          <option value="completed">✅ Completed</option>
                          <option value="cancelled">❌ Cancelled</option>
                        </select>
                      </div>

                      <div className="flex items-center justify-between bg-gradient-to-r from-purple-900/20 to-pink-900/20 p-4 rounded-xl border border-purple-700/30">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-purple-500/10 rounded-lg border border-purple-500/20">
                            <Crown className="w-4 h-4 text-yellow-400" />
                          </div>
                          <div>
                            <h4 className="font-bold text-white text-sm">Plus Members Only</h4>
                            <p className="text-xs text-zinc-400">Only visible to premium members</p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setSubscriptionForm({
                              ...subscriptionForm,
                              isPlusOnly: !subscriptionForm.isPlusOnly,
                            })
                          }
                          className={`w-12 h-6 rounded-full transition-colors relative ${
                            subscriptionForm.isPlusOnly ? 'bg-purple-600' : 'bg-zinc-700'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 bg-white rounded-full transition-transform absolute top-0.5 ${
                              subscriptionForm.isPlusOnly ? 'translate-x-6' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>

                      <div className="flex gap-3 pt-4 border-t border-zinc-800">
                        {editingSubscriptionId && (
                          <Button
                            fullWidth
                            variant="secondary"
                            onClick={handleCancelSubscriptionEdit}
                            type="button"
                            className="flex items-center gap-2"
                          >
                            <X className="w-4 h-4" /> Cancel
                          </Button>
                        )}
                        <Button
                          fullWidth
                          type="submit"
                          disabled={isSubmitting}
                          className="flex items-center justify-center gap-2"
                        >
                          {isSubmitting ? (
                            <>
                              <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                              Saving...
                            </>
                          ) : editingSubscriptionId ? (
                            <>
                              <CheckCircle2 className="w-4 h-4" /> Update Event
                            </>
                          ) : (
                            <>
                              <Calendar className="w-4 h-4" /> Create Event
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  </Card>
                </div>

                {/* Events List */}
                <div className="lg:col-span-2">
                  <div className="flex items-center justify-between mb-6">
                    <div className="flex items-center gap-3">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                        <Video className="w-5 h-5 text-purple-500" /> Subscription Events
                      </h3>
                      <div className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-bold">
                        {subscriptionEvents.length} events
                      </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-zinc-500 bg-zinc-800/50 px-3 py-2 rounded-lg border border-zinc-700">
                      <Crown className="w-4 h-4 text-yellow-500" />
                      Plus Members Only
                    </div>
                  </div>

                  <div className="space-y-4">
                    {subscriptionEvents.length === 0 ? (
                      <Card className="p-12 border-zinc-800 bg-zinc-900/50 text-center">
                        <div className="w-16 h-16 bg-zinc-800 rounded-full flex items-center justify-center mx-auto mb-4">
                          <Calendar className="w-8 h-8 text-zinc-600" />
                        </div>
                        <h4 className="text-white font-semibold text-lg mb-2">No Events Yet</h4>
                        <p className="text-zinc-500 text-sm max-w-md mx-auto">
                          Create your first meeting or live event for plus members to get started.
                        </p>
                        <div className="mt-6 flex justify-center">
                          <div className="text-xs text-zinc-600 flex items-center gap-2">
                            <Crown className="w-3 h-3" />
                            Events will be visible to premium members only
                          </div>
                        </div>
                      </Card>
                    ) : (
                      subscriptionEvents.map(event => (
                        <Card
                          key={event.id}
                          className="p-6 border-zinc-800 bg-zinc-900/50 hover:border-purple-700/50 hover:bg-zinc-900/70 transition-all group overflow-hidden"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-3">
                                <h4 className="font-bold text-white text-lg">{event.title}</h4>
                                <div className="flex items-center gap-2 flex-wrap">
                                  {event.isPlusOnly && (
                                    <span className="px-2 py-1 rounded-full bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-400 border border-yellow-500/30 text-[10px] font-bold uppercase flex items-center gap-1">
                                      <Crown className="w-3 h-3" /> Plus Only
                                    </span>
                                  )}
                                  <span
                                    className={`px-2 py-1 rounded-full text-[10px] uppercase font-bold tracking-wider border ${
                                      event.status === 'completed'
                                        ? 'bg-green-500/10 text-green-400 border-green-500/30'
                                        : event.status === 'live'
                                          ? 'bg-red-500/10 text-red-400 border-red-500/30 animate-pulse'
                                          : event.status === 'cancelled'
                                            ? 'bg-red-500/10 text-red-400 border-red-500/30'
                                            : 'bg-blue-500/10 text-blue-400 border-blue-500/30'
                                    }`}
                                  >
                                    {event.status === 'live' && '🔴 '}
                                    {event.status === 'upcoming' && '📅 '}
                                    {event.status === 'completed' && '✅ '}
                                    {event.status === 'cancelled' && '❌ '}
                                    {event.status}
                                  </span>
                                  <span className="px-2 py-1 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/30 text-[10px] font-bold uppercase">
                                    {event.type === 'meeting' ? '🤝 Meeting' : '🔴 Live'}
                                  </span>
                                </div>
                              </div>

                              {event.description && (
                                <div className="text-sm text-zinc-300 mb-4 bg-zinc-800/30 p-3 rounded-lg border border-zinc-700/50">
                                  <MarkdownRenderer
                                    content={event.description}
                                    className="text-sm prose prose-invert prose-headings:text-white prose-p:text-zinc-300"
                                  />
                                </div>
                              )}

                              <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400">
                                <span className="flex items-center gap-1 bg-zinc-800/50 px-2 py-1 rounded border border-zinc-700">
                                  <Calendar className="w-3 h-3 text-purple-400" />
                                  {new Date(event.date).toLocaleDateString('en-US', {
                                    weekday: 'short',
                                    month: 'short',
                                    day: 'numeric',
                                  })}
                                </span>
                                <span className="flex items-center gap-1 bg-zinc-800/50 px-2 py-1 rounded border border-zinc-700">
                                  <Clock className="w-3 h-3 text-purple-400" />
                                  {event.time}
                                </span>
                                {event.meetingLink && (
                                  <a
                                    href={event.meetingLink}
                                    target="_blank"
                                    className="flex items-center gap-1 text-purple-400 hover:text-purple-300 bg-purple-500/10 px-2 py-1 rounded border border-purple-500/30 transition-colors"
                                  >
                                    <LinkIcon className="w-3 h-3" />
                                    Join Meeting
                                  </a>
                                )}
                              </div>
                            </div>

                            <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-all ml-4">
                              <button
                                onClick={() => handleEditSubscriptionEvent(event)}
                                className="p-2 bg-zinc-800 rounded-lg text-zinc-500 hover:text-white border border-zinc-700 hover:border-purple-500 transition-all hover:bg-purple-500/10"
                                title="Edit Event"
                              >
                                <Pencil className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteSubscriptionEvent(event.id)}
                                className="p-2 bg-zinc-800 rounded-lg text-zinc-500 hover:text-red-500 border border-zinc-700 hover:border-red-500 transition-all hover:bg-red-500/10"
                                title="Delete Event"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </Card>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* --- EDIT COURSE MODAL --- */}
        {editingCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl">
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#09090b] sticky top-0 z-10">
                <h2 className="text-xl font-bold text-white">Edit Course</h2>
                <button
                  onClick={() => setEditingCourse(null)}
                  className="text-zinc-400 hover:text-white"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
              <div className="p-6 space-y-6">
                {/* Basic Info */}
                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="Title"
                    value={editingCourse.title}
                    onChange={e => setEditingCourse({ ...editingCourse, title: e.target.value })}
                  />
                  <Input
                    label="Start Date"
                    type="date"
                    value={editingCourse.startDate}
                    onChange={e =>
                      setEditingCourse({ ...editingCourse, startDate: e.target.value })
                    }
                  />
                </div>
                <Input
                  label="Duration"
                  value={editingCourse.duration}
                  onChange={e => setEditingCourse({ ...editingCourse, duration: e.target.value })}
                />
                <Input
                  label="Description"
                  value={editingCourse.description}
                  onChange={e =>
                    setEditingCourse({ ...editingCourse, description: e.target.value })
                  }
                />
                <Input
                  label="Language"
                  value={editingCourse.language}
                  onChange={e => setEditingCourse({ ...editingCourse, language: e.target.value })}
                />
                {/* Media */}
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-white">Thumbnail URL</label>
                    <Input
                      value={editingCourse.thumbnailUrl}
                      onChange={e =>
                        setEditingCourse({ ...editingCourse, thumbnailUrl: e.target.value })
                      }
                      placeholder="/thumbnail/1.jpeg or https://..."
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div></div> {/* Empty div to maintain grid layout */}
                    <Input
                      label="Trailer Video"
                      value={editingCourse.launchVideoUrl}
                      onChange={e =>
                        setEditingCourse({ ...editingCourse, launchVideoUrl: e.target.value })
                      }
                    />
                  </div>
                </div>
                {/* Prerequisites */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase">Prerequisites</label>
                  <textarea
                    className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white min-h-[100px]"
                    value={editingCourse.prerequisitesInput}
                    onChange={e =>
                      setEditingCourse({ ...editingCourse, prerequisitesInput: e.target.value })
                    }
                  />
                </div>
                {/* Outcomes */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase">
                    Learning Outcomes
                  </label>
                  <div className="flex gap-2">
                    <Input id="edit-outcome" placeholder="Add outcome" />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const val = (document.getElementById('edit-outcome') as HTMLInputElement)
                          .value;
                        if (val) {
                          setEditingCourse({
                            ...editingCourse,
                            learningOutcomes: [...(editingCourse.learningOutcomes || []), val],
                          });
                          (document.getElementById('edit-outcome') as HTMLInputElement).value = '';
                        }
                      }}
                    >
                      +
                    </Button>
                  </div>
                  {(editingCourse.learningOutcomes || []).map((o: string, i: number) => (
                    <div
                      key={i}
                      className="text-xs bg-zinc-900 p-2 rounded flex justify-between border border-zinc-800 text-zinc-300"
                    >
                      {o}{' '}
                      <button
                        onClick={() =>
                          setEditingCourse({
                            ...editingCourse,
                            learningOutcomes: editingCourse.learningOutcomes.filter(
                              (_: any, idx: number) => idx !== i
                            ),
                          })
                        }
                        className="text-red-500"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
                {/* Resources */}
                <div className="space-y-3">
                  <label className="text-xs font-bold text-zinc-400 uppercase">Resources</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input id="edit-res-title" placeholder="Title" />
                    <select
                      id="edit-res-type"
                      className="bg-black border border-zinc-700 text-white text-sm rounded-xl px-3 outline-none focus:border-red-500"
                      defaultValue="github"
                    >
                      <option value="github">GitHub</option>
                      <option value="notes">Notes</option>
                      <option value="coding">Coding</option>
                      <option value="discord">Discord</option>
                    </select>
                  </div>
                  <Input id="edit-res-link" placeholder="Link" />
                  <Input id="edit-res-desc" placeholder="Description" />
                  <Button
                    type="button"
                    size="sm"
                    fullWidth
                    variant="secondary"
                    onClick={() => {
                      const t = (document.getElementById('edit-res-title') as HTMLInputElement)
                        .value;
                      const l = (document.getElementById('edit-res-link') as HTMLInputElement)
                        .value;
                      const type = (document.getElementById('edit-res-type') as HTMLSelectElement)
                        .value;
                      const desc = (document.getElementById('edit-res-desc') as HTMLInputElement)
                        .value;
                      if (t && l) {
                        setEditingCourse({
                          ...editingCourse,
                          resources: [
                            ...(editingCourse.resources || []),
                            { title: t, link: l, type: type, desc: desc },
                          ],
                        });
                        (document.getElementById('edit-res-title') as HTMLInputElement).value = '';
                        (document.getElementById('edit-res-link') as HTMLInputElement).value = '';
                        (document.getElementById('edit-res-desc') as HTMLInputElement).value = '';
                        (document.getElementById('edit-res-type') as HTMLSelectElement).value =
                          'github';
                      }
                    }}
                  >
                    Add Resource
                  </Button>
                  <div className="space-y-2 mt-2">
                    {editingCourse.resources?.map((r: any, i: number) => (
                      <div
                        key={i}
                        className="text-xs bg-zinc-900 p-2 rounded flex justify-between items-center border border-zinc-700/50 text-zinc-300"
                      >
                        <span className="flex items-center gap-2">
                          {getResourceIcon(r.type)} <b>{r.title}</b>
                        </span>
                        <button
                          onClick={() =>
                            setEditingCourse({
                              ...editingCourse,
                              resources: editingCourse.resources.filter(
                                (_: any, idx: number) => idx !== i
                              ),
                            })
                          }
                          className="text-red-500"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
                {/* FAQ */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-zinc-400 uppercase">FAQ</label>
                  <div className="flex gap-2">
                    <Input id="faq-q" placeholder="Question" />
                    <Input id="faq-a" placeholder="Answer" />
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => {
                        const q = (document.getElementById('faq-q') as HTMLInputElement).value;
                        const a = (document.getElementById('faq-a') as HTMLInputElement).value;
                        if (q && a) {
                          setEditingCourse({
                            ...editingCourse,
                            faq: [...(editingCourse.faq || []), { question: q, answer: a }],
                          });
                          (document.getElementById('faq-q') as HTMLInputElement).value = '';
                          (document.getElementById('faq-a') as HTMLInputElement).value = '';
                        }
                      }}
                    >
                      +
                    </Button>
                  </div>
                  {editingCourse.faq?.map((f: any, i: number) => (
                    <div
                      key={i}
                      className="text-xs bg-zinc-900 p-2 rounded flex justify-between border border-zinc-800 text-zinc-300"
                    >
                      <span>{f.question}</span>{' '}
                      <button
                        onClick={() =>
                          setEditingCourse({
                            ...editingCourse,
                            faq: editingCourse.faq.filter((_: any, idx: number) => idx !== i),
                          })
                        }
                        className="text-red-500"
                      >
                        ✕
                      </button>
                    </div>
                  ))}
                </div>
              </div>
              <div className="p-6 border-t border-zinc-800 bg-[#09090b] sticky bottom-0 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setEditingCourse(null)}>
                  Cancel
                </Button>
                <Button onClick={handleUpdateCourse}>Save Changes</Button>
              </div>
            </div>
          </div>
        )}

        {/* --- CUSTOM CONFIRM MODAL --- */}
        {confirmModal && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setConfirmModal(null)}
            />
            <div className="relative bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-sm shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
              <h2 className="text-xl font-bold text-white mb-2">{confirmModal.title}</h2>
              <p className="text-zinc-400 text-sm mb-6">{confirmModal.message}</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmModal(null)}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-bold rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmModal.onConfirm}
                  className={`flex-1 py-3 text-white text-sm font-bold rounded-lg transition-colors ${confirmModal.isDestructive ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'}`}
                >
                  {confirmModal.actionLabel}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* --- XP MODAL --- */}
        {showXPModal && selectedUser && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              onClick={() => setShowXPModal(false)}
            />
            <div className="relative bg-zinc-950 border border-zinc-800 rounded-2xl w-full max-w-md shadow-2xl p-6 animate-in fade-in zoom-in-95 duration-200">
              <h2 className="text-xl font-bold text-white mb-1">Adjust XP</h2>
              <p className="text-zinc-500 text-sm mb-6">
                Modify experience points for{' '}
                <span className="text-white font-medium">{selectedUser.displayName}</span>.
              </p>
              <div className="space-y-4">
                <div className="flex bg-zinc-900 p-1 rounded-lg">
                  <button
                    onClick={() => setXpAction('give')}
                    className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${xpAction === 'give' ? 'bg-zinc-800 text-green-500 shadow-sm' : 'text-zinc-500 hover:text-white'}`}
                  >
                    Give XP
                  </button>
                  <button
                    onClick={() => setXpAction('remove')}
                    className={`flex-1 py-2 text-sm font-bold rounded-md transition-all ${xpAction === 'remove' ? 'bg-zinc-800 text-red-500 shadow-sm' : 'text-zinc-500 hover:text-white'}`}
                  >
                    Remove XP
                  </button>
                </div>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">
                      Amount
                    </label>
                    <input
                      type="number"
                      value={xpAmount}
                      onChange={e => setXpAmount(e.target.value)}
                      placeholder="0"
                      className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white focus:border-red-500 outline-none font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-zinc-500 uppercase mb-1 block">
                      Reason
                    </label>
                    <textarea
                      value={xpReason}
                      onChange={e => setXpReason(e.target.value)}
                      placeholder="Optional note..."
                      className="w-full bg-black border border-zinc-800 rounded-lg p-3 text-white text-sm focus:border-red-500 outline-none resize-none h-20"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setShowXPModal(false)}
                    className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-800 text-white text-sm font-bold rounded-lg transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleXPAction}
                    disabled={isSubmitting || !xpAmount}
                    className={`flex-1 py-3 text-white text-sm font-bold rounded-lg transition-colors ${xpAction === 'give' ? 'bg-green-600 hover:bg-green-700' : 'bg-red-600 hover:bg-red-700'} disabled:opacity-50 disabled:cursor-not-allowed`}
                  >
                    {isSubmitting ? 'Saving...' : 'Confirm'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Container>
    </AppShell>
  );
}
