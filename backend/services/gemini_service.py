import os
import json
import re
import google.generativeai as genai
from google.api_core import exceptions
from dotenv import load_dotenv
from prompts.ats_prompt import get_ats_analysis_prompt

# Load environment variables
load_dotenv()

class GeminiServiceError(Exception):
    """Base exception for Gemini AI operations."""
    pass

class InvalidAPIKeyError(GeminiServiceError):
    """Exception raised when the API key is missing or invalid."""
    pass

class GeminiUnavailableError(GeminiServiceError):
    """Exception raised when the Gemini service is down or unreachable."""
    pass

class MalformedResponseError(GeminiServiceError):
    """Exception raised when the Gemini response cannot be parsed as structured JSON."""
    pass

def analyze_resume_with_gemini(resume_text: str, job_description: str) -> dict:
    """
    Analyzes resume text against a job description using gemini-2.5-flash.
    Forces JSON output, parses it safely, and returns a Python dictionary.
    """
    api_key = os.getenv("GEMINI_API_KEY")
    if not api_key or api_key == "YOUR_GEMINI_API_KEY_HERE" or not api_key.strip():
        raise InvalidAPIKeyError("Gemini API Key is missing or not configured. Please define GEMINI_API_KEY in your .env file.")

    # Configure genai
    genai.configure(api_key=api_key)

    try:
        model = genai.GenerativeModel(
            model_name="gemini-2.5-flash",
            generation_config={"response_mime_type": "application/json"}
        )
    except Exception as e:
        raise GeminiUnavailableError(f"Failed to initialize Gemini model: {str(e)}")

    prompt = get_ats_analysis_prompt(resume_text, job_description)

    try:
        response = model.generate_content(prompt)
    except exceptions.InvalidArgument as e:
        if "API key" in str(e) or "key" in str(e).lower():
            raise InvalidAPIKeyError("The configured Gemini API key is invalid or unauthorized.")
        raise GeminiServiceError(f"Invalid argument request details: {str(e)}")
    except exceptions.GoogleAPIError as e:
        # Broad check for authentication/authorization codes
        if e.code == 400 or e.code == 403:
            raise InvalidAPIKeyError("Access denied. Please verify your GEMINI_API_KEY.")
        raise GeminiUnavailableError(f"Gemini API connection error (status {e.code}): {str(e)}")
    except Exception as e:
        raise GeminiUnavailableError(f"Failed to communicate with Gemini API: {str(e)}")

    if not response or not response.text:
        raise MalformedResponseError("Received an empty response from Gemini AI.")

    raw_text = response.text.strip()

    # Safely parse JSON
    try:
        data = json.loads(raw_text)
    except json.JSONDecodeError:
        # Fallback regex extraction in case of markdown codeblocks
        try:
            match = re.search(r"\{.*\}", raw_text, re.DOTALL)
            if match:
                data = json.loads(match.group(0))
            else:
                raise MalformedResponseError("Response does not contain a valid JSON structure.")
        except Exception as e:
            raise MalformedResponseError(f"Failed to parse JSON response: {str(e)}")

    # Ensure required schema fields exist with defaults
    required_keys = [
        "ats_score", 
        "professional_summary", 
        "strengths", 
        "matched_skills", 
        "missing_skills", 
        "ats_explanation", 
        "suggestions", 
        "interview_questions"
    ]
    for key in required_keys:
        if key not in data:
            if key == "ats_score":
                data[key] = 0
            elif key in ["professional_summary", "ats_explanation"]:
                data[key] = ""
            else:
                data[key] = []

    # Clean ats_score type
    try:
        data["ats_score"] = int(data["ats_score"])
    except (ValueError, TypeError):
        data["ats_score"] = 0

    return data
