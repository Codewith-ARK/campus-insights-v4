'use client';
import { useAuth } from '@/hooks/use-auth';
import { useData } from '@/hooks/use-data';
import Link from 'next/link';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
  } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { PageHeader } from '@/components/dashboard/PageHeader';

export default function TeacherDashboard() {
  const { currentUser } = useAuth();
  const { data, loading } = useData();

  if (loading || !currentUser || !data.courses || !data.responses) {
    return <div>Loading...</div>;
  }

  const teacherCourses = data.courses.filter(
    (course) => course.teacherId === currentUser.id
  );

  const getCourseStats = (courseId) => {
    const courseResponses = data.responses.filter(
      (res) => res.courseId === courseId
    );
    const totalResponses = courseResponses.length;
    
    if (totalResponses === 0) {
      return { totalResponses, avgRating: 'N/A' };
    }

    let totalScore = 0;
    let totalAnswers = 0;
    courseResponses.forEach((res) => {
      res.answers.forEach((ans) => {
        totalScore += ans.value;
        totalAnswers++;
      });
    });

    const avgRating = (totalScore / totalAnswers).toFixed(2);
    return { totalResponses, avgRating };
  };

  return (
    <div>
      <PageHeader
        title="My Courses"
        description="View feedback and analytics for your courses."
      />
      <Card>
        <CardContent className="pt-6">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Course</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Batch</TableHead>
                        <TableHead>Responses</TableHead>
                        <TableHead>Avg. Rating</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {teacherCourses.length > 0 ? (
                        teacherCourses.map((course) => {
                            const stats = getCourseStats(course.id);
                            return (
                                <TableRow key={course.id}>
                                    <TableCell>
                                        <div className="font-medium">{course.title}</div>
                                        <div className="text-sm text-muted-foreground">{course.code}</div>
                                    </TableCell>
                                    <TableCell>{course.department}</TableCell>
                                    <TableCell>{course.batch}</TableCell>
                                    <TableCell>{stats.totalResponses}</TableCell>
                                    <TableCell>{stats.avgRating}</TableCell>
                                    <TableCell className="text-right">
                                        <Button asChild size="sm">
                                            <Link href={`/teacher/feedback/${course.id}`}>View Feedback</Link>
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            )
                        })
                    ) : (
                        <TableRow>
                            <TableCell colSpan={6} className="text-center">You are not assigned to any courses.</TableCell>
                        </TableRow>
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </div>
  );
}
