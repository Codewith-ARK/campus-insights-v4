import { PageHeader } from '@/components/dashboard/PageHeader';
import { ManageTeachers } from '@/components/admin/ManageTeachers';

export default function AdminTeachersPage() {
  return (
    <div>
      <PageHeader
        title="Manage Teachers"
        description="Add, edit, or remove teachers from the system."
      />
      <ManageTeachers />
    </div>
  );
}
