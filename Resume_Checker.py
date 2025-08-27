import asyncio
from docling.document_converter import DocumentConverter


class PDFConverter:
    def __init__(self, converter: DocumentConverter):
        self.converter = converter

    async def convert_to_markdown(self, file_path: str) -> str:
        """
        Asynchronously convert PDF to Markdown.
        Runs the blocking converter in a separate thread.
        """
        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(None, self.converter.convert, file_path)
        document = result.document
        return document.export_to_markdown()


class ResumeProcessor:
    def __init__(self, pdf_converter: PDFConverter):
        self.pdf_converter = pdf_converter

    async def process_resume(self, file_path: str):
        """
        Asynchronously process a resume PDF and return Markdown.
        """
        markdown = await self.pdf_converter.convert_to_markdown(file_path)
        print(f"\n✅ Extracted from {file_path}:\n", markdown[:300], "...")  # show first 300 chars
        return markdown
    

