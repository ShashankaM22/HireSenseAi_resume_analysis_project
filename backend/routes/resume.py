from fastapi import APIRouter, UploadFile, File, HTTPException, status
from services.pdf_service import extract_text_from_pdf, InvalidPDFError, EmptyPDFError, PDFExtractionError

router = APIRouter(tags=["resume"])

MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB

@router.post("/upload-resume")
async def upload_resume(resume: UploadFile = File(...)):
    # Validate extension
    filename = resume.filename or ""
    if not filename.lower().endswith(".pdf"):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Only PDF files are allowed."
        )

    # Read contents to check file size
    try:
        contents = await resume.read()
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Failed to read file: {str(e)}"
        )

    file_size = len(contents)
    if file_size > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="File size exceeds the maximum limit of 5 MB."
        )

    # Perform text extraction
    try:
        text, pages = extract_text_from_pdf(contents)
    except InvalidPDFError as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except EmptyPDFError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e)
        )
    except PDFExtractionError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to parse PDF: {str(e)}"
        )

    return {
        "success": True,
        "filename": filename,
        "pages": pages,
        "text": text
    }
