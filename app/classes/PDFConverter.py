import asyncio

class PDFConverter:
    def __init__(self):
        try:
            from docling.document_converter import DocumentConverter
            self.converter = DocumentConverter()
        except ImportError:
            raise RuntimeError(
                "Docling is not installed. Install it with `pip install docling` to use PDFConverter."
            )

    async def convert_to_markdown(self, file_path: str) -> str:
        """
        Asynchronously convert PDF to Markdown.
        Runs the blocking converter in a separate thread.
        """
        loop = asyncio.get_running_loop()
        result = await loop.run_in_executor(None, self.converter.convert, file_path)
        document = result.document
        return document.export_to_markdown()
