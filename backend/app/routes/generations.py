from fastapi import APIRouter, HTTPException, status, UploadFile, File, Depends, Response, BackgroundTasks
from datetime import datetime
from bson import ObjectId
from typing import Optional
import httpx
import asyncio
from app.core import get_database, get_current_user
from app.services import s3_service, groq_service, audio_service
from app.models import (
    GenerationType,
    GenerationStatus,
    GenerationCreate,
    GenerationResponse,
    GenerationHistory,
    LyricsGenerateRequest,
    LyricsGenerateResponse,
    MelodyGenerateRequest,
    VoiceConversionRequest
)

router = APIRouter(prefix="/generations", tags=["Generations"])


# Handle preflight OPTIONS requests
@router.options("/{path:path}")
async def options_handler(response: Response):
    response.headers["Access-Control-Allow-Origin"] = "*"
    response.headers["Access-Control-Allow-Methods"] = "GET, POST, PUT, DELETE, OPTIONS"
    response.headers["Access-Control-Allow-Headers"] = "Content-Type, Authorization"
    return {}


def serialize_generation(gen: dict) -> GenerationResponse:
    """Convert MongoDB document to GenerationResponse"""
    return GenerationResponse(
        id=str(gen["_id"]),
        user_id=str(gen["user_id"]),
        generation_type=gen["generation_type"],
        status=gen["status"],
        voice_source_url=gen.get("voice_source_url"),
        melody_source_url=gen.get("melody_source_url"),
        output_url=gen.get("output_url"),
        lyrics=gen.get("lyrics"),
        lyrics_prompt=gen.get("lyrics_prompt"),
        melody_prompt=gen.get("melody_prompt"),
        style=gen.get("style"),
        language=gen.get("language"),
        duration=gen.get("duration"),
        created_at=gen["created_at"],
        completed_at=gen.get("completed_at"),
        error_message=gen.get("error_message")
    )


