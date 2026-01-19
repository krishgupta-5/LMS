import {
  collection,
  addDoc,
  getDocs,
  doc,
  updateDoc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from '@/lib/firebase';

export type BookingType =
  | 'mock-interview'
  | 'resume-review'
  | 'weekly-guidance'
  | 'live-job-apply'
  | 'hackathon';

export interface Booking {
  id?: string;
  userId: string;
  userEmail: string;
  userName: string;
  type: BookingType;
  serviceName: string;
  amount: number;
  status: 'pending' | 'confirmed' | 'completed';
  paymentId?: string;
  bookingDate?: string;
  bookingTime?: string;
  details: {
    resumeLink?: string;
    projectLink?: string;
    linkedinProfile?: string;
    notes?: string;
  };
  meetingLink?: string;
  createdAt: any;
}

// 1. User Creates Booking
export async function createBooking(bookingData: Omit<Booking, 'id' | 'createdAt' | 'status'>) {
  try {
    await addDoc(collection(db, 'bookings'), {
      ...bookingData,
      status: 'pending',
      createdAt: serverTimestamp(),
    });
    return { success: true };
  } catch (error) {
    console.error('Error creating booking:', error);
    throw error;
  }
}

// 2. Admin Gets All Bookings
export async function getAllBookings() {
  try {
    const q = query(collection(db, 'bookings'), orderBy('createdAt', 'desc'));
    const snapshot = await getDocs(q);
    return snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }) as Booking);
  } catch (error) {
    console.error('Error fetching bookings:', error);
    return [];
  }
}

// 3. Admin Updates Booking (Sends Link / Confirms)
export async function updateBookingStatus(bookingId: string, updates: Partial<Booking>) {
  try {
    const ref = doc(db, 'bookings', bookingId);
    await updateDoc(ref, updates);
    return { success: true };
  } catch (error) {
    console.error('Error updating booking:', error);
    throw error;
  }
}
