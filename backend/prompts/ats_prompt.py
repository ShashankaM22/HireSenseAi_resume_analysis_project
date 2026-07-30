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
2. Strengths: key matching experiences, technologies, or qualifications.
3. Missing skills: crucial hard or soft skills from the job description that are not present or mentioned in the resume.
4. Suggestions: actionable advice to optimize the resume specifically for this job description.
5. Interview questions: exactly five professional, relevant interview questions tailored to the resume and job description.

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
  "strengths": [
    "strength 1",
    "strength 2"
  ],
  "missing_skills": [
    "missing skill 1",
    "missing skill 2"
  ],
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
