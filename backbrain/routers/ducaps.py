from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from database import supabase

router = APIRouter()

QA_PAIRS_TEMPLATE = [
    {"question": "¿Cuál es el nombre de la empresa?", "answer": ""},
    {"question": "¿Qué productos o servicios ofrece la empresa?", "answer": ""},
    {"question": "¿Cuál es la propuesta de valor principal?", "answer": ""},
    {"question": "¿Quién es el público objetivo?", "answer": ""},
    {"question": "¿Cuáles son los principales beneficios del producto/servicio?", "answer": ""},
    {"question": "¿Cuál es el precio o rango de precios?", "answer": ""},
    {"question": "¿Cuáles son las objeciones más comunes y cómo se responden?", "answer": ""},
    {"question": "¿Qué diferencia a esta empresa de la competencia?", "answer": ""},
    {"question": "¿Cuál es el proceso de compra o contratación?", "answer": ""},
    {"question": "¿Qué garantías o políticas de devolución existen?", "answer": ""},
    {"question": "¿Cuáles son los métodos de pago aceptados?", "answer": ""},
    {"question": "¿Cómo puede el cliente contactar a la empresa?", "answer": ""},
]


class DucapCreate(BaseModel):
    company_name: str
    product_name: str
    knowledge_base_name: str
    qa_pairs: list[dict]


class DucapUpdate(BaseModel):
    company_name: Optional[str] = None
    product_name: Optional[str] = None
    knowledge_base_name: Optional[str] = None
    status: Optional[str] = None
    qa_pairs: Optional[list[dict]] = None


@router.get("/template")
def get_template():
    """Returns the predefined QA pairs template for creating a new DUCAP."""
    return {"qa_pairs": QA_PAIRS_TEMPLATE}


@router.get("/")
def list_ducaps():
    res = supabase.table("ducap").select("*").order("created_at", desc=True).execute()
    return res.data


@router.get("/active")
def get_active_ducap():
    res = supabase.table("ducap").select("*, tone_config(*)").eq("is_active", True).execute()
    if not res.data:
        return None
    return res.data[0]


@router.get("/{ducap_id}")
def get_ducap(ducap_id: str):
    res = supabase.table("ducap").select("*, tone_config(*)").eq("id", ducap_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="DUCAP not found")
    return res.data[0]


@router.post("/")
def create_ducap(body: DucapCreate):
    res = supabase.table("ducap").insert({
        "company_name": body.company_name,
        "product_name": body.product_name,
        "knowledge_base_name": body.knowledge_base_name,
        "qa_pairs": body.qa_pairs,
        "status": "in_review",
        "is_active": False,
    }).execute()

    if not res.data:
        raise HTTPException(status_code=500, detail="Failed to create DUCAP")

    ducap_id = res.data[0]["id"]

    # Auto-create a default tone config for this DUCAP
    supabase.table("tone_config").insert({
        "ducap_id": ducap_id,
        "formality": "neutral",
        "personality": "professional",
        "language": "es",
        "extra_instructions": "",
    }).execute()

    return res.data[0]


@router.patch("/{ducap_id}")
def update_ducap(ducap_id: str, body: DucapUpdate):
    updates = body.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    res = supabase.table("ducap").update(updates).eq("id", ducap_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="DUCAP not found")
    return res.data[0]


@router.post("/{ducap_id}/activate")
def activate_ducap(ducap_id: str):
    # Check exists
    check = supabase.table("ducap").select("id").eq("id", ducap_id).execute()
    if not check.data:
        raise HTTPException(status_code=404, detail="DUCAP not found")

    res = supabase.table("ducap").update({
        "is_active": True,
        "status": "active"
    }).eq("id", ducap_id).execute()

    return {"message": "DUCAP activated", "ducap": res.data[0]}


@router.delete("/{ducap_id}")
def delete_ducap(ducap_id: str):
    res = supabase.table("ducap").delete().eq("id", ducap_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="DUCAP not found")
    return {"message": "DUCAP deleted"}
