'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/contexts/AuthContext';
import { generationsApi } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import {
  Mic,
  FileText,
  Music,
  History,
  TrendingUp,
  Clock,
  ArrowRight,
  Loader2,
} from 'lucide-react';
import { motion } from 'framer-motion';

interface RecentGeneration {
  id: string;
  generation_type: string;
  status: string;
  created_at: string;
  lyrics?: string;
}

export default function DashboardPage() {
  const { user } = useAuth();
  const [recentGenerations, setRecentGenerations] = useState<RecentGeneration[]>([]);
  const [stats, setStats] = useState({
    total: 0,
    voiceConversions: 0,
    lyricsGenerated: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await generationsApi.getHistory({ per_page: 5 });
        setRecentGenerations(response.data.generations);
        setStats({
          total: response.data.total,
          voiceConversions: response.data.generations.filter(
            (g: RecentGeneration) => g.generation_type === 'voice_conversion'
          ).length,
          lyricsGenerated: response.data.generations.filter(
            (g: RecentGeneration) => g.generation_type === 'lyrics_generation'
          ).length,
        });
      } catch (error) {
        console.error('Failed to fetch data:', error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const quickActions = [
    {
      title: 'Voice Fusion',
      description: 'Combine voice and melody from different songs',
      href: '/dashboard/voice-fusion',
      icon: Mic,
      color: 'bg-primary-100 text-primary-600',
    },
    {
      title: 'Generate Lyrics',
      description: 'Create folk song lyrics with AI',
      href: '/dashboard/lyrics',
      icon: FileText,
      color: 'bg-secondary-100 text-secondary-600',
    },
    {
      title: 'View History',
      description: 'Browse your past generations',
      href: '/dashboard/history',
      icon: History,
      color: 'bg-folk-gold/20 text-folk-brown',
    },
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'voice_conversion':
        return <Mic className="w-4 h-4" />;
      case 'lyrics_generation':
        return <FileText className="w-4 h-4" />;
      case 'melody_generation':
        return <Music className="w-4 h-4" />;
      default:
        return <Music className="w-4 h-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gray-900">
          Welcome back, {user?.full_name?.split(' ')[0]}! 👋
        </h1>
        <p className="text-gray-600 mt-2">
          Ready to create some amazing folk music?
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total Generations</p>
              <p className="text-3xl font-bold text-gray-900">{stats.total}</p>
            </div>
            <div className="p-3 bg-primary-100 rounded-lg">
              <TrendingUp className="w-6 h-6 text-primary-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Voice Conversions</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.voiceConversions}
              </p>
            </div>
            <div className="p-3 bg-secondary-100 rounded-lg">
              <Mic className="w-6 h-6 text-secondary-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Lyrics Generated</p>
              <p className="text-3xl font-bold text-gray-900">
                {stats.lyricsGenerated}
              </p>
            </div>
            <div className="p-3 bg-folk-gold/20 rounded-lg">
              <FileText className="w-6 h-6 text-folk-brown" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-xl font-display font-semibold text-gray-900 mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action, index) => (
            <motion.div
              key={action.title}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <Link
                href={action.href}
                className="card-hover block group"
              >
                <div className={`p-3 rounded-lg ${action.color} w-fit mb-4`}>
                  <action.icon className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-primary-600 transition-colors">
                  {action.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">{action.description}</p>
                <div className="flex items-center text-primary-600 text-sm font-medium">
                  Get Started
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-display font-semibold text-gray-900">
            Recent Activity
          </h2>
          <Link
            href="/dashboard/history"
            className="text-primary-600 hover:text-primary-700 text-sm font-medium flex items-center gap-1"
          >
            View All <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="card flex items-center justify-center py-12">
            <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
          </div>
        ) : recentGenerations.length === 0 ? (
          <div className="card text-center py-12">
            <Clock className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-gray-700 mb-2">
              No generations yet
            </h3>
            <p className="text-gray-500 mb-4">
              Start creating your first folk music masterpiece!
            </p>
            <Link href="/dashboard/voice-fusion" className="btn-primary inline-flex">
              Create Now
            </Link>
          </div>
        ) : (
          <div className="card divide-y divide-gray-100">
            {recentGenerations.map((gen) => (
              <Link
                key={gen.id}
                href={`/dashboard/history/${gen.id}`}
                className="flex items-center justify-between py-4 first:pt-0 last:pb-0 hover:bg-gray-50 -mx-6 px-6 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    {getTypeIcon(gen.generation_type)}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900 capitalize">
                      {gen.generation_type.replace('_', ' ')}
                    </p>
                    <p className="text-sm text-gray-500">
                      {formatDate(gen.created_at)}
                    </p>
                  </div>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(
                    gen.status
                  )}`}
                >
                  {gen.status}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
