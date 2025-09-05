
from langgraph.graph import StateGraph,END, START
from langgraph.prebuilt import ToolNode
from langchain.prompts import ChatPromptTemplate
from langchain_core.messages import AIMessage,AIMessageChunk
from pydantic import BaseModel, Field
import sqlite3
from langchain_core.messages.utils import message_chunk_to_message
from IPython.display import Image, display
from langgraph.graph.message import add_messages

from typing import Annotated, TypedDict
from fastapi import WebSocket
import asyncio

import logging
from docling.document_converter import DocumentConverter

import datetime
import json
import traceback
import shutil
import os
from dotenv import load_dotenv

load_dotenv()
from langchain_google_genai import ChatGoogleGenerativeAI
os.environ["GOOGLE_API_KEY"] = os.getenv("GOOGLE_API_KEY")

from app.utils.DB_Tools import insert_chat,fetch_history,fetch_resumechat_history,insert_reschat

from Tools import generate_latex_resume
import subprocess
from pathlib import Path






