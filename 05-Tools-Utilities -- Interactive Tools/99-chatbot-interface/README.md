# MediBot: AI Health Information Assistant

A rule based medical information chatbot built with HTML, CSS, and vanilla JavaScript. No frameworks, no build step.

> **Disclaimer:** MediBot provides general health information only. It is not a substitute for professional medical advice, diagnosis, or treatment. In an emergency, contact your local emergency services or go to the nearest emergency room.

## Features

- Interactive chat interface with typing indicator and timestamps
- Regex based knowledge base covering fever, headache, cold symptoms, stomach ache, and sore throat
- Emergency keyword detection for phrases like chest pain or difficulty breathing, checked before all other topics
- Context aware follow ups, for example asking for headache types after asking about headache
- Quick reply buttons for common questions
- Chat history saved in `localStorage` and restored on reload
- Clear Chat button that also cancels any pending bot reply
- Fully responsive, full height layout on mobile using `100dvh`
- Accessible: labelled input, `aria-live` chat region, visible focus states, reduced motion support

## Project Structure

```text
medibot/
├── index.html
├── styles.css
├── script.js
└── README.md
```

## How to Run

1. Clone or download this project.
2. Keep `index.html`, `styles.css`, and `script.js` in the same folder.
3. Open `index.html` in your browser.
4. Start chatting.

## How It Works

1. The user sends a message through the form or a quick reply button.
2. `getBotResponse()` first checks for a contextual follow up on the last topic.
3. It then tests the message against each entry in `knowledgeBase` in order. The emergency entry is first, so it always wins.
4. The matched response is shown after a short typing indicator delay.
5. Messages are saved to `localStorage` under the key `medicalChatHistory`.

## Adding a Topic

Add an entry to `knowledgeBase` in `script.js`. Use word boundaries (`\b`) so short keywords do not match inside other words:

```js
{
  keywords: /\b(back pain|backache)\b/i,
  response: 'Your general information response here.',
  topic: 'back_pain'
}
```

Place specific topics above general ones, since the first match wins. Keep the emergency entry at the top.

## Privacy Note

Chat history is stored in plain text in the browser's `localStorage` and stays there until the user clicks Clear Chat. On a shared computer, other users of the same browser profile can read it. Do not enter personal or sensitive medical details.

## Limitations

- Keyword matching only. It does not understand meaning, spelling mistakes, or multiple symptoms in one message.
- Only the first matching topic is answered.
- Responses are general information, not personalised medical advice.

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript

## Future Ideas

- Larger knowledge base with more topics
- Better handling of multiple symptoms in one message
- Voice input and output
- Optional backend or API integration

## License

This project is open source and available for learning and personal use.
