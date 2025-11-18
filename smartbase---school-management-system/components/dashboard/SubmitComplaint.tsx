
import React, { useState } from 'react';
import Card from '../ui/Card';
import Input from '../ui/Input';
import Textarea from '../ui/Textarea';
import Button from '../ui/Button';
import { BugAntIcon } from '../icons/BugAntIcon';

const SubmitComplaint: React.FC = () => {
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log({ subject, description });
    setIsSubmitted(true);
    // In a real app, you would send this to a server.
    setTimeout(() => {
        setSubject('');
        setDescription('');
        setIsSubmitted(false);
    }, 4000);
  };

  if (isSubmitted) {
    return (
      <Card className="p-8 text-center">
        <BugAntIcon className="w-12 h-12 text-success mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Report Submitted</h2>
        <p className="text-neutral-500 dark:text-neutral-400 mt-2">
          Thank you for your feedback. Your report has been submitted to the administration for review.
        </p>
      </Card>
    );
  }

  return (
    <Card className="p-6">
      <div className="flex items-center mb-6">
        <BugAntIcon className="w-8 h-8 text-primary-500 mr-4" />
        <div>
          <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100">Submit a Report or Complaint</h2>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Use this form to confidentially report any issues, concerns, or complaints.
          </p>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Subject"
          id="subject"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          placeholder="e.g., Issue with cafeteria food, Bullying incident"
          required
        />
        <Textarea
          label="Detailed Description"
          id="description"
          rows={6}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Please provide as much detail as possible, including dates, times, locations, and individuals involved."
          required
        />
        <div className="flex justify-end pt-2">
          <Button type="submit">Submit Report</Button>
        </div>
      </form>
    </Card>
  );
};

export default SubmitComplaint;
