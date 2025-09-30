'use client';
import { useState, useMemo } from 'react';
import { useData } from '@/hooks/use-data';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ComparisonBarChart } from '@/components/charts/ComparisonBarChart';
import { Badge } from '@/components/ui/badge';
import { Users, Book } from 'lucide-react';

export function ComparisonView() {
  const { data, loading } = useData();
  const [selectedTeachers, setSelectedTeachers] = useState([null, null]);
  const [selectedCourses, setSelectedCourses] = useState([null, null]);

  const handleTeacherSelect = (index, teacherId) => {
    const newSelection = [...selectedTeachers];
    newSelection[index] = teacherId;
    setSelectedTeachers(newSelection);
  };

  const handleCourseSelect = (index, courseId) => {
    const newSelection = [...selectedCourses];
    newSelection[index] = parseInt(courseId, 10);
    setSelectedCourses(newSelection);
  };

  const teacherComparisonData = useMemo(() => {
    if (loading || !selectedTeachers[0] || !selectedTeachers[1]) return null;
    
    const [teacher1, teacher2] = selectedTeachers.map(id => data.teachers.find(t => t.id === id));

    const calculateStats = (teacherId) => {
        const responses = data.responses.filter(r => r.teacherId === teacherId);
        if (responses.length === 0) return { avg: 0, count: 0, questionAvgs: [] };

        const questionScores = {};
        data.forms[0].questions.forEach(q => { questionScores[q.id] = { total: 0, count: 0 }; });

        responses.forEach(res => {
            res.answers.forEach(ans => {
                if(questionScores[ans.questionId]) {
                    questionScores[ans.questionId].total += ans.value;
                    questionScores[ans.questionId].count += 1;
                }
            });
        });

        const questionAvgs = data.forms[0].questions.map(q => {
            const scores = questionScores[q.id];
            return {
                id: q.id,
                avg: scores.count > 0 ? (scores.total / scores.count) : 0
            };
        });

        const totalAvg = questionAvgs.reduce((sum, qa) => sum + qa.avg, 0) / (questionAvgs.length || 1);
        
        return { avg: totalAvg.toFixed(2), count: responses.length, questionAvgs };
    };

    const stats1 = calculateStats(selectedTeachers[0]);
    const stats2 = calculateStats(selectedTeachers[1]);

    const chartData = data.forms[0].questions.map(q => ({
        name: `Q${q.id}`,
        [teacher1.name]: stats1.questionAvgs.find(qa => qa.id === q.id)?.avg || 0,
        [teacher2.name]: stats2.questionAvgs.find(qa => qa.id === q.id)?.avg || 0,
    }));
    
    return {
        items: [
            {...teacher1, ...stats1},
            {...teacher2, ...stats2},
        ],
        chartData,
        keys: [teacher1.name, teacher2.name]
    };
  }, [selectedTeachers, data, loading]);

  const courseComparisonData = useMemo(() => {
     if (loading || !selectedCourses[0] || !selectedCourses[1]) return null;

    const [course1, course2] = selectedCourses.map(id => data.courses.find(c => c.id === id));

    const calculateStats = (courseId) => {
        const responses = data.responses.filter(r => r.courseId === courseId);
        if (responses.length === 0) return { avg: 0, count: 0, questionAvgs: [] };

        const questionScores = {};
        data.forms[0].questions.forEach(q => { questionScores[q.id] = { total: 0, count: 0 }; });

        responses.forEach(res => {
            res.answers.forEach(ans => {
                if(questionScores[ans.questionId]) {
                    questionScores[ans.questionId].total += ans.value;
                    questionScores[ans.questionId].count += 1;
                }
            });
        });

        const questionAvgs = data.forms[0].questions.map(q => {
            const scores = questionScores[q.id];
            return { id: q.id, avg: scores.count > 0 ? (scores.total / scores.count) : 0 };
        });

        const totalAvg = questionAvgs.reduce((sum, qa) => sum + qa.avg, 0) / (questionAvgs.length || 1);
        
        return { avg: totalAvg.toFixed(2), count: responses.length, questionAvgs };
    };
    
    const stats1 = calculateStats(selectedCourses[0]);
    const stats2 = calculateStats(selectedCourses[1]);

    const chartData = data.forms[0].questions.map(q => ({
        name: `Q${q.id}`,
        [course1.code]: stats1.questionAvgs.find(qa => qa.id === q.id)?.avg || 0,
        [course2.code]: stats2.questionAvgs.find(qa => qa.id === q.id)?.avg || 0,
    }));
    
    return {
        items: [
            {...course1, ...stats1},
            {...course2, ...stats2},
        ],
        chartData,
        keys: [course1.code, course2.code]
    };

  }, [selectedCourses, data, loading]);


  if (loading) return <div>Loading comparison data...</div>;

  return (
    <Tabs defaultValue="teachers">
      <TabsList className="grid w-full grid-cols-2">
        <TabsTrigger value="teachers">Compare Teachers</TabsTrigger>
        <TabsTrigger value="courses">Compare Courses</TabsTrigger>
      </TabsList>
      <TabsContent value="teachers">
        <Card>
          <CardHeader>
            <CardTitle>Teacher vs. Teacher Comparison</CardTitle>
            <CardDescription>Select two teachers to compare their feedback scores side-by-side.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ComparisonSelect items={data.teachers} selected={selectedTeachers[0]} onSelect={(value) => handleTeacherSelect(0, value)} otherSelected={selectedTeachers[1]} placeholder="Select Teacher 1" />
              <ComparisonSelect items={data.teachers} selected={selectedTeachers[1]} onSelect={(value) => handleTeacherSelect(1, value)} otherSelected={selectedTeachers[0]} placeholder="Select Teacher 2" />
            </div>
            {teacherComparisonData ? (
                <ComparisonResults data={teacherComparisonData} />
            ) : <Placeholder icon={<Users />} message="Select two teachers to begin comparison." />}
          </CardContent>
        </Card>
      </TabsContent>
      <TabsContent value="courses">
        <Card>
            <CardHeader>
                <CardTitle>Course vs. Course Comparison</CardTitle>
                <CardDescription>Select two courses to compare their feedback scores side-by-side.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <ComparisonSelect items={data.courses} selected={selectedCourses[0]} onSelect={(value) => handleCourseSelect(0, value)} otherSelected={selectedCourses[1]} placeholder="Select Course 1" type="course" />
                    <ComparisonSelect items={data.courses} selected={selectedCourses[1]} onSelect={(value) => handleCourseSelect(1, value)} otherSelected={selectedCourses[0]} placeholder="Select Course 2" type="course" />
                </div>
                 {courseComparisonData ? (
                    <ComparisonResults data={courseComparisonData} />
                ) : <Placeholder icon={<Book />} message="Select two courses to begin comparison." />}
            </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}

function ComparisonSelect({ items, selected, onSelect, otherSelected, placeholder, type = 'teacher' }) {
    return (
        <Select onValueChange={onSelect} value={selected}>
            <SelectTrigger>
                <SelectValue placeholder={placeholder} />
            </SelectTrigger>
            <SelectContent>
                {items.map(item => (
                    <SelectItem key={item.id} value={type === 'teacher' ? item.id : String(item.id)} disabled={item.id === otherSelected}>
                        {type === 'teacher' ? item.name : `${item.title} (${item.code})`}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}

function ComparisonResults({ data }) {
    return (
        <div className="space-y-6 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <StatCard item={data.items[0]} nameKey={data.keys[0]} />
                <StatCard item={data.items[1]} nameKey={data.keys[1]} />
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Average Score per Question</CardTitle>
                </CardHeader>
                <CardContent>
                    <ComparisonBarChart data={data.chartData} keys={data.keys} />
                </CardContent>
            </Card>
        </div>
    );
}

function StatCard({ item, nameKey }) {
    return (
        <Card className="bg-muted/50">
            <CardHeader>
                <CardTitle>{item.name || item.title}</CardTitle>
                <CardDescription>{item.department ? `Dept: ${item.department}` : `Code: ${item.code}`}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-2">
                 <div className="flex justify-between items-baseline">
                    <span className="text-sm font-medium text-muted-foreground">Overall Avg. Score</span>
                    <span className="text-2xl font-bold text-primary">{item.avg}</span>
                </div>
                 <div className="flex justify-between items-baseline">
                    <span className="text-sm font-medium text-muted-foreground">Total Responses</span>
                    <span className="text-2xl font-bold">{item.count}</span>
                </div>
            </CardContent>
        </Card>
    );
}

function Placeholder({ icon, message }) {
    return (
        <div className="flex flex-col items-center justify-center text-center p-12 border-2 border-dashed rounded-lg">
            <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mb-4">
                {icon && <div className="text-muted-foreground">{icon}</div>}
            </div>
            <p className="text-muted-foreground font-medium">{message}</p>
        </div>
    )
}
