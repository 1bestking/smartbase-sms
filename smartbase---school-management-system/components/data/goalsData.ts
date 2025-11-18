// FIX: Corrected import path for Goal type.
import { Goal } from '../../types';
import { gradesData } from './gradesData';

const getGradeForSubject = (subject: string): number => {
    const grade = gradesData.find(g => g.subject === subject);
    return grade ? grade.overall : 0;
}

export const initialGoals: Goal[] = [
    { 
        id: 'goal1', 
        title: 'Improve Physics Grade', 
        subject: 'Physics', 
        targetGrade: 95, 
        currentGrade: getGradeForSubject('Physics') 
    },
    { 
        id: 'goal2', 
        title: 'Get an A in English', 
        subject: 'English', 
        targetGrade: 90, 
        currentGrade: getGradeForSubject('English') 
    },
];