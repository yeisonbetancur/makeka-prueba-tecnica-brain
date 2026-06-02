from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from database import supabase

router = APIRouter()


class ToneUpdate(BaseModel):
    formality: Optional[str] = None
    personality: Optional[str] = None
    language: Optional[str] = None
    extra_instructions: Optional[str] = None


@router.get("/{ducap_id}")
def get_tone(ducap_id: str):
    res = supabase.table("tone_config").select("*").eq("ducap_id", ducap_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Tone config not found")
    return res.data[0]


@router.patch("/{ducap_id}")
def update_tone(ducap_id: str, body: ToneUpdate):
    updates = body.model_dump(exclude_none=True)
    if not updates:
        raise HTTPException(status_code=400, detail="No fields to update")

    res = supabase.table("tone_config").update(updates).eq("ducap_id", ducap_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Tone config not found")
    return res.data[0]
