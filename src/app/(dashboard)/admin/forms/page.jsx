import { PageHeader } from '@/components/dashboard/PageHeader';
import { ManageForms } from '@/components/admin/ManageForms';

export default function AdminFormsPage() {
  return (
    <div>
      <PageHeader
        title="Manage Feedback Form"
        description="Edit the title, questions, and open-ended prompt for the standard evaluation form."
      />
      <ManageForms />
    </div>
  );
}
