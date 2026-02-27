from pathlib import Path
import shutil
import uuid
from fastapi import UploadFile

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)


class StorageService:
    def __init__(self):
        pass

    def upload_paper(self, file:UploadFile) -> [str,str]:
        # Implement logic to save the file to disk or cloud storage
        # Return the file path or URL where the file is stored

        file_id = uuid.uuid4()
        dest = UPLOAD_DIR / f"{file_id}.pdf"

        with dest.open("wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        
        return str(dest), str(file_id)

    