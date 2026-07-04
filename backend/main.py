from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routes import search, compare, translate, predict, chatbot, faculty, admission, auth, user, feedback, admin_routes

app = FastAPI(title="College AI API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(user.router)
app.include_router(search.router)
app.include_router(compare.router)
app.include_router(translate.router)
app.include_router(predict.router)
app.include_router(chatbot.router)
app.include_router(faculty.router)
app.include_router(admission.router)
app.include_router(feedback.router)
app.include_router(admin_routes.router)


@app.get("/")
def root():
    return {"message": "College AI API is running"}
