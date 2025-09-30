import { PageHeader } from '@/components/dashboard/PageHeader';
import { ManageCourses } from '@/components/admin/ManageCourses';

export default function AdminCoursesPage() {
  return (
    <div>
      <PageHeader
        title="Manage Courses"
        description="Add, edit, or remove courses and assign them to teachers."
      />
      <ManageCourses />
    </div>
  );
}
