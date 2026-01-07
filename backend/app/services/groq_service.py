from groq import Groq
from app.core.config import settings
from typing import Optional
import json


class GroqService:
    def __init__(self):
        self.client = Groq(api_key=settings.groq_api_key)
        self.model = "llama-3.3-70b-versatile"
    
    async def generate_lyrics(
        self,
        prompt: str,
        style: str = "folk",
        language: str = "english",
        verses: int = 3
    ) -> dict:
        """Generate folk song lyrics using Groq AI"""
        try:
            system_prompt = f"""You are a professional folk music songwriter specializing in {style} music.
Your task is to write authentic, emotional, and culturally rich folk song lyrics in {language}.
The lyrics should have:
- A compelling narrative or emotional theme
- Traditional folk elements and imagery
- {verses} verses with a memorable chorus
- Rhythm and meter suitable for folk melodies
- Authentic cultural references where appropriate

Format your response as JSON with the following structure:
{{
    "title": "Song Title",
    "lyrics": "Full lyrics with [Verse 1], [Chorus], etc. markers",
    "theme": "Brief description of the theme",
    "mood": "The emotional mood of the song"
}}"""
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Write a folk song about: {prompt}"}
                ],
                temperature=0.8,
                max_tokens=2000,
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            result = json.loads(content)
            
            return {
                "success": True,
                "title": result.get("title", "Untitled"),
                "lyrics": result.get("lyrics", ""),
                "theme": result.get("theme", ""),
                "mood": result.get("mood", ""),
                "style": style,
                "language": language
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    async def generate_melody_description(
        self,
        lyrics: Optional[str] = None,
        prompt: Optional[str] = None,
        style: str = "folk",
        tempo: str = "medium"
    ) -> dict:
        """Generate melody description/notation suggestions using Groq AI"""
        try:
            system_prompt = f"""You are an expert folk music composer specializing in {style} music.
Your task is to create a detailed melody description that can guide music generation.
Consider the tempo: {tempo}

Provide your response as JSON with:
{{
    "melody_description": "Detailed textual description of the melody",
    "key_signature": "Suggested key (e.g., G major, D minor)",
    "time_signature": "Time signature (e.g., 4/4, 3/4, 6/8)",
    "tempo_bpm": "Suggested tempo in BPM",
    "chord_progression": "Basic chord progression",
    "instruments": ["List of traditional instruments"],
    "structure": "Song structure (e.g., AABA, verse-chorus)",
    "style_notes": "Additional style and performance notes"
}}"""
            
            user_content = ""
            if lyrics:
                user_content = f"Create a melody for these lyrics:\n\n{lyrics}"
            elif prompt:
                user_content = f"Create a melody based on this description: {prompt}"
            else:
                user_content = f"Create an original {style} folk melody"
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_content}
                ],
                temperature=0.7,
                max_tokens=1500,
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            result = json.loads(content)
            
            return {
                "success": True,
                **result
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    async def analyze_audio_context(self, description: str) -> dict:
        """Analyze and provide context for audio processing"""
        try:
            system_prompt = """You are an expert audio engineer and music analyst.
Analyze the given audio description and provide technical guidance for voice conversion and melody extraction.

Respond in JSON format with:
{
    "voice_characteristics": "Description of voice qualities to preserve",
    "melody_characteristics": "Description of melodic elements",
    "processing_suggestions": ["List of processing suggestions"],
    "potential_challenges": ["List of potential challenges"],
    "quality_metrics": "What to look for in quality output"
}"""
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": description}
                ],
                temperature=0.5,
                max_tokens=1000,
                response_format={"type": "json_object"}
            )
            
            content = response.choices[0].message.content
            result = json.loads(content)
            
            return {
                "success": True,
                **result
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    async def chat_completion(self, messages: list, system_prompt: Optional[str] = None) -> dict:
        """General chat completion for interactive features"""
        try:
            full_messages = []
            if system_prompt:
                full_messages.append({"role": "system", "content": system_prompt})
            full_messages.extend(messages)
            
            response = self.client.chat.completions.create(
                model=self.model,
                messages=full_messages,
                temperature=0.7,
                max_tokens=1000
            )
            
            return {
                "success": True,
                "content": response.choices[0].message.content
            }
        except Exception as e:
            return {
                "success": False,
                "error": str(e)
            }


groq_service = GroqService()
