import { Teacher, Resource } from '../types';
import { usersData } from './users';
import { resourceData } from './resourceData';

interface ParentData {
    teachers: Teacher[];
    resources: Resource[];
}

export const parentData: ParentData = {
    teachers: usersData.filter(u => u.role === 'teacher') as Teacher[],
    resources: [
        resourceData[1],
        resourceData[2],
        {
            id: 'res-parent-1',
            title: 'Tips for Supporting Your High Schooler.pdf',
            subject: 'Parenting',
            type: 'file',
            url: '#',
            uploadedBy: 'School Administration'
        },
    ]
}
