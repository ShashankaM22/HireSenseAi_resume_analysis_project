from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes.resume import router as resume_router
from routes.analyze import router as analyze_router

app = FastAPI(title="HireSense AI Backend")

# Allow requests from React frontend (Vite default port is 5173)
origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://hire-sense-ai-resume-analysis-project-3xe6uqxhe-sha23.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(resume_router)
app.include_router(analyze_router)

@app.get("/")
def read_root():
    return {"message": "Backend Connected Successfully"}
