import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

const api = axios.create({
  baseURL: API_BASE_URL,
});

export const getHealthCheck = async () => {
  const response = await api.get('/');
  return response.data;
};

export const uploadResume = async (file, onUploadProgress) => {
  const formData = new FormData();
  formData.append('resume', file);

  const response = await api.post('/upload-resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    onUploadProgress,
  });
  return response.data;
};

export const analyzeResume = async (resumeText, jobDescription) => {
  const response = await api.post('/analyze', {
    resume_text: resumeText,
    job_description: jobDescription,
  });
  return response.data;
};

export default api;
