from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from ai_service import generate_response
from stt_service import speech_to_text
from fastapi.responses import StreamingResponse
from tts_service import text_to_speech

app = FastAPI()

class ChatRequest(BaseModel):
    message: str

class TTSRequest(BaseModel):
    text: str

@app.get("/")
def main():
    return {
        "message": "Voice AI Agent is perfectly working"
    }

@app.post("/chat")
def chat_agent(req: ChatRequest):
    ai_response = generate_response(req.message)
    return {
        "message": ai_response
    }

@app.post("/stt")
async def convert_speech_to_text(
    file: UploadFile = File(...)
):
    audio_bytes = await file.read()
    text = speech_to_text(audio_bytes)

    return {
        "text": text
    }

@app.post("/tts")
async def convert_text_to_speech(req: TTSRequest):
    textto_speech = StreamingResponse(
        text_to_speech(req.text),
        media_type="audio/mpeg"
    )
    return textto_speech