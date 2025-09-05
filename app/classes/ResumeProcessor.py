

from app.classes import PDFConverter
class ResumeProcessor:
    def __init__(self, pdf_converter: PDFConverter):
        self.pdf_converter = pdf_converter

    async def process_resume(self, file_path: str):
        """
        Asynchronously process a resume PDF and return Markdown.
        """
        markdown = await self.pdf_converter.convert_to_markdown(file_path)
          # show first 300 chars
        return markdown