from langchain.tools import tool
import shutil
import subprocess
import asyncio
from pathlib import Path
@tool
async def generate_latex_resume(code: str, output_dir: str = "Output") -> str:
    """
    Convert the LaTeX code into a PDF resume asynchronously.
    
    This function wraps a synchronous subprocess call in a thread to keep
    the main event loop from blocking.
    
    Args:
        code (str): LaTeX code as a string.
        output_dir (str): Directory where .tex and .pdf files will be saved.
        
    Returns:
        str: Success or error message.
    """
    
    # Use shutil.which to find the absolute path of the pdflatex executable
    latex_path = shutil.which("pdflatex")
    
    output_path = Path(output_dir)
    output_path.mkdir(parents=True, exist_ok=True)

    tex_file = output_path / "resume.tex"

    try:
        # Write the LaTeX code to a .tex file
        with open(tex_file, "w", encoding="utf-8") as f:
            f.write(code)
    except Exception as e:
        return f"Failed to write .tex file: {e}" 
            
    # The key change: Run the synchronous subprocess.run() in a separate thread.
    # This prevents the main event loop from being blocked by the subprocess.
    try:
        def sync_call():
            """This is a synchronous function to be run in a separate thread."""
            return subprocess.run(
                [
                    "pdflatex",
                    "-interaction=nonstopmode",
                    "-output-directory", str(output_path),
                    str(tex_file)
                ],
                capture_output=True,
                text=True,
                check=True,
                timeout=60
            )

        # Run the blocking function in a thread and await its completion
        result = await asyncio.to_thread(sync_call)

    except subprocess.CalledProcessError as e:
        return f"LaTeX compilation failed with exit code {e.returncode}:\n{e.stderr}"
    except FileNotFoundError:
        return "Error: 'pdflatex' command not found. Please ensure LaTeX is installed."
    except subprocess.TimeoutExpired:
        return "LaTeX compilation timed out."
    except Exception as e:
        return f"An unexpected error occurred: {e}"

    # Check if PDF was created
    pdf_file = output_path / "resume.pdf"
    if pdf_file.exists():
        return f"Resume generated successfully: {pdf_file.resolve()}"
    else:
        return "PDF not created. Please check your LaTeX code and its dependencies."

