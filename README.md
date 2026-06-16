# AI Voice Agent

An intelligent voice assistant that listens, understands, and responds using local AI models.

## Features

- **Voice Recognition**: Transcribes spoken words using Whisper speech recognition
- **Natural Language Processing**: Processes queries using Ollama-powered language models
- **Voice Synthesis**: Converts text responses to speech using system TTS
- **Tool Integration**: Can create files and summarize text
- **Local Processing**: Runs entirely on your local machine for privacy

## How It Works

1. The agent listens for voice input through your microphone
2. Speech is transcribed to text using WhisperModel
3. Queries are processed by a local Ollama language model (gemma4:31b-cloud)
4. Responses are converted to speech and spoken aloud
5. Special tools allow for file creation and text summarization

## Requirements

- Python 3.11+
- Ollama with gemma4:31b-cloud model
- Microphone for voice input

## Installation

1. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

2. Install Ollama and pull the required model:
   ```bash
   ollama pull gemma4:31b-cloud
   ```

3. Run the agent:
   ```bash
   python main.py
   ```

## Usage

1. Run the script
2. Speak when you see "🎤 Listening..."
3. The agent will respond verbally to your queries
4. Say "exit" to quit

## Available Tools

- `create_file`: Create files in the output directory
- `summarize`: Summarize text content locally

## Architecture

The agent consists of three main components:

1. **Speech-to-Text (STT)**: Uses faster-whisper for transcription
2. **Language Processing**: Uses LangChain with Ollama models
3. **Text-to-Speech (TTS)**: Uses system speech synthesis via PowerShell

## Note

This project is configured to use the "base.en" Whisper model for speech recognition and the "gemma4:31b-cloud" model for language processing."# AI-Voice-Assistant" 
"# AI-Voice-Assistant" 
