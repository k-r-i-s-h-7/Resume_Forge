from langchain_google_genai import ChatGoogleGenerativeAI
from langgraph.graph import StateGraph,END, START
from langgraph.prebuilt import ToolNode
from langchain.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field
from langchain_anthropic import ChatAnthropic
import sqlite3
from IPython.display import Image, display
from langgraph.graph.message import add_messages
from dotenv import load_dotenv
from typing import Annotated, TypedDict
from langchain.tools import tool
import asyncio
import os
load_dotenv()

os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")
os.environ["ANTHROPIC_API_KEY"] = os.getenv("ANTHROPIC_API_KEY")
model = ChatGoogleGenerativeAI(model="gemini-2.5-flash", temperature=0.3)
model2 = ChatAnthropic(model ="claude-sonnet-4-20250514", temperature=0.3)
prompt = ChatPromptTemplate.from_messages([
    ("system","""Hello answer the user question"""),
    ("user","{input}")
])
async def test_stream():
    chain = prompt | model
    async for chunk in chain.astream_events({"input": "Hello"}):
        print(chunk)
asyncio.run(test_stream())