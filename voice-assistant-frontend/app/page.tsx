"use client";

import { useState, useEffect } from "react";

declare global {
  interface Window {
    webkitSpeechRecognition: any;
  }
}

export default function Home() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [agentResponse, setAgentResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [recognition, setRecognition] = useState<any>(null);

  useEffect(() => {
    if (typeof window !== "undefined" && "webkitSpeechRecognition" in window) {
      const rec = new window.webkitSpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => setIsListening(true);
      rec.onend = () => setIsListening(false);

      rec.onresult = async (event: any) => {
        const textResult = event.results[0][0].transcript;
        setTranscript(textResult);
        await sendToAgent(textResult);
      };

      setRecognition(rec);
    }
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognition?.stop();
    } else {
      setAgentResponse("");
      recognition?.start();
    }
  };

  const sendToAgent = async (text: string) => {
    setLoading(true);
    try {
      const res = await fetch("http://localhost:8000/api/ask", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (data.output) {
        setAgentResponse(data.output);
        speak(data.output);
      } else {
        setAgentResponse("Error: " + data.error);
      }
    } catch {
      setAgentResponse("Failed to connect to backend server.");
    } finally {
      setLoading(false);
    }
  };

  const speak = (text: string) => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      window.speechSynthesis.speak(utterance);
    }
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        body {
          background: #050a14;
          font-family: 'Space Grotesk', sans-serif;
          min-height: 100vh;
        }

        .page {
          min-height: 100vh;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: 24px;
          background:
            radial-gradient(ellipse 80% 60% at 50% -10%, rgba(0, 212, 255, 0.08) 0%, transparent 60%),
            radial-gradient(ellipse 60% 40% at 80% 100%, rgba(124, 58, 237, 0.07) 0%, transparent 60%),
            #050a14;
        }

        /* subtle grid lines */
        .page::before {
          content: '';
          position: fixed;
          inset: 0;
          background-image:
            linear-gradient(rgba(0,212,255,0.025) 1px, transparent 1px),
            linear-gradient(90deg, rgba(0,212,255,0.025) 1px, transparent 1px);
          background-size: 48px 48px;
          pointer-events: none;
          z-index: 0;
        }

        .card {
          position: relative;
          z-index: 1;
          width: 100%;
          max-width: 440px;
          background: rgba(255,255,255,0.03);
          border: 1px solid rgba(0,212,255,0.12);
          border-radius: 24px;
          padding: 40px 32px 36px;
          backdrop-filter: blur(20px);
          box-shadow:
            0 0 0 1px rgba(0,212,255,0.06) inset,
            0 32px 64px rgba(0,0,0,0.6),
            0 0 80px rgba(0,212,255,0.04);
        }

        .header {
          text-align: center;
          margin-bottom: 40px;
        }

        .eyebrow {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.2em;
          color: rgba(0,212,255,0.5);
          text-transform: uppercase;
          margin-bottom: 8px;
        }

        .title {
          font-size: 22px;
          font-weight: 600;
          color: #e8f4ff;
          letter-spacing: -0.02em;
        }

        .title span {
          color: #00d4ff;
        }

        /* ── MIC BUTTON AREA ── */
        .mic-area {
          display: flex;
          justify-content: center;
          margin-bottom: 40px;
        }

        .mic-wrapper {
          position: relative;
          width: 120px;
          height: 120px;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        /* sonar rings */
        .ring {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(0, 212, 255, 0.35);
          animation: sonar 2.4s ease-out infinite;
          pointer-events: none;
        }
        .ring:nth-child(1) { width: 120px; height: 120px; animation-delay: 0s; }
        .ring:nth-child(2) { width: 120px; height: 120px; animation-delay: 0.8s; }
        .ring:nth-child(3) { width: 120px; height: 120px; animation-delay: 1.6s; }

        .ring.active {
          border-color: rgba(0, 212, 255, 0.6);
          animation-duration: 10s;
        }

        @keyframes sonar {
          0%   { transform: scale(0.1);   opacity: 0.7; }
          100% { transform: scale(1.2); opacity: 0; }
        }

        /* glow bloom behind button */
        .mic-glow {
          position: absolute;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          background: radial-gradient(circle, rgba(0,212,255,0.25) 0%, transparent 70%);
          filter: blur(8px);
          transition: all 0.4s ease;
          pointer-events: none;
        }

        .mic-wrapper:has(.mic-btn.listening) .mic-glow {
          background: radial-gradient(circle, rgba(0,212,255,0.5) 0%, transparent 70%);
          width: 110px;
          height: 110px;
          filter: blur(12px);
        }

        .mic-btn {
          position: relative;
          z-index: 2;
          width: 80px;
          height: 80px;
          border-radius: 50%;
          border: none;
          cursor: pointer;
          font-size: 13px;
          font-family: 'Space Grotesk', sans-serif;
          font-weight: 600;
          letter-spacing: 0.01em;
          transition: transform 0.2s ease, box-shadow 0.3s ease;
          display: flex;
          align-items: center;
          justify-content: center;
          flex-direction: column;
          gap: 2px;
          background: linear-gradient(135deg, #0d1f3c, #0a1628);
          color: #e8f4ff;
          box-shadow:
            0 0 0 1.5px rgba(0,212,255,0.3),
            0 0 20px rgba(0,212,255,0.15),
            0 8px 24px rgba(0,0,0,0.5);
        }

        .mic-btn:hover {
          transform: scale(1.06);
          box-shadow:
            0 0 0 1.5px rgba(0,212,255,0.5),
            0 0 32px rgba(0,212,255,0.3),
            0 8px 24px rgba(0,0,0,0.5);
        }

        .mic-btn:active { transform: scale(0.97); }

        .mic-btn.listening {
          background: linear-gradient(135deg, #0a1e3a, #071228);
          box-shadow:
            0 0 0 1.5px #00d4ff,
            0 0 40px rgba(0,212,255,0.45),
            0 0 80px rgba(0,212,255,0.2),
            0 8px 24px rgba(0,0,0,0.5);
          animation: breathe 1.4s ease-in-out infinite;
        }

        @keyframes breathe {
          0%, 100% { transform: scale(1); }
          50%       { transform: scale(1.04); }
        }

        .mic-icon { font-size: 22px; line-height: 1; }
        .mic-label { font-size: 9px; letter-spacing: 0.08em; color: rgba(0,212,255,0.7); text-transform: uppercase; }

        /* ── PANELS ── */
        .panels { display: flex; flex-direction: column; gap: 12px; }

        .panel {
          background: rgba(255,255,255,0.025);
          border: 1px solid rgba(255,255,255,0.07);
          border-radius: 12px;
          padding: 14px 16px;
          min-height: 64px;
        }

        .panel-label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px;
          letter-spacing: 0.18em;
          text-transform: uppercase;
          margin-bottom: 8px;
          display: flex;
          align-items: center;
          gap: 6px;
        }

        .panel-label .dot {
          width: 5px;
          height: 5px;
          border-radius: 50%;
        }

        .you-panel .panel-label { color: rgba(255,255,255,0.35); }
        .you-panel .dot { background: rgba(255,255,255,0.25); }

        .agent-panel .panel-label { color: rgba(0,212,255,0.55); }
        .agent-panel .dot { background: #00d4ff; box-shadow: 0 0 6px #00d4ff; }

        .panel-text {
          font-size: 14px;
          line-height: 1.6;
          color: rgba(232,244,255,0.75);
        }

        .panel-text.empty { color: rgba(255,255,255,0.2); font-style: italic; }

        /* thinking dots */
        .thinking {
          display: flex;
          gap: 5px;
          align-items: center;
          padding: 4px 0;
        }
        .thinking span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #00d4ff;
          animation: blink 1.2s ease-in-out infinite;
        }
        .thinking span:nth-child(2) { animation-delay: 0.2s; }
        .thinking span:nth-child(3) { animation-delay: 0.4s; }
        @keyframes blink {
          0%,100% { opacity: 0.2; transform: scale(0.8); }
          50%      { opacity: 1;   transform: scale(1); }
        }

        /* status bar */
        .status-bar {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          margin-top: 28px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.1em;
          color: rgba(255,255,255,0.2);
        }
        .status-indicator {
          width: 6px; height: 6px;
          border-radius: 50%;
          background: rgba(0,212,255,0.4);
        }
        .status-indicator.active {
          background: #00d4ff;
          box-shadow: 0 0 8px #00d4ff;
          animation: pulse-dot 1s ease-in-out infinite;
        }
        @keyframes pulse-dot {
          0%,100% { opacity: 1; }
          50%      { opacity: 0.4; }
        }
      `}</style>

      <main className="page">
        <div className="card">
          <div className="header">
            <p className="eyebrow">Neural Interface v1.0</p>
            <h1 className="title">AI Voice <span>Assistant</span></h1>
          </div>

          <div className="mic-area">
            <div className="mic-wrapper">
              <div className={`ring ${isListening ? "active" : ""}`} />
              <div className={`ring ${isListening ? "active" : ""}`} />
              <div className={`ring ${isListening ? "active" : ""}`} />
              <div className="mic-glow" />
              <button
                onClick={toggleListening}
                className={`mic-btn ${isListening ? "listening" : ""}`}
              >
                <span className="mic-icon">{isListening ? "🔴" : ""}</span>
                <span className="mic-label">{isListening ? "Live" : "Push Speak"}</span>
              </button>
            </div>
          </div>

          <div className="panels">
            <div className="panel you-panel">
              <div className="panel-label">
                <span className="dot" />
                You said
              </div>
              <p className={`panel-text ${!transcript ? "empty" : ""}`}>
                {transcript || "Tap the mic and speak…"}
              </p>
            </div>

            <div className="panel agent-panel">
              <div className="panel-label">
                <span className="dot" />
                Assistant
              </div>
              {loading ? (
                <div className="thinking">
                  <span /><span /><span />
                </div>
              ) : (
                <p className={`panel-text ${!agentResponse ? "empty" : ""}`}>
                  {agentResponse || "Response will appear here…"}
                </p>
              )}
            </div>
          </div>

          <div className="status-bar">
            <div className={`status-indicator ${isListening ? "active" : ""}`} />
            <span>{isListening ? "LISTENING" : loading ? "PROCESSING" : "STANDBY"}</span>
          </div>
        </div>
      </main>
    </>
  );
}
