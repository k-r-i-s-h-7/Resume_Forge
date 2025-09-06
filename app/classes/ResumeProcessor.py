
from llama_cloud_services import LlamaParse

from dotenv import load_dotenv
load_dotenv()

import os
os.environ["LLAMA_CLOUD_API_KEY"]=os.getenv("LLAMA_CLOUD_API_KEY")

# sync

# from app.classes import PDFConverter
class ResumeProcessor:
    def __init__(self):
        self.parser = LlamaParse(  # can also be set in your env as LLAMA_CLOUD_API_KEY       # if multiple files passed, split in `num_workers` API calls
            verbose=True,
            language="en",    
            # parse_mode="parse_page_without_llm"   # optionally define a language, default=en
        )

    async def process_resume(self, file_path: str=None):
        """
        Asynchronously process a resume PDF and return Markdown.
        """
        if not file_path:
            file_path= "./app/Resume.pdf"
        result = self.parser.parse(file_path)
        
        markdown = result.get_markdown()
          # show first 300 chars
        return markdown