import React, { useState } from 'react';
import {
  PhotoIcon,
  VideoCameraIcon,
  DocumentIcon,
  XMarkIcon,
  MapPinIcon,
  CalendarIcon,
  GlobeAltIcon,
  AcademicCapIcon,
} from '@heroicons/react/24/outline';
import { CreatePostInput } from '../../types/feed';
import { User } from '../../types';

interface PostComposerProps {
  currentUser: User;
  onPost: (postData: CreatePostInput) => Promise<void>;
  onCancel: () => void;
}

const PostComposer: React.FC<PostComposerProps> = ({ currentUser, onPost, onCancel }) => {
  const [content, setContent] = useState('');
  const [title, setTitle] = useState('');
  const [type, setType] = useState<CreatePostInput['type']>('general');
  const [visibility, setVisibility] = useState<CreatePostInput['visibility']>('public');
  const [images, setImages] = useState<File[]>([]);
  const [videos, setVideos] = useState<File[]>([]);
  const [documents, setDocuments] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [videoPreviews, setVideoPreviews] = useState<string[]>([]);
  
  // Event details
  const [eventDate, setEventDate] = useState('');
  const [eventTime, setEventTime] = useState('');
  const [eventLocation, setEventLocation] = useState('');
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const postTypes = [
    { value: 'general', label: 'General Post', icon: '📝' },
    { value: 'announcement', label: 'Announcement', icon: '📢' },
    { value: 'event', label: 'Event', icon: '📅' },
    { value: 'achievement', label: 'Achievement', icon: '🏆' },
    { value: 'news', label: 'News', icon: '📰' },
    { value: 'celebration', label: 'Celebration', icon: '🎉' },
  ];

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setImages(prev => [...prev, ...files]);
      
      // Create previews
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImagePreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleVideoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setVideos(prev => [...prev, ...files]);
      
      // Create previews
      files.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setVideoPreviews(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const handleDocumentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const files = Array.from(e.target.files);
      setDocuments(prev => [...prev, ...files]);
    }
  };

  const removeImage = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
    setImagePreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeVideo = (index: number) => {
    setVideos(prev => prev.filter((_, i) => i !== index));
    setVideoPreviews(prev => prev.filter((_, i) => i !== index));
  };

  const removeDocument = (index: number) => {
    setDocuments(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim()) {
      alert('Please enter post content');
      return;
    }

    setIsSubmitting(true);

    try {
      const postData: CreatePostInput = {
        content: content.trim(),
        title: title.trim() || undefined,
        type,
        visibility,
        images: images.length > 0 ? images : undefined,
        videos: videos.length > 0 ? videos : undefined,
        documents: documents.length > 0 ? documents : undefined,
        eventDate: eventDate || undefined,
        eventTime: eventTime || undefined,
        eventLocation: eventLocation || undefined,
      };

      await onPost(postData);
      
      // Reset form
      setContent('');
      setTitle('');
      setType('general');
      setImages([]);
      setVideos([]);
      setDocuments([]);
      setImagePreviews([]);
      setVideoPreviews([]);
      setEventDate('');
      setEventTime('');
      setEventLocation('');
    } catch (error) {
      console.error('Error creating post:', error);
      alert('Failed to create post. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-lg p-6 mb-6 border border-gray-100">
      <div className="flex items-start space-x-4 mb-4">
        <img
          src={currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.firstName + ' ' + currentUser.lastName)}`}
          alt={currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`}
          className="w-12 h-12 rounded-full object-cover"
        />
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">
            {currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`}
          </h3>
          <p className="text-sm text-gray-500 capitalize">{currentUser.role}</p>
        </div>
        <button
          onClick={onCancel}
          className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <XMarkIcon className="w-5 h-5 text-gray-500" />
        </button>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Post Type Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Post Type</label>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
            {postTypes.map(pt => (
              <button
                key={pt.value}
                type="button"
                onClick={() => setType(pt.value as any)}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  type === pt.value
                    ? 'bg-indigo-600 text-white shadow-md'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                <span className="mr-2">{pt.icon}</span>
                {pt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title Input (Optional) */}
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Post title (optional)"
          className="w-full px-4 py-2 border border-gray-200 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
        />

        {/* Content Textarea */}
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What would you like to share?"
          rows={5}
          className="w-full px-4 py-3 border border-gray-200 rounded-lg mb-3 focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
          required
        />

        {/* Event Details (if type is event) */}
        {type === 'event' && (
          <div className="mb-4 p-4 bg-purple-50 rounded-lg border border-purple-200">
            <h4 className="font-medium text-gray-900 mb-3 flex items-center">
              <CalendarIcon className="w-5 h-5 mr-2 text-purple-600" />
              Event Details
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="date"
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className="px-3 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="Event Date"
              />
              <input
                type="time"
                value={eventTime}
                onChange={(e) => setEventTime(e.target.value)}
                className="px-3 py-2 border border-purple-200 rounded-lg focus:ring-2 focus:ring-purple-500"
                placeholder="Event Time"
              />
            </div>
            <input
              type="text"
              value={eventLocation}
              onChange={(e) => setEventLocation(e.target.value)}
              placeholder="Event Location"
              className="w-full px-3 py-2 border border-purple-200 rounded-lg mt-2 focus:ring-2 focus:ring-purple-500"
            />
          </div>
        )}

        {/* Media Previews */}
        {imagePreviews.length > 0 && (
          <div className="mb-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {imagePreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <img
                    src={preview}
                    alt={`Preview ${index + 1}`}
                    className="w-full h-32 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {videoPreviews.length > 0 && (
          <div className="mb-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {videoPreviews.map((preview, index) => (
                <div key={index} className="relative group">
                  <video
                    src={preview}
                    controls
                    className="w-full h-40 object-cover rounded-lg"
                  />
                  <button
                    type="button"
                    onClick={() => removeVideo(index)}
                    className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {documents.length > 0 && (
          <div className="mb-4">
            {documents.map((doc, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg mb-2">
                <div className="flex items-center space-x-2">
                  <DocumentIcon className="w-5 h-5 text-gray-600" />
                  <span className="text-sm text-gray-700">{doc.name}</span>
                </div>
                <button
                  type="button"
                  onClick={() => removeDocument(index)}
                  className="p-1 hover:bg-red-100 rounded-full transition-colors"
                >
                  <XMarkIcon className="w-4 h-4 text-red-500" />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Visibility Selection */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-2">Visibility</label>
          <select
            value={visibility}
            onChange={(e) => setVisibility(e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500"
          >
            <option value="public">Public (Everyone)</option>
            <option value="school_only">School Only</option>
            <option value="platform">Platform Wide</option>
          </select>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center justify-between pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-2">
            <label className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <PhotoIcon className="w-6 h-6 text-green-600" />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="hidden"
              />
            </label>
            <label className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <VideoCameraIcon className="w-6 h-6 text-red-600" />
              <input
                type="file"
                accept="video/*"
                multiple
                onChange={handleVideoChange}
                className="hidden"
              />
            </label>
            <label className="cursor-pointer p-2 hover:bg-gray-100 rounded-lg transition-colors">
              <DocumentIcon className="w-6 h-6 text-blue-600" />
              <input
                type="file"
                accept=".pdf,.doc,.docx,.txt"
                multiple
                onChange={handleDocumentChange}
                className="hidden"
              />
            </label>
          </div>

          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting || !content.trim()}
              className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
            >
              {isSubmitting ? 'Posting...' : 'Post'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};

export default PostComposer;
