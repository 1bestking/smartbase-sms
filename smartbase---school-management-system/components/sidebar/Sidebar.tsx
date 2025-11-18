import React, { useState } from 'react';
// FIX: Corrected import path for UserRole type.
import { UserRole, User } from '../../types';
// FIX: Corrected import path for sidebarItems.
import { sidebarItems } from './SidebarItems';
import { CogIcon } from '../icons/CogIcon';
import { LogoutIcon } from '../icons/LogoutIcon';
import { ChevronLeftIcon } from '../icons/ChevronLeftIcon';
import { ChevronDownIcon } from '../icons/ChevronDownIcon';
import UserProfileModal from '../ui/UserProfileModal';
import { useBranding } from '../../src/context/BrandingContext';

interface SidebarProps {
  userRole: UserRole;
  activeView: string;
  onNavItemClick: (view: string) => void;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
  user: User;
}

const Sidebar: React.FC<SidebarProps> = ({ userRole, activeView, onNavItemClick, isOpen, setIsOpen, user }) => {
  const navItems = sidebarItems[userRole];
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [expandedMenus, setExpandedMenus] = useState<Record<string, boolean>>({});
  const { branding } = useBranding();

  const toggleMenu = (label: string) => {
    setExpandedMenus(prev => ({
      ...prev,
      [label]: !prev[label]
    }));
  };

  return (
    <>
      {/* Mobile overlay backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 lg:hidden"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      {/* Sidebar */}
      <div className={`
        fixed lg:relative z-50 h-full
        flex flex-col bg-surface border-r transition-all duration-300
        ${isOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0 lg:w-20'}
      `}
      style={{ 
        backgroundColor: 'var(--surface-color)', 
        borderColor: 'var(--border-color)'
      }}>
        <div className="flex items-center justify-between p-4 border-b h-[69px]" style={{ borderColor: 'var(--border-color)' }}>
            <div className={`flex items-center space-x-3 overflow-hidden ${!isOpen && 'w-0'}`}>
                {branding.logo ? (
                  <img src={branding.logo} alt={branding.schoolName} className="w-8 h-8 rounded-full object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-primary-500 text-white flex items-center justify-center font-bold">
                    {branding.schoolName.charAt(0)}
                  </div>
                )}
                <span className="font-bold text-lg whitespace-nowrap">{branding.schoolName}</span>
            </div>
            <button onClick={() => setIsOpen(!isOpen)} className="p-2 rounded-lg hover:opacity-80 transition-opacity">
                <ChevronLeftIcon className={`w-5 h-5 transition-transform duration-300 ${!isOpen && 'rotate-180'}`} />
            </button>
        </div>
      
      <nav className={`flex-1 px-3 py-4 space-y-2 overflow-y-auto`}>
        {navItems.map((item: any) => (
          <div key={item.label}>
            {/* Main menu item */}
            <button
              onClick={() => {
                if (item.submenu) {
                  toggleMenu(item.label);
                } else {
                  onNavItemClick(item.label);
                }
              }}
              className={`w-full flex items-center p-3 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeView === item.label || item.submenu?.some((sub: any) => activeView === sub.label)
                  ? 'text-white shadow-md'
                  : 'hover:opacity-80'
              } ${!isOpen && 'justify-center'}`}
              style={
                activeView === item.label || item.submenu?.some((sub: any) => activeView === sub.label)
                  ? { 
                      background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
                    }
                  : { 
                      color: 'var(--text-primary)',
                      backgroundColor: 'transparent'
                    }
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              <span className={`ml-4 flex-1 text-left transition-opacity duration-200 ${!isOpen && 'opacity-0 hidden'}`}>{item.label}</span>
              {item.submenu && isOpen && (
                <ChevronDownIcon 
                  className={`w-4 h-4 transition-transform duration-200 ${expandedMenus[item.label] ? 'rotate-180' : ''}`} 
                />
              )}
            </button>

            {/* Submenu items */}
            {item.submenu && isOpen && expandedMenus[item.label] && (
              <div className="ml-4 mt-1 space-y-1">
                {item.submenu.map((subItem: any) => (
                  <button
                    key={subItem.label}
                    onClick={() => onNavItemClick(subItem.label)}
                    className={`w-full flex items-center p-2 rounded-lg text-sm transition-all duration-200 ${
                      activeView === subItem.label
                        ? 'text-white shadow-sm'
                        : 'hover:opacity-80'
                    }`}
                    style={
                      activeView === subItem.label
                        ? { 
                            background: 'linear-gradient(135deg, var(--primary-color), var(--secondary-color))',
                          }
                        : { 
                            color: 'var(--text-primary)',
                            backgroundColor: 'transparent'
                          }
                    }
                  >
                    <subItem.icon className="w-4 h-4 flex-shrink-0" />
                    <span className="ml-3">{subItem.label.replace('Academics ', '')}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </nav>

       <div className="p-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
           <div className={`flex items-center ${isOpen ? 'justify-between' : 'justify-center'}`}>
                <button 
                  onClick={() => setShowProfileModal(true)}
                  className={`flex items-center space-x-3 overflow-hidden ${!isOpen && 'w-0'} hover:opacity-80 rounded-lg p-2 transition-opacity cursor-pointer`}
                  title="View Profile"
                >
                    <img 
                      src={user.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(user.name || (user.firstName + ' ' + user.lastName))}&size=150&background=random`} 
                      alt={user.name || `${user.firstName} ${user.lastName}`} 
                      className="w-10 h-10 rounded-full object-cover" 
                    />
                    <div>
                        <p className="font-semibold text-sm whitespace-nowrap text-left">
                          {user.name || `${user.firstName} ${user.lastName}`}
                        </p>
                        <p className="text-xs capitalize whitespace-nowrap text-left" style={{ color: 'var(--text-secondary)' }}>
                          {userRole.replace(/([A-Z])/g, ' $1').trim()}
                        </p>
                    </div>
                </button>
                 {isOpen && (
                   <div className="flex items-center">
                      <button className="p-2 rounded-full hover:opacity-80 transition-opacity" title="Settings">
                        <CogIcon className="w-5 h-5" />
                      </button>
                      <button className="p-2 rounded-full hover:opacity-80 transition-opacity" title="Logout">
                        <LogoutIcon className="w-5 h-5" />
                      </button>
                   </div>
                 )}
           </div>
      </div>
      
      {/* Profile Modal */}
      {showProfileModal && (
        <UserProfileModal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          user={user}
        />
      )}
      </div>
    </>
  );
};

export default Sidebar;