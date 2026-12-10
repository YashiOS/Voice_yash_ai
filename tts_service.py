import edge_tts
from typing import AsyncIterator

async def text_to_speech(text: str) -> AsyncIterator[bytes]:

    communicate = edge_tts.Communicate(
        text=text,
        voice="en-IN-PrabhatNeural"
    )

    async for chunk in communicate.stream():

        if chunk["type"] == "audio":
            yield chunk["data"]
   