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
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { MoreHorizontal, PlusCircle, Trash, Edit } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

const teacherSchema = z.object({
  name: z.string().min(3, { message: 'Name must be at least 3 characters long.' }),
  department: z.string().min(2, { message: 'Department must be at least 2 characters long.' }),
});

export function ManageTeachers() {
  const { data, loading, updateTable } = useData();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [teacherToEdit, setTeacherToEdit] = useState(null);
  const [teacherToDelete, setTeacherToDelete] = useState(null);

  const form = useForm({
    resolver: zodResolver(teacherSchema),
    defaultValues: { name: '', department: '' },
  });

  useEffect(() => {
    if (teacherToEdit) {
      form.reset(teacherToEdit);
    } else {
      form.reset({ name: '', department: '' });
    }
  }, [teacherToEdit, form]);

  const handleDialogOpen = (teacher) => {
    setTeacherToEdit(teacher);
    setIsDialogOpen(true);
  };

  const handleDialogClose = () => {
    setTeacherToEdit(null);
    setIsDialogOpen(false);
    form.reset();
  };

  const onSubmit = (formData) => {
    if (teacherToEdit) {
      // Update existing teacher
      const updatedTeachers = data.teachers.map((t) =>
        t.id === teacherToEdit.id ? { ...teacherToEdit, ...formData } : t
      );
      const updatedUsers = data.users.map((u) =>
        u.id === teacherToEdit.id ? { ...u, name: formData.name } : u
      );
      updateTable('teachers', updatedTeachers);
      updateTable('users', updatedUsers);
      toast({ title: 'Teacher Updated', description: `Dr./Mr./Ms. ${formData.name} has been updated.` });
    } else {
      // Add new teacher
      const newId = `t${String(data.teachers.length + 1).padStart(3, '0')}`;
      const newTeacher = { id: newId, ...formData };
      const newUser = {
        id: newId,
        role: 'teacher',
        name: formData.name,
        password: 'password' // Default password
      };
      updateTable('teachers', [...data.teachers, newTeacher]);
      updateTable('users', [...data.users, newUser]);
      toast({ title: 'Teacher Added', description: `Dr./Mr./Ms. ${formData.name} has been added.` });
    }
    handleDialogClose();
  };
  
  const handleDeleteTeacher = () => {
      if (!teacherToDelete) return;

      // Filter out teacher
      const updatedTeachers = data.teachers.filter(t => t.id !== teacherToDelete.id);
      // Filter out user
      const updatedUsers = data.users.filter(u => u.id !== teacherToDelete.id);
      // Unassign teacher from courses
      const updatedCourses = data.courses.map(c => c.teacherId === teacherToDelete.id ? { ...c, teacherId: null } : c);

      updateTable('teachers', updatedTeachers);
      updateTable('users', updatedUsers);
      updateTable('courses', updatedCourses);

      toast({ title: 'Teacher Deleted', description: `${teacherToDelete.name} has been removed from the system.` });
      setTeacherToDelete(null);
  }

  if (loading) return <div>Loading teachers...</div>;

  return (
    <Card>
      <CardHeader>
        <CardTitle>All Teachers</CardTitle>
        <CardDescription>A list of all teachers registered in the system.</CardDescription>
         <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
                <Button size="sm" className="absolute top-4 right-4" onClick={() => handleDialogOpen(null)}>
                    <PlusCircle className="mr-2 h-4 w-4" /> Add Teacher
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]" onInteractOutside={(e) => e.preventDefault()} onEscapeKeyDown={handleDialogClose}>
                <DialogHeader>
                    <DialogTitle>{teacherToEdit ? 'Edit Teacher' : 'Add New Teacher'}</DialogTitle>
                    <DialogDescription>
                    {teacherToEdit ? 'Update the details of the teacher.' : 'Fill in the details for the new teacher.'}
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl><Input placeholder="e.g., Ahmed Khan" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <FormField
                            control={form.control}
                            name="department"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Department</FormLabel>
                                    <FormControl><Input placeholder="e.g., CS" {...field} /></FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        {!teacherToEdit && (
                            <p className="text-sm text-muted-foreground">A user account will be created with their ID and a default password "password".</p>
                        )}
                        <DialogFooter>
                            <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                            <Button type="submit">{teacherToEdit ? 'Save Changes' : 'Create Teacher'}</Button>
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
              <TableHead>ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Department</TableHead>
              <TableHead><span className="sr-only">Actions</span></TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {data.teachers?.length > 0 ? data.teachers.map((teacher) => (
              <TableRow key={teacher.id}>
                <TableCell className="font-mono text-sm">{teacher.id}</TableCell>
                <TableCell className="font-medium">{teacher.name}</TableCell>
                <TableCell>{teacher.department}</TableCell>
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
                          <DropdownMenuItem onSelect={() => handleDialogOpen(teacher)}><Edit className="mr-2 h-4 w-4" /> Edit</DropdownMenuItem>
                           <AlertDialogTrigger asChild>
                                <DropdownMenuItem onSelect={() => setTeacherToDelete(teacher)} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                                    <Trash className="mr-2 h-4 w-4" /> Delete
                                </DropdownMenuItem>
                            </AlertDialogTrigger>
                        </DropdownMenuContent>
                      </DropdownMenu>
                       <AlertDialogContent>
                            <AlertDialogHeader>
                                <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                    This action cannot be undone. This will permanently delete the teacher and their user account. Any courses assigned to them will be unassigned.
                                </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                                <AlertDialogCancel onClick={() => setTeacherToDelete(null)}>Cancel</AlertDialogCancel>
                                <AlertDialogAction onClick={handleDeleteTeacher}>Continue</AlertDialogAction>
                            </AlertDialogFooter>
                        </AlertDialogContent>
                   </AlertDialog>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow><TableCell colSpan="4" className="h-24 text-center">No teachers found.</TableCell></TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
