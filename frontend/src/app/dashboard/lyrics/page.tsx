'use client';

import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generationsApi } from '@/lib/api';
import {
  FileText,
  Loader2,
  Sparkles,
  Copy,
  Check,
  RefreshCw,
  Music,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion, AnimatePresence } from 'framer-motion';

const lyricsSchema = z.object({
  prompt: z
    .string()
    .min(10, 'Please provide at least 10 characters')
    .max(500, 'Prompt is too long'),
  style: z.string().default('folk'),
  language: z.string().default('english'),
  verses: z.number().min(1).max(6).default(3),
});

type LyricsFormData = z.infer<typeof lyricsSchema>;

const styles = [
  { value: 'folk', label: 'Traditional Folk' },
  { value: 'celtic', label: 'Celtic' },
  { value: 'americana', label: 'Americana' },
  { value: 'bluegrass', label: 'Bluegrass' },
  { value: 'country_folk', label: 'Country Folk' },
  { value: 'indie_folk', label: 'Indie Folk' },
];

const languages = [
  { value: 'english', label: 'English' },
  { value: 'spanish', label: 'Spanish' },
  { value: 'french', label: 'French' },
  { value: 'german', label: 'German' },
  { value: 'italian', label: 'Italian' },
  { value: 'portuguese', label: 'Portuguese' },
];

export default function LyricsGeneratorPage() {
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedLyrics, setGeneratedLyrics] = useState<{
    title?: string;
    lyrics: string;
    style: string;
    language: string;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<LyricsFormData>({
    resolver: zodResolver(lyricsSchema),
    defaultValues: {
      prompt: '',
      style: 'folk',
      language: 'english',
      verses: 3,
    },
  });

  const promptValue = watch('prompt');

  const onSubmit = async (data: LyricsFormData) => {
    setIsGenerating(true);
    setGeneratedLyrics(null);

    try {
      const response = await generationsApi.generateLyrics(data);
      setGeneratedLyrics(response.data);
      toast.success('Lyrics generated successfully!');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Generation failed');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCopy = async () => {
    if (generatedLyrics) {
      await navigator.clipboard.writeText(generatedLyrics.lyrics);
      setCopied(true);
      toast.success('Lyrics copied to clipboard!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleRegenerate = () => {
    handleSubmit(onSubmit)();
  };

  const examplePrompts = [
    'A song about a wandering traveler finding home',
    'Lost love by the riverside at sunset',
    'The harvest festival in a small village',
    'A miner&apos;s journey through the mountains',
    'Dancing under the stars on a summer night',
  ];

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
          <FileText className="w-8 h-8 text-primary-600" />
          AI Lyrics Generator
        </h1>
        <p className="text-gray-600 mt-2">
          Create authentic folk song lyrics with AI. Describe your theme and let
          the magic happen.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Input Section */}
        <div className="card">
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            {/* Prompt */}
            <div>
              <label htmlFor="prompt" className="label">
                Describe your song theme
              </label>
              <textarea
                id="prompt"
                {...register('prompt')}
                rows={4}
                className={`input resize-none ${errors.prompt ? 'input-error' : ''}`}
                placeholder="E.g., A song about a wandering musician who finds love in a small mountain village..."
              />
              {errors.prompt && (
                <p className="error-text">{errors.prompt.message}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">
                {promptValue.length}/500 characters
              </p>
            </div>

            {/* Example Prompts */}
            <div>
              <p className="text-sm text-gray-600 mb-2">Try an example:</p>
              <div className="flex flex-wrap gap-2">
                {examplePrompts.map((prompt, index) => (
                  <button
                    key={index}
                    type="button"
                    onClick={() => {
                      const textarea = document.getElementById(
                        'prompt'
                      ) as HTMLTextAreaElement;
                      if (textarea) {
                        textarea.value = prompt;
                        textarea.dispatchEvent(
                          new Event('input', { bubbles: true })
                        );
                      }
                    }}
                    className="text-xs px-3 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-gray-700 transition-colors"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Style & Language */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="style" className="label">
                  Style
                </label>
                <select id="style" {...register('style')} className="input">
                  {styles.map((style) => (
                    <option key={style.value} value={style.value}>
                      {style.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="language" className="label">
                  Language
                </label>
                <select id="language" {...register('language')} className="input">
                  {languages.map((lang) => (
                    <option key={lang.value} value={lang.value}>
                      {lang.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Verses */}
            <div>
              <label htmlFor="verses" className="label">
                Number of Verses: {watch('verses')}
              </label>
              <input
                type="range"
                id="verses"
                {...register('verses', { valueAsNumber: true })}
                min={1}
                max={6}
                className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-xs text-gray-500">
                <span>1</span>
                <span>6</span>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isGenerating}
              className="btn-primary w-full flex items-center justify-center gap-2"
            >
              {isGenerating ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating...
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  Generate Lyrics
                </>
              )}
            </button>
          </form>
        </div>

        {/* Output Section */}
        <div className="card bg-gradient-to-br from-folk-cream to-white min-h-[500px] flex flex-col">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Music className="w-5 h-5 text-primary-600" />
              Generated Lyrics
            </h2>
            {generatedLyrics && (
              <div className="flex items-center gap-2">
                <button
                  onClick={handleRegenerate}
                  disabled={isGenerating}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Regenerate"
                >
                  <RefreshCw
                    className={`w-5 h-5 text-gray-600 ${
                      isGenerating ? 'animate-spin' : ''
                    }`}
                  />
                </button>
                <button
                  onClick={handleCopy}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                  title="Copy to clipboard"
                >
                  {copied ? (
                    <Check className="w-5 h-5 text-green-600" />
                  ) : (
                    <Copy className="w-5 h-5 text-gray-600" />
                  )}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-auto">
            <AnimatePresence mode="wait">
              {isGenerating ? (
                <motion.div
                  key="loading"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="flex flex-col items-center justify-center h-full"
                >
                  <Loader2 className="w-12 h-12 text-primary-600 animate-spin mb-4" />
                  <p className="text-gray-600">Creating your folk masterpiece...</p>
                </motion.div>
              ) : generatedLyrics ? (
                <motion.div
                  key="lyrics"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  {generatedLyrics.title && (
                    <h3 className="text-2xl font-display font-bold text-primary-800 text-center">
                      {generatedLyrics.title}
                    </h3>
                  )}
                  <div className="bg-white rounded-lg p-6 shadow-inner">
                    <pre className="whitespace-pre-wrap font-body text-gray-800 leading-relaxed">
                      {generatedLyrics.lyrics}
                    </pre>
                  </div>
                  <div className="flex items-center justify-center gap-4 text-sm text-gray-500">
                    <span className="capitalize">
                      Style: {generatedLyrics.style}
                    </span>
                    <span>•</span>
                    <span className="capitalize">
                      Language: {generatedLyrics.language}
                    </span>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center justify-center h-full text-center"
                >
                  <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                    <FileText className="w-12 h-12 text-gray-400" />
                  </div>
                  <p className="text-gray-500">
                    Your generated lyrics will appear here
                  </p>
                  <p className="text-sm text-gray-400 mt-2">
                    Enter a theme and click Generate
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
