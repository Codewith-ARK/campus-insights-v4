'use client';
import { useState, useEffect } from 'react';
import { useData } from '@/hooks/use-data';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, PlusCircle, Trash, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const courseSchema = z.object({
  title: z.string().min(3, { message: 'Title must be at least 3 characters long.' }),
  code: z.string().min(3, { message: 'Course code must be at least 3 characters long.' }),
  teacherId: z.string({ required_error: 'Please select a teacher.' }),
  department: z.string().min(2, { message: 'Department is required.' }),
  batch: z.string().min(4, { message: 'Batch year is required.' }),
});

export function ManageCourses() {
  const { data, loading, updateTable } = useData();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [courseToEdit, setCourseToEdit] = useState(null);
  const [courseToDelete, setCourseToDelete] = useState(null);

  const form = useForm({
    resolver: zodResolver(courseSchema),
    defaultValues: {
      title: '',
      code: '',
      teacherId: '',
      department: '',
      batch: '',
    },
  });

  useEffect(() => {
    if (courseToEdit) {
      form.reset({
        ...courseToEdit,
        teacherId: String(courseToEdit.teacherId)
      });
    } else {
      form.reset({ title: '', code: '', teacherId: '', department: '', batch: '' });
    }
  }, [courseToEdit, form]);

  const handleDialogOpen = (course) => {
    setCourseToEdit(course);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setCourseToEdit(null);
    setIsDialogOpen(false);
    form.reset();
  };

  const onSubmit = (formData) => {
    if (courseToEdit) {
      // Update existing course
      const updatedCourses = data.courses.map((course) =>
        course.id === courseToEdit.id ? { ...courseToEdit, ...formData, teacherId: formData.teacherId } : course
      );
      updateTable('courses', updatedCourses);
      toast({ title: 'Course Updated', description: `Course "${formData.title}" has been updated.` });
    } else {
      // Add new course
      const newCourse = {
        id: Date.now(),
        ...formData,
        teacherId: formData.teacherId,
      };
      updateTable('courses', [...data.courses, newCourse]);
      toast({ title: 'Course Added', description: `Course "${formData.title}" has been added.` });
    }
    handleDialogClose();
  };

  const handleDeleteCourse = () => {
    if (!courseToDelete) return;
    const updatedCourses = data.courses.filter((course) => course.id !== courseToDelete.id);
    updateTable('courses', updatedCourses);
    toast({ title: 'Course Deleted', description: `Course "${courseToDelete.title}" has been deleted.` });
    setCourseToDelete(null);
  };
  
  const getTeacherName = (teacherId) => {
    const teacher = data.teachers?.find(t => t.id === teacherId);
    return teacher ? teacher.name : "N/A";
  }

  if (loading) return <div>Loading courses...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Courses</CardTitle>
        <CardDescription>A list of all courses in the system.</CardDescription>
        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button size="sm" className="absolute top-4 right-4" onClick={() => handleDialogOpen(null)}>
              <PlusCircle className="mr-2 h-4 w-4" /> Add Course
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={handleDialogClose}>
            <DialogHeader>
              <DialogTitle>{courseToEdit ? 'Edit Course' : 'Add New Course'}</DialogTitle>
              <DialogDescription>
                {courseToEdit ? 'Update the details of the course.' : 'Fill in the details for the new course.'}
              </DialogDescription>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField control={form.control} name="title" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Title</FormLabel>
                    <FormControl><Input placeholder="e.g., Software Engineering" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="code" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Course Code</FormLabel>
                    <FormControl><Input placeholder="e.g., CS301" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="teacherId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Assigned Teacher</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                            <SelectTrigger><SelectValue placeholder="Select a teacher" /></SelectTrigger>
                        </FormControl>
                        <SelectContent>
                            {data.teachers?.map(teacher => (
                                <SelectItem key={teacher.id} value={teacher.id}>{teacher.name}</SelectItem>
                            ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="department" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department</FormLabel>
                    <FormControl><Input placeholder="e.g., CS" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                <FormField control={form.control} name="batch" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Batch</FormLabel>
                    <FormControl><Input placeholder="e.g., 2022" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )} />
                 <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit">{courseToEdit ? 'Save Changes' : 'Create Course'}</Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Title</TableHead>
              <TableHead>Code</TableHead>
              <TableHead>Teacher</TableHead>
              <TableHead>Department</TableHead>
              <TableHead>Batch</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.courses?.length > 0 ? data.courses.map((course) => (
              <TableRow key={course.id}>
                <TableCell className="font-medium">{course.title}</TableCell>
                <TableCell>{course.code}</TableCell>
                <TableCell>{getTeacherName(course.teacherId)}</TableCell>
                <TableCell>{course.department}</TableCell>
                <TableCell>{course.batch}</TableCell>
                <TableCell>
                  <AlertDialog>
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button aria-haspopup="true" size="icon" variant="ghost">
                            <MoreHorizontal className="h-4 w-4" /><span className="sr-only">Toggle menu</span>
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuLabel>Actions</DropdownMenuLabel>
                          <DropdownMenuItem onSelect={() => handleDialogOpen(course)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                          <AlertDialogTrigger asChild>
                            <DropdownMenuItem onSelect={() => setCourseToDelete(course)} className="text-destructive focus:text-destructive focus:bg-destructive/10"><Trash className="mr-2 h-4 w-4" /> Delete</DropdownMenuItem>
                          </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                      <AlertDialogContent>
                          <AlertDialogHeader>
                              <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This action cannot be undone. This will permanently delete the course and all associated feedback responses.
                              </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                              <AlertDialogCancel onClick={() => setCourseToDelete(null)}>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={handleDeleteCourse}>Continue</AlertDialogAction>
                          </AlertDialogFooter>
                      </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan="6" className="h-24 text-center">No courses found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
