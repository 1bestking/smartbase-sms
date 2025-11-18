import React, { useState, useEffect } from 'react';
import Card from '../ui/Card';
import Button from '../ui/Button';
import Input from '../ui/Input';
import Badge from '../ui/Badge';
import { EnhancedResource, ResourceCategory, UserRole } from '../../types';
import {
  subscribeToLibraryResources,
  incrementViewCount,
  trackDownload,
  toggleFavorite,
  getUserFavorites
} from '../../services/libraryService';
import { BookOpenIcon } from '../icons/BookOpenIcon';
import { DocumentArrowDownIcon } from '../icons/DocumentArrowDownIcon';
import { EyeIcon } from '../icons/EyeIcon';
import { HeartIcon } from '../icons/HeartIcon';
import { LinkIcon } from '../icons/LinkIcon';
import { DocumentTextIcon } from '../icons/DocumentTextIcon';
import { FolderIcon } from '../icons/FolderIcon';
import { StarIcon } from '../icons/StarIcon';
import { MagnifyingGlassIcon } from '../icons/MagnifyingGlassIcon';
import DocumentViewer from '../library/DocumentViewer';

interface UserLibraryProps {
  userRole: UserRole;
  userId: string;
  userName: string;
}

const UserLibrary: React.FC<UserLibraryProps> = ({ userRole, userId, userName }) => {
  const [resources, setResources] = useState<EnhancedResource[]>([]);
  const [filteredResources, setFilteredResources] = useState<EnhancedResource[]>([]);
  const [favorites, setFavorites] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'all'>('all');
  const [selectedGrade, setSelectedGrade] = useState<number | 'all'>('all');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [sortBy, setSortBy] = useState<'recent' | 'popular' | 'rating'>('recent');
  const [viewerResource, setViewerResource] = useState<EnhancedResource | null>(null);
  const [showViewer, setShowViewer] = useState(false);

  // Load resources with real-time subscription and favorites
  useEffect(() => {
    setLoading(true);
    
    // Subscribe to real-time updates for approved and public resources, filtered by user role
    const unsubscribe = subscribeToLibraryResources(
      (resourceData) => {
        setResources(resourceData);
        setLoading(false);
      },
      { status: 'approved', isPublic: true, userRole }
    );

    // Load user favorites
    loadFavorites();

    // Cleanup subscription on unmount
    return () => {
      unsubscribe();
    };
  }, [userId, userRole]);

  const loadFavorites = async () => {
    try {
      const favoritesData = await getUserFavorites(userId);
      setFavorites(new Set(favoritesData));
    } catch (error) {
      console.error('Error loading favorites:', error);
    }
  };

  // Filter and sort resources
  useEffect(() => {
    let filtered = resources;

    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(r =>
        r.title.toLowerCase().includes(term) ||
        r.description?.toLowerCase().includes(term) ||
        r.subject.toLowerCase().includes(term) ||
        r.tags.some(tag => tag.toLowerCase().includes(term))
      );
    }

    // Filter by category
    if (selectedCategory !== 'all') {
      filtered = filtered.filter(r => r.category === selectedCategory);
    }

    // Filter by grade
    if (selectedGrade !== 'all') {
      filtered = filtered.filter(r => r.grade === selectedGrade);
    }

    // Filter by favorites
    if (showOnlyFavorites) {
      filtered = filtered.filter(r => favorites.has(r.id));
    }

    // Sort
    if (sortBy === 'recent') {
      filtered.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    } else if (sortBy === 'popular') {
      filtered.sort((a, b) => b.downloadCount + b.viewCount - (a.downloadCount + a.viewCount));
    } else if (sortBy === 'rating') {
      filtered.sort((a, b) => b.rating.average - a.rating.average);
    }

    setFilteredResources(filtered);
  }, [resources, searchTerm, selectedCategory, selectedGrade, showOnlyFavorites, sortBy, favorites]);

  const handleToggleFavorite = async (resourceId: string) => {
    try {
      const isFavorited = await toggleFavorite(resourceId, userId);
      
      if (isFavorited) {
        setFavorites(prev => new Set([...prev, resourceId]));
      } else {
        setFavorites(prev => {
          const newFavorites = new Set(prev);
          newFavorites.delete(resourceId);
          return newFavorites;
        });
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleView = async (resource: EnhancedResource) => {
    try {
      await incrementViewCount(resource.id);
      // Open document viewer for files, open in new tab for links
      if (resource.type === 'link') {
        window.open(resource.url, '_blank');
      } else {
        setViewerResource(resource);
        setShowViewer(true);
      }
    } catch (error) {
      console.error('Error viewing resource:', error);
    }
  };

  const handleDownload = async (resource: EnhancedResource) => {
    try {
      await trackDownload(resource.id, userId);
      
      // Create a temporary anchor element to trigger download
      const link = document.createElement('a');
      link.href = resource.url;
      link.download = resource.title;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading resource:', error);
    }
  };

  const getResourceIcon = (type: string) => {
    switch (type) {
      case 'link':
        return <LinkIcon className="w-6 h-6 text-indigo-500" />;
      case 'video':
        return <DocumentArrowDownIcon className="w-6 h-6 text-rose-500" />;
      case 'image':
        return <DocumentArrowDownIcon className="w-6 h-6 text-amber-500" />;
      case 'audio':
        return <DocumentArrowDownIcon className="w-6 h-6 text-purple-500" />;
      case 'presentation':
        return <DocumentTextIcon className="w-6 h-6 text-orange-500" />;
      case 'spreadsheet':
        return <DocumentTextIcon className="w-6 h-6 text-green-500" />;
      default:
        return <DocumentArrowDownIcon className="w-6 h-6 text-emerald-500" />;
    }
  };

  const formatFileSize = (bytes?: number): string => {
    if (!bytes) return '';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
  };

  const renderStars = (rating: number) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <StarIcon
            key={star}
            className={`w-4 h-4 ${star <= rating ? 'text-amber-400 fill-amber-400' : 'text-neutral-300'}`}
          />
        ))}
        <span className="text-sm text-neutral-600 dark:text-neutral-400 ml-1">{rating.toFixed(1)}</span>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="p-6">
        <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
          <div>
            <h2 className="text-2xl font-bold text-neutral-800 dark:text-neutral-100 flex items-center">
              <BookOpenIcon className="w-6 h-6 mr-3 text-primary-500" />
              Digital Library
            </h2>
            <p className="text-neutral-500 dark:text-neutral-400 mt-1">
              {filteredResources.length} resources available
            </p>
          </div>
          <Button
            variant={showOnlyFavorites ? 'primary' : 'secondary'}
            onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
          >
            <HeartIcon className={`w-5 h-5 mr-2 ${showOnlyFavorites ? 'fill-current' : ''}`} />
            {showOnlyFavorites ? 'Show All' : 'Favorites'}
          </Button>
        </div>
      </Card>

      {/* Search and Filters */}
      <Card className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative md:col-span-2">
            <Input
              placeholder="Search resources by title, subject, or tags..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <MagnifyingGlassIcon className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-400" />
          </div>

          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'all')}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
          >
            <option value="all">All Categories</option>
            <option value="textbook">Textbooks</option>
            <option value="assignment">Assignments</option>
            <option value="lecture">Lecture Notes</option>
            <option value="reference">Reference</option>
            <option value="exam">Exams</option>
            <option value="project">Projects</option>
            <option value="multimedia">Multimedia</option>
            <option value="other">Other</option>
          </select>

          <select
            value={selectedGrade}
            onChange={(e) => setSelectedGrade(e.target.value === 'all' ? 'all' : parseInt(e.target.value))}
            className="px-3 py-2 border border-neutral-300 dark:border-neutral-600 rounded-md bg-white dark:bg-neutral-800"
          >
            <option value="all">All Grades</option>
            {[9, 10, 11, 12].map((grade) => (
              <option key={grade} value={grade}>Grade {grade}</option>
            ))}
          </select>
        </div>

        <div className="mt-4 flex items-center gap-4">
          <span className="text-sm text-neutral-600 dark:text-neutral-400">Sort by:</span>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant={sortBy === 'recent' ? 'primary' : 'secondary'}
              onClick={() => setSortBy('recent')}
            >
              Most Recent
            </Button>
            <Button
              size="sm"
              variant={sortBy === 'popular' ? 'primary' : 'secondary'}
              onClick={() => setSortBy('popular')}
            >
              Most Popular
            </Button>
            <Button
              size="sm"
              variant={sortBy === 'rating' ? 'primary' : 'secondary'}
              onClick={() => setSortBy('rating')}
            >
              Highest Rated
            </Button>
          </div>
        </div>
      </Card>

      {/* Resources Grid */}
      <div className="space-y-3">
        {loading ? (
          <Card className="p-12 text-center">
            <p className="text-neutral-500">Loading resources...</p>
          </Card>
        ) : filteredResources.length === 0 ? (
          <Card className="p-12 text-center">
            <FolderIcon className="w-16 h-16 mx-auto mb-4 text-neutral-400" />
            <p className="text-lg font-semibold text-neutral-600 dark:text-neutral-400">
              {showOnlyFavorites ? 'No favorite resources yet' : 'No resources found'}
            </p>
            <p className="text-sm text-neutral-500 mt-2">
              {showOnlyFavorites
                ? 'Start adding resources to your favorites!'
                : 'Try adjusting your filters or search terms'}
            </p>
          </Card>
        ) : (
          filteredResources.map((resource) => (
            <Card key={resource.id} className="p-4 hover:shadow-md transition-shadow">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className="p-3 rounded-lg bg-neutral-100 dark:bg-neutral-700">
                  {getResourceIcon(resource.type)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-bold text-lg mb-1">{resource.title}</h4>
                      {resource.description && (
                        <p className="text-sm text-neutral-600 dark:text-neutral-400 mb-2">
                          {resource.description}
                        </p>
                      )}

                      {/* Metadata */}
                      <div className="flex flex-wrap gap-3 text-xs text-neutral-500 mb-2">
                        <Badge color="primary">{resource.category}</Badge>
                        <span>{resource.subject}</span>
                        {resource.grade && <span>Grade {resource.grade}</span>}
                        {resource.fileSize && <span>{formatFileSize(resource.fileSize)}</span>}
                        <span className="flex items-center gap-1">
                          <EyeIcon className="w-3 h-3" />
                          {resource.viewCount} views
                        </span>
                        <span className="flex items-center gap-1">
                          <DocumentArrowDownIcon className="w-3 h-3" />
                          {resource.downloadCount} downloads
                        </span>
                      </div>

                      {/* Tags */}
                      {resource.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-2">
                          {resource.tags.map((tag) => (
                            <span
                              key={tag}
                              className="px-2 py-1 bg-neutral-100 dark:bg-neutral-700 rounded text-xs"
                            >
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}

                      {/* Rating */}
                      {resource.rating.count > 0 && (
                        <div className="mt-2">{renderStars(resource.rating.average)}</div>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => handleToggleFavorite(resource.id)}
                        className="p-2 hover:bg-neutral-100 dark:hover:bg-neutral-700 rounded transition-colors"
                        title={favorites.has(resource.id) ? 'Remove from favorites' : 'Add to favorites'}
                      >
                        <HeartIcon
                          className={`w-6 h-6 ${
                            favorites.has(resource.id)
                              ? 'text-error-500 fill-error-500'
                              : 'text-neutral-400'
                          }`}
                        />
                      </button>
                      {resource.type === 'link' ? (
                        <Button size="sm" onClick={() => handleView(resource)}>
                          <LinkIcon className="w-4 h-4 mr-1" />
                          Open
                        </Button>
                      ) : (
                        <>
                          <Button size="sm" onClick={() => handleView(resource)}>
                            <EyeIcon className="w-4 h-4 mr-1" />
                            View
                          </Button>
                          <Button size="sm" variant="secondary" onClick={() => handleDownload(resource)}>
                            <DocumentArrowDownIcon className="w-4 h-4 mr-1" />
                            Download
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Favorites Summary */}
      {favorites.size > 0 && !showOnlyFavorites && (
        <Card className="p-6 bg-primary-50 dark:bg-primary-900/20 border-primary-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-semibold text-neutral-800 dark:text-neutral-100">
                You have {favorites.size} favorite resource{favorites.size !== 1 ? 's' : ''}
              </p>
              <p className="text-sm text-neutral-600 dark:text-neutral-400 mt-1">
                Click the button above to view only your favorites
              </p>
            </div>
            <Button onClick={() => setShowOnlyFavorites(true)}>
              <HeartIcon className="w-5 h-5 mr-2 fill-current" />
              View Favorites
            </Button>
          </div>
        </Card>
      )}

      {/* Document Viewer Modal */}
      <DocumentViewer
        resource={viewerResource}
        isOpen={showViewer}
        onClose={() => {
          setShowViewer(false);
          setViewerResource(null);
        }}
        onDownload={() => {
          if (viewerResource) {
            handleDownload(viewerResource);
          }
        }}
      />
    </div>
  );
};

export default UserLibrary;
