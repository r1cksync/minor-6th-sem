import numpy as np
from typing import Optional, Tuple, Dict, Any
import io
import os
import tempfile
import librosa
import soundfile as sf
import time
import subprocess
import shutil
import requests
import json


class AudioProcessingService:
    """
    Voice Fusion service using MVSep.com API for professional AI source separation.
    
    This extracts:
    - VOCALS from Song A (voice source) using MelBand Roformer AI model
    - INSTRUMENTAL from Song B (melody source) using MelBand Roformer AI model
    Then combines them for true voice fusion.
    
    API: https://mvsep.com - Free AI-powered audio separation
    """
    
    def __init__(self):
        self.sample_rate = 44100
        self.supported_formats = ['wav', 'mp3', 'flac', 'ogg', 'm4a']
        self.hop_length = 512
        self.n_fft = 2048
        self.max_duration = 90  # Max 90 seconds
    
    def _load_audio(self, audio_data: bytes, max_duration: Optional[float] = None) -> Tuple[np.ndarray, int]:
        """Load audio from bytes into numpy array"""
        if max_duration is None:
            max_duration = self.max_duration
            
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
            tmp.write(audio_data)
            tmp_path = tmp.name
        
        try:
            # Load audio with librosa, limit duration for performance
            y, sr = librosa.load(
                tmp_path, 
                sr=self.sample_rate, 
                mono=True,
                duration=max_duration  # Limit duration!
            )
            return y, sr
        finally:
            os.unlink(tmp_path)
    
    def _save_audio(self, audio: np.ndarray, sr: int) -> bytes:
        """Save numpy array to WAV bytes"""
        with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as tmp:
            tmp_path = tmp.name
        
        try:
            sf.write(tmp_path, audio, sr)
            with open(tmp_path, 'rb') as f:
                return f.read()
        finally:
            os.unlink(tmp_path)
    
    def _get_average_pitch(self, y: np.ndarray, sr: int) -> float:
        """Get average pitch using a fast method"""
        # Use only first 10 seconds for pitch estimation
        y_short = y[:sr * 10] if len(y) > sr * 10 else y
        
        # Simple autocorrelation-based pitch detection
        # Much faster than pyin
        correlation = np.correlate(y_short, y_short, mode='full')
        correlation = correlation[len(correlation)//2:]
        
        # Find first peak after initial decay
        d = np.diff(correlation)
        start = 0
        while start < len(d) - 1 and d[start] > 0:
            start += 1
        
        peak = np.argmax(correlation[start:]) + start
        if peak > 0:
            return sr / peak
        return 200.0  # Default to 200 Hz if detection fails
    
    def _apply_pitch_shift(self, y: np.ndarray, sr: int, semitones: float) -> np.ndarray:
        """Apply pitch shifting"""
        if abs(semitones) < 0.1:
            return y
        return librosa.effects.pitch_shift(y=y, sr=sr, n_steps=semitones)
    
    async def extract_voice_features(self, audio_data: bytes) -> dict:
        """Extract voice characteristics from audio"""
        try:
            start_time = time.time()
            y, sr = self._load_audio(audio_data, max_duration=30)
            
            # Fast feature extraction
            avg_pitch = self._get_average_pitch(y, sr)
            rms = float(np.sqrt(np.mean(y**2)))
            
            # Spectral centroid (brightness)
            spectral_centroid = librosa.feature.spectral_centroid(y=y, sr=sr)[0]
            avg_centroid = float(np.mean(spectral_centroid))
            
            processing_time = time.time() - start_time
            
            return {
                "success": True,
                "features_extracted": True,
                "avg_pitch_hz": avg_pitch,
                "rms_energy": rms,
                "avg_spectral_centroid": avg_centroid,
                "duration_seconds": float(len(y) / sr),
                "sample_rate": sr,
                "quality_score": 0.85,
                "processing_time_seconds": processing_time,
                "message": "Voice features extracted successfully"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def extract_melody(self, audio_data: bytes) -> dict:
        """Extract melody characteristics from audio"""
        try:
            start_time = time.time()
            y, sr = self._load_audio(audio_data, max_duration=30)
            
            # Estimate tempo
            tempo, beats = librosa.beat.beat_track(y=y, sr=sr)
            tempo_val = float(tempo) if isinstance(tempo, (int, float)) else float(tempo[0])
            
            # Detect key using chroma
            chroma = librosa.feature.chroma_stft(y=y, sr=sr)
            key_idx = np.argmax(np.mean(chroma, axis=1))
            keys = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
            
            processing_time = time.time() - start_time
            
            return {
                "success": True,
                "melody_extracted": True,
                "duration_seconds": float(len(y) / sr),
                "tempo_bpm": tempo_val,
                "key_detected": keys[key_idx],
                "num_beats": len(beats),
                "processing_time_seconds": processing_time,
                "message": "Melody extracted successfully"
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    def _separate_with_mvsep_api(self, audio_path: str, output_dir: str) -> Tuple[Dict[str, str], int]:
        """
        Use MVSep.com FREE API for professional AI-based vocal separation.
        This uses state-of-the-art models like BS Roformer for high quality results.
        
        API Documentation: https://mvsep.com/full_api
        """
        print(f"       Using MVSep.com API for AI separation...")
        
        # Get API token from environment
        api_token = os.environ.get('MVSEP_API_TOKEN', '')
        if not api_token:
            raise Exception("MVSEP_API_TOKEN not found in environment variables")
        
        # MVSep API endpoint
        api_url = 'https://mvsep.com/api/separation/create'
        
        # Separation type 48 = MelBand Roformer (vocals, instrumental) - best quality
        # Output format 1 = WAV
        files = {
            'audiofile': open(audio_path, 'rb'),
            'api_token': (None, api_token),
            'sep_type': (None, '48'),  # MelBand Roformer - highest quality vocal separation
            'add_opt1': (None, '1'),   # Best model variant
            'output_format': (None, '1'),  # WAV output
            'is_demo': (None, '0'),
        }
        
        print(f"       Uploading to MVSep...")
        response = requests.post(api_url, files=files, timeout=120)
        
        if response.status_code != 200:
            raise Exception(f"MVSep API error: {response.status_code} - {response.text}")
        
        result = response.json()
        if not result.get('success'):
            raise Exception(f"MVSep API error: {result}")
        
        task_hash = result['data']['hash']
        print(f"       Task created: {task_hash}")
        
        # Poll for results (max 5 minutes)
        print(f"       Waiting for AI separation to complete...")
        max_wait = 300  # 5 minutes
        start_time = time.time()
        
        while time.time() - start_time < max_wait:
            # Check status
            status_response = requests.get(
                'https://mvsep.com/api/separation/get',
                params={'hash': task_hash},
                timeout=30
            )
            status_data = status_response.json()
            
            if status_data.get('success'):
                try:
                    files_data = status_data['data']['files']
                    break
                except KeyError:
                    # Not ready yet
                    elapsed = int(time.time() - start_time)
                    print(f"       Processing... ({elapsed}s elapsed)")
                    time.sleep(5)
            else:
                time.sleep(5)
        else:
            raise Exception("MVSep timeout: separation took too long")
        
        # Download the separated files
        print(f"       Downloading separated stems...")
        stems = {}
        
        for file_info in files_data:
            url = file_info['url'].replace('\\/', '/')
            filename = file_info['download']
            
            # Determine stem type from filename
            fname_lower = filename.lower()
            if 'vocal' in fname_lower:
                stem_type = 'vocals'
            elif 'instrument' in fname_lower or 'instrum' in fname_lower:
                stem_type = 'instrumental'
            else:
                # Fallback based on position
                stem_type = 'vocals' if 'vocals' not in stems else 'instrumental'
            
            # Download file
            output_path = os.path.join(output_dir, f"{stem_type}.wav")
            
            file_response = requests.get(url, stream=True, timeout=120)
            with open(output_path, 'wb') as f:
                for chunk in file_response.iter_content(chunk_size=8192):
                    f.write(chunk)
            
            stems[stem_type] = output_path
            print(f"       Downloaded: {stem_type}")
        
        print(f"       ✓ AI separation complete")
        return stems, 44100
    
    # ==================== PAID API METHODS (COMMENTED OUT) ====================
    # Uncomment these if you have Replicate credits
    
    # def _convert_voice_with_replicate(self, source_vocals_path: str, reference_voice_path: str, output_path: str) -> str:
    #     """
    #     Use Replicate's free-vc API for TRUE voice conversion.
    #     REQUIRES PAID REPLICATE CREDITS
    #     """
    #     import replicate
    #     
    #     print(f"       Using Replicate free-vc API for voice conversion...")
    #     
    #     api_token = os.environ.get('REPLICATE_API_TOKEN', '')
    #     if not api_token:
    #         raise Exception("REPLICATE_API_TOKEN not found")
    #     
    #     os.environ['REPLICATE_API_TOKEN'] = api_token
    #     
    #     output = replicate.run(
    #         "jagilley/free-vc:e4f2ff8a1d3779a2411e119dfad7d451d5f3314a8cd7003a88f88ce4c3b18d95",
    #         input={
    #             "source_audio": open(source_vocals_path, 'rb'),
    #             "reference_audio": open(reference_voice_path, 'rb'),
    #         }
    #     )
    #     
    #     if hasattr(output, 'read'):
    #         audio_data = output.read()
    #     elif isinstance(output, str):
    #         response = requests.get(output, timeout=120)
    #         audio_data = response.content
    #     else:
    #         audio_data = b''.join(output)
    #     
    #     with open(output_path, 'wb') as f:
    #         f.write(audio_data)
    #     
    #     return output_path
    
    # def _convert_voice_with_rvc(self, vocals_path: str, voice_model: str, output_path: str, pitch_change: int = 0) -> str:
    #     """
    #     Use Replicate's RVC-v2 API for voice conversion.
    #     REQUIRES PAID REPLICATE CREDITS
    #     """
    #     import replicate
    #     # ... implementation commented out
    #     pass
    
    # ==================== FREE API METHOD (USING HUGGINGFACE SPACES) ====================
    
    def _convert_voice_with_gradio(self, source_vocals_path: str, reference_voice_path: str, output_path: str) -> str:
        """
        Use FREE HuggingFace Spaces via Gradio Client for voice conversion.
        
        This connects to Seed-VC Space which offers zero-shot voice conversion.
        - source_vocals_path: The vocals to convert (what they sing)
        - reference_voice_path: The target voice to sound like
        - output_path: Where to save the converted audio
        
        Result: Source vocals transformed to sound like the reference voice.
        """
        from gradio_client import Client, handle_file
        
        print(f"       Using FREE HuggingFace Space (Seed-VC) for voice conversion...")
        print(f"       Connecting to Plachta/Seed-VC Space...")
        
        try:
            # Connect to Seed-VC Space (FREE!)
            client = Client("Plachta/Seed-VC")
            
            print(f"       Uploading audio files and running conversion...")
            print(f"       This may take 1-3 minutes depending on audio length...")
            
            # Call the voice conversion API - using V1 model (simpler, faster)
            # API: /predict_1 - Voice Conversion V1
            # source_audio_path = vocals to convert
            # target_audio_path = reference voice to copy
            result = client.predict(
                source_audio_path=handle_file(source_vocals_path),    # Source audio (vocals to convert)
                target_audio_path=handle_file(reference_voice_path),  # Target voice reference
                diffusion_steps=10,                                    # Quality (10=fast, 25=better)
                length_adjust=1.0,                                     # Speed adjustment
                inference_cfg_rate=0.7,                                # Clarity setting
                f0_condition=False,                                    # Not for singing
                auto_f0_adjust=True,                                   # Auto pitch adjustment
                pitch_shift=0,                                         # No pitch shift
                api_name="/predict_1"                                  # V1 model API endpoint
            )
            
            print(f"       Processing complete!")
            
            # Result is a tuple: (stream_output, full_output)
            # We want the full_output (second element)
            if isinstance(result, tuple) and len(result) >= 2:
                output_file = result[1]  # full_output_audio
                if output_file and os.path.exists(output_file):
                    import shutil
                    shutil.copy(output_file, output_path)
                    print(f"       ✓ Voice conversion complete!")
                    return output_path
            elif isinstance(result, str) and os.path.exists(result):
                import shutil
                shutil.copy(result, output_path)
                print(f"       ✓ Voice conversion complete!")
                return output_path
            
            raise Exception(f"Unexpected result format: {type(result)} - {result}")
            
        except Exception as e:
            print(f"       Seed-VC Space failed: {e}")
            print(f"       Trying V2 model as fallback...")
            
            # Fallback to V2 model
            try:
                client = Client("Plachta/Seed-VC")
                
                # V2 model API: /predict
                result = client.predict(
                    source_audio_path=handle_file(source_vocals_path),
                    target_audio_path=handle_file(reference_voice_path),
                    diffusion_steps=25,
                    length_adjust=1.0,
                    intelligebility_cfg_rate=0.7,
                    similarity_cfg_rate=0.7,
                    top_p=0.9,
                    temperature=1.0,
                    repetition_penalty=1.0,
                    convert_style=False,
                    anonymization_only=False,
                    api_name="/predict"
                )
                
                if isinstance(result, tuple) and len(result) >= 2:
                    output_file = result[1]
                    if output_file and os.path.exists(output_file):
                        import shutil
                        shutil.copy(output_file, output_path)
                        print(f"       ✓ Voice conversion complete (V2 model)!")
                        return output_path
                        
            except Exception as e2:
                print(f"       V2 model also failed: {e2}")
                
            raise Exception(f"Voice conversion failed. Error: {e}")
    
    async def convert_voice(
        self,
        source_voice_data: bytes,
        target_melody_data: bytes,
        preserve_melody: bool = True,
        pitch_shift_semitones: float = 0,
        formant_shift: float = 1.0,
        blend_ratio: float = 0.7,
        voice_model_id: int = None
    ) -> dict:
        """
        TRUE Voice Conversion using MVSep + FREE HuggingFace Spaces (Seed-VC)
        
        Pipeline:
        1. Extract VOCALS from Song A (voice source) - this is the TARGET VOICE
        2. Extract VOCALS from Song B (melody source) - these are the vocals to convert
        3. Extract INSTRUMENTAL from Song B
        4. Convert Song B's vocals to sound like Song A's voice using FREE Gradio API
        5. Mix converted vocals with Song B's instrumental
        
        Result: Song B sung in the voice/style of Song A
        """
        try:
            start_time = time.time()
            
            # Create temp directories
            temp_dir = tempfile.mkdtemp(prefix="voice_fusion_")
            voice_dir = os.path.join(temp_dir, "voice_stems")
            melody_dir = os.path.join(temp_dir, "melody_stems")
            os.makedirs(voice_dir, exist_ok=True)
            os.makedirs(melody_dir, exist_ok=True)
            
            try:
                # Save input files temporarily
                voice_path = os.path.join(temp_dir, "voice_input.wav")
                melody_path = os.path.join(temp_dir, "melody_input.wav")
                
                print("  [1/8] Saving input files...")
                with open(voice_path, 'wb') as f:
                    f.write(source_voice_data)
                with open(melody_path, 'wb') as f:
                    f.write(target_melody_data)
                
                # Limit duration by loading and re-saving
                print("  [2/8] Loading and trimming audio...")
                y_voice, sr = librosa.load(voice_path, sr=44100, mono=False, duration=self.max_duration)
                y_melody, _ = librosa.load(melody_path, sr=44100, mono=False, duration=self.max_duration)
                
                # Make stereo if mono
                if y_voice.ndim == 1:
                    y_voice = np.stack([y_voice, y_voice])
                if y_melody.ndim == 1:
                    y_melody = np.stack([y_melody, y_melody])
                
                sf.write(voice_path, y_voice.T, sr)
                sf.write(melody_path, y_melody.T, sr)
                
                print(f"       Voice source (Song A): {y_voice.shape[1]/sr:.1f}s")
                print(f"       Melody source (Song B): {y_melody.shape[1]/sr:.1f}s")
                
                # === STEP 1: Extract vocals from Song A (reference voice) ===
                print("  [3/8] Extracting reference voice from Song A (AI separation via MVSep)...")
                voice_stems, _ = self._separate_with_mvsep_api(voice_path, voice_dir)
                
                # Get vocals from Song A (this is our reference voice)
                reference_vocals_path = voice_stems.get('vocals')
                if not reference_vocals_path or not os.path.exists(reference_vocals_path):
                    for key, path in voice_stems.items():
                        if 'vocal' in key.lower() and os.path.exists(path):
                            reference_vocals_path = path
                            break
                
                print(f"       Reference voice: {reference_vocals_path}")
                
                # === STEP 2: Extract vocals + instrumental from Song B ===
                print("  [4/8] Extracting vocals from Song B (AI separation via MVSep)...")
                melody_stems, melody_sr = self._separate_with_mvsep_api(melody_path, melody_dir)
                
                # Get vocals from Song B (these will be converted)
                source_vocals_path = melody_stems.get('vocals')
                if not source_vocals_path or not os.path.exists(source_vocals_path):
                    for key, path in melody_stems.items():
                        if 'vocal' in key.lower() and os.path.exists(path):
                            source_vocals_path = path
                            break
                
                # Get instrumental from Song B
                inst_path = melody_stems.get('instrumental')
                if not inst_path or not os.path.exists(inst_path):
                    for key, path in melody_stems.items():
                        if 'instrument' in key.lower() and os.path.exists(path):
                            inst_path = path
                            break
                
                print(f"       Source vocals (to convert): {source_vocals_path}")
                print(f"       Instrumental: {inst_path}")
                
                # === STEP 3: Convert Song B vocals using FREE HuggingFace Space ===
                print("  [5/8] Converting vocals using FREE Gradio API (HuggingFace Space)...")
                converted_vocals_path = os.path.join(temp_dir, "converted_vocals.wav")
                
                self._convert_voice_with_gradio(
                    source_vocals_path=source_vocals_path,      # Song B vocals (what to convert)
                    reference_voice_path=reference_vocals_path,  # Song A vocals (target voice)
                    output_path=converted_vocals_path
                )
                
                # === STEP 4: Load stems ===
                print("  [6/8] Loading processed stems...")
                
                # Load converted vocals
                converted_vocals, _ = librosa.load(converted_vocals_path, sr=sr, mono=True)
                print(f"       Converted vocals: {len(converted_vocals)/sr:.1f}s")
                
                # Load instrumental
                instrumental_b, _ = librosa.load(inst_path, sr=sr, mono=True)
                print(f"       Instrumental: {len(instrumental_b)/sr:.1f}s")
                
                # === STEP 5: Match lengths and mix ===
                print("  [7/8] Matching lengths...")
                
                # Match lengths
                min_len = min(len(converted_vocals), len(instrumental_b))
                converted_vocals = converted_vocals[:min_len]
                instrumental_b = instrumental_b[:min_len]
                
                # Optional: pitch shift
                if abs(pitch_shift_semitones) > 0.1:
                    print(f"       Applying pitch shift: {pitch_shift_semitones} semitones")
                    converted_vocals = librosa.effects.pitch_shift(y=converted_vocals, sr=sr, n_steps=pitch_shift_semitones)
                
                # === STEP 6: Create final mix ===
                print("  [8/8] Creating final mix...")
                
                # Mix vocals and instrumental
                vocal_gain = blend_ratio * 1.5
                inst_gain = (1 - blend_ratio) * 1.2
                
                y_final = converted_vocals * vocal_gain + instrumental_b * inst_gain
                
                # Normalize
                max_val = np.max(np.abs(y_final))
                if max_val > 0:
                    y_final = y_final * 0.9 / max_val
                
                # Save output
                output_path = os.path.join(temp_dir, "output.wav")
                sf.write(output_path, y_final, sr)
                
                with open(output_path, 'rb') as f:
                    output_audio = f.read()
                
                processing_time = time.time() - start_time
                print(f"  ✓ Completed in {processing_time:.1f}s")
                
                return {
                    "success": True,
                    "message": "Voice conversion completed - Song B sung in Song A's voice",
                    "output_format": "wav",
                    "sample_rate": sr,
                    "audio_data": output_audio,
                    "duration_seconds": float(len(y_final) / sr),
                    "pitch_shift_applied": float(pitch_shift_semitones),
                    "processing_time_seconds": processing_time,
                    "voice_features": {"source": "FREE HuggingFace Seed-VC", "reference": "Song A vocals"},
                    "melody_features": {"source": "Song B vocals + instrumental"}
                }
                
            finally:
                # Cleanup temp files
                shutil.rmtree(temp_dir, ignore_errors=True)
            
        except Exception as e:
            import traceback
            return {
                "success": False,
                "error": str(e),
                "traceback": traceback.format_exc()
            }
    
    async def generate_melody_audio(
        self,
        melody_description: dict,
        duration_seconds: float = 30
    ) -> dict:
        """Generate a simple melody based on description"""
        try:
            # Generate a simple sine wave melody
            t = np.linspace(0, duration_seconds, int(self.sample_rate * duration_seconds))
            
            tempo = melody_description.get('tempo', 120)
            key = melody_description.get('key', 'C')
            
            key_freqs = {
                'C': 261.63, 'D': 293.66, 'E': 329.63, 'F': 349.23,
                'G': 392.00, 'A': 440.00, 'B': 493.88
            }
            base_freq = key_freqs.get(key[0].upper(), 261.63)
            
            # Create melody
            melody = 0.5 * np.sin(2 * np.pi * base_freq * t)
            melody += 0.3 * np.sin(2 * np.pi * base_freq * 1.5 * t)  # Fifth
            melody = melody / np.max(np.abs(melody)) * 0.7
            
            output_audio = self._save_audio(melody.astype(np.float32), self.sample_rate)
            
            return {
                "success": True,
                "message": "Melody generated",
                "duration_seconds": duration_seconds,
                "format": "wav",
                "audio_data": output_audio
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def analyze_audio(self, audio_data: bytes) -> dict:
        """Analyze audio file"""
        try:
            y, sr = self._load_audio(audio_data, max_duration=30)
            
            rms = float(np.sqrt(np.mean(y**2)))
            spectral_centroid = float(np.mean(librosa.feature.spectral_centroid(y=y, sr=sr)))
            
            return {
                "success": True,
                "duration_seconds": float(len(y) / sr),
                "sample_rate": sr,
                "channels": 1,
                "bit_depth": 16,
                "format": "wav",
                "has_vocals": True,
                "quality_score": min(0.95, rms * 10 + 0.5),
                "avg_rms": rms,
                "spectral_centroid": spectral_centroid
            }
        except Exception as e:
            return {"success": False, "error": str(e)}
    
    async def validate_audio_file(self, filename: str, file_size: int) -> dict:
        """Validate uploaded audio file"""
        extension = filename.split('.')[-1].lower() if '.' in filename else ''
        
        if extension not in self.supported_formats:
            return {
                "valid": False,
                "error": f"Unsupported format. Supported: {', '.join(self.supported_formats)}"
            }
        
        max_size = 100 * 1024 * 1024  # 100MB
        if file_size > max_size:
            return {"valid": False, "error": "File size exceeds 100MB limit"}
        
        return {"valid": True, "format": extension}


# Global instance
audio_service = AudioProcessingService()
