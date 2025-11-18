// FIX: Corrected import path for Quiz, LeaderboardUser, and AnalyticsData types.
import { Quiz, LeaderboardUser, AnalyticsData } from '../../../types';

export const mathQuiz: Quiz = {
  title: "Algebra Challenge",
  subject: "Mathematics",
  questions: [
    {
      question: "What is the value of x in the equation 2x + 3 = 7?",
      options: ["1", "2", "3", "4"],
      correctAnswer: "2",
    },
    {
      question: "What is the square root of 144?",
      options: ["10", "11", "12", "13"],
      correctAnswer: "12",
    },
    {
      question: "Simplify the expression: 3(x + 4) - 2x",
      options: ["x + 12", "5x + 12", "x - 12", "x + 4"],
      correctAnswer: "x + 12",
    },
    {
      question: "What is the area of a circle with a radius of 5?",
      options: ["10π", "15π", "20π", "25π"],
      correctAnswer: "25π",
    },
    {
      question: "What is 15% of 200?",
      options: ["15", "20", "30", "40"],
      correctAnswer: "30",
    },
  ],
};

export const leaderboardData: LeaderboardUser[] = [
  { rank: 1, name: "Olivia Chen", avatar: "https://picsum.photos/id/1027/100/100", score: 2450 },
  { rank: 2, name: "Benjamin Carter", avatar: "https://picsum.photos/id/1005/100/100", score: 2310 },
  { rank: 3, name: "You (Sophia Miller)", avatar: "https://picsum.photos/id/1011/100/100", score: 2280, isCurrentUser: true },
  { rank: 4, name: "Liam Rodriguez", avatar: "https://picsum.photos/id/1012/100/100", score: 2190 },
  { rank: 5, name: "Ava Nguyen", avatar: "https://picsum.photos/id/1013/100/100", score: 2050 },
  { rank: 6, name: "Noah Williams", avatar: "https://picsum.photos/id/1014/100/100", score: 1980 },
];

export const analyticsData: AnalyticsData = {
  performanceBySubject: [
    { subject: "Math", score: 88 },
    { subject: "Science", score: 92 },
    { subject: "History", score: 78 },
    { subject: "English", score: 85 },
    { subject: "Art", score: 95 },
  ],
  skillsBreakdown: [
      { skill: 'Algebra', value: 90 },
      { skill: 'Geometry', value: 75 },
      { skill: 'Calculus', value: 65 },
      { skill: 'Statistics', value: 85 },
      { skill: 'Trigonometry', value: 70 },
  ],
  progressOverTime: [
    { month: "Jan", score: 75 },
    { month: "Feb", score: 78 },
    { month: "Mar", score: 85 },
    { month: "Apr", score: 82 },
    { month: "May", score: 90 },
    { month: "Jun", score: 88 },
  ],
};