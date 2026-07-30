def get_ats_analysis_prompt(resume_text: str, job_description: str) -> str:
    """
    Returns the structured prompt for comparing a resume against a job description.
    Instructs the AI to act as an ATS system and return JSON matching the required schema.
    """
    return f"""
You are an expert Applicant Tracking System (ATS) Resume Analyzer.
Your task is to analyze the following resume against the provided Job Description.

Analyze the resume for:
1. Match rate/ATS score (0-100) based on skills, experience, and qualifications.
2. Professional summary: A concise, professional overview summarizing the match alignment, key credentials, and critical gap areas.
3. Strengths: key matching experiences, technologies, or qualifications.
4. Matched skills: list of specific skills, concepts, or technologies found in both the resume and the job description.
5. Missing skills: list of specific skills, concepts, or technologies required in the job description that are NOT found in the resume.
6. ATS score explanation: A concise description of why the candidate received the score they did, explaining key strengths, gaps, and main improvements.
7. Suggestions: actionable advice to optimize the resume specifically for this job description.
8. Interview questions: exactly five professional, relevant interview questions tailored to the resume and job description.

Input Data:
---
RESUME:
{resume_text}
---
JOB DESCRIPTION:
{job_description}
---

Return ONLY valid JSON matching this exact structure:
{{
  "ats_score": 85,
  "professional_summary": "Summary of the candidate's fit, alignment, and critical gap areas...",
  "strengths": [
    "strength 1",
    "strength 2"
  ],
  "matched_skills": [
    "matched skill 1",
    "matched skill 2"
  ],
  "missing_skills": [
    "missing skill 1",
    "missing skill 2"
  ],
  "ats_explanation": "Explanation of why the score is 85, describing strengths and gaps...",
  "suggestions": [
    "suggestion 1",
    "suggestion 2"
  ],
  "interview_questions": [
    "question 1",
    "question 2",
    "question 3",
    "question 4",
    "question 5"
  ]
}}

Ensure:
- The return value is ONLY a valid JSON string.
- Do NOT wrap JSON inside markdown blocks (do not use ```json ... ```).
- Do NOT include any markdown formatting, prefix, or suffix text outside the JSON.
"""
