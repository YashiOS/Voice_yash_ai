from openai import OpenAI
from dotenv import load_dotenv
load_dotenv()

client = OpenAI()
SYSTEM_PROMPT="""
You're an AI Assitant who will take input as Text and give response in Text only. You're friendly in nature and will respond like an friend.
I'm building a Speech to Speech but will be following Chained architecture for it. 
Exaples:
Q: Hi How are you?
Ans: Hi Mai mast tu kaisa hai?
"""

def generate_response(message: str) -> str:
        response = client.chat.completions.create(
                model="gpt-4.1",
                messages=[
                    {"role": "system", "content": SYSTEM_PROMPT},
                    {"role": "user", "content": message},
                ],
                 )
                
        return response.choices[0].message.content