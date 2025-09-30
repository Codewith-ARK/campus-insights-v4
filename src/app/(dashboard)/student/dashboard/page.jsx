'use client';
import { useAuth } from '@/hooks/use-auth';
import { useData } from '@/hooks/use-data';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { PageHeader } from '@/components/dashboard/PageHeader';

export default function StudentDashboard() {
  const { currentUser } = useAuth();
  const { data, loading } = useData();

  if (loading || !currentUser || !data.courses || !data.teachers || !data.responses) {
    return <div>Loading...</div>;
  }

  const studentCourses = data.courses.filter(
    (course) => course.department === currentUser.department && course.batch === currentUser.batch
  );

  const getTeacherName = (teacherId) => {
    const teacher = data.teachers.find((t) => t.id === teacherId);
    return teacher ? teacher.name : 'N/A';
  };

  const getSubmissionStatus = (courseId) => {
    const submission = data.responses.find(
      (res) => res.studentId === currentUser.id && res.courseId === courseId
    );
    return submission ? 'Submitted' : 'Pending';
  };

  return (
    <div>
      <PageHeader
        title="My Feedback Forms"
        description="Please provide your feedback for the following courses."
      />
      <Card>
        <CardContent className="pt-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Course</TableHead>
                <TableHead>Teacher</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {studentCourses.length > 0 ? (
                studentCourses.map((course) => {
                  const status = getSubmissionStatus(course.id);
                  return (
                    <TableRow key={course.id}>
                      <TableCell>
                        <div className="font-medium">{course.title}</div>
                        <div className="text-sm text-muted-foreground">{course.code}</div>
                      </TableCell>
                      <TableCell>{getTeacherName(course.teacherId)}</TableCell>
                      <TableCell>
                        <Badge variant={status === 'Submitted' ? 'default' : 'secondary'}>
                          {status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button asChild size="sm" disabled={status === 'Submitted'}>
                          <Link href={`/student/forms/${course.id}`}>
                            {status === 'Submitted' ? 'Viewed' : 'Fill Form'}
                          </Link>
                        </Button>
                      </TableCell>
                    </TableRow>
                  );
                })
              ) : (
                <TableRow>
                  <TableCell colSpan="4" className="text-center">
                    No courses assigned to you yet.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
