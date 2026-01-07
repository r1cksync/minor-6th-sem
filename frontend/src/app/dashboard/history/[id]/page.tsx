'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { generationsApi } from '@/lib/api';
import { AudioPlayer } from '@/components';
import { formatDate } from '@/lib/utils';
import {
  ArrowLeft,
  Mic,
  FileText,
  Music,
  Loader2,
  Trash2,
  Download,
  Copy,
  Check,
  Calendar,
  Clock,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

interface Generation {
  id: string;
  user_id: string;
  generation_type: string;
  status: string;
  voice_source_url?: string;
  melody_source_url?: string;
  output_url?: string;
  lyrics?: string;
  lyrics_prompt?: string;
  melody_prompt?: string;
  style?: string;
  language?: string;
  duration?: number;
  created_at: string;
  completed_at?: string;
  error_message?: string;
}

export default function GenerationDetailPage() {
  const params = useParams();
  const router = useRouter();
  const [generation, setGeneration] = useState<Generation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchGeneration();
  }, [params.id]);

  const fetchGeneration = async () => {
    try {
      const response = await generationsApi.getGeneration(params.id as string);
      setGeneration(response.data);
    } catch (error) {
      toast.error('Failed to load generation details');
      router.push('/dashboard/history');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete this generation?')) return;

    try {
      await generationsApi.deleteGeneration(generation!.id);
      toast.success('Generation deleted');
      router.push('/dashboard/history');
    } catch (error) {
      toast.error('Failed to delete generation');
    }
  };

  const handleCopyLyrics = async () => {
    if (generation?.lyrics) {
      await navigator.clipboard.writeText(generation.lyrics);
      setCopied(true);
      toast.success('Lyrics copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'voice_conversion':
        return <Mic className="w-6 h-6" />;
      case 'lyrics_generation':
        return <FileText className="w-6 h-6" />;
      case 'melody_generation':
        return <Music className="w-6 h-6" />;
      default:
        return <Music className="w-6 h-6" />;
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

  if (isLoading) {
    return (
      <div className="max-w-4xl mx-auto">
        <div className="card flex items-center justify-center py-20">
          <Loader2 className="w-10 h-10 text-primary-600 animate-spin" />
        </div>
      </div>
    );
  }

  if (!generation) {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Back Button */}
      <Link
        href="/dashboard/history"
        className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6"
      >
        <ArrowLeft className="w-5 h-5" />
        Back to History
      </Link>

      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card mb-6"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className="p-4 bg-primary-100 rounded-xl text-primary-600">
              {getTypeIcon(generation.generation_type)}
            </div>
            <div>
              <h1 className="text-2xl font-display font-bold text-gray-900 capitalize">
                {generation.generation_type.replace('_', ' ')}
              </h1>
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  {formatDate(generation.created_at)}
                </span>
                {generation.completed_at && (
                  <span className="flex items-center gap-1">
                    <Clock className="w-4 h-4" />
                    Completed: {formatDate(generation.completed_at)}
                  </span>
                )}
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <span
              className={`px-4 py-2 rounded-full text-sm font-medium ${getStatusBadge(
                generation.status
              )}`}
            >
              {generation.status}
            </span>
            <button
              onClick={handleDelete}
              className="p-2 hover:bg-red-50 rounded-lg transition-colors"
              title="Delete"
            >
              <Trash2 className="w-5 h-5 text-red-500" />
            </button>
          </div>
        </div>
      </motion.div>

      {/* Content based on type */}
      {generation.generation_type === 'lyrics_generation' && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          {generation.lyrics_prompt && (
            <div className="mb-6">
              <h2 className="font-semibold text-gray-900 mb-2">Prompt</h2>
              <p className="text-gray-600 bg-gray-50 rounded-lg p-4">
                {generation.lyrics_prompt}
              </p>
            </div>
          )}

          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Generated Lyrics</h2>
            <button
              onClick={handleCopyLyrics}
              className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </button>
          </div>
          <div className="bg-folk-cream rounded-xl p-6">
            <pre className="whitespace-pre-wrap font-body text-gray-800 leading-relaxed">
              {generation.lyrics}
            </pre>
          </div>

          {(generation.style || generation.language) && (
            <div className="flex items-center gap-4 mt-4 text-sm text-gray-500">
              {generation.style && (
                <span className="capitalize">Style: {generation.style}</span>
              )}
              {generation.language && (
                <span className="capitalize">Language: {generation.language}</span>
              )}
            </div>
          )}
        </motion.div>
      )}

      {generation.generation_type === 'voice_conversion' && (
        <div className="space-y-6">
          {/* Source Files */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="grid md:grid-cols-2 gap-6"
          >
            {generation.voice_source_url && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Mic className="w-5 h-5 text-primary-600" />
                  Voice Source
                </h2>
                <AudioPlayer src={generation.voice_source_url} />
              </div>
            )}
            {generation.melody_source_url && (
              <div className="card">
                <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Music className="w-5 h-5 text-secondary-600" />
                  Melody Source
                </h2>
                <AudioPlayer src={generation.melody_source_url} />
              </div>
            )}
          </motion.div>

          {/* Output */}
          {generation.output_url && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card border-2 border-primary-200"
            >
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold text-gray-900 text-lg">
                  🎵 Generated Output
                </h2>
                <a
                  href={generation.output_url}
                  download
                  className="flex items-center gap-2 text-sm text-primary-600 hover:text-primary-700"
                >
                  <Download className="w-4 h-4" />
                  Download
                </a>
              </div>
              <AudioPlayer src={generation.output_url} />
            </motion.div>
          )}

          {generation.status === 'processing' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card bg-yellow-50 border-2 border-yellow-200"
            >
              <div className="flex items-center gap-4">
                <Loader2 className="w-8 h-8 text-yellow-600 animate-spin" />
                <div>
                  <h3 className="font-semibold text-yellow-800">
                    Processing in progress
                  </h3>
                  <p className="text-yellow-700 text-sm">
                    Your voice conversion is being processed. This may take a few
                    minutes.
                  </p>
                </div>
              </div>
            </motion.div>
          )}

          {generation.status === 'failed' && generation.error_message && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="card bg-red-50 border-2 border-red-200"
            >
              <h3 className="font-semibold text-red-800 mb-2">
                Generation Failed
              </h3>
              <p className="text-red-700">{generation.error_message}</p>
            </motion.div>
          )}
        </div>
      )}
    </div>
  );
}
