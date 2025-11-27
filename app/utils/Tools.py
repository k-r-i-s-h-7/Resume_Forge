# app/utils/Tools.py
import io, os, tempfile, subprocess, base64, uuid
from langchain.tools import tool
from supabase import create_client
from app.config import config  # your supabase URL + key from env or config
from app.database import store_resume
@tool 
async def generate_latex_resume(latex_code: str) -> str:
    """
    Generate a LaTeX resume PDF fully in memory, upload it to Supabase Storage,
    and return its public URL.
    """
    try:
        with tempfile.TemporaryDirectory() as tmpdir:
            tex_path = os.path.join(tmpdir, "resume.tex")
            pdf_path = os.path.join(tmpdir, "resume.pdf")

            # Write the LaTeX source
            with open(tex_path, "w", encoding="utf-8") as f:
                f.write(latex_code)

            # Compile with pdflatex quietly
            proc = subprocess.run(
                ["pdflatex", "-interaction=nonstopmode", tex_path],
                cwd=tmpdir,
                stdout=subprocess.PIPE,
                stderr=subprocess.PIPE,
                check=False
            )

            if proc.returncode != 0:
                print("LaTeX compilation failed!")
                print(proc.stdout.decode())
                print(proc.stderr.decode())

            # Read compiled PDF bytes
            with open(pdf_path, "rb") as pdf_file:
                pdf_bytes = pdf_file.read()

        public_url = await store_resume(pdf_bytes=pdf_bytes)

        # ✅ Return public link
        return public_url
    except Exception as e:
        print(f"Error: {e}")
