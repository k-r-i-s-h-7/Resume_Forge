from langchain.tools import tool
from pathlib import Path
# import asyncio
import httpx


@tool
async def generate_latex_resume(code: str, output_dir: str = "Output") -> str:
    """
    Convert the LaTeX code into a PDF resume asynchronously using LaTeX Online API.
    
    Args:
        code (str): LaTeX code as a string.
        output_dir (str): Directory where .pdf file will be saved.
        
    Returns:
        str: Success or error message.
    """

    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    pdf_file = output_path / "resume.pdf"

    url = "https://latexonline.cc/compile"

    try:
        async with httpx.AsyncClient(timeout=60.0) as client:
            response = await client.post(
                url,
                data={"text": code},
                headers={"Content-Type": "application/x-www-form-urlencoded"}
            )

        if response.status_code == 200:
            pdf_file.write_bytes(response.content)
            return f"Resume generated successfully: {pdf_file.resolve()}"
        else:
            return f"LaTeX Online API failed with status {response.status_code}: {response.text}"

    except httpx.RequestError as e:
        return f"Network error: {e}"
    except Exception as e:
        return f"Unexpected error: {e}"


# @tool
# def canvas_tool():
#     pass

# def draw_tool():
#     pass