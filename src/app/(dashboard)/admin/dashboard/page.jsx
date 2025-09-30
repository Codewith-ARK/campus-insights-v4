'use client';
import { useData } from '@/hooks/use-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Users, Book, FileText, MessageSquare, ListChecks, Activity } from 'lucide-react';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { useAuth } from '@/hooks/use-auth';
import { Badge } from '@/components/ui/badge';
import { SubmissionTrendLineChart } from '@/components/charts/SubmissionTrendLineChart';

export default function AdminDashboard() {
  const { data, loading } = useData();
  const { currentUser } = useAuth();

  if (loading) {
    return <div>Loading...</div>;
  }

  const stats = {
    teachers: data.teachers?.length || 0,
    courses: data.courses?.length || 0,
    forms: data.forms?.length || 0,
    responses: data.responses?.length || 0,
  };

  const recentResponses = [...(data.responses || [])].reverse().slice(0, 5);

  const getCourseInfo = (courseId) => {
    return data.courses?.find(c => c.id === courseId);
  }

  return (
    <div>
        <PageHeader title={`Welcome, ${currentUser.name}`} description="Here's a summary of the feedback system." />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <StatCard title="Total Teachers" value={stats.teachers} icon={<Users className="h-5 w-5 text-muted-foreground" />} />
            <StatCard title="Total Courses" value={stats.courses} icon={<Book className="h-5 w-5 text-muted-foreground" />} />
            <StatCard title="Feedback Forms" value={stats.forms} icon={<FileText className="h-5 w-5 text-muted-foreground" />} />
            <StatCard title="Total Responses" value={stats.responses} icon={<MessageSquare className="h-5 w-5 text-muted-foreground" />} />
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><ListChecks className="h-5 w-5" /> Recent Feedback</CardTitle>
                    <CardDescription>The latest 5 feedback submissions across all courses.</CardDescription>
                </CardHeader>
                <CardContent>
                    {recentResponses.length > 0 ? (
                        <ul className="space-y-4">
                            {recentResponses.map(res => {
                                const course = getCourseInfo(res.courseId);
                                return (
                                    <li key={res.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                        <div className="text-sm">
                                            <p className="font-medium">
                                                Feedback submitted for <span className="text-primary">{course?.title || 'Unknown Course'}</span>.
                                            </p>
                                            <p className="text-muted-foreground">
                                                Submitted by {res.anonymous ? 'an anonymous student' : `Student ID ${res.studentId}`}
                                            </p>
                                        </div>
                                        {res.anonymous && <Badge variant="secondary">Anonymous</Badge>}
                                    </li>
                                );
                            })}
                        </ul>
                    ) : (
                        <p className="text-center text-muted-foreground py-8">No feedback has been submitted yet.</p>
                    )}
                </CardContent>
            </Card>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><Activity className="h-5 w-5" /> Submission Trend</CardTitle>
                    <CardDescription>Daily feedback submission counts.</CardDescription>
                </CardHeader>
                <CardContent>
                    <SubmissionTrendLineChart data={data.responses || []} />
                </CardContent>
            </Card>
        </div>
    </div>
  );
}

function StatCard({ title, value, icon }) {
    return (
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{title}</CardTitle>
                {icon}
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">{value}</div>
            </CardContent>
        </Card>
    );
}
