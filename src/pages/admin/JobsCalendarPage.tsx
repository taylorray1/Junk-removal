import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AdminLayout from '../../components/admin/AdminLayout';
import { ArrowLeft, ChevronLeft, ChevronRight, Plus } from 'lucide-react';

interface Job {
  id: string;
  job_number: string;
  title: string;
  customer_name: string;
  scheduled_start: string;
  scheduled_end: string;
  status: string;
  assigned_team_members: string[];
}

export default function JobsCalendarPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<'week' | 'month'>('week');

  useEffect(() => {
    fetchJobs();
  }, [currentDate]);

  const fetchJobs = async () => {
    try {
      const { data, error } = await supabase
        .from('jobs')
        .select('*')
        .not('scheduled_start', 'is', null)
        .order('scheduled_start');

      if (error) throw error;
      setJobs(data || []);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const getWeekDays = () => {
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDate.getDay());

    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const getJobsForDay = (day: Date) => {
    return jobs.filter(job => {
      const jobDate = new Date(job.scheduled_start);
      return jobDate.toDateString() === day.toDateString();
    });
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const newDate = new Date(currentDate);
    newDate.setDate(currentDate.getDate() + (direction === 'next' ? 7 : -7));
    setCurrentDate(newDate);
  };

  const goToToday = () => {
    setCurrentDate(new Date());
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'unscheduled': return 'bg-gray-400';
      case 'scheduled': return 'bg-blue-500';
      case 'in_progress': return 'bg-yellow-500';
      case 'completed': return 'bg-green-500';
      case 'cancelled': return 'bg-red-500';
      default: return 'bg-gray-400';
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-96">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500"></div>
        </div>
      </AdminLayout>
    );
  }

  const weekDays = getWeekDays();

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            to="/admin/jobs"
            className="inline-flex items-center gap-2 text-orange-500 hover:text-orange-600 mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Jobs List
          </Link>
          <div className="flex justify-between items-center">
            <h1 className="text-3xl font-bold text-gray-900">Jobs Calendar</h1>
            <Link
              to="/admin/jobs/new"
              className="bg-orange-500 hover:bg-orange-600 text-white font-semibold px-6 py-3 rounded-lg flex items-center gap-2 transition-colors"
            >
              <Plus className="w-5 h-5" />
              New Job
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md mb-6">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => navigateWeek('prev')}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  onClick={goToToday}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg font-medium transition-colors"
                >
                  Today
                </button>
                <button
                  onClick={() => navigateWeek('next')}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
                <h2 className="text-xl font-semibold text-gray-900">
                  {weekDays[0].toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                </h2>
              </div>
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-7 gap-4">
              {weekDays.map((day, index) => {
                const isToday = day.toDateString() === new Date().toDateString();
                const dayJobs = getJobsForDay(day);

                return (
                  <div key={index} className="min-h-[200px]">
                    <div className={`text-center mb-3 ${isToday ? 'font-bold' : ''}`}>
                      <div className="text-sm text-gray-600">
                        {day.toLocaleDateString('en-US', { weekday: 'short' })}
                      </div>
                      <div className={`text-2xl ${isToday ? 'bg-orange-500 text-white rounded-full w-10 h-10 flex items-center justify-center mx-auto mt-1' : 'text-gray-900'}`}>
                        {day.getDate()}
                      </div>
                    </div>

                    <div className="space-y-2">
                      {dayJobs.map((job) => (
                        <Link
                          key={job.id}
                          to={`/admin/jobs/${job.id}`}
                          className="block p-2 bg-gray-50 hover:bg-gray-100 rounded-lg border-l-4 transition-colors"
                          style={{ borderLeftColor: getStatusColor(job.status).replace('bg-', '#') }}
                        >
                          <div className="text-xs font-semibold text-gray-900 truncate">
                            {formatTime(job.scheduled_start)}
                          </div>
                          <div className="text-sm font-medium text-gray-800 truncate">
                            {job.title}
                          </div>
                          <div className="text-xs text-gray-600 truncate">
                            {job.customer_name}
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6">
          <h3 className="font-semibold text-gray-900 mb-3">Status Legend</h3>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-gray-400 rounded"></div>
              <span className="text-sm text-gray-700">Unscheduled</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-700">Scheduled</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm text-gray-700">In Progress</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-700">Completed</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-700">Cancelled</span>
            </div>
          </div>
        </div>
      </div>
    </AdminLayout>
  );
}
