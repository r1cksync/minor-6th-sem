import boto3
from botocore.exceptions import ClientError
from app.core.config import settings
from typing import Optional
import uuid
from datetime import datetime
import mimetypes


class S3Service:
    def __init__(self):
        self.s3_client = boto3.client(
            's3',
            aws_access_key_id=settings.aws_access_key_id,
            aws_secret_access_key=settings.aws_secret_access_key,
            region_name=settings.aws_region
        )
        self.bucket_name = settings.s3_bucket_name
    
    def _generate_key(self, user_id: str, file_type: str, original_filename: str) -> str:
        """Generate a unique S3 key for the file"""
        timestamp = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
        unique_id = str(uuid.uuid4())[:8]
        extension = original_filename.split('.')[-1] if '.' in original_filename else 'bin'
        return f"{user_id}/{file_type}/{timestamp}_{unique_id}.{extension}"
    
    async def upload_file(
        self,
        file_content: bytes,
        user_id: str,
        file_type: str,
        original_filename: str,
        content_type: Optional[str] = None
    ) -> dict:
        """Upload a file to S3"""
        try:
            key = self._generate_key(user_id, file_type, original_filename)
            
            if not content_type:
                content_type, _ = mimetypes.guess_type(original_filename)
                content_type = content_type or 'application/octet-stream'
            
            self.s3_client.put_object(
                Bucket=self.bucket_name,
                Key=key,
                Body=file_content,
                ContentType=content_type
            )
            
            url = f"https://{self.bucket_name}.s3.{settings.aws_region}.amazonaws.com/{key}"
            
            return {
                "success": True,
                "key": key,
                "url": url,
                "content_type": content_type
            }
        except ClientError as e:
            return {
                "success": False,
                "error": str(e)
            }
    
    async def get_presigned_url(self, key: str, expiration: int = 3600) -> Optional[str]:
        """Generate a presigned URL for downloading a file"""
        try:
            url = self.s3_client.generate_presigned_url(
                'get_object',
                Params={'Bucket': self.bucket_name, 'Key': key},
                ExpiresIn=expiration
            )
            return url
        except ClientError:
            return None
    
    async def delete_file(self, key: str) -> bool:
        """Delete a file from S3"""
        try:
            self.s3_client.delete_object(Bucket=self.bucket_name, Key=key)
            return True
        except ClientError:
            return False
    
    async def file_exists(self, key: str) -> bool:
        """Check if a file exists in S3"""
        try:
            self.s3_client.head_object(Bucket=self.bucket_name, Key=key)
            return True
        except ClientError:
            return False


s3_service = S3Service()
