# StressVox 🎙️

StressVox is an AI-powered voice stress analysis application that evaluates vocal biomarkers and provides personalized stress insights.

## Features

- 🎤 Voice recording and analysis
- 📊 Stress level classification (Low, Moderate, High)
- 🧠 AI-generated wellness insights
- 📈 Visual stress gauges and charts
- 💡 Personalized stress-management tips
- 🕒 Session history tracking

## Tech Stack

### Frontend
- React
- Vite
- JavaScript
- CSS

### Backend
- Flask
- Python
- Flask-CORS

### AI & Analytics
- Anthropic Claude API
- Voice feature extraction
- Stress classification engine

## Project Structure

```text
stressvox/
├── src/
│   ├── components/
│   ├── constants/
│   ├── services/
│   ├── utils/
│   └── App.jsx
├── backend/
│   └── app.py
└── README.md
```

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd stressvox
```

### 2. Install Frontend Dependencies

```bash
npm install
```

### 3. Install Backend Dependencies

```bash
pip install -r requirements.txt
```

### 4. Configure Environment Variables

```bash
export ANTHROPIC_API_KEY="your_api_key"
```

## Running the Application

### Start Backend

```bash
python app.py
```

Backend runs on:

```text
http://localhost:5000
```

### Start Frontend

```bash
npm run dev
```

Frontend runs on:

```text
http://localhost:5173
```

## Workflow

```text
React Frontend
       ↓
Flask Backend
       ↓
Anthropic API
       ↓
Stress Analysis & Insights
```

## Future Enhancements

- Real-time voice analysis
- Advanced machine learning models
- User authentication
- Cloud deployment
- Stress trend analytics dashboard

## Author

Karthikeya Korakoppula
B.Tech – Artificial Intelligence & Data Science
