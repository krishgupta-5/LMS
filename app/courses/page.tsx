import CohortPageUI from './courses_page';
import { listPublishedCourses } from '@/services/courses.service';

export default async function CoursesPage() {
  try {
    const courses = await listPublishedCourses();
    return <CohortPageUI courses={courses || []} />;
  } catch (error) {
    console.error('Error fetching courses:', error);
    return <CohortPageUI courses={[]} />;
  }
}

export const dynamic = 'force-dynamic';
