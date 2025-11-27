from app.database import conn_manager
import uuid


async def store_resume(pdf_bytes):
    supabase = await conn_manager.get_client()
    file_name = f"resumes/{uuid.uuid4()}.pdf"
    await supabase.storage.from_("resumes").upload(file_name, pdf_bytes, {"content-type": "application/pdf"})

    # 3️⃣ Get public URL
    public_url = await supabase.storage.from_("resumes").get_public_url(file_name)
    return public_url