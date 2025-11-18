import React, { useState, useRef } from 'react';
import {
  XMarkIcon,
  PhotoIcon,
  VideoCameraIcon,
  PlusCircleIcon,
} from '@heroicons/react/24/outline';
import { CreateStoryInput } from '../../types/feed';
import { User } from '../../types';

interface StoryCreatorProps {
  currentUser: User;
  onCreateStory: (storyData: CreateStoryInput) => Promise<void>;
  onClose: () => void;
}

const StoryCreator: React.FC<StoryCreatorProps> = ({ currentUser, onCreateStory, onClose }) => {
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [mediaPreview, setMediaPreview] = useState<string>('');
  const [mediaType, setMediaType] = useState<'image' | 'video'>('image');
  const [caption, setCaption] = useState('');
  const [backgroundColor, setBackgroundColor] = useState('#6366f1');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const backgroundColors = [
    { name: 'Indigo', value: '#6366f1' },
    { name: 'Purple', value: '#8b5cf6' },
    { name: 'Pink', value: '#ec4899' },
    { name: 'Red', value: '#ef4444' },
    { name: 'Orange', value: '#f97316' },
    { name: 'Blue', value: '#3b82f6' },
    { name: 'Green', value: '#10b981' },
    { name: 'Teal', value: '#14b8a6' },
  ];

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setMediaFile(file);
    
    // Determine media type
    const type = file.type.startsWith('video/') ? 'video' : 'image';
    setMediaType(type);

    // Create preview
    const reader = new FileReader();
    reader.onloadend = () => {
      setMediaPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!mediaFile) {
      alert('Please select an image or video');
      return;
    }

    setIsSubmitting(true);

    try {
      const storyData: CreateStoryInput = {
        mediaType,
        mediaFile,
        caption: caption.trim() || undefined,
        backgroundColor: mediaType === 'image' ? backgroundColor : undefined,
      };

      await onCreateStory(storyData);
      onClose();
    } catch (error) {
      console.error('Error creating story:', error);
      alert('Failed to create story. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 text-white hover:bg-white/20 rounded-full transition-colors"
        >
          <XMarkIcon className="w-6 h-6" />
        </button>

        <div className="bg-white rounded-2xl shadow-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6">
            <h2 className="text-2xl font-bold">Create Story</h2>
            <p className="text-indigo-100 mt-1">Share a moment that lasts 24 hours</p>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            {/* Media Upload Area */}
            {!mediaPreview ? (
              <div className="mb-6">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-gray-300 rounded-2xl p-12 text-center cursor-pointer hover:border-indigo-500 hover:bg-indigo-50 transition-all"
                >
                  <div className="flex justify-center space-x-4 mb-4">
                    <PhotoIcon className="w-12 h-12 text-indigo-600" />
                    <VideoCameraIcon className="w-12 h-12 text-purple-600" />
                  </div>
                  <p className="text-gray-700 font-medium mb-2">Click to upload</p>
                  <p className="text-sm text-gray-500">Image or Video (Max 100MB)</p>
                </div>
              </div>
            ) : (
              <div className="mb-6">
                {/* Preview */}
                <div 
                  className="relative rounded-2xl overflow-hidden"
                  style={{ 
                    backgroundColor: mediaType === 'image' ? backgroundColor : '#000',
                    minHeight: '400px'
                  }}
                >
                  {mediaType === 'image' ? (
                    <img
                      src={mediaPreview}
                      alt="Story preview"
                      className="w-full h-auto object-contain"
                    />
                  ) : (
                    <video
                      src={mediaPreview}
                      controls
                      className="w-full h-auto object-contain"
                    />
                  )}

                  {/* Caption Overlay */}
                  {caption && (
                    <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 to-transparent">
                      <p className="text-white text-lg font-medium">{caption}</p>
                    </div>
                  )}

                  {/* Change Media Button */}
                  <button
                    type="button"
                    onClick={() => {
                      setMediaFile(null);
                      setMediaPreview('');
                    }}
                    className="absolute top-4 right-4 p-2 bg-white/90 backdrop-blur-sm rounded-full hover:bg-white transition-colors shadow-lg"
                  >
                    <XMarkIcon className="w-5 h-5 text-gray-700" />
                  </button>
                </div>

                {/* Background Color Picker (for images only) */}
                {mediaType === 'image' && (
                  <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Background Color
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {backgroundColors.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => setBackgroundColor(color.value)}
                          className={`w-10 h-10 rounded-full transition-all ${
                            backgroundColor === color.value
                              ? 'ring-4 ring-offset-2 ring-indigo-500 scale-110'
                              : 'hover:scale-110'
                          }`}
                          style={{ backgroundColor: color.value }}
                          title={color.name}
                        />
                      ))}
                    </div>
                  </div>
                )}

                {/* Caption Input */}
                <div className="mt-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Caption (Optional)
                  </label>
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="Add a caption to your story..."
                    rows={3}
                    maxLength={200}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none"
                  />
                  <p className="text-xs text-gray-500 mt-1 text-right">
                    {caption.length}/200
                  </p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center space-x-2">
                <div className="flex items-center space-x-2">
                  <img
                    src={currentUser.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(currentUser.name || currentUser.firstName + ' ' + currentUser.lastName)}`}
                    alt={currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
                      {currentUser.name || `${currentUser.firstName} ${currentUser.lastName}`}
                    </p>
                    <p className="text-xs text-gray-500">Visible for 24 hours</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!mediaFile || isSubmitting}
                  className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg flex items-center space-x-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Sharing...</span>
                    </>
                  ) : (
                    <>
                      <PlusCircleIcon className="w-5 h-5" />
                      <span>Share Story</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default StoryCreator;
