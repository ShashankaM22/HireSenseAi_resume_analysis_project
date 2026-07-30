from fastapi import APIRouter, HTTPException, status
from pydantic import BaseModel
from services.gemini_service import (
    analyze_resume_with_gemini,
    InvalidAPIKeyError,
    GeminiUnavailableError,
    MalformedResponseError,
    GeminiServiceError
)

router = APIRouter(tags=["analysis"])

class AnalysisRequest(BaseModel):
    resume_text: str
    job_description: str

@router.post("/analyze")
async def analyze_resume(request: AnalysisRequest):
    resume_text = request.resume_text.strip()
    job_description = request.job_description.strip()

    if not resume_text:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Resume text cannot be empty."
        )
    if not job_description:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Job description cannot be empty."
        )

    try:
        result = analyze_resume_with_gemini(resume_text, job_description)
        return result
    except InvalidAPIKeyError as e:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail=str(e)
        )
    except GeminiUnavailableError as e:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail=str(e)
        )
    except MalformedResponseError as e:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=str(e)
        )
    except GeminiServiceError as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=str(e)
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Analysis failed: {str(e)}"
        )

from fastapi.responses import StreamingResponse
import io
from services.pdf_generator import generate_pdf_report

class PDFDownloadRequest(BaseModel):
    analysis: dict
    filename: str

@router.post("/download-pdf")
async def download_pdf(request: PDFDownloadRequest):
    try:
        pdf_bytes = generate_pdf_report(request.analysis, request.filename)
        return StreamingResponse(
            io.BytesIO(pdf_bytes),
            media_type="application/pdf",
            headers={"Content-Disposition": f"attachment; filename=ats_report.pdf"}
        )
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Failed to generate PDF: {str(e)}"
        )

