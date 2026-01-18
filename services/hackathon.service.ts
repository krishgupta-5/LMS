import { db } from '@/lib/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';

// --- TYPES ---
export interface HackathonConfig {
  joinLink: string;
  isRegistrationOpen: boolean;
  submitLink: string;
  isSubmissionOpen: boolean;
  problemTitle: string;
  problemDesc: string;
  problemPdf: string;
  deadline: string;
  teamSize: string;
  problemRequirements: string[];
  rules: string[];
  isActive: boolean;
}

export interface TimelineEvent {
  title: string;
  date: string;
  desc: string;
  status: 'completed' | 'active' | 'upcoming';
}

// --- DEFAULT DATA ---
const DEFAULT_CONFIG: HackathonConfig = {
  joinLink:
    'https://docs.google.com/forms/d/e/1FAIpQLSfFHCMcs8GO4hMZy7QQuKAUty42T0t93Uc0LskS3-tNnw7CDQ/viewform',
  isRegistrationOpen: true,
  submitLink:
    'https://docs.google.com/forms/d/e/1FAIpQLSenJegpTFriCSISnUViiefgWlD-kFDsHKejZdUe3WVQuKcGUA/closedform',
  isSubmissionOpen: false,
  problemTitle: 'Build a Cohort-based Learning Management System (LMS)',
  problemDesc:
    "Design and build a cohort-based LMS inspired by Babua's learning philosophy. The system should focus on structured learning, clean UX, and scalability.",
  problemPdf:
    'https://github.com/team-codebug/babua-dsa-patterns-course/blob/main/BPL-Problem-Statement.pdf',
  deadline: '2026-01-01',
  teamSize: '2 Members',
  problemRequirements: [
    'Cohort creation logic',
    'Learner progress tracking',
    'Interactive Dashboard',
    'Assignment Submission',
    'Free/Paid Tier Logic',
    'Admin Controls',
  ],
  rules: [
    'Team Size: Exactly 2 members per team.',
    'Original Work: No copied projects or templates.',
    'Submission: GitHub repository + demo video.',
    'Evaluation: Product thinking, UX, and scalability.',
  ],
  isActive: false,
};

const DEFAULT_TIMELINE: TimelineEvent[] = [
  {
    title: 'REGISTRATION',
    date: '2026-01-10',
    desc: 'Register with your team of 2. Fill out the form and join the Discord community.',
    status: 'completed',
  },
  {
    title: 'REGISTRATION CLOSED',
    date: '2026-01-15',
    desc: 'Entries close. Teams are finalized and access to the repository is prepared.',
    status: 'completed',
  },
  {
    title: 'PROBLEM STATEMENT REVEALED',
    date: '2026-01-16',
    desc: 'The detailed PDF for the LMS & Cohort platform is released to all participants.',
    status: 'active',
  },
  {
    title: 'START BUILDING',
    date: '2026-01-16',
    desc: 'Coding phase begins. Build your backend, frontend, and deploy your solution.',
    status: 'upcoming',
  },
  {
    title: 'PROJECT SUBMISSION',
    date: '2026-01-26',
    desc: 'Submit your GitHub repository link and a 2-minute Loom demo video.',
    status: 'upcoming',
  },
  {
    title: 'RESULT DAY',
    date: '2026-01-31',
    desc: 'Winners announced. Internship offers rolled out to top performers.',
    status: 'upcoming',
  },
];

// --- SERVICE FUNCTIONS ---
export const getHackathonConfig = async (): Promise<HackathonConfig> => {
  try {
    const docRef = doc(db, 'hackathon', 'config');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data() as HackathonConfig;
    } else {
      // Create default config if it doesn't exist
      await setDoc(docRef, DEFAULT_CONFIG);
      return DEFAULT_CONFIG;
    }
  } catch (error) {
    console.error('Error fetching hackathon config:', error);
    return DEFAULT_CONFIG;
  }
};

export const updateHackathonConfig = async (config: Partial<HackathonConfig>): Promise<void> => {
  try {
    const docRef = doc(db, 'hackathon', 'config');
    await updateDoc(docRef, config as any);
  } catch (error) {
    console.error('Error updating hackathon config:', error);
    throw error;
  }
};

export const getTimelineEvents = async (): Promise<TimelineEvent[]> => {
  try {
    const docRef = doc(db, 'hackathon', 'timeline');
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      return docSnap.data().events as TimelineEvent[];
    } else {
      // Create default timeline if it doesn't exist
      await setDoc(docRef, { events: DEFAULT_TIMELINE });
      return DEFAULT_TIMELINE;
    }
  } catch (error) {
    console.error('Error fetching timeline events:', error);
    return DEFAULT_TIMELINE;
  }
};

export const updateTimelineEvents = async (events: TimelineEvent[]): Promise<void> => {
  try {
    const docRef = doc(db, 'hackathon', 'timeline');
    await updateDoc(docRef, { events });
  } catch (error) {
    console.error('Error updating timeline events:', error);
    throw error;
  }
};
