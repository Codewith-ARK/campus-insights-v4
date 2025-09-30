export const initializeData = () => {
  if (typeof window !== 'undefined' && !localStorage.getItem('sufi-feedback-hub-initialized')) {
    
    const users = [
      { id: 'admin', role: 'admin', name: 'Admin User', password: 'admin' },
      { id: 't001', role: 'teacher', name: 'Dr. Ahmed', password: 'password' },
      { id: 't002', role: 'teacher', name: 'Ms. Fatima', password: 'password' },
      { id: 's001', role: 'student', name: 'Ali Khan', batch: '2022', department: 'CS', password: 'password' },
      { id: 's002', role: 'student', name: 'Sara Ahmed', batch: '2022', department: 'CS', password: 'password' },
      { id: 's003', role: 'student', name: 'John Doe', batch: '2023', department: 'BBA', password: 'password' },
    ];
    localStorage.setItem('users', JSON.stringify(users));

    const teachers = [
        { id: 't001', name: 'Dr. Ahmed', department: 'CS' },
        { id: 't002', name: 'Ms. Fatima', department: 'BBA' },
    ];
    localStorage.setItem('teachers', JSON.stringify(teachers));

    const courses = [
        { id: 1, title: 'Database Management', code: 'CS304', teacherId: 't001', department: 'CS', batch: '2022' },
        { id: 2, title: 'Software Engineering', code: 'CS301', teacherId: 't001', department: 'CS', batch: '2022' },
        { id: 3, title: 'Marketing Principles', code: 'BBA201', teacherId: 't002', department: 'BBA', batch: '2023' },
        { id: 4, title: 'Financial Accounting', code: 'BBA202', teacherId: 't002', department: 'BBA', batch: '2023' },
    ];
    localStorage.setItem('courses', JSON.stringify(courses));
    
    const forms = [
        { 
          id: 1, 
          title: 'Standard Course Evaluation', 
          questions: [
            { id: 1, text: "The course content was well organized." },
            { id: 2, text: "The teacher explained concepts clearly." },
            { id: 3, text: "The instructor was well-prepared for the classes." },
            { id: 4, text: "The course materials (e.g., books, handouts) were helpful." },
            { id: 5, text: "The instructor provided timely and constructive feedback." },
            { id: 6, text: "The instructor showed respect for all students." },
            { id: 7, text: "The assignments and exams were fair and relevant to the course content." },
          ],
          openEndedQuestion: {
            id: 8,
            text: "Please provide any additional comments or suggestions for improvement."
          }
        }
    ];
    localStorage.setItem('forms', JSON.stringify(forms));

    const responses = [
      { "studentId": "s001", "courseId": 1, "teacherId": "t001", "formId": 1, "anonymous": false, "answers": [ { "questionId": 1, "value": 4 }, { "questionId": 2, "value": 5 }, { "questionId": 3, "value": 5 }, { "questionId": 4, "value": 4 }, { "questionId": 5, "value": 3 }, { "questionId": 6, "value": 5 }, { "questionId": 7, "value": 4 } ], "feedback": "Dr. Ahmed is very knowledgeable and passionate about the subject. The lectures were engaging. However, feedback on assignments could be more detailed.", "id": 1699375123456 },
      { "studentId": "s002", "courseId": 1, "teacherId": "t001", "formId": 1, "anonymous": true, "answers": [ { "questionId": 1, "value": 3 }, { "questionId": 2, "value": 4 }, { "questionId": 3, "value": 4 }, { "questionId": 4, "value": 3 }, { "questionId": 5, "value": 2 }, { "questionId": 6, "value": 5 }, { "questionId": 7, "value": 3 } ], "feedback": "The course content is a bit dry, but the teacher tries his best to make it interesting. More practical examples would be helpful. The pace was a bit fast sometimes.", "id": 1699375123457 }
    ];
    localStorage.setItem('responses', JSON.stringify(responses));
    
    localStorage.setItem('sufi-feedback-hub-initialized', 'true');
  }
};
