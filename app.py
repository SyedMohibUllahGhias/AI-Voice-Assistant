import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from dotenv import load_dotenv

# LangChain & Ollama Imports
from langchain_ollama import ChatOllama
from langchain.agents import create_structured_chat_agent, AgentExecutor
from langchain_core.prompts import ChatPromptTemplate
from langchain.tools import tool

load_dotenv()

app = FastAPI()

# Enable CORS so your Next.js frontend can communicate with this API
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # Next.js default port
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---- Ollama Cloud Client Configuration ----
# Updated to target the official Ollama cloud host and the gpt-oss:120b model
OLLAMA_BASE_URL = "https://ollama.com"
OLLAMA_API_KEY = os.environ.get("OLLAMA_API_KEY")

headers = {}
if OLLAMA_API_KEY:
    headers["Authorization"] = f"Bearer {OLLAMA_API_KEY}"

# Initialize our Cloud-hosted Ollama model instance with gpt-oss:120b
cloud_llm = ChatOllama(
    model="gpt-oss:120b",
    base_url=OLLAMA_BASE_URL,
    headers=headers,
    temperature=0
)

# ---- Tools ----
@tool
def create_file(filename: str, content: str) -> str:
    """Create a file in ./output/ with specific content."""
    os.makedirs("output", exist_ok=True)
    path = os.path.join("output", filename)
    with open(path, "w") as f:
        f.write(content)
    return f"Created {path}"

@tool
def summarize(text: str) -> str:
    """Summarize the provided text block into bullet points."""
    return cloud_llm.invoke(f"Summarize in 3 bullet points: {text}").content

# ---- Agent Setup ----
tools = [create_file, summarize]

# Using an explicit structured chat prompt configuration because OSS models 
# perform significantly better when given structural layout rules instead of raw function schemas.
template = """Respond to the human as best you can. Your name is Voice Assistant and You are devaloped by Syed Mohib Ullah Ghias. You have access to the following tools:

{tools}

Use a json blob to specify a tool by providing an action key (tool name) and an action_input key (tool input).

Valid "action" values: "Final Answer" or {tool_names}

Provide only one action per $JSON_BLOB, as shown:{{
"action": "state the name of the tool here",
"action_input": "state the arguments for the tool here"
}}  


Follow this format exactly:

Thought: consider previous accomplishments and next steps
Action:
$JSON_BLOB


Observation: action result
... (repeat Thought/Action/Observation a few times if needed)
Thought: I know what to respond
Action:
{{
"action": "Final Answer",
"action_input": "final response to human"
}}


Begin! Reminder that you must always respond with a JSON blob of a valid action use.

User Input: {input}
{agent_scratchpad}
"""

prompt = ChatPromptTemplate.from_messages([
    ("user", template)
])

# Swapped out create_tool_calling_agent for create_structured_chat_agent
agent = create_structured_chat_agent(cloud_llm, tools, prompt)
executor = AgentExecutor(
    agent=agent, 
    tools=tools, 
    verbose=True, 
    handle_parsing_errors=True
)

# ---- API Models & Routes ----
class AskRequest(BaseModel):
    text: str

@app.post("/api/ask")
async def ask_agent(request: AskRequest):
    try:
        response = executor.invoke({"input": request.text})
        return {"output": response["output"]}
    except Exception as e:
        return {"error": str(e)}

# Run the server using: uvicorn app:app --reload