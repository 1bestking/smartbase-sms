import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { showToast } from '../../utils/toast';

type ToolType = 'lesson-plan' | 'quiz' | 'study-guide' | 'rubric';

export const TeacherAITools: React.FC = () => {
  const { user } = useAuth();
  const [selectedTool, setSelectedTool] = useState<ToolType | null>(null);
  const [input, setInput] = useState({ topic: '', grade: '', subject: '', details: '' });
  const [output, setOutput] = useState('');
  const [generating, setGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!input.topic || !input.grade || !input.subject) {
      showToast.error('Please fill in all required fields');
      return;
    }

    setGenerating(true);
    setOutput('');

    // Simulate AI generation (replace with actual AI API call)
    setTimeout(() => {
      let generatedContent = '';

      switch (selectedTool) {
        case 'lesson-plan':
          generatedContent = `# Lesson Plan: ${input.topic}

**Subject:** ${input.subject}
**Grade Level:** ${input.grade}

## Learning Objectives
- Students will understand the key concepts of ${input.topic}
- Students will be able to apply knowledge through practical examples
- Students will demonstrate comprehension through assessment

## Materials Needed
- Whiteboard and markers
- Textbooks
- Handouts
- Digital projector (if available)

## Lesson Structure

### Introduction (10 minutes)
- Hook: Engaging question related to ${input.topic}
- Review previous lesson connections
- State learning objectives

### Main Activity (30 minutes)
- Direct instruction on ${input.topic}
- Interactive demonstration
- Guided practice with students
- Group activities

### Assessment (10 minutes)
- Quick formative assessment
- Q&A session
- Exit ticket

## Differentiation
- Support for struggling learners
- Extensions for advanced students
- Visual aids and hands-on activities

## Homework/Follow-up
- Practice worksheet
- Reading assignment
- Optional extension activity`;
          break;

        case 'quiz':
          generatedContent = `# Quiz: ${input.topic}

**Subject:** ${input.subject}
**Grade Level:** ${input.grade}

## Multiple Choice Questions

1. What is the main concept of ${input.topic}?
   a) Option A
   b) Option B
   c) Option C
   d) Option D

2. Which of the following best describes ${input.topic}?
   a) Option A
   b) Option B
   c) Option C
   d) Option D

3. In the context of ${input.subject}, ${input.topic} is important because:
   a) Option A
   b) Option B
   c) Option C
   d) Option D

## Short Answer Questions

4. Explain ${input.topic} in your own words.

5. Provide an example of how ${input.topic} applies in real life.

## Essay Question

6. Discuss the significance of ${input.topic} in the field of ${input.subject}. Support your answer with specific examples.

**Answer Key:**
1. [Correct answer]
2. [Correct answer]
3. [Correct answer]
4-6. [Rubric provided separately]`;
          break;

        case 'study-guide':
          generatedContent = `# Study Guide: ${input.topic}

**Subject:** ${input.subject}
**Grade Level:** ${input.grade}

## Key Concepts

### Main Topic
${input.topic} is a fundamental concept in ${input.subject} that involves...

### Important Terms
- **Term 1:** Definition and explanation
- **Term 2:** Definition and explanation
- **Term 3:** Definition and explanation

## Key Points to Remember

1. First major concept about ${input.topic}
2. Second major concept
3. Third major concept

## Practice Questions

1. What is ${input.topic}?
2. Why is ${input.topic} important?
3. How does ${input.topic} relate to other concepts?

## Tips for Success

- Review vocabulary terms
- Create concept maps
- Practice with examples
- Study with a partner
- Ask questions if confused

## Additional Resources

- Textbook pages: [TBD]
- Online resources: [TBD]
- Videos: [TBD]`;
          break;

        case 'rubric':
          generatedContent = `# Assessment Rubric: ${input.topic}

**Subject:** ${input.subject}
**Grade Level:** ${input.grade}

## Criteria and Performance Levels

### Understanding (30 points)
**Excellent (27-30):** Demonstrates comprehensive understanding of ${input.topic}
**Good (24-26):** Shows solid understanding with minor gaps
**Satisfactory (21-23):** Basic understanding present
**Needs Improvement (0-20):** Limited understanding evident

### Application (25 points)
**Excellent (23-25):** Skillfully applies concepts
**Good (20-22):** Applies concepts effectively
**Satisfactory (17-19):** Basic application present
**Needs Improvement (0-16):** Struggles with application

### Analysis (25 points)
**Excellent (23-25):** Thorough analysis and critical thinking
**Good (20-22):** Good analysis with some depth
**Satisfactory (17-19):** Basic analysis present
**Needs Improvement (0-16):** Limited analytical skills

### Communication (20 points)
**Excellent (18-20):** Clear, well-organized presentation
**Good (16-17):** Generally clear communication
**Satisfactory (14-15):** Basic communication
**Needs Improvement (0-13):** Unclear or disorganized

**Total:** 100 points

## Grade Scale
- A: 90-100
- B: 80-89
- C: 70-79
- D: 60-69
- F: Below 60`;
          break;
      }

      setOutput(generatedContent);
      setGenerating(false);
    }, 2000);
  };

  const tools = [
    { id: 'lesson-plan', name: 'Lesson Plan Generator', icon: '📝', desc: 'Create structured lesson plans' },
    { id: 'quiz', name: 'Quiz Generator', icon: '📋', desc: 'Generate quizzes and assessments' },
    { id: 'study-guide', name: 'Study Guide Creator', icon: '📚', desc: 'Create comprehensive study guides' },
    { id: 'rubric', name: 'Rubric Builder', icon: '📊', desc: 'Build assessment rubrics' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">AI-Powered Teaching Tools</h2>
        <p className="text-gray-600 mt-1">Generate educational content with AI assistance</p>
      </div>

      {!selectedTool ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {tools.map((tool) => (
            <button
              key={tool.id}
              onClick={() => setSelectedTool(tool.id as ToolType)}
              className="bg-white rounded-lg shadow p-6 text-left hover:shadow-lg transition-shadow"
            >
              <div className="text-4xl mb-3">{tool.icon}</div>
              <h3 className="font-semibold text-lg mb-2">{tool.name}</h3>
              <p className="text-gray-600">{tool.desc}</p>
            </button>
          ))}
        </div>
      ) : (
        <div className="space-y-6">
          <button
            onClick={() => {
              setSelectedTool(null);
              setInput({ topic: '', grade: '', subject: '', details: '' });
              setOutput('');
            }}
            className="text-blue-600 hover:text-blue-700 flex items-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Tools
          </button>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold mb-4">
              {tools.find((t) => t.id === selectedTool)?.name}
            </h3>

            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Topic *</label>
                  <input
                    type="text"
                    value={input.topic}
                    onChange={(e) => setInput({ ...input, topic: e.target.value })}
                    placeholder="e.g., Photosynthesis"
                    className="w-full px-3 py-2 border rounded-lg"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Grade *</label>
                  <select
                    value={input.grade}
                    onChange={(e) => setInput({ ...input, grade: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Select</option>
                    {user?.gradesAssigned?.map((g) => (
                      <option key={g} value={g}>
                        Grade {g}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subject *</label>
                  <select
                    value={input.subject}
                    onChange={(e) => setInput({ ...input, subject: e.target.value })}
                    className="w-full px-3 py-2 border rounded-lg"
                  >
                    <option value="">Select</option>
                    {user?.subjects?.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Additional Details (Optional)</label>
                <textarea
                  value={input.details}
                  onChange={(e) => setInput({ ...input, details: e.target.value })}
                  placeholder="Any specific requirements or focus areas..."
                  className="w-full px-3 py-2 border rounded-lg"
                  rows={3}
                />
              </div>

              <button
                onClick={handleGenerate}
                disabled={generating}
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {generating ? (
                  <>
                    <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                        fill="none"
                      />
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      />
                    </svg>
                    Generating...
                  </>
                ) : (
                  <>
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 10V3L4 14h7v7l9-11h-7z"
                      />
                    </svg>
                    Generate with AI
                  </>
                )}
              </button>
            </div>
          </div>

          {output && (
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold">Generated Content</h3>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(output);
                    showToast.success('Copied to clipboard!');
                  }}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z"
                    />
                  </svg>
                  Copy
                </button>
              </div>
              <div className="prose max-w-none">
                <pre className="whitespace-pre-wrap bg-gray-50 p-4 rounded-lg border">{output}</pre>
              </div>
            </div>
          )}
        </div>
      )}

      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex gap-3">
          <svg className="w-6 h-6 text-yellow-600 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20">
            <path
              fillRule="evenodd"
              d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z"
              clipRule="evenodd"
            />
          </svg>
          <div>
            <h4 className="font-semibold text-yellow-900 mb-1">AI-Generated Content Note</h4>
            <p className="text-sm text-yellow-800">
              This content is generated as a starting point. Please review, customize, and verify all content before
              using it with students. AI-generated content should be adapted to your specific classroom context and
              learning objectives.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAITools;
