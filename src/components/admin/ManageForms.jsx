'use client';
import { useData } from '@/hooks/use-data';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const questionSchema = z.object({
  text: z.string().min(10, { message: 'Question text must be at least 10 characters.' }),
});

const formSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  questions: z.array(questionSchema).min(1, 'There must be at least one question.'),
  openEndedQuestion: z.object({
      text: z.string().min(10, { message: 'Prompt must be at least 10 characters.' }),
  }),
});

export function ManageForms() {
  const { data, loading, updateTable } = useData();
  const { toast } = useToast();

  const formTemplate = data.forms ? data.forms[0] : null;

  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: formTemplate?.title || '',
      questions: formTemplate?.questions || [],
      openEndedQuestion: { text: formTemplate?.openEndedQuestion?.text || '' },
    },
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: 'questions',
  });

  if (loading) {
    return <div>Loading form data...</div>;
  }
  
  if (!formTemplate) {
      return <Card><CardContent><p className="p-4 text-center">No form template found.</p></CardContent></Card>
  }

  const onSubmit = (formData) => {
    const updatedForm = {
        ...formTemplate,
        title: formData.title,
        questions: formData.questions.map((q, index) => ({ id: index + 1, text: q.text })),
        openEndedQuestion: { id: formData.questions.length + 1, text: formData.openEndedQuestion.text }
    };
    
    updateTable('forms', [updatedForm]);
    toast({
      title: 'Form Updated Successfully',
      description: 'The feedback form has been saved.',
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Form Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Form Title</FormLabel>
                  <FormControl><Input {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Rating Questions</CardTitle>
            <CardDescription>
                These questions will be rated on a 5-point Likert scale (Strongly Disagree to Strongly Agree).
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {fields.map((field, index) => (
              <div key={field.id} className="flex items-start gap-2">
                <FormField
                  control={form.control}
                  name={`questions.${index}.text`}
                  render={({ field }) => (
                    <FormItem className="flex-grow">
                      <FormLabel className="sr-only">Question {index + 1}</FormLabel>
                      <div className="flex items-center">
                         <span className="mr-2 font-semibold text-muted-foreground">{index + 1}.</span>
                         <FormControl><Input {...field} /></FormControl>
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="button" variant="ghost" size="icon" onClick={() => remove(index)} className="mt-1">
                  <Trash2 className="h-4 w-4 text-destructive" />
                </Button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={() => append({ text: '' })}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Question
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <CardTitle>Open-Ended Question</CardTitle>
             <CardDescription>
                This question allows for free-text feedback from students.
            </CardDescription>
          </CardHeader>
          <CardContent>
             <FormField
                control={form.control}
                name="openEndedQuestion.text"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Prompt Text</FormLabel>
                    <FormControl><Textarea {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end">
            <Button type="submit">Save Changes</Button>
        </div>
      </form>
    </Form>
  );
}
