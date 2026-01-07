'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { generationsApi } from '@/lib/api';
import { formatDate, truncateText } from '@/lib/utils';
import {
  History,
  Mic,
  FileText,
  Music,
  Loader2,
  Trash2,
  Eye,
  Filter,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

interface Generation {
  id: string;
  generation_type: string;
  status: string;
  created_at: string;
  lyrics?: string;
  lyrics_prompt?: string;
  voice_source_url?: string;
  melody_source_url?: string;
  output_url?: string;
}

export default function HistoryPage() {
  const [generations, setGenerations] = useState<Generation[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const perPage = 10;

  useEffect(() => {
    fetchGenerations();
  }, [page, filter]);

  const fetchGenerations = async () => {
    setIsLoading(true);
    try {
      const response = await generationsApi.getHistory({
        page,
        per_page: perPage,
        generation_type: filter || undefined,
      });
      setGenerations(response.data.generations);
      setTotal(response.data.total);
      setTotalPages(Math.ceil(response.data.total / perPage));
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this generation?')) return;

    try {
      await generationsApi.deleteGeneration(id);
      setGenerations(generations.filter((g) => g.id !== id));
      setTotal(total - 1);
      toast.success('Generation deleted');
    } catch (error) {
      toast.error('Failed to delete generation');
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'voice_conversion':
        return <Mic className="w-5 h-5" />;
      case 'lyrics_generation':
        return <FileText className="w-5 h-5" />;
      case 'melody_generation':
        return <Music className="w-5 h-5" />;
      default:
        return <Music className="w-5 h-5" />;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'voice_conversion':
        return 'bg-primary-100 text-primary-600';
      case 'lyrics_generation':
        return 'bg-secondary-100 text-secondary-600';
      case 'melody_generation':
        return 'bg-folk-gold/20 text-folk-brown';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return 'bg-green-100 text-green-700';
      case 'processing':
        return 'bg-yellow-100 text-yellow-700';
      case 'pending':
        return 'bg-blue-100 text-blue-700';
      case 'failed':
        return 'bg-red-100 text-red-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const filteredGenerations = generations.filter((gen) => {
    if (!searchQuery) return true;
    const searchLower = searchQuery.toLowerCase();
    return (
      gen.generation_type.toLowerCase().includes(searchLower) ||
      gen.lyrics?.toLowerCase().includes(searchLower) ||
      gen.lyrics_prompt?.toLowerCase().includes(searchLower)
    );
  });

  const filterOptions = [
    { value: null, label: 'All' },
    { value: 'voice_conversion', label: 'Voice Conversions' },
    { value: 'lyrics_generation', label: 'Lyrics' },
    { value: 'melody_generation', label: 'Melodies' },
  ];

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
          <History className="w-8 h-8 text-primary-600" />
          Generation History
        </h1>
        <p className="text-gray-600 mt-2">
          View and manage all your past generations ({total} total)
        </p>
      </div>

      {/* Filters */}
      <div className="card mb-6">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search generations..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="input pl-10"
            />
          </div>

          {/* Filter */}
          <div className="flex items-center gap-2">
            <Filter className="w-5 h-5 text-gray-400" />
            <div className="flex gap-2">
              {filterOptions.map((option) => (
                <button
                  key={option.value || 'all'}
                  onClick={() => {
                    setFilter(option.value);
                    setPage(1);
                  }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === option.value
                      ? 'bg-primary-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Generation List */}
      {isLoading ? (
        <div className="card flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
        </div>
      ) : filteredGenerations.length === 0 ? (
        <div className="card text-center py-16">
          <History className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-700 mb-2">
            No generations found
          </h3>
          <p className="text-gray-500 mb-6">
            {searchQuery || filter
              ? 'Try adjusting your filters'
              : 'Start creating to see your history here'}
          </p>
          <Link href="/dashboard/voice-fusion" className="btn-primary inline-flex">
            Create Your First
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          <AnimatePresence>
            {filteredGenerations.map((gen, index) => (
              <motion.div
                key={gen.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                transition={{ delay: index * 0.05 }}
                className="card hover:shadow-lg transition-shadow"
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg ${getTypeColor(gen.generation_type)}`}>
                      {getTypeIcon(gen.generation_type)}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 capitalize">
                        {gen.generation_type.replace('_', ' ')}
                      </h3>
                      <p className="text-sm text-gray-500 mt-1">
                        {formatDate(gen.created_at)}
                      </p>
                      {gen.lyrics_prompt && (
                        <p className="text-sm text-gray-600 mt-2">
                          Prompt: {truncateText(gen.lyrics_prompt, 100)}
                        </p>
                      )}
                      {gen.lyrics && (
                        <p className="text-sm text-gray-600 mt-2 italic">
                          &ldquo;{truncateText(gen.lyrics, 150)}&rdquo;
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(
                        gen.status
                      )}`}
                    >
                      {gen.status}
                    </span>
                    <div className="flex items-center gap-1">
                      <Link
                        href={`/dashboard/history/${gen.id}`}
                        className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        title="View details"
                      >
                        <Eye className="w-5 h-5 text-gray-600" />
                      </Link>
                      <button
                        onClick={() => handleDelete(gen.id)}
                        className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete"
                      >
                        <Trash2 className="w-5 h-5 text-red-500" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-4 mt-8">
          <button
            onClick={() => setPage(Math.max(1, page - 1))}
            disabled={page === 1}
            className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <span className="text-gray-600">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(Math.min(totalPages, page + 1))}
            disabled={page === totalPages}
            className="p-2 hover:bg-gray-100 rounded-lg disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      )}
    </div>
  );
}
