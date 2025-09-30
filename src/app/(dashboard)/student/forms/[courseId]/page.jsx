'use client';

import { useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { useForm, Controller } from 'react-hook-form';
import { useAuth } from '@/hooks/use-auth';
import { useData } from '@/hooks/use-data';
import { LIKERT_SCALE_5 } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/hooks/use-toast';
import { PageHeader } from '@/components/dashboard/PageHeader';
import { ArrowLeft } from 'lucide-react';
import Link from 'next/link';

export default function FillFeedbackForm() {
  const router = useRouter();
  const params = useParams();
  const { courseId } = params;
  const { currentUser } = useAuth();
  const { data, loading, updateTable } = useData();
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm();

  if (loading || !data.courses || !data.teachers || !data.forms) {
    return <div>Loading...</div>;
  }
  
  const course = data.courses.find((c) => c.id === parseInt(courseId));
  const teacher = data.teachers.find((t) => t.id === course?.teacherId);
  // Assuming there's only one form type for now
  const formTemplate = data.forms[0];

  if (!course || !teacher || !formTemplate) {
    return <div>Form not found.</div>;
  }
  
  const onSubmit = (formData) => {
    setIsSubmitting(true);
    
    const answers = formTemplate.questions.map(q => ({
      questionId: q.id,
      value: parseInt(formData.answers[q.id])
    }));
    
    const newResponse = {
      id: Date.now(),
      studentId: currentUser.id,
      courseId: course.id,
      teacherId: teacher.id,
      formId: formTemplate.id,
      anonymous: formData.anonymous,
      answers,
      feedback: formData.feedback || ""
    };

    const updatedResponses = [...data.responses, newResponse];
    updateTable('responses', updatedResponses);

    toast({
      title: "Feedback Submitted!",
      description: "Thank you for your valuable feedback.",
    });

    router.push('/student/dashboard');
  };

  return (
    <div>
        <PageHeader title="Course Feedback Form">
            <Button variant="outline" asChild>
                <Link href="/student/dashboard"><ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard</Link>
            </Button>
        </PageHeader>
      
        <Card className="mb-6">
            <CardHeader>
                <CardTitle>{course.title} ({course.code})</CardTitle>
                <CardDescription>Instructor: {teacher.name}</CardDescription>
            </CardHeader>
        </Card>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Card>
          <CardHeader>
            <CardTitle>{formTemplate.title}</CardTitle>
            <CardDescription>Please rate the following aspects on a scale of 1 to 5.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            {formTemplate.questions.map((question, index) => (
              <div key={question.id}>
                <Label className="font-semibold">{index + 1}. {question.text}</Label>
                <Controller
                  name={`answers[${question.id}]`}
                  control={control}
                  rules={{ required: 'This question is required.' }}
                  render={({ field }) => (
                    <RadioGroup
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                      className="mt-2 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4"
                    >
                      {LIKERT_SCALE_5.map((option) => (
                        <div key={option.value} className="flex items-center space-x-2">
                           <RadioGroupItem value={String(option.value)} id={`q${question.id}-o${option.value}`} />
                          <Label htmlFor={`q${question.id}-o${option.value}`}>{option.label}</Label>
                        </div>
                      ))}
                    </RadioGroup>
                  )}
                />
                {errors.answers?.[question.id] && <p className="text-sm font-medium text-destructive mt-2">{errors.answers[question.id].message}</p>}
              </div>
            ))}
            
            {formTemplate.openEndedQuestion && (
                 <div>
                    <Label htmlFor="feedback" className="font-semibold">{formTemplate.questions.length + 1}. {formTemplate.openEndedQuestion.text}</Label>
                     <Controller
                        name="feedback"
                        control={control}
                        render={({ field }) => (
                            <Textarea id="feedback" placeholder="Your feedback..." className="mt-2" {...field} />
                        )}
                    />
                 </div>
            )}

            <div className="flex items-center space-x-2">
                <Controller
                    name="anonymous"
                    control={control}
                    render={({ field }) => (
                        <Checkbox id="anonymous" checked={field.value} onCheckedChange={field.onChange} />
                    )}
                />
                <label
                    htmlFor="anonymous"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                >
                    Submit Anonymously
                </label>
            </div>

            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
            </Button>
          </CardContent>
        </Card>
      </form>
    </div>
  );
}
