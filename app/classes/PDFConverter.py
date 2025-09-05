import asyncio

class PDFConverter:
    def __init__(self):
        self.converter = None

    async def convert_to_markdown(self, file_path: str) -> str:
        if self.converter is None:
            from docling.document_converter import DocumentConverter
            self.converter = DocumentConverter()

        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(None, self.converter.convert, file_path)
        document = result.document
        return document.export_to_markdown()
