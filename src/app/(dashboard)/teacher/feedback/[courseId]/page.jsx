'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useData } from '@/hooks/use-data';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { Button } from '@/components/ui/button';
import { ArrowLeft } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { AiSummary } from '@/components/dashboard/AiSummary';
import { AverageScoreBarChart } from '@/components/charts/AverageScoreBarChart';
import { ResponseDistributionPieChart } from '@/components/charts/ResponseDistributionPieChart';
import { LIKERT_SCALE_5 } from '@/lib/constants';
import { Badge } from '@/components/ui/badge';

export default function TeacherFeedbackPage() {
    const params = useParams();
    const { courseId } = params;
    const { data, loading } = useData();

    if (loading || !data.courses || !data.forms || !data.responses) {
        return <div>Loading...</div>;
    }

    const course = data.courses.find((c) => c.id === parseInt(courseId));
    const formTemplate = data.forms[0]; // Assuming one form
    const courseResponses = data.responses.filter(res => res.courseId === parseInt(courseId));

    if (!course || !formTemplate) {
        return <div>Course data not found.</div>;
    }
    
    // --- Data processing for charts ---
    const questionAverages = formTemplate.questions.map(q => {
        const scores = courseResponses.map(res => res.answers.find(a => a.questionId === q.id)?.value || 0);
        const average = scores.reduce((acc, score) => acc + score, 0) / (scores.length || 1);
        return { name: `Q${q.id}`, average: parseFloat(average.toFixed(2)) };
    });

    const getQuestionDistribution = (questionId) => {
        const counts = LIKERT_SCALE_5.map(opt => ({ name: opt.label, value: 0 }));
        courseResponses.forEach(res => {
            const answer = res.answers.find(a => a.questionId === questionId);
            if (answer && answer.value >= 1 && answer.value <= 5) {
                counts[answer.value - 1].value++;
            }
        });
        return counts;
    };

    const openEndedFeedback = courseResponses.map(res => res.feedback).filter(Boolean);

    return (
        <div>
            <PageHeader title={`${course.title} - Feedback`}>
                <Button variant="outline" asChild>
                    <Link href="/teacher/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
                </Button>
            </PageHeader>

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                 <Card>
                    <CardHeader>
                        <CardTitle>Total Responses</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">{courseResponses.length}</div>
                    </CardContent>
                </Card>
                <Card className="lg:col-span-2">
                    <CardHeader>
                        <CardTitle>Overall Average Score</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="text-4xl font-bold">
                            {(questionAverages.reduce((sum, item) => sum + item.average, 0) / (questionAverages.length || 1)).toFixed(2)}
                            <span className="text-lg text-muted-foreground"> / 5</span>
                        </div>
                    </CardContent>
                </Card>
            </div>
            
            <div className="mt-6 grid gap-6 lg:grid-cols-5">
                <div className="lg:col-span-3 space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle>Average Score per Question</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <AverageScoreBarChart data={questionAverages} />
                        </CardContent>
                    </Card>

                     <Card>
                        <CardHeader>
                            <CardTitle>Individual Question Analysis</CardTitle>
                            <CardDescription>Click on a question to see the response distribution.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Accordion type="single" collapsible className="w-full">
                                {formTemplate.questions.map(q => (
                                    <AccordionItem key={q.id} value={`item-${q.id}`}>
                                        <AccordionTrigger>Q{q.id}: {q.text}</AccordionTrigger>
                                        <AccordionContent>
                                            <ResponseDistributionPieChart data={getQuestionDistribution(q.id)} />
                                        </AccordionContent>
                                    </AccordionItem>
                                ))}
                            </Accordion>
                        </CardContent>
                    </Card>
                </div>

                <div className="lg:col-span-2 space-y-6">
                    <AiSummary feedbackTexts={openEndedFeedback} />

                    <Card>
                        <CardHeader>
                            <CardTitle>Open-Ended Feedback</CardTitle>
                        </CardHeader>
                        <CardContent>
                             {courseResponses.length > 0 ? (
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Student</TableHead>
                                            <TableHead>Feedback</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {courseResponses.map(res => (
                                            <TableRow key={res.id}>
                                                <TableCell>{res.anonymous ? <Badge variant="secondary">Anonymous</Badge> : `Student ${res.studentId}`}</TableCell>
                                                <TableCell className="text-sm">{res.feedback || <span className="text-muted-foreground">No comment</span>}</TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            ) : <p className="text-muted-foreground">No responses yet.</p>}
                        </CardContent>
                    </Card>
                </div>
            </div>

        </div>
    );
}
