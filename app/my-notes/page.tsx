'use client';

import { useState, useEffect } from 'react';
import { useAuthGuard } from '@/lib/useAuthGuard';
import AppShell from '@/components/ui/AppShell';
import Container from '@/components/ui/Container';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Footer from '@/components/layout/Footer';
import {
  collection,
  query,
  getDocs,
  addDoc,
  deleteDoc,
  doc,
  serverTimestamp,
  orderBy,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

interface Note {
  id: string;
  content: string;
  createdAt: {
    toDate: () => Date;
  };
}

export default function MyNotesPage() {
  const user = useAuthGuard();
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNote, setNewNote] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const q = query(collection(db, 'users', user.uid, 'notes'), orderBy('createdAt', 'desc'));
      getDocs(q).then(snap => {
        setNotes(snap.docs.map(d => ({ id: d.id, ...d.data() }) as Note));
        setLoading(false);
      });
    }
  }, [user]);

  async function handleAddNote(e: React.FormEvent) {
    e.preventDefault();
    if (!newNote.trim() || !user) return;

    const noteData = {
      content: newNote,
      createdAt: serverTimestamp(),
    };

    const docRef = await addDoc(collection(db, 'users', user.uid, 'notes'), noteData);
    setNotes([{ id: docRef.id, ...noteData, createdAt: { toDate: () => new Date() } }, ...notes]);
    setNewNote('');
  }

  async function handleDelete(id: string) {
    if (!user) return;
    await deleteDoc(doc(db, 'users', user.uid, 'notes', id));
    setNotes(notes.filter(n => n.id !== id));
  }

  if (!user) return null;

  return (
    <AppShell>
      <Container className="pt-8">
        <h1 className="text-3xl font-bold text-white mb-8">My Notes</h1>

        <div className="grid gap-8 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Card className="p-6 border-white/10 bg-white/5 sticky top-24">
              <h3 className="font-bold text-white mb-4">Add a new note</h3>
              <form onSubmit={handleAddNote} className="space-y-4">
                <textarea
                  className="w-full rounded-md border border-white/10 bg-black/50 p-3 text-sm text-white placeholder:text-muted-foreground focus:border-primary focus:outline-none min-h-[150px]"
                  placeholder="Write down your thoughts, code snippets, or ideas..."
                  value={newNote}
                  onChange={e => setNewNote(e.target.value)}
                  required
                />
                <Button type="submit" disabled={!newNote.trim()}>
                  Save Note
                </Button>
              </form>
            </Card>
          </div>

          <div className="lg:col-span-8 space-y-4">
            {loading ? (
              <div className="text-center text-muted-foreground py-10">Loading notes...</div>
            ) : notes.length === 0 ? (
              <div className="text-center text-muted-foreground py-10 border border-dashed border-white/10 rounded-xl">
                No notes yet. Start writing!
              </div>
            ) : (
              notes.map(note => (
                <Card
                  key={note.id}
                  className="p-5 border-white/5 bg-white/5 hover:border-primary/20 transition-all group relative"
                >
                  <div className="whitespace-pre-wrap text-sm text-gray-300 leading-relaxed">
                    {note.content}
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/5 pt-4">
                    <span className="text-xs text-muted-foreground">
                      {note.createdAt?.toDate
                        ? note.createdAt.toDate().toLocaleDateString()
                        : 'Just now'}
                    </span>
                    <button
                      onClick={() => handleDelete(note.id)}
                      className="text-xs text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:underline"
                    >
                      Delete
                    </button>
                  </div>
                </Card>
              ))
            )}
          </div>
        </div>
      </Container>
      <Footer />
    </AppShell>
  );
}
