import React, { useState, useEffect } from 'react';
import { AcademicCapIcon, MagnifyingGlassIcon, XMarkIcon, MapPinIcon } from '@heroicons/react/24/outline';
import { FeedPost, StoryGroup } from '../../types/feed';
import { fetchFeedPosts, fetchActiveStories } from '../../services/feedService';
import PostCard from '../feed/PostCard';
import StoriesBar from '../feed/StoriesBar';
import StoryViewer from '../feed/StoryViewer';
import Spinner from '../ui/Spinner';
import { collection, getDocs, query, where, doc, getDoc } from 'firebase/firestore';
import { signInWithEmailAndPassword } from 'firebase/auth';
import { auth, db } from '../../src/config/firebase';

interface School {
  id: string;
  name: string;
  logo: string;
  address: string;
  description: string;
}

interface PublicFeedPageProps {
  onLogin: (schoolId: string) => void;
}

const PublicFeedPage: React.FC<PublicFeedPageProps> = ({ onLogin }) => {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [storyGroups, setStoryGroups] = useState<StoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [showSchoolSelector, setShowSchoolSelector] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [schools, setSchools] = useState<School[]>([]);
  const [selectedSchool, setSelectedSchool] = useState<School | null>(null);
  const [showStoryViewer, setShowStoryViewer] = useState(false);
  const [selectedStoryIndex, setSelectedStoryIndex] = useState(0);
  const [platformBranding, setPlatformBranding] = useState<any>(null);

  // Mock user for public viewing (no interactions)
  const publicUser = {
    id: 'public',
    name: 'Guest',
    role: 'viewer' as any,
  };

  useEffect(() => {
    loadFeedData();
    loadSchools();
    loadPlatformBranding();
  }, []);

  const loadFeedData = async () => {
    try {
      setLoading(true);
      // Fetch public and platform-wide posts
      const { posts: feedPosts } = await fetchFeedPosts(
        { visibility: ['public', 'platform'] },
        20
      );
      setPosts(feedPosts);

      // Fetch stories (using public user ID)
      const stories = await fetchActiveStories('public');
      setStoryGroups(stories);
    } catch (error) {
      console.error('Error loading feed:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSchools = async () => {
    try {
      const schoolsRef = collection(db, 'schools');
      const q = query(schoolsRef, where('status', '==', 'active'));
      const schoolsSnapshot = await getDocs(q);

      const fetchedSchools: School[] = schoolsSnapshot.docs.map((doc) => ({
        id: doc.id,
        name: doc.data().name || 'Unnamed School',
        logo:
          doc.data().logo ||
          `https://ui-avatars.com/api/?name=${encodeURIComponent(
            doc.data().name || 'School'
          )}&background=random&color=fff`,
        address: doc.data().address || 'Address not provided',
        description: doc.data().description || 'Excellence in Education',
      }));

      setSchools(fetchedSchools);
    } catch (error) {
      console.error('Error fetching schools:', error);
    }
  };

  const loadPlatformBranding = async () => {
    try {
      const brandingRef = doc(db, 'superadmin_config', 'branding');
      const brandingDoc = await getDoc(brandingRef);
      
      if (brandingDoc.exists()) {
        setPlatformBranding(brandingDoc.data());
        console.log('✅ Loaded platform branding:', brandingDoc.data());
      } else {
        console.log('ℹ️ No platform branding found - using defaults');
      }
    } catch (error) {
      console.error('Error loading platform branding:', error);
    }
  };

  const filteredSchools = schools.filter((school) =>
    school.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleStoryClick = (groupIndex: number) => {
    setSelectedStoryIndex(groupIndex);
    setShowStoryViewer(true);
  };

  if (selectedSchool) {
    return (
      <SchoolLoginPage
        school={selectedSchool}
        onBack={() => setSelectedSchool(null)}
        onLogin={onLogin}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 py-2 sm:py-3 flex items-center justify-between gap-2">
          <div className="flex items-center space-x-2 sm:space-x-3 min-w-0">
            {platformBranding?.publicFeedLogoUrl ? (
              <img
                src={platformBranding.publicFeedLogoUrl}
                alt="Platform Logo"
                className="h-8 sm:h-10 w-auto object-contain flex-shrink-0"
              />
            ) : (
              <div 
                className="w-8 h-8 sm:w-10 sm:h-10 rounded-lg sm:rounded-xl flex items-center justify-center flex-shrink-0"
                style={{
                  background: platformBranding?.publicFeedPrimaryColor && platformBranding?.publicFeedSecondaryColor
                    ? `linear-gradient(to bottom right, ${platformBranding.publicFeedPrimaryColor}, ${platformBranding.publicFeedSecondaryColor})`
                    : 'linear-gradient(to bottom right, #4f46e5, #7c3aed)'
                }}
              >
                <AcademicCapIcon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
              </div>
            )}
            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-bold text-gray-900 truncate">
                {platformBranding?.platformName || 'SmartBase'}
              </h1>
              <p className="text-xs sm:text-sm text-gray-500 hidden sm:block truncate">
                {platformBranding?.platformTagline || 'Educational Excellence Platform'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowSchoolSelector(true)}
            className="text-white px-4 py-2 sm:px-5 sm:py-2.5 rounded-lg text-sm sm:text-base font-semibold transition-all shadow-lg hover:shadow-xl flex-shrink-0"
            style={{
              background: platformBranding?.publicFeedPrimaryColor && platformBranding?.publicFeedSecondaryColor
                ? `linear-gradient(to right, ${platformBranding.publicFeedPrimaryColor}, ${platformBranding.publicFeedSecondaryColor})`
                : 'linear-gradient(to right, #4f46e5, #7c3aed)'
            }}
          >
            Login
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <div 
        className="text-white py-8 sm:py-12 md:py-16"
        style={{
          background: platformBranding?.publicFeedPrimaryColor && platformBranding?.publicFeedSecondaryColor
            ? `linear-gradient(to right, ${platformBranding.publicFeedPrimaryColor}, ${platformBranding.publicFeedSecondaryColor})`
            : 'linear-gradient(to right, #4f46e5, #7c3aed)'
        }}
      >
        <div className="max-w-7xl mx-auto px-4 text-center">
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-3 sm:mb-4">
            {platformBranding?.publicFeedHeroTitle || 'Welcome to SmartBase Community'}
          </h2>
          <p className="text-base sm:text-lg md:text-xl mb-6 sm:mb-8 opacity-90 max-w-3xl mx-auto px-2">
            {platformBranding?.publicFeedHeroSubtitle || 'Connecting Schools, Students, and Excellence Across the Nation'}
          </p>
          
          {(platformBranding?.showPublicFeedStats !== false) && (
            <div className="grid grid-cols-3 gap-4 sm:gap-6 md:gap-8 max-w-2xl mx-auto">
              <div className="bg-white/10 backdrop-blur-sm rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-6 hover:bg-white/20 transition-all">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1">{schools.length}</div>
                <div className="text-xs sm:text-sm md:text-base opacity-90">Schools</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-6 hover:bg-white/20 transition-all">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1">98,543</div>
                <div className="text-xs sm:text-sm md:text-base opacity-90">Students</div>
              </div>
              <div className="bg-white/10 backdrop-blur-sm rounded-lg sm:rounded-xl p-3 sm:p-4 md:p-6 hover:bg-white/20 transition-all">
                <div className="text-2xl sm:text-3xl md:text-4xl font-bold mb-1">5,672</div>
                <div className="text-xs sm:text-sm md:text-base opacity-90">Teachers</div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Feed Content */}
      <div className="max-w-4xl mx-auto px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-16">
            <Spinner size="lg" />
          </div>
        ) : (
          <>
            {/* Stories Bar */}
            {storyGroups.length > 0 && (
              <StoriesBar
                storyGroups={storyGroups}
                currentUser={publicUser as any}
                onStoryClick={handleStoryClick}
                onCreateStory={() => {}}
                canCreateStory={false}
              />
            )}

            {/* Posts Feed */}
            <div className="space-y-6">
              {posts.length > 0 ? (
                posts.map((post) => (
                  <PostCard
                    key={post.id}
                    post={post}
                    currentUser={publicUser as any}
                    onLike={() => {}}
                    onComment={() => {}}
                    onShare={() => {}}
                    isOwnPost={false}
                  />
                ))
              ) : (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <AcademicCapIcon className="w-12 h-12 text-indigo-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    No posts yet
                  </h3>
                  <p className="text-gray-600">Check back later for updates</p>
                </div>
              )}
            </div>
          </>
        )}
      </div>

      {/* School Selector Modal */}
      {showSchoolSelector && (
        <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white dark:bg-neutral-800 rounded-3xl max-w-5xl w-full max-h-[85vh] overflow-hidden shadow-2xl">
            {/* Modal Header */}
            <div className="sticky top-0 bg-gradient-to-r from-indigo-600 to-purple-600 text-white p-6 z-10">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-3xl font-bold">Select Your School</h2>
                  <p className="text-indigo-100 mt-1">
                    Choose from {filteredSchools.length} available schools
                  </p>
                </div>
                <button
                  onClick={() => setShowSchoolSelector(false)}
                  className="p-2 hover:bg-white/20 rounded-lg transition-colors"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>

              {/* Search Box */}
              <div className="relative">
                <MagnifyingGlassIcon className="w-5 h-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search by school name, location, or keyword..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 bg-white dark:bg-neutral-700 border-0 rounded-xl text-gray-900 dark:text-white placeholder-gray-400 focus:ring-2 focus:ring-white shadow-lg"
                />
              </div>
            </div>

            {/* Schools Grid */}
            <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(85vh - 200px)' }}>
              {filteredSchools.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredSchools.map((school) => (
                    <button
                      key={school.id}
                      onClick={() => setSelectedSchool(school)}
                      className="group relative p-6 bg-white dark:bg-neutral-700 border-2 border-gray-200 dark:border-neutral-600 rounded-2xl hover:border-indigo-500 hover:shadow-xl transition-all text-left overflow-hidden"
                    >
                      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 opacity-0 group-hover:opacity-100 transition-opacity" />

                      <div className="relative flex items-start space-x-4">
                        <div className="flex-shrink-0">
                          <img
                            src={school.logo}
                            alt={school.name}
                            className="w-20 h-20 rounded-xl shadow-md group-hover:scale-110 transition-transform"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <h3 className="font-bold text-xl text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 mb-2 truncate">
                            {school.name}
                          </h3>
                          <p className="text-sm text-gray-600 dark:text-gray-300 mb-2 line-clamp-2">
                            {school.description}
                          </p>
                          <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
                            <MapPinIcon className="w-4 h-4" />
                            <span className="truncate">{school.address}</span>
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center group-hover:bg-indigo-600 transition-colors">
                            <span className="text-indigo-600 dark:text-indigo-400 group-hover:text-white text-xl">
                              →
                            </span>
                          </div>
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="text-center py-16">
                  <div className="w-24 h-24 bg-gray-100 dark:bg-neutral-700 rounded-full flex items-center justify-center mx-auto mb-4">
                    <MagnifyingGlassIcon className="w-12 h-12 text-gray-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-700 dark:text-gray-300 mb-2">
                    No schools found
                  </h3>
                  <p className="text-gray-500 dark:text-gray-400">
                    Try adjusting your search criteria
                  </p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="sticky bottom-0 bg-gray-50 dark:bg-neutral-900 px-6 py-4 border-t border-gray-200 dark:border-neutral-700">
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center">
                Don't see your school?{' '}
                <a
                  href="#"
                  className="text-indigo-600 dark:text-indigo-400 hover:underline font-medium"
                >
                  Contact support
                </a>{' '}
                or ask your school admin to register.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Story Viewer */}
      {showStoryViewer && storyGroups.length > 0 && (
        <StoryViewer
          storyGroups={storyGroups}
          initialGroupIndex={selectedStoryIndex}
          currentUserId="public"
          onClose={() => setShowStoryViewer(false)}
          onStoryViewed={() => {}}
        />
      )}
    </div>
  );
};

// School Login Page Component with Firestore Branding Support
const SchoolLoginPage: React.FC<{
  school: School;
  onBack: () => void;
  onLogin: (schoolId: string) => void;
}> = ({ school, onBack, onLogin }) => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [customBranding, setCustomBranding] = useState<any>(null);
  const [brandingLoading, setBrandingLoading] = useState(true);

  const defaultSlides = [
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=1200&h=800&fit=crop',
      caption: 'Welcome to Excellence',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=1200&h=800&fit=crop',
      caption: 'Inspiring Future Leaders',
    },
    {
      type: 'image',
      url: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?w=1200&h=800&fit=crop',
      caption: 'Learning Without Limits',
    },
  ];

  // Load customized branding from Firestore
  useEffect(() => {
    const loadBranding = async () => {
      try {
        setBrandingLoading(true);
        const brandingDoc = await getDoc(doc(db, 'school_landing_pages', school.id));
        
        if (brandingDoc.exists()) {
          const data = brandingDoc.data();
          setCustomBranding(data);
          console.log('✅ Loaded custom branding for', school.name, data);
        } else {
          console.log('ℹ️ No custom branding found for', school.name, '- using defaults');
        }
      } catch (error) {
        console.error('Error loading branding:', error);
        // Continue with defaults on error
      } finally {
        setBrandingLoading(false);
      }
    };

    loadBranding();
  }, [school.id]);

  // Get slides from custom branding or use defaults
  const slides = customBranding?.slideshow && customBranding.slideshow.length > 0 
    ? customBranding.slideshow 
    : defaultSlides;

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [slides.length]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;

      const idTokenResult = await user.getIdTokenResult();
      const userRole = idTokenResult.claims.role;
      const userSchoolId = idTokenResult.claims.schoolId;

      if (idTokenResult.claims.superAdmin === true) {
        await auth.signOut();
        setError('Please use the Super Admin portal to login.');
        setLoading(false);
        return;
      }

      if (userRole !== 'regOperator' && userSchoolId !== school.id) {
        await auth.signOut();
        setError('You do not have access to this school. Please select your registered school.');
        setLoading(false);
        return;
      }

      const validRoles = ['student', 'parent', 'teacher', 'admin', 'regOperator'];
      if (!validRoles.includes(userRole)) {
        await auth.signOut();
        setError('Invalid user role. Please contact your school administrator.');
        setLoading(false);
        return;
      }

      onLogin(school.id);
    } catch (err: any) {
      console.error('Login error:', err);
      if (
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password' ||
        err.code === 'auth/invalid-credential'
      ) {
        setError('Invalid email or password');
      } else if (err.code === 'auth/too-many-requests') {
        setError('Too many failed attempts. Please try again later.');
      } else if (err.code === 'auth/user-disabled') {
        setError('This account has been disabled. Please contact your administrator.');
      } else {
        setError('Login failed. Please try again.');
      }
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side - Slideshow */}
      <div 
        className="hidden lg:flex lg:w-1/2 relative overflow-hidden"
        style={{
          backgroundColor: customBranding?.primaryColor || '#4f46e5',
          background: customBranding?.primaryColor 
            ? `linear-gradient(to bottom right, ${customBranding.primaryColor}, ${customBranding.secondaryColor || customBranding.primaryColor})` 
            : 'linear-gradient(to bottom right, #4f46e5, #7c3aed)'
        }}
      >
        {brandingLoading ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <Spinner size="lg" />
          </div>
        ) : (
          slides.map((slide, index) => (
            <div
              key={index}
              className={`absolute inset-0 transition-opacity duration-1000 ${
                index === currentSlide ? 'opacity-100' : 'opacity-0'
              }`}
            >
              {slide.type === 'image' ? (
                <img
                  src={slide.url}
                  alt={slide.caption || 'Slideshow'}
                  className="w-full h-full object-cover"
                />
              ) : slide.type === 'video' ? (
                <video
                  src={slide.url}
                  className="w-full h-full object-cover"
                  autoPlay
                  muted
                  loop
                />
              ) : null}
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 p-12 text-white">
                <h2 className="text-4xl font-bold mb-4">{slide.caption || 'Welcome'}</h2>
                <div className="flex items-center space-x-2">
                  {slides.map((_, i) => (
                    <div
                      key={i}
                      className="h-1 rounded-full transition-all"
                      style={{
                        width: i === currentSlide ? '48px' : '32px',
                        backgroundColor:
                          i === currentSlide ? '#fff' : 'rgba(255,255,255,0.5)',
                      }}
                    />
                  ))}
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Right Side - Login Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="max-w-md w-full">
          <button
            onClick={onBack}
            className="mb-6 flex items-center space-x-2 text-indigo-600 hover:opacity-80 transition-opacity"
          >
            <span>←</span>
            <span>Back to school selection</span>
          </button>

          <div className="text-center mb-8">
            <img
              src={customBranding?.logo || school.logo}
              alt={school.name}
              className="w-24 h-24 mx-auto mb-4 object-contain"
            />
            <h1 
              className="text-3xl font-bold mb-2"
              style={{ color: customBranding?.primaryColor || '#4f46e5' }}
            >
              {customBranding?.title || `Welcome to ${school.name}`}
            </h1>
            <p className="text-gray-600">
              {customBranding?.subtitle || school.description}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-600 text-sm text-center">{error}</p>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email Address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="student@example.com"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
                placeholder="••••••••"
                required
              />
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center space-x-2">
                <input type="checkbox" className="rounded border-gray-300" />
                <span className="text-gray-600">Remember me</span>
              </label>
              <a href="#" className="text-indigo-600 font-medium hover:opacity-80">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full text-white py-3 rounded-lg font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-lg hover:shadow-xl"
              style={{
                background: customBranding?.primaryColor 
                  ? `linear-gradient(to right, ${customBranding.primaryColor}, ${customBranding.secondaryColor || customBranding.primaryColor})` 
                  : 'linear-gradient(to right, #4f46e5, #7c3aed)'
              }}
            >
              {loading ? (
                <div className="flex items-center justify-center space-x-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                  <span>Logging in...</span>
                </div>
              ) : (
                `Login to ${school.name}`
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600">
            <p>
              Don't have an account?{' '}
              <a href="#" className="text-indigo-600 hover:text-indigo-700 font-medium">
                Contact school admin
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PublicFeedPage;
