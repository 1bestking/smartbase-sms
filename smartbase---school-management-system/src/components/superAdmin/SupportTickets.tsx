import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, updateDoc, doc, Timestamp, query, orderBy } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { showToast } from '../../utils/toast';

interface Ticket {
  id: string;
  title: string;
  description: string;
  school: string;
  schoolId: string;
  submittedBy: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  status: 'open' | 'in-progress' | 'resolved' | 'closed';
  category: 'technical' | 'billing' | 'feature-request' | 'bug' | 'other';
  responses: Response[];
  createdAt: any;
  updatedAt: any;
}

interface Response {
  message: string;
  author: string;
  timestamp: any;
}

export const SupportTickets: React.FC = () => {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);
  const [showResponseModal, setShowResponseModal] = useState(false);
  const [responseMessage, setResponseMessage] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchTickets();
  }, []);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      
      // Mock data for demonstration
      const mockTickets: Ticket[] = [
        {
          id: '1',
          title: 'Unable to upload student photos',
          description: 'Getting error when trying to upload student profile photos. Error says "File too large".',
          school: 'Green Valley High School',
          schoolId: 'school1',
          submittedBy: 'John Admin',
          priority: 'high',
          status: 'open',
          category: 'technical',
          responses: [],
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        },
        {
          id: '2',
          title: 'Request for custom grading scale',
          description: 'We need to implement a custom grading scale for our advanced placement courses.',
          school: 'Sunset Academy',
          schoolId: 'school2',
          submittedBy: 'Sarah Principal',
          priority: 'medium',
          status: 'in-progress',
          category: 'feature-request',
          responses: [
            { message: 'We are reviewing your request. Will get back within 48 hours.', author: 'Super Admin', timestamp: Timestamp.now() }
          ],
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        },
        {
          id: '3',
          title: 'Billing discrepancy',
          description: 'Our last invoice shows incorrect student count. We have 450 students, not 500.',
          school: 'Mountain View School',
          schoolId: 'school3',
          submittedBy: 'Mike Manager',
          priority: 'critical',
          status: 'open',
          category: 'billing',
          responses: [],
          createdAt: Timestamp.now(),
          updatedAt: Timestamp.now(),
        },
      ];
      
      setTickets(mockTickets);
    } catch (err: any) {
      console.error('Error fetching tickets:', err);
      showToast.error('Failed to load tickets');
    } finally {
      setLoading(false);
    }
  };

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = filterStatus === 'all' || ticket.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || ticket.priority === filterPriority;
    const matchesSearch = 
      ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.school.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ticket.description.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesStatus && matchesPriority && matchesSearch;
  });

  const handleStatusChange = async (ticketId: string, newStatus: Ticket['status']) => {
    try {
      // In production, update Firestore
      setTickets(tickets.map(t => 
        t.id === ticketId ? { ...t, status: newStatus, updatedAt: Timestamp.now() } : t
      ));
      showToast.success('Ticket status updated!');
    } catch (err: any) {
      console.error('Error updating status:', err);
      showToast.error('Failed to update status');
    }
  };

  const handlePriorityChange = async (ticketId: string, newPriority: Ticket['priority']) => {
    try {
      setTickets(tickets.map(t => 
        t.id === ticketId ? { ...t, priority: newPriority, updatedAt: Timestamp.now() } : t
      ));
      showToast.success('Ticket priority updated!');
    } catch (err: any) {
      console.error('Error updating priority:', err);
      showToast.error('Failed to update priority');
    }
  };

  const handleAddResponse = async () => {
    if (!selectedTicket || !responseMessage.trim()) return;

    try {
      const newResponse: Response = {
        message: responseMessage,
        author: 'Super Admin',
        timestamp: Timestamp.now(),
      };

      setTickets(tickets.map(t => 
        t.id === selectedTicket.id 
          ? { ...t, responses: [...t.responses, newResponse], updatedAt: Timestamp.now() } 
          : t
      ));

      showToast.success('Response added!');
      setResponseMessage('');
      setShowResponseModal(false);
      setSelectedTicket(null);
    } catch (err: any) {
      console.error('Error adding response:', err);
      showToast.error('Failed to add response');
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'bg-blue-100 text-blue-800';
      case 'in-progress': return 'bg-purple-100 text-purple-800';
      case 'resolved': return 'bg-green-100 text-green-800';
      case 'closed': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'technical': return '🔧';
      case 'billing': return '💰';
      case 'feature-request': return '✨';
      case 'bug': return '🐛';
      case 'other': return '📝';
      default: return '📋';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-lg font-semibold">Support Tickets</h3>
          <p className="text-sm text-gray-600 mt-1">Manage support requests from all schools</p>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Total Tickets</p>
          <p className="text-2xl font-bold text-gray-900 mt-1">{tickets.length}</p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Open</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">
            {tickets.filter(t => t.status === 'open').length}
          </p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">In Progress</p>
          <p className="text-2xl font-bold text-purple-600 mt-1">
            {tickets.filter(t => t.status === 'in-progress').length}
          </p>
        </div>
        <div className="bg-white border rounded-lg p-4">
          <p className="text-sm text-gray-600">Critical</p>
          <p className="text-2xl font-bold text-red-600 mt-1">
            {tickets.filter(t => t.priority === 'critical').length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Search</label>
          <input
            type="text"
            placeholder="Search tickets..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          />
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Status</label>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Status</option>
            <option value="open">Open</option>
            <option value="in-progress">In Progress</option>
            <option value="resolved">Resolved</option>
            <option value="closed">Closed</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Priority</label>
          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Priority</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
            <option value="critical">Critical</option>
          </select>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {loading ? (
          <div className="text-center py-8">Loading tickets...</div>
        ) : filteredTickets.length === 0 ? (
          <div className="text-center py-8 text-gray-500">No tickets found</div>
        ) : (
          filteredTickets.map((ticket) => (
            <div key={ticket.id} className="bg-white border rounded-lg p-6">
              <div className="flex justify-between items-start">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl">{getCategoryIcon(ticket.category)}</span>
                    <h4 className="text-lg font-semibold text-gray-900">{ticket.title}</h4>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getPriorityColor(ticket.priority)}`}>
                      {ticket.priority.toUpperCase()}
                    </span>
                    <span className={`px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(ticket.status)}`}>
                      {ticket.status.replace('-', ' ').toUpperCase()}
                    </span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-3">{ticket.description}</p>
                  
                  <div className="flex items-center gap-6 text-sm text-gray-600 mb-3">
                    <span><strong>School:</strong> {ticket.school}</span>
                    <span><strong>By:</strong> {ticket.submittedBy}</span>
                    <span><strong>Category:</strong> {ticket.category}</span>
                  </div>

                  {ticket.responses.length > 0 && (
                    <div className="bg-gray-50 rounded p-3 mb-3">
                      <p className="text-xs font-medium text-gray-700 mb-2">Latest Response:</p>
                      <p className="text-sm text-gray-600">{ticket.responses[ticket.responses.length - 1].message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        by {ticket.responses[ticket.responses.length - 1].author}
                      </p>
                    </div>
                  )}

                  <div className="flex gap-2">
                    <select
                      value={ticket.status}
                      onChange={(e) => handleStatusChange(ticket.id, e.target.value as any)}
                      className="px-3 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="open">Open</option>
                      <option value="in-progress">In Progress</option>
                      <option value="resolved">Resolved</option>
                      <option value="closed">Closed</option>
                    </select>

                    <select
                      value={ticket.priority}
                      onChange={(e) => handlePriorityChange(ticket.id, e.target.value as any)}
                      className="px-3 py-1 text-sm border rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                      <option value="critical">Critical</option>
                    </select>

                    <button
                      onClick={() => {
                        setSelectedTicket(ticket);
                        setShowResponseModal(true);
                      }}
                      className="px-3 py-1 text-sm bg-purple-600 text-white rounded hover:bg-purple-700"
                    >
                      Add Response
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Response Modal */}
      {showResponseModal && selectedTicket && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-gray-900">Add Response</h2>
                <button
                  onClick={() => {
                    setShowResponseModal(false);
                    setSelectedTicket(null);
                    setResponseMessage('');
                  }}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <p className="text-sm text-gray-600">Ticket: <strong>{selectedTicket.title}</strong></p>
                <p className="text-sm text-gray-600">School: <strong>{selectedTicket.school}</strong></p>
              </div>

              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Your Response</label>
                <textarea
                  rows={6}
                  value={responseMessage}
                  onChange={(e) => setResponseMessage(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  placeholder="Enter your response..."
                />
              </div>

              {selectedTicket.responses.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium mb-2">Previous Responses:</p>
                  <div className="space-y-2 max-h-40 overflow-y-auto">
                    {selectedTicket.responses.map((response, idx) => (
                      <div key={idx} className="bg-gray-50 rounded p-3">
                        <p className="text-sm text-gray-700">{response.message}</p>
                        <p className="text-xs text-gray-500 mt-1">by {response.author}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  onClick={handleAddResponse}
                  className="flex-1 bg-purple-600 text-white py-2 px-4 rounded-lg hover:bg-purple-700 font-medium"
                >
                  Send Response
                </button>
                <button
                  onClick={() => {
                    setShowResponseModal(false);
                    setSelectedTicket(null);
                    setResponseMessage('');
                  }}
                  className="flex-1 bg-gray-200 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-300 font-medium"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
