"use client";

import { useState, useEffect } from "react";
import { useAuthGuard } from "@/lib/useAuthGuard";
import AppShell from "@/components/ui/AppShell";
import Container from "@/components/ui/Container";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { createCourse, deleteCourse, getAllCourses, updateCourse } from "@/services/admin.service";
import { useRouter } from "next/navigation";
import { db } from "@/lib/firebase"; 
import { collection, addDoc, getDocs, deleteDoc, updateDoc, doc, query, orderBy, serverTimestamp } from "firebase/firestore";
import { 
  Plus, Trash2, ExternalLink, Image as ImageIcon, 
  FileText, List, HelpCircle, Edit, X, Clock, 
  Megaphone, Calendar, Users, Video, Link as LinkIcon,
  Github, Terminal, MessageCircle 
} from "lucide-react";

// 🔒 SECURITY
const ADMIN_EMAILS = ["krishgupta0072@gmail.com"]; 

// --- TYPES ---
type Resource = { title: string; type: string; link: string; desc: string };
type FAQ = { question: string; answer: string };

export default function AdminDashboard() {
  const user = useAuthGuard();
  const router = useRouter();
  
  // --- TABS STATE ---
  const [activeTab, setActiveTab] = useState<"courses" | "announcements" | "events">("courses");

  // --- COURSES STATE ---
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // Course Form
  const [newTitle, setNewTitle] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [startDate, setStartDate] = useState("");
  const [duration, setDuration] = useState("");
  const [language, setLanguage] = useState("Hinglish");
  const [thumbnailUrl, setThumbnailUrl] = useState("/course-placeholder.jpeg");
  const [videoUrl, setVideoUrl] = useState("");
  const [prereqsInput, setPrereqsInput] = useState(""); 
  
  // Dynamic Lists (Create)
  const [outcomes, setOutcomes] = useState<string[]>([]);
  const [currOutcome, setCurrOutcome] = useState("");

  const [resources, setResources] = useState<Resource[]>([]);
  const [resForm, setResForm] = useState<Resource>({ title: "", type: "github", link: "", desc: "" });

  const [faqs, setFaqs] = useState<FAQ[]>([]);
  const [faqForm, setFaqForm] = useState<FAQ>({ question: "", answer: "" });
  
  const [editingCourse, setEditingCourse] = useState<any>(null);

  // --- ANNOUNCEMENTS STATE ---
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [annForm, setAnnForm] = useState({ title: "", message: "", type: "info", link: "", linkLabel: "" });
  const [editingAnnId, setEditingAnnId] = useState<string | null>(null);

  // --- EVENTS STATE ---
  const [events, setEvents] = useState<any[]>([]);
  const [eventForm, setEventForm] = useState({ title: "", host: "", time: "", type: "live_class", link: "" });

  // --- HELPER: ICON MAP ---
  const getResourceIcon = (type: string) => {
      switch(type) {
          case 'github': return <Github className="w-3 h-3" />;
          case 'notes': return <FileText className="w-3 h-3" />;
          case 'coding': return <Terminal className="w-3 h-3" />;
          case 'discord': return <MessageCircle className="w-3 h-3" />;
          default: return <LinkIcon className="w-3 h-3" />;
      }
  };

  // --- FETCH DATA ---
  const fetchCourses = async () => {
    try { const res = await getAllCourses(); setCourses(res); } 
    catch (error) { console.error("Failed to fetch courses:", error); } 
    finally { setLoading(false); }
  };

  const fetchAnnouncements = async () => {
    try {
        const q = query(collection(db, "announcements"), orderBy("timestamp", "desc"));
        const snapshot = await getDocs(q);
        setAnnouncements(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.error(e); }
  };

  const fetchEvents = async () => {
    try {
        const q = query(collection(db, "events"), orderBy("timestamp", "desc"));
        const snapshot = await getDocs(q);
        setEvents(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    } catch (e) { console.error(e); }
  };

  useEffect(() => { 
      fetchCourses(); 
      fetchAnnouncements();
      fetchEvents();
  }, []);

  // --- COURSE HANDLERS ---
  const addOutcome = () => { if (currOutcome.trim()) { setOutcomes([...outcomes, currOutcome]); setCurrOutcome(""); }};
  
  const addResource = () => { 
      if (resForm.title && resForm.link) { 
          setResources([...resources, resForm]); 
          setResForm({ title: "", type: "github", link: "", desc: "" }); 
      }
  };
  
  const addFaq = () => { 
      if (faqForm.question && faqForm.answer) { 
          setFaqs([...faqs, faqForm]); 
          setFaqForm({ question: "", answer: "" }); 
      }
  };

  const handleCreateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle || !startDate) return alert("Title and Date required");
    setIsSubmitting(true);
    const start = new Date(startDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    const status = start > today ? "Coming Soon" : "Active";
    const prerequisitesArray = prereqsInput.split("\n").map(l => l.trim()).filter(l => l.length > 0);

    await createCourse({
      title: newTitle, description: newDesc, difficulty: "Beginner",
      startDate, duration, status, isPublished: false, language, thumbnailUrl, launchVideoUrl: videoUrl,
      prerequisites: prerequisitesArray, learningOutcomes: outcomes, resources, faq: faqs
    });

    setNewTitle(""); setNewDesc(""); setStartDate(""); setDuration(""); setPrereqsInput(""); 
    setOutcomes([]); setResources([]); setFaqs([]);
    setIsSubmitting(false);
    fetchCourses(); 
  };

  const handleUpdateCourse = async () => {
    if (!editingCourse) return;
    const start = new Date(editingCourse.startDate);
    const today = new Date();
    today.setHours(0,0,0,0);
    const status = start > today ? "Coming Soon" : "Active";
    const prereqs = editingCourse.prerequisitesInput.split("\n").map((l: string) => l.trim()).filter((l: string) => l.length > 0);

    await updateCourse(editingCourse.id, {
      title: editingCourse.title || "",
      description: editingCourse.description || "",
      startDate: editingCourse.startDate || "",
      duration: editingCourse.duration || "",
      status: status,
      language: editingCourse.language || "Hinglish",
      thumbnailUrl: editingCourse.thumbnailUrl || "",
      launchVideoUrl: editingCourse.launchVideoUrl || "",
      prerequisites: prereqs,
      learningOutcomes: editingCourse.learningOutcomes || [],
      resources: editingCourse.resources || [],
      faq: editingCourse.faq || []
    });
    setEditingCourse(null);
    fetchCourses();
  };

  const handleEditClick = (course: any) => {
    setEditingCourse({
      ...course,
      title: course.title || "",
      description: course.description || "",
      language: course.language || "Hinglish",
      thumbnailUrl: course.thumbnailUrl || "",
      launchVideoUrl: course.launchVideoUrl || "",
      startDate: course.startDate || "",
      duration: course.duration || "",
      prerequisitesInput: (course.prerequisites || []).join("\n"),
      learningOutcomes: course.learningOutcomes || [],
      resources: course.resources || [],
      faq: course.faq || []
    });
  };

  // --- ANNOUNCEMENT HANDLERS ---
  const handleAnnouncementSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!annForm.title || !annForm.message) return;
      setIsSubmitting(true);

      try {
        if (editingAnnId) {
            // Update Existing
            const docRef = doc(db, "announcements", editingAnnId);
            await updateDoc(docRef, { ...annForm });
            setEditingAnnId(null);
        } else {
            // Create New
            await addDoc(collection(db, "announcements"), {
                ...annForm,
                timestamp: serverTimestamp()
            });
        }
        
        setAnnForm({ title: "", message: "", type: "info", link: "", linkLabel: "" });
        fetchAnnouncements();
      } catch (error) {
          console.error(error);
      } finally {
          setIsSubmitting(false);
      }
  };

  const handleEditAnnouncement = (ann: any) => {
      setAnnForm({
          title: ann.title || "",
          message: ann.message || "",
          type: ann.type || "info",
          link: ann.link || "",
          linkLabel: ann.linkLabel || ""
      });
      setEditingAnnId(ann.id);
  };

  const handleDeleteAnnouncement = async (id: string) => {
      if(!confirm("Delete this announcement?")) return;
      await deleteDoc(doc(db, "announcements", id));
      fetchAnnouncements();
  };

  const handleCancelAnnEdit = () => {
      setEditingAnnId(null);
      setAnnForm({ title: "", message: "", type: "info", link: "", linkLabel: "" });
  };

  // --- EVENT HANDLERS ---
  const handleCreateEvent = async (e: React.FormEvent) => {
      e.preventDefault();
      if(!eventForm.title || !eventForm.time) return;
      setIsSubmitting(true);
      await addDoc(collection(db, "events"), {
          ...eventForm,
          timestamp: serverTimestamp()
      });
      setEventForm({ title: "", host: "", time: "", type: "live_class", link: "" });
      setIsSubmitting(false);
      fetchEvents();
  };

  const handleDeleteEvent = async (id: string) => {
      if(!confirm("Delete this event?")) return;
      await deleteDoc(doc(db, "events", id));
      fetchEvents();
  };

  if (user === undefined) return <div className="min-h-screen bg-black flex items-center justify-center text-zinc-500">Checking permissions...</div>;
  if (!user || !ADMIN_EMAILS.includes(user.email || "")) return <AppShell><Container className="pt-32 text-center"><h1 className="text-3xl font-bold text-red-500 mb-2">Access Denied</h1><a href="/"><Button>Go Home</Button></a></Container></AppShell>;

  return (
    <AppShell>
      <div className="fixed top-0 left-0 right-0 h-full bg-black -z-50" />
      
      <Container className="pt-8 pb-20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 border-b border-zinc-800 pb-6">
          <div><h1 className="text-3xl font-bold text-white">Admin Dashboard</h1><p className="text-zinc-400 text-sm mt-1">Manage platform content.</p></div>
          <div className="px-3 py-1 rounded-full bg-red-900/20 text-red-400 text-xs font-bold border border-red-900/30 flex items-center w-fit"><span className="w-2 h-2 rounded-full bg-red-500 mr-2 animate-pulse"></span> Admin Mode</div>
        </div>

        {/* --- TABS --- */}
        <div className="flex gap-2 mb-8 bg-zinc-900/50 p-1.5 rounded-xl w-fit border border-zinc-800">
            {['courses', 'announcements', 'events'].map((tab) => (
                <button 
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-all ${
                        activeTab === tab 
                        ? 'bg-red-600 text-white shadow-lg shadow-red-900/20' 
                        : 'text-zinc-500 hover:text-zinc-300 hover:bg-white/5'
                    }`}
                >
                    {tab}
                </button>
            ))}
        </div>

        <div className="grid gap-10 lg:grid-cols-12 items-start">
          
          {/* ======================= COURSES TAB ======================= */}
          {activeTab === 'courses' && (
            <>
              {/* LEFT: CREATE COURSE */}
              <div className="lg:col-span-5">
                <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl max-h-[85vh] overflow-y-auto custom-scrollbar">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Plus className="w-5 h-5 text-red-500" /> Create Course</h3>
                  <form onSubmit={handleCreateCourse} className="space-y-6">
                    
                    {/* Basic Info */}
                    <div className="space-y-4 border-b border-zinc-800 pb-4">
                        <Input label="Course Title" placeholder="e.g. System Design Cohort" value={newTitle} onChange={(e) => setNewTitle(e.target.value)} required />
                        <div className="grid grid-cols-2 gap-4">
                            <Input label="Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required />
                            <Input label="Duration" placeholder="e.g. 10 Weeks" value={duration} onChange={(e) => setDuration(e.target.value)} />
                        </div>
                        <Input label="Language" value={language} onChange={(e) => setLanguage(e.target.value)} />
                        <Input label="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} />
                    </div>
                    
                    {/* Media */}
                    <div className="space-y-4 border-b border-zinc-800 pb-4">
                        <Input label="Thumbnail URL" value={thumbnailUrl} onChange={(e) => setThumbnailUrl(e.target.value)} />
                        <Input label="Trailer Video URL" value={videoUrl} onChange={(e) => setVideoUrl(e.target.value)} />
                    </div>

                    {/* Prerequisites */}
                    <div className="space-y-2 border-b border-zinc-800 pb-4">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Prerequisites</label>
                        <textarea className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white min-h-[80px]" value={prereqsInput} onChange={(e) => setPrereqsInput(e.target.value)} />
                    </div>

                    {/* Outcomes */}
                    <div className="space-y-2 border-b border-zinc-800 pb-4">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Outcomes</label>
                        <div className="flex gap-2">
                            <Input value={currOutcome} onChange={e => setCurrOutcome(e.target.value)} placeholder="Add outcome" />
                            <Button type="button" onClick={addOutcome} size="sm">+</Button>
                        </div>
                        <div className="space-y-1 mt-2">
                            {outcomes.map((o, i) => (
                                <div key={i} className="text-xs bg-zinc-800 p-1 px-2 rounded flex justify-between">
                                    {o} 
                                    <button type="button" onClick={() => setOutcomes(outcomes.filter((_, idx) => idx !== i))} className="text-red-500">✕</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Resources */}
                    <div className="space-y-3 border-b border-zinc-800 pb-4">
                        <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest flex items-center gap-2"><FileText className="w-3 h-3" /> Resources</h4>
                        <div className="grid grid-cols-2 gap-2">
                            <Input placeholder="Title" value={resForm.title} onChange={e => setResForm({...resForm, title: e.target.value})} />
                            <select className="bg-black border border-zinc-700 text-white text-sm rounded-xl px-3 outline-none focus:border-red-500" value={resForm.type} onChange={e => setResForm({...resForm, type: e.target.value})}>
                                <option value="github">GitHub</option>
                                <option value="notes">Notes</option>
                                <option value="coding">Coding</option>
                                <option value="discord">Discord</option>
                            </select>
                        </div>
                        <Input placeholder="Link" value={resForm.link} onChange={e => setResForm({...resForm, link: e.target.value})} />
                        <Input placeholder="Description" value={resForm.desc} onChange={e => setResForm({...resForm, desc: e.target.value})} />
                        <Button type="button" onClick={addResource} size="sm" fullWidth variant="secondary">Add Resource</Button>
                        
                        <div className="space-y-2 mt-2">
                            {resources.map((r, i) => (
                                <div key={i} className="text-xs bg-zinc-800 p-2 rounded flex justify-between items-center border border-zinc-700/50 text-zinc-300">
                                    <span className="flex items-center gap-2">
                                        {getResourceIcon(r.type)} 
                                        <b>{r.title}</b> 
                                    </span>
                                    <button type="button" onClick={() => setResources(resources.filter((_, idx) => idx !== i))} className="text-red-500">✕</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* FAQ */}
                    <div className="space-y-3 border-b border-zinc-800 pb-4">
                        <h4 className="text-xs font-bold text-red-500 uppercase tracking-widest flex items-center gap-2"><HelpCircle className="w-3 h-3" /> FAQ</h4>
                        <Input placeholder="Question" value={faqForm.question} onChange={e => setFaqForm({...faqForm, question: e.target.value})} />
                        <textarea className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none min-h-[60px]" placeholder="Answer..." value={faqForm.answer} onChange={e => setFaqForm({...faqForm, answer: e.target.value})} />
                        <Button type="button" onClick={addFaq} size="sm" fullWidth variant="secondary">Add FAQ</Button>
                        
                        <div className="space-y-2 mt-2">
                            {faqs.map((f, i) => (
                                <div key={i} className="text-xs bg-zinc-800 p-2 rounded flex justify-between border border-zinc-700/50 text-zinc-300">
                                    <span className="line-clamp-1">{f.question}</span>
                                    <button type="button" onClick={() => setFaqs(faqs.filter((_, idx) => idx !== i))} className="text-red-500">✕</button>
                                </div>
                            ))}
                        </div>
                    </div>

                    <Button type="submit" disabled={isSubmitting} fullWidth>{isSubmitting ? "Creating..." : "Create Course"}</Button>
                  </form>
                </Card>
              </div>

              {/* RIGHT: COURSE LIST */}
              <div className="lg:col-span-7 space-y-6">
                <h3 className="text-lg font-bold text-white mb-4">Existing Courses ({courses.length})</h3>
                {courses.map((course) => (
                    <div key={course.id} className="group p-6 rounded-2xl border border-zinc-800 bg-zinc-900 hover:border-zinc-700 transition-all flex flex-col justify-between gap-6 shadow-sm hover:shadow-md">
                      <div className="flex-1 space-y-2">
                        <div className="flex items-center gap-3">
                          <h4 className="font-bold text-white text-xl tracking-tight">{course.title}</h4>
                          <span className={`text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded border ${course.status === 'Coming Soon' ? 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20' : 'bg-green-500/10 text-green-500 border-green-500/20'}`}>{course.status || 'Active'}</span>
                        </div>
                        <p className="text-sm text-zinc-400 line-clamp-2">{course.description}</p>
                        <div className="flex items-center gap-3 text-xs font-mono text-zinc-500 mt-2">
                            <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {course.duration || "Self Paced"}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 pt-4 border-t border-zinc-800/50">
                        <button onClick={() => router.push(`/admin/courses/${course.id}`)} className="flex-1 flex items-center justify-center gap-2 bg-white hover:bg-zinc-200 text-black text-xs font-bold uppercase tracking-wider py-2.5 rounded-lg transition-colors">Manage <ExternalLink className="w-3 h-3" /></button>
                        <button onClick={() => handleEditClick(course)} className="p-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white rounded-lg border border-zinc-700 transition-colors"><Edit className="w-4 h-4" /></button>
                        <button onClick={async () => { if(confirm("Delete?")) { await deleteCourse(course.id); fetchCourses(); }}} className="p-2.5 bg-zinc-800 hover:bg-red-900/20 text-zinc-300 hover:text-red-500 rounded-lg border border-zinc-700 hover:border-red-900/50 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </div>
                ))}
              </div>
            </>
          )}

          {/* ======================= ANNOUNCEMENTS TAB ======================= */}
          {activeTab === 'announcements' && (
            <>
              {/* LEFT: CREATE/EDIT ANNOUNCEMENT */}
              <div className="lg:col-span-5">
                <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl">
                  <div className="flex justify-between items-center mb-6">
                      <h3 className="text-lg font-bold text-white flex items-center gap-2">
                          <Megaphone className="w-5 h-5 text-red-500" /> 
                          {editingAnnId ? "Edit Announcement" : "Post Announcement"}
                      </h3>
                      {editingAnnId && <button onClick={handleCancelAnnEdit} className="text-xs text-zinc-500 hover:text-white">Cancel</button>}
                  </div>
                  
                  <form onSubmit={handleAnnouncementSubmit} className="space-y-6">
                    <Input label="Title" placeholder="e.g. System Maintenance" value={annForm.title} onChange={e => setAnnForm({...annForm, title: e.target.value})} required />
                    
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Message</label>
                        <textarea className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none min-h-[100px]" value={annForm.message} onChange={e => setAnnForm({...annForm, message: e.target.value})} required />
                    </div>

                    <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Type</label>
                        <select className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none" value={annForm.type} onChange={e => setAnnForm({...annForm, type: e.target.value})}>
                            <option value="info">Info (Blue)</option>
                            <option value="alert">Alert (Red)</option>
                            <option value="success">Success (Green)</option>
                        </select>
                    </div>

                    {/* ✅ New Link Fields */}
                    <div className="grid grid-cols-2 gap-4">
                        <Input label="Link URL" placeholder="https://..." value={annForm.link} onChange={e => setAnnForm({...annForm, link: e.target.value})} />
                        <Input label="Link Text" placeholder="e.g. Join Now" value={annForm.linkLabel} onChange={e => setAnnForm({...annForm, linkLabel: e.target.value})} />
                    </div>

                    <Button type="submit" disabled={isSubmitting} fullWidth>
                        {isSubmitting ? "Saving..." : editingAnnId ? "Update Announcement" : "Post Announcement"}
                    </Button>
                  </form>
                </Card>
              </div>

              {/* RIGHT: ANNOUNCEMENT LIST */}
              <div className="lg:col-span-7 space-y-4">
                  {announcements.map((ann) => (
                      <div key={ann.id} className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex justify-between items-start gap-4 hover:border-zinc-700 transition-colors">
                          <div className="flex-1">
                              <div className="flex items-center gap-3 mb-1">
                                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider ${
                                      ann.type === 'alert' ? 'bg-red-500/10 text-red-500 border border-red-500/20' : 
                                      ann.type === 'success' ? 'bg-green-500/10 text-green-500 border border-green-500/20' : 
                                      'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                                  }`}>{ann.type}</span>
                                  <h4 className="text-white font-bold">{ann.title}</h4>
                              </div>
                              <p className="text-sm text-zinc-400 whitespace-pre-line">{ann.message}</p>
                              {ann.link && (
                                  <a href={ann.link} target="_blank" className="text-xs text-blue-400 hover:text-blue-300 flex items-center gap-1 mt-2 font-bold uppercase tracking-wider">
                                      <LinkIcon className="w-3 h-3" /> {ann.linkLabel || "View Link"}
                                  </a>
                              )}
                          </div>
                          
                          <div className="flex gap-2">
                              <button onClick={() => handleEditAnnouncement(ann)} className="text-zinc-500 hover:text-white bg-zinc-800 p-2 rounded-lg"><Edit className="w-4 h-4" /></button>
                              <button onClick={() => handleDeleteAnnouncement(ann.id)} className="text-zinc-500 hover:text-red-500 bg-zinc-800 p-2 rounded-lg"><Trash2 className="w-4 h-4" /></button>
                          </div>
                      </div>
                  ))}
                  {announcements.length === 0 && <div className="text-zinc-500 text-center py-10">No announcements yet.</div>}
              </div>
            </>
          )}

          {/* ======================= EVENTS TAB ======================= */}
          {activeTab === 'events' && (
            <>
              {/* LEFT: CREATE EVENT */}
              <div className="lg:col-span-5">
                <Card className="p-6 border-zinc-800 bg-zinc-900 sticky top-24 shadow-xl">
                  <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2"><Calendar className="w-5 h-5 text-red-500" /> Schedule Event</h3>
                  <form onSubmit={handleCreateEvent} className="space-y-6">
                    <Input label="Event Title" placeholder="e.g. Weekly QA" value={eventForm.title} onChange={e => setEventForm({...eventForm, title: e.target.value})} required />
                    <Input label="Host Name" placeholder="e.g. CTO Bhaiya" value={eventForm.host} onChange={e => setEventForm({...eventForm, host: e.target.value})} required />
                    <Input label="Time Display" placeholder="e.g. Tomorrow, 8:00 PM" value={eventForm.time} onChange={e => setEventForm({...eventForm, time: e.target.value})} required />
                    <Input label="Join Link" placeholder="https://..." value={eventForm.link} onChange={e => setEventForm({...eventForm, link: e.target.value})} />
                    <div className="space-y-2">
                        <label className="text-xs font-bold text-zinc-400 uppercase">Type</label>
                        <select className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white focus:border-red-500 outline-none" value={eventForm.type} onChange={e => setEventForm({...eventForm, type: e.target.value})}>
                            <option value="live_class">Live Class</option>
                            <option value="meeting">Meeting</option>
                        </select>
                    </div>
                    <Button type="submit" disabled={isSubmitting} fullWidth>{isSubmitting ? "Scheduling..." : "Schedule Event"}</Button>
                  </form>
                </Card>
              </div>

              {/* RIGHT: EVENT LIST */}
              <div className="lg:col-span-7 space-y-4">
                  {events.map((ev) => (
                      <div key={ev.id} className="p-5 rounded-2xl bg-zinc-900 border border-zinc-800 flex justify-between items-center gap-4">
                          <div className="flex items-center gap-4">
                              <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                                  ev.type === 'live_class' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-blue-500/10 border-blue-500/20 text-blue-500'
                              }`}>
                                  {ev.type === 'live_class' ? <Video className="w-6 h-6" /> : <Users className="w-6 h-6" />}
                              </div>
                              <div>
                                  <h4 className="text-white font-bold">{ev.title}</h4>
                                  <div className="flex items-center gap-3 text-xs text-zinc-400 mt-1">
                                      <span className="flex items-center gap-1"><Users className="w-3 h-3" /> {ev.host}</span>
                                      <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {ev.time}</span>
                                  </div>
                              </div>
                          </div>
                          <button onClick={() => handleDeleteEvent(ev.id)} className="text-zinc-500 hover:text-red-500"><Trash2 className="w-4 h-4" /></button>
                      </div>
                  ))}
                  {events.length === 0 && <div className="text-zinc-500 text-center py-10">No upcoming events.</div>}
              </div>
            </>
          )}

        </div>

        {/* --- EDIT MODAL (UPDATED WITH ALL FIELDS) --- */}
        {editingCourse && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="bg-[#09090b] border border-zinc-800 rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto flex flex-col shadow-2xl">
              
              <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#09090b] sticky top-0 z-10">
                <h2 className="text-xl font-bold text-white">Edit Course</h2>
                <button onClick={() => setEditingCourse(null)} className="text-zinc-400 hover:text-white"><X className="w-6 h-6" /></button>
              </div>
              
              <div className="p-6 space-y-6">
                 {/* Basic Info */}
                 <div className="grid grid-cols-2 gap-4">
                    <Input label="Title" value={editingCourse.title} onChange={e => setEditingCourse({...editingCourse, title: e.target.value})} />
                    <Input label="Start Date" type="date" value={editingCourse.startDate} onChange={e => setEditingCourse({...editingCourse, startDate: e.target.value})} />
                 </div>
                 <Input label="Duration" value={editingCourse.duration} onChange={e => setEditingCourse({...editingCourse, duration: e.target.value})} />
                 <Input label="Description" value={editingCourse.description} onChange={e => setEditingCourse({...editingCourse, description: e.target.value})} />
                 <Input label="Language" value={editingCourse.language} onChange={e => setEditingCourse({...editingCourse, language: e.target.value})} />
                 
                 {/* Media */}
                 <div className="grid grid-cols-2 gap-4">
                    <Input label="Thumbnail" value={editingCourse.thumbnailUrl} onChange={e => setEditingCourse({...editingCourse, thumbnailUrl: e.target.value})} />
                    <Input label="Trailer Video" value={editingCourse.launchVideoUrl} onChange={e => setEditingCourse({...editingCourse, launchVideoUrl: e.target.value})} />
                 </div>
                 
                 {/* Prerequisites */}
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase">Prerequisites</label>
                    <textarea className="w-full rounded-xl border border-zinc-700 bg-black p-3 text-sm text-white min-h-[100px]" value={editingCourse.prerequisitesInput} onChange={e => setEditingCourse({...editingCourse, prerequisitesInput: e.target.value})} />
                 </div>

                 {/* ✅ Learning Outcomes (Edit) */}
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase">Learning Outcomes</label>
                    <div className="flex gap-2">
                        <Input id="edit-outcome" placeholder="Add outcome" />
                        <Button type="button" size="sm" onClick={() => {
                            const val = (document.getElementById('edit-outcome') as HTMLInputElement).value;
                            if(val) { 
                                setEditingCourse({...editingCourse, learningOutcomes: [...(editingCourse.learningOutcomes || []), val]});
                                (document.getElementById('edit-outcome') as HTMLInputElement).value = "";
                            }
                        }}>+</Button>
                    </div>
                    {(editingCourse.learningOutcomes || []).map((o: string, i: number) => (
                        <div key={i} className="text-xs bg-zinc-900 p-2 rounded flex justify-between border border-zinc-800 text-zinc-300">{o} <button onClick={() => setEditingCourse({...editingCourse, learningOutcomes: editingCourse.learningOutcomes.filter((_:any, idx:number) => idx !== i)})} className="text-red-500">✕</button></div>
                    ))}
                 </div>

                 {/* ✅ Resources (Edit) - Updated with Dropdown and Description */}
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
                    
                    <Button type="button" size="sm" fullWidth variant="secondary" onClick={() => {
                        const t = (document.getElementById('edit-res-title') as HTMLInputElement).value;
                        const l = (document.getElementById('edit-res-link') as HTMLInputElement).value;
                        const type = (document.getElementById('edit-res-type') as HTMLSelectElement).value;
                        const desc = (document.getElementById('edit-res-desc') as HTMLInputElement).value;
                        
                        if(t && l) {
                            setEditingCourse({
                                ...editingCourse, 
                                resources: [...(editingCourse.resources || []), { title: t, link: l, type: type, desc: desc }]
                            });
                            
                            // Reset inputs
                            (document.getElementById('edit-res-title') as HTMLInputElement).value = "";
                            (document.getElementById('edit-res-link') as HTMLInputElement).value = "";
                            (document.getElementById('edit-res-desc') as HTMLInputElement).value = "";
                            (document.getElementById('edit-res-type') as HTMLSelectElement).value = "github";
                        }
                    }}>Add Resource</Button>

                    <div className="space-y-2 mt-2">
                        {editingCourse.resources?.map((r: any, i: number) => (
                            <div key={i} className="text-xs bg-zinc-900 p-2 rounded flex justify-between items-center border border-zinc-700/50 text-zinc-300">
                                <span className="flex items-center gap-2">
                                    {getResourceIcon(r.type)} 
                                    <b>{r.title}</b> 
                                </span>
                                <button onClick={() => setEditingCourse({...editingCourse, resources: editingCourse.resources.filter((_:any, idx:number) => idx !== i)})} className="text-red-500">✕</button>
                            </div>
                        ))}
                    </div>
                 </div>

                 {/* ✅ FAQ (Edit) */}
                 <div className="space-y-2">
                    <label className="text-xs font-bold text-zinc-400 uppercase">FAQ</label>
                    <div className="flex gap-2">
                        <Input id="faq-q" placeholder="Question" />
                        <Input id="faq-a" placeholder="Answer" />
                        <Button type="button" size="sm" onClick={() => {
                            const q = (document.getElementById('faq-q') as HTMLInputElement).value;
                            const a = (document.getElementById('faq-a') as HTMLInputElement).value;
                            if(q && a) {
                                setEditingCourse({...editingCourse, faq: [...(editingCourse.faq || []), { question: q, answer: a }]});
                                (document.getElementById('faq-q') as HTMLInputElement).value = "";
                                (document.getElementById('faq-a') as HTMLInputElement).value = "";
                            }
                        }}>+</Button>
                    </div>
                    {editingCourse.faq?.map((f: any, i: number) => (
                        <div key={i} className="text-xs bg-zinc-900 p-2 rounded flex justify-between border border-zinc-800 text-zinc-300"><span>{f.question}</span> <button onClick={() => setEditingCourse({...editingCourse, faq: editingCourse.faq.filter((_:any, idx:number) => idx !== i)})} className="text-red-500">✕</button></div>
                    ))}
                 </div>

              </div>
              <div className="p-6 border-t border-zinc-800 bg-[#09090b] sticky bottom-0 flex justify-end gap-3">
                <Button variant="secondary" onClick={() => setEditingCourse(null)}>Cancel</Button>
                <Button onClick={handleUpdateCourse}>Save Changes</Button>
              </div>
            </div>
          </div>
        )}
      </Container>
    </AppShell>
  );
}