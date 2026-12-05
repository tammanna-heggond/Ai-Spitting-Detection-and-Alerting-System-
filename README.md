# SENTINELX
## AI Spitting Detection and Alerting System

**Smart Detection for a Cleaner Tomorrow.**

SENTINELX is an AI-powered surveillance project designed to identify suspected spitting activities in public places using Artificial Intelligence and Computer Vision. The proposed system analyzes live camera feeds or uploaded videos, identifies potential spitting-related actions, and generates alerts for further review.

---

## 📌 Project Overview

Spitting in public places contributes to unhygienic surroundings and can negatively affect public health. Manual monitoring of public spaces is challenging and may not provide consistent incident records.

SENTINELX aims to provide an intelligent monitoring solution that assists in identifying suspected spitting activities and notifying authorized personnel.

## 🎯 Objectives

- Detect suspected spitting activities using AI and computer vision.
- Analyze live camera feeds and recorded videos.
- Generate alerts when suspicious activities are detected.
- Maintain detection history with timestamps.
- Provide a centralized dashboard for monitoring and analytics.
- Promote public hygiene and cleaner environments.

## ⚙️ Key Features

- AI-assisted spitting activity detection.
- Live camera monitoring.
- Recorded video analysis.
- Automated alert generation.
- Detection history and event records.
- Confidence score visualization.
- Monitoring dashboard and analytics.

## 🛠️ Proposed Technologies

| Component | Technology |
|---|---|
| Frontend | React.js, Vite |
| Styling | CSS / Tailwind CSS |
| Backend | Python, FastAPI |
| Computer Vision | OpenCV |
| AI Model | YOLO + Temporal Action Recognition |
| Database | SQLite |
| Data Visualization | Recharts |

## 🔄 System Workflow

1. **Video Acquisition:** Capture video using CCTV cameras, webcams, or uploaded recordings.
2. **Frame Extraction:** Extract individual frames from the video.
3. **Preprocessing:** Resize and normalize frames for analysis.
4. **AI Analysis:** Analyze consecutive frames to identify relevant human actions.
5. **Activity Classification:** Classify potential spitting-related activities.
6. **Alert Generation:** Generate notifications for suspected events.
7. **Data Storage:** Store event details and timestamps.
8. **Dashboard:** Display alerts, detection history, and analytics.

## 🏗️ Project Structure

```
SENTINELX/
│
├── frontend/
│   ├── src/
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── app/
│   ├── models/
│   ├── routes/
│   └── requirements.txt
│
├── dataset/
│
├── docs/
│
└── README.md
```

*Note: This is a suggested structure. Adapt it to match the actual project files.*

## 🚀 Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd SENTINELX
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### 3. Backend Setup

```bash
cd backend
python -m venv venv
```

Activate the environment:

Windows:
```bash
venv\Scripts\activate
```

Install dependencies:

```bash
pip install -r requirements.txt
```

Start the backend using the appropriate application entry point.

## 📊 Expected Outcomes

- Automated identification of suspected spitting activities.
- Faster notification and review of potential incidents.
- Organized detection records.
- Improved monitoring of public spaces.
- Technology-assisted public hygiene awareness.

## 🔮 Future Enhancements

- Multi-camera monitoring.
- Mobile application notifications.
- Improved AI detection accuracy.
- Real-time monitoring across multiple locations.
- Integration with smart city surveillance infrastructure.

## ⚠️ Important Note

This project is intended to assist monitoring and public hygiene initiatives. AI-generated detections should be treated as suspected events and verified by authorized personnel before any action is taken.

Actual detection functionality requires a trained and validated AI model, suitable video datasets, and backend integration. Demo data must not be represented as real detections.

## 👥 Team

**Team Name:** SENTINELX

**Tagline:** Intelligence. Detection. Protection.

## 🌍 Vision

To leverage Artificial Intelligence and Computer Vision in creating cleaner, healthier, and more responsible public spaces.

---

**SENTINELX – Smart Detection for a Cleaner Tomorrow.**