@router.post("/upload-voice", status_code=status.HTTP_201_CREATED)
async def upload_voice_source(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Upload voice source audio file (Song A)"""
    # Validate file
    validation = await audio_service.validate_audio_file(file.filename, file.size or 0)
    if not validation["valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=validation["error"]
        )
    
    # Read file content
    content = await file.read()
    
    # Upload to S3
    result = await s3_service.upload_file(
        file_content=content,
        user_id=current_user["id"],
        file_type="voice_sources",
        original_filename=file.filename,
        content_type=file.content_type
    )
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload file"
        )
    
    # Store file reference in database
    db = get_database()
    file_doc = {
        "user_id": ObjectId(current_user["id"]),
        "file_type": "voice_source",
        "s3_key": result["key"],
        "url": result["url"],
        "original_filename": file.filename,
        "content_type": result["content_type"],
        "created_at": datetime.utcnow()
    }
    insert_result = await db.uploads.insert_one(file_doc)
    
    return {
        "id": str(insert_result.inserted_id),
        "url": result["url"],
        "filename": file.filename,
        "type": "voice_source"
    }


@router.post("/upload-melody", status_code=status.HTTP_201_CREATED)
async def upload_melody_source(
    file: UploadFile = File(...),
    current_user: dict = Depends(get_current_user)
):
    """Upload melody source audio file (Song B)"""
    validation = await audio_service.validate_audio_file(file.filename, file.size or 0)
    if not validation["valid"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=validation["error"]
        )
    
    content = await file.read()
    
    result = await s3_service.upload_file(
        file_content=content,
        user_id=current_user["id"],
        file_type="melody_sources",
        original_filename=file.filename,
        content_type=file.content_type
    )
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to upload file"
        )
    
    db = get_database()
    file_doc = {
        "user_id": ObjectId(current_user["id"]),
        "file_type": "melody_source",
        "s3_key": result["key"],
        "url": result["url"],
        "original_filename": file.filename,
        "content_type": result["content_type"],
        "created_at": datetime.utcnow()
    }
    insert_result = await db.uploads.insert_one(file_doc)
    
    return {
        "id": str(insert_result.inserted_id),
        "url": result["url"],
        "filename": file.filename,
        "type": "melody_source"
    }


@router.post("/lyrics", response_model=LyricsGenerateResponse)
async def generate_lyrics(
    request: LyricsGenerateRequest,
    current_user: dict = Depends(get_current_user)
):
    """Generate folk song lyrics using AI"""
    result = await groq_service.generate_lyrics(
        prompt=request.prompt,
        style=request.style,
        language=request.language,
        verses=request.verses
    )
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=result.get("error", "Failed to generate lyrics")
        )
    
    # Store in history
    db = get_database()
    gen_doc = {
        "user_id": ObjectId(current_user["id"]),
        "generation_type": GenerationType.LYRICS_GENERATION,
        "status": GenerationStatus.COMPLETED,
        "lyrics_prompt": request.prompt,
        "lyrics": result["lyrics"],
        "style": request.style,
        "language": request.language,
        "created_at": datetime.utcnow(),
        "completed_at": datetime.utcnow()
    }
    await db.generations.insert_one(gen_doc)
    
    return LyricsGenerateResponse(
        lyrics=result["lyrics"],
        title=result.get("title"),
        style=request.style,
        language=request.language
    )


@router.post("/melody-description")
async def generate_melody_description(
    request: MelodyGenerateRequest,
    current_user: dict = Depends(get_current_user)
):
    """Generate melody description and suggestions using AI"""
    result = await groq_service.generate_melody_description(
        lyrics=request.lyrics,
        prompt=request.prompt,
        style=request.style,
        tempo=request.tempo
    )
    
    if not result["success"]:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=result.get("error", "Failed to generate melody description")
        )
    
    # Store in history
    db = get_database()
    gen_doc = {
        "user_id": ObjectId(current_user["id"]),
        "generation_type": GenerationType.MELODY_GENERATION,
        "status": GenerationStatus.COMPLETED,
        "melody_prompt": request.prompt or "Based on lyrics",
        "style": request.style,
        "melody_description": result,
        "created_at": datetime.utcnow(),
        "completed_at": datetime.utcnow()
    }
    await db.generations.insert_one(gen_doc)
    
    return result


async def process_voice_conversion(generation_id: str, voice_url: str, melody_url: str, user_id: str):
    """Background task to process voice conversion"""
    from app.core.database import get_database
    
    db = get_database()
    
    try:
        # Update status to processing
        await db.generations.update_one(
            {"_id": ObjectId(generation_id)},
            {"$set": {"status": GenerationStatus.PROCESSING}}
        )
        
        # Download audio files from S3
        async with httpx.AsyncClient(timeout=60.0) as client:
            voice_response = await client.get(voice_url)
            voice_data = voice_response.content
            
            melody_response = await client.get(melody_url)
            melody_data = melody_response.content
        
        # Process voice conversion
        result = await audio_service.convert_voice(
            source_voice_data=voice_data,
            target_melody_data=melody_data,
            preserve_melody=True,
            pitch_shift_semitones=0,
            formant_shift=1.0,
            blend_ratio=0.6
        )
        
        if not result["success"]:
            raise Exception(result.get("error", "Voice conversion failed"))
        
        # Upload result to S3
        output_audio = result["audio_data"]
        upload_result = await s3_service.upload_file(
            file_content=output_audio,
            user_id=user_id,
            file_type="voice_conversions",
            original_filename=f"fusion_{generation_id}.wav",
            content_type="audio/wav"
        )
        
        if not upload_result["success"]:
            raise Exception("Failed to upload converted audio to S3")
        
        # Update generation record with success
        await db.generations.update_one(
            {"_id": ObjectId(generation_id)},
            {
                "$set": {
                    "status": GenerationStatus.COMPLETED,
                    "output_url": upload_result["url"],
                    "completed_at": datetime.utcnow(),
                    "duration": result.get("duration_seconds", 0),
                    "processing_details": {
                        "processing_time": result.get("processing_time_seconds", 0),
                        "pitch_shift": result.get("pitch_shift_applied", 0),
                        "voice_features": {
                            "avg_pitch_hz": result.get("voice_features", {}).get("avg_pitch_hz", 0),
                            "quality_score": result.get("voice_features", {}).get("quality_score", 0)
                        },
                        "melody_features": {
                            "tempo_bpm": result.get("melody_features", {}).get("tempo_bpm", 0),
                            "key_detected": result.get("melody_features", {}).get("key_detected", "Unknown")
                        }
                    }
                }
            }
        )
        
        print(f"Voice conversion completed: {generation_id}")
        
    except Exception as e:
        import traceback
        error_msg = str(e)
        print(f"Voice conversion failed: {error_msg}")
        print(traceback.format_exc())
        
        # Update generation record with failure
        await db.generations.update_one(
            {"_id": ObjectId(generation_id)},
            {
                "$set": {
                    "status": GenerationStatus.FAILED,
                    "error_message": error_msg,
                    "completed_at": datetime.utcnow()
                }
            }
        )


@router.post("/voice-conversion", response_model=GenerationResponse)
async def create_voice_conversion(
    request: VoiceConversionRequest,
    background_tasks: BackgroundTasks,
    current_user: dict = Depends(get_current_user)
):
    """Create a voice conversion job - re-sing Song B in voice of Song A"""
    db = get_database()
    
    # Verify uploads exist
    voice_source = await db.uploads.find_one({
        "_id": ObjectId(request.voice_source_id),
        "user_id": ObjectId(current_user["id"]),
        "file_type": "voice_source"
    })
    
    melody_source = await db.uploads.find_one({
        "_id": ObjectId(request.melody_source_id),
        "user_id": ObjectId(current_user["id"]),
        "file_type": "melody_source"
    })
    
    if not voice_source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Voice source not found"
        )
    
    if not melody_source:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Melody source not found"
        )
    
    # Create generation record
    gen_doc = {
        "user_id": ObjectId(current_user["id"]),
        "generation_type": GenerationType.VOICE_CONVERSION,
        "status": GenerationStatus.PENDING,
        "voice_source_url": voice_source["url"],
        "melody_source_url": melody_source["url"],
        "created_at": datetime.utcnow()
    }
    
    result = await db.generations.insert_one(gen_doc)
    gen_doc["_id"] = result.inserted_id
    
    # Start background processing
    background_tasks.add_task(
        process_voice_conversion,
        generation_id=str(result.inserted_id),
        voice_url=voice_source["url"],
        melody_url=melody_source["url"],
        user_id=current_user["id"]
    )
    
    gen_doc["status"] = GenerationStatus.PROCESSING
    
    return serialize_generation(gen_doc)


@router.get("/history", response_model=GenerationHistory)
async def get_generation_history(
    page: int = 1,
    per_page: int = 10,
    generation_type: Optional[GenerationType] = None,
    current_user: dict = Depends(get_current_user)
):
    """Get user's generation history"""
    db = get_database()
    
    query = {"user_id": ObjectId(current_user["id"])}
    if generation_type:
        query["generation_type"] = generation_type
    
    # Get total count
    total = await db.generations.count_documents(query)
    
    # Get paginated results
    skip = (page - 1) * per_page
    cursor = db.generations.find(query).sort("created_at", -1).skip(skip).limit(per_page)
    generations = await cursor.to_list(length=per_page)
    
    return GenerationHistory(
        generations=[serialize_generation(g) for g in generations],
        total=total,
        page=page,
        per_page=per_page
    )


@router.get("/{generation_id}", response_model=GenerationResponse)
async def get_generation(
    generation_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Get a specific generation"""
    db = get_database()
    
    generation = await db.generations.find_one({
        "_id": ObjectId(generation_id),
        "user_id": ObjectId(current_user["id"])
    })
    
    if not generation:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Generation not found"
        )
    
    return serialize_generation(generation)


@router.delete("/{generation_id}")
async def delete_generation(
    generation_id: str,
    current_user: dict = Depends(get_current_user)
):
    """Delete a generation"""
    db = get_database()
    
    result = await db.generations.delete_one({
        "_id": ObjectId(generation_id),
        "user_id": ObjectId(current_user["id"])
    })
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Generation not found"
        )
    
    return {"message": "Generation deleted successfully"}


@router.get("/uploads/list")
async def list_uploads(
    file_type: Optional[str] = None,
    current_user: dict = Depends(get_current_user)
):
    """List user's uploaded files"""
    db = get_database()
    
    query = {"user_id": ObjectId(current_user["id"])}
    if file_type:
        query["file_type"] = file_type
    
    cursor = db.uploads.find(query).sort("created_at", -1)
    uploads = await cursor.to_list(length=50)
    
    return [{
        "id": str(u["_id"]),
        "url": u["url"],
        "filename": u["original_filename"],
        "type": u["file_type"],
        "created_at": u["created_at"]
    } for u in uploads]
