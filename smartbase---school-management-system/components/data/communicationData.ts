
// FIX: Corrected import path for Conversation type.
import { Conversation } from '../../types';

export const communicationData: Conversation[] = [
  {
    id: 'class-phys-11',
    type: 'class',
    description: 'Announcements and Q&A for Grade 11 Physics.',
    participants: [
      { id: 't001', name: 'Physics - Grade 11', avatar: 'https://picsum.photos/seed/physics/100/100' },
      { id: 's001', name: 'Sophia Miller', avatar: 'https://picsum.photos/id/1011/100/100' },
      // ... other students
    ],
    messages: [
      { id: 'cmsg1', senderId: 't001', text: 'Welcome to the Physics channel! Please remember that your lab reports on projectile motion are due this Friday.', timestamp: '9:05 AM' },
      { id: 'cmsg2', senderId: 's001', text: 'For the report, do we need to include the raw data tables or just the graphs?', timestamp: '9:15 AM' },
      { id: 'cmsg3', senderId: 't001', text: 'Great question, Sophia. Please include both the raw data tables in an appendix and the formatted graphs in the main body of the report.', timestamp: '9:17 AM' },
    ],
  },
  {
    id: 'pt-sophia-miller',
    type: 'parent-teacher',
    description: 'Sophia Miller (Student)',
    participants: [
       { id: 'p001', name: 'David Miller', avatar: 'https://picsum.photos/id/1012/100/100' },
       { id: 't001', name: 'Mr. Anderson', avatar: 'https://picsum.photos/id/1005/100/100' },
    ],
    messages: [
        { id: 'pt-msg1', senderId: 'p001', text: 'Hello Mr. Anderson, this is David Miller, Sophia\'s father. I was hoping to get a brief update on her progress in Physics.', timestamp: 'Yesterday'},
        { id: 'pt-msg2', senderId: 't001', text: 'Hi Mr. Miller, thanks for reaching out. Sophia is doing very well. Her analytical skills are excellent, and she\'s a great contributor to class discussions. Her latest lab report was particularly strong.', timestamp: 'Yesterday'},
    ]
  },
  {
    id: 'conv1',
    type: 'direct',
    participants: [
      { id: 's001', name: 'Sophia Miller', avatar: 'https://picsum.photos/id/1011/100/100' },
      { id: 't001', name: 'Mr. Anderson', avatar: 'https://picsum.photos/id/1005/100/100' },
    ],
    messages: [
      { id: 'msg1', senderId: 's001', text: 'Hi Mr. Anderson, I had a question about the physics homework.', timestamp: '10:30 AM' },
      { id: 'msg2', senderId: 't001', text: 'Of course, Sophia. Which problem are you having trouble with?', timestamp: '10:32 AM' },
      { id: 'msg3', senderId: 's001', text: 'It\'s question 3 about kinetic energy. I\'m not sure which formula to use.', timestamp: '10:35 AM' },
    ],
  },
  {
    id: 'conv2',
    type: 'direct',
    participants: [
      { id: 't001', name: 'Mr. Anderson', avatar: 'https://picsum.photos/id/1005/100/100' },
      { id: 'a001', name: 'Principal Evans', avatar: 'https://picsum.photos/id/1025/100/100' },
    ],
    messages: [
      { id: 'msg4', senderId: 't001', text: 'Good morning, Principal Evans. The science fair planning is going well.', timestamp: 'Yesterday' },
      { id: 'msg5', senderId: 'a001', text: 'Excellent news, Mr. Anderson. Let me know if you need any additional resources.', timestamp: 'Yesterday' },
    ],
  },
  {
    id: 'conv3',
    type: 'direct',
    participants: [
      { id: 's001', name: 'Sophia Miller', avatar: 'https://picsum.photos/id/1011/100/100' },
      { id: 't002', name: 'Ms. Davis', avatar: 'https://picsum.photos/id/1027/100/100' },
    ],
    messages: [
      { id: 'msg6', senderId: 't002', text: 'Hi Sophia, just a reminder your essay on The Great Gatsby is due Friday.', timestamp: 'Yesterday' },
      { id: 'msg7', senderId: 's001', text: 'Thank you for the reminder, Ms. Davis! I\'m almost finished with it.', timestamp: 'Yesterday' },
    ],
  },
   {
    id: 'conv4',
    type: 'direct',
    participants: [
      { id: 'a001', name: 'Principal Evans', avatar: 'https://picsum.photos/id/1025/100/100' },
      { id: 't004', name: 'Mrs. Wilson', avatar: 'https://picsum.photos/id/1013/100/100' },
    ],
    messages: [
      { id: 'msg8', senderId: 'a001', text: 'Mrs. Wilson, can you send over the math department\'s budget proposal for next year?', timestamp: '2 days ago' },
      { id: 'msg9', senderId: 't004', text: 'I will have it on your desk by the end of the day.', timestamp: '2 days ago' },
    ],
  }
];