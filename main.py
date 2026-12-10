import speech_recognition as sr
from openai import OpenAI
from dotenv import load_dotenv
import pyttsx3
load_dotenv()

engine = pyttsx3.init()
client = OpenAI()
SYSTEM_PROMPT="""
You're an AI Assitant who will take input as Text and give response in Text only. You're friendly in nature and will respond like an friend.
I'm building a Speech to Speech but will be following Chained architecture for it. 
Exaples:
Q: Hi How are you?
Ans: Hi Mai mast tu kaisa hai?
"""
def main():
    r = sr.Recognizer()

    while True:    
        with sr.Microphone() as source:
            r.adjust_for_ambient_noise(source)
            r.pause_threshold=2
            print("speak something")
            audio=r.listen(source)
            stt=r.recognize_google(audio)


            print("You said:", stt)
            response = client.chat.completions.create(
                model="gpt-4.1",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": stt}
                ]
            )

            ai_response = response.choices[0].message.content
            print("AI Response for this is ", ai_response)
            engine.setProperty('rate', 50)
            engine.say(ai_response)
            engine.runAndWait()




main()
