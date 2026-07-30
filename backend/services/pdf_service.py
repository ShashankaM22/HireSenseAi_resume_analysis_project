import fitz

class PDFExtractionError(Exception):
    """Base exception for PDF text extraction errors."""
    pass

class EmptyPDFError(PDFExtractionError):
    """Exception raised when the PDF has no pages or no extractable text."""
    pass

class InvalidPDFError(PDFExtractionError):
    """Exception raised when the PDF is corrupt or invalid."""
    pass

def extract_text_from_pdf(pdf_bytes: bytes) -> tuple[str, int]:
    """
    Extracts text from PDF bytes using PyMuPDF.
    Returns a tuple: (extracted_text, page_count).
    
    Raises:
        InvalidPDFError: If the PDF cannot be opened or parsed.
        EmptyPDFError: If the PDF contains no text.
    """
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception as e:
        raise InvalidPDFError(f"Invalid or corrupt PDF file: {str(e)}")

    try:
        page_count = len(doc)
        if page_count == 0:
            raise EmptyPDFError("The PDF document is empty (0 pages).")

        extracted_text_parts = []
        for page_num in range(page_count):
            page = doc.load_page(page_num)
            text = page.get_text()
            extracted_text_parts.append(text)
            
        doc.close()
    except Exception as e:
        if 'doc' in locals():
            doc.close()
        raise PDFExtractionError(f"Error during PDF text extraction: {str(e)}")

    full_text = "\n".join(extracted_text_parts).strip()
    if not full_text:
        raise EmptyPDFError("The PDF contains no extractable text (it might be image-only or scanned).")

    return full_text, page_count
