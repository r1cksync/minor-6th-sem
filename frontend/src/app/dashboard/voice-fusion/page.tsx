'use client';

import { useState } from 'react';
import { FileUpload, AudioPlayer } from '@/components';
import { generationsApi } from '@/lib/api';
import {
  Mic,
  Music,
  ArrowRight,
  Loader2,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import toast from 'react-hot-toast';
import { motion } from 'framer-motion';

interface UploadedFile {
  id: string;
  url: string;
  filename: string;
}

export default function VoiceFusionPage() {
  const [voiceSource, setVoiceSource] = useState<UploadedFile | null>(null);
  const [melodySource, setMelodySource] = useState<UploadedFile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [generationResult, setGenerationResult] = useState<any>(null);

  const handleVoiceUpload = async (file: File) => {
    try {
      const response = await generationsApi.uploadVoice(file);
      setVoiceSource({
        id: response.data.id,
        url: response.data.url,
        filename: response.data.filename,
      });
      toast.success('Voice source uploaded!');
      return response.data;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Upload failed');
      throw error;
    }
  };

  const handleMelodyUpload = async (file: File) => {
    try {
      const response = await generationsApi.uploadMelody(file);
      setMelodySource({
        id: response.data.id,
        url: response.data.url,
        filename: response.data.filename,
      });
      toast.success('Melody source uploaded!');
      return response.data;
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Upload failed');
      throw error;
    }
  };

  const handleGenerate = async () => {
    if (!voiceSource || !melodySource) {
      toast.error('Please upload both audio files');
      return;
    }

    setIsProcessing(true);
    setGenerationResult(null);

    try {
      const response = await generationsApi.createVoiceConversion({
        voice_source_id: voiceSource.id,
        melody_source_id: melodySource.id,
        preserve_melody: true,
      });
      
      setGenerationResult(response.data);
      toast.success('Voice fusion started! Processing may take a few minutes.');
    } catch (error: any) {
      toast.error(error.response?.data?.detail || 'Generation failed');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setVoiceSource(null);
    setMelodySource(null);
    setGenerationResult(null);
  };

  return (
    <div className="max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 flex items-center gap-3">
          <Mic className="w-8 h-8 text-primary-600" />
          Voice Fusion Studio
        </h1>
        <p className="text-gray-600 mt-2">
          Upload a voice source (Song A) and a melody source (Song B) to create a new
          track where Song B is re-sung in the voice of Song A.
        </p>
      </div>

      {/* Instructions */}
      <div className="card mb-8 bg-gradient-to-r from-primary-50 to-secondary-50">
        <h2 className="font-semibold text-gray-900 mb-3">How it works:</h2>
        <div className="grid md:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              1
            </div>
            <div>
              <p className="font-medium text-gray-900">Upload Voice Source</p>
              <p className="text-sm text-gray-600">
                The voice you want to clone
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              2
            </div>
            <div>
              <p className="font-medium text-gray-900">Upload Melody Source</p>
              <p className="text-sm text-gray-600">
                The song with the melody to use
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="w-8 h-8 bg-primary-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
              3
            </div>
            <div>
              <p className="font-medium text-gray-900">Generate</p>
              <p className="text-sm text-gray-600">
                AI creates the fusion track
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload Section */}
      <div className="grid md:grid-cols-2 gap-8 mb-8">
        {/* Voice Source */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <div className="flex items-center gap-2 mb-4">
            <Mic className="w-5 h-5 text-primary-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Song A - Voice Source
            </h2>
          </div>
          <FileUpload
            label="Upload Voice Source"
            description="Upload the song with the voice you want to clone"
            onFileSelect={(file) => console.log('File selected:', file.name)}
            onUpload={handleVoiceUpload}
            uploadedFile={voiceSource}
            onRemove={() => setVoiceSource(null)}
          />
          {voiceSource && (
            <div className="mt-4">
              <AudioPlayer src={voiceSource.url} title={voiceSource.filename} />
            </div>
          )}
        </motion.div>

        {/* Melody Source */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          className="card"
        >
          <div className="flex items-center gap-2 mb-4">
            <Music className="w-5 h-5 text-secondary-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Song B - Melody Source
            </h2>
          </div>
          <FileUpload
            label="Upload Melody Source"
            description="Upload the song with the melody you want to use"
            onFileSelect={(file) => console.log('File selected:', file.name)}
            onUpload={handleMelodyUpload}
            uploadedFile={melodySource}
            onRemove={() => setMelodySource(null)}
          />
          {melodySource && (
            <div className="mt-4">
              <AudioPlayer src={melodySource.url} title={melodySource.filename} />
            </div>
          )}
        </motion.div>
      </div>

      {/* Generate Button */}
      <div className="text-center mb-8">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={handleGenerate}
          disabled={!voiceSource || !melodySource || isProcessing}
          className="btn-primary text-lg px-8 py-4 inline-flex items-center gap-3"
        >
          {isProcessing ? (
            <>
              <Loader2 className="w-6 h-6 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              <Sparkles className="w-6 h-6" />
              Generate Voice Fusion
              <ArrowRight className="w-6 h-6" />
            </>
          )}
        </motion.button>
        {(voiceSource || melodySource) && !isProcessing && (
          <button
            onClick={handleReset}
            className="block mx-auto mt-4 text-gray-500 hover:text-gray-700 text-sm"
          >
            Reset and start over
          </button>
        )}
      </div>

      {/* Result Section */}
      {generationResult && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="card border-2 border-secondary-200"
        >
          <div className="flex items-center gap-2 mb-4">
            <CheckCircle className="w-6 h-6 text-secondary-600" />
            <h2 className="text-lg font-semibold text-gray-900">
              Generation Started!
            </h2>
          </div>
          <div className="bg-secondary-50 rounded-lg p-4">
            <p className="text-gray-700 mb-2">
              <strong>Status:</strong>{' '}
              <span className="capitalize">{generationResult.status}</span>
            </p>
            <p className="text-gray-700 mb-2">
              <strong>Generation ID:</strong> {generationResult.id}
            </p>
            <p className="text-sm text-gray-500">
              Voice conversion is processing. This may take a few minutes. Check
              your history for the result.
            </p>
          </div>
          {generationResult.output_url && (
            <div className="mt-4">
              <h3 className="font-medium text-gray-900 mb-2">Generated Audio:</h3>
              <AudioPlayer src={generationResult.output_url} />
            </div>
          )}
        </motion.div>
      )}
    </div>
  );
}
