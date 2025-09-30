import { PageHeader } from '@/components/dashboard/PageHeader';
import { ComparisonView } from '@/components/admin/ComparisonView';

export default function AdminComparePage() {
  return (
    <div>
      <PageHeader
        title="Comparison Dashboard"
        description="Compare feedback data across different criteria."
      />
      <ComparisonView />
    </div>
  );
}
