// Frontend-only stand-in for the Python backend (main.py).
// Friendly, Hinglish-style replies that mirror the system prompt's personality.

const rules: { match: RegExp; replies: string[] }[] = [
  {
    match: /\b(hi|hello|hey|namaste|yo)\b/i,
    replies: [
      "Hi! Main mast, tu kaisa hai?",
      "Arre hello dost! Bata, aaj kya chal raha hai?",
    ],
  },
  {
    match: /how are you|kaise ho|kaisa hai|kya haal/i,
    replies: [
      "Main ekdum badhiya! Tu bata, sab theek?",
      "Mast hoon yaar. Tera din kaisa ja raha hai?",
    ],
  },
  {
    match: /joke|funny|hasa/i,
    replies: [
      "Teacher: Homework kyun nahi kiya? Student: Wifi nahi tha, aur homework cloud mein tha!",
      "Programmer ne chai kyun chhodi? Kyunki usse Java pasand hai!",
    ],
  },
  {
    match: /name|naam|who are you/i,
    replies: ["Main Yash AI hoon, tera voice wala dost. Kuch bhi pooch!"],
  },
  {
    match: /weather|mausam/i,
    replies: [
      "Abhi main live weather nahi dekh sakta, par khidki se bahar jhaank le, ekdum accurate hota hai!",
    ],
  },
  {
    match: /bye|alvida|see you|good night/i,
    replies: ["Chal bye dost! Jab mann kare tab baat karna.", "Good night yaar, sweet dreams!"],
  },
  {
    match: /thank|shukriya|dhanyavad/i,
    replies: ["Arre koi baat nahi, dosti mein no thank you!"],
  },
];

const fallbacks = [
  "Interesting! Thoda aur bata na iske baare mein.",
  "Haan samjha. Tera kya khayal hai is pe?",
  "Sahi baat hai yaar! Aur kuch?",
  "Hmm, mast sawaal hai. Main soch raha hoon, tu bhi bata tu kya sochta hai.",
];

const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];

export function getMockReply(input: string): string {
  const rule = rules.find((r) => r.match.test(input));
  return pick(rule ? rule.replies : fallbacks);
}
