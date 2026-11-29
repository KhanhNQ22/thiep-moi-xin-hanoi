"""Image storage: AWS S3 when configured, otherwise local ./uploads fallback."""
import uuid
from pathlib import Path

from app.core.config import get_settings

ALLOWED = {"image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/gif": ".gif"}


def _sniff(data: bytes) -> str | None:
    if data.startswith(b"\xff\xd8\xff"):
        return "image/jpeg"
    if data.startswith(b"\x89PNG\r\n\x1a\n"):
        return "image/png"
    if data[:4] == b"RIFF" and data[8:12] == b"WEBP":
        return "image/webp"
    if data[:6] in (b"GIF87a", b"GIF89a"):
        return "image/gif"
    return None


def save_image(data: bytes) -> str:
    """Validate by magic bytes, store, return a public URL (or /uploads path)."""
    s = get_settings()
    mime = _sniff(data)
    if mime is None:
        raise ValueError("Unsupported image type")
    name = f"{uuid.uuid4().hex}{ALLOWED[mime]}"

    if s.aws_s3_bucket:
        import boto3

        client = boto3.client(
            "s3",
            region_name=s.aws_region,
            aws_access_key_id=s.aws_access_key_id or None,
            aws_secret_access_key=s.aws_secret_access_key or None,
        )
        key = f"cards/{name}"
        client.put_object(Bucket=s.aws_s3_bucket, Key=key, Body=data, ContentType=mime)
        return f"https://{s.aws_s3_bucket}.s3.{s.aws_region}.amazonaws.com/{key}"

    folder = Path(s.upload_dir)
    folder.mkdir(parents=True, exist_ok=True)
    (folder / name).write_bytes(data)
    return f"/uploads/{name}"
