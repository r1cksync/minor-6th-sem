from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime
from enum import Enum


class GenerationType(str, Enum):
    VOICE_CONVERSION = "voice_conversion"
    LYRICS_GENERATION = "lyrics_generation"
    MELODY_GENERATION = "melody_generation"
    FULL_GENERATION = "full_generation"


class GenerationStatus(str, Enum):
    PENDING = "pending"
    PROCESSING = "processing"
    COMPLETED = "completed"
    FAILED = "failed"


class GenerationCreate(BaseModel):
    generation_type: GenerationType
    voice_source_url: Optional[str] = None
    melody_source_url: Optional[str] = None
    lyrics_prompt: Optional[str] = None
    melody_prompt: Optional[str] = None
    style: Optional[str] = "folk"
    language: Optional[str] = "english"


class GenerationResponse(BaseModel):
    id: str
    user_id: str
    generation_type: GenerationType
    status: GenerationStatus
    voice_source_url: Optional[str] = None
    melody_source_url: Optional[str] = None
    output_url: Optional[str] = None
    lyrics: Optional[str] = None
    lyrics_prompt: Optional[str] = None
    melody_prompt: Optional[str] = None
    style: Optional[str] = None
    language: Optional[str] = None
    duration: Optional[float] = None
    created_at: datetime
    completed_at: Optional[datetime] = None
    error_message: Optional[str] = None


class GenerationHistory(BaseModel):
    generations: List[GenerationResponse]
    total: int
    page: int
    per_page: int


class LyricsGenerateRequest(BaseModel):
    prompt: str = Field(..., min_length=10, max_length=500)
    style: str = "folk"
    language: str = "english"
    verses: int = Field(default=3, ge=1, le=6)


class LyricsGenerateResponse(BaseModel):
    lyrics: str
    title: Optional[str] = None
    style: str
    language: str


class MelodyGenerateRequest(BaseModel):
    lyrics: Optional[str] = None
    prompt: Optional[str] = None
    style: str = "folk"
    tempo: str = "medium"
    key: Optional[str] = None


class VoiceConversionRequest(BaseModel):
    voice_source_id: str
    melody_source_id: str
    preserve_melody: bool = True
