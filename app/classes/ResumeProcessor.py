
from llama_cloud_services import LlamaParse

from dotenv import load_dotenv
load_dotenv()
from io import BytesIO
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

    async def process_resume(self, file =None):
        """
        Asynchronously process a resume PDF and return Markdown.
        """
        
        result = await self.parser.aload_data(file,extra_info={"file_name": "resume.pdf"})
        
        all_text = "\n\n".join(doc.text_resource.text for doc in result)

        
        return all_text