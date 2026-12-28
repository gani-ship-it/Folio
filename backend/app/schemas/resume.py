import re
from typing import List, Literal, Optional
from pydantic import BaseModel, Field, field_validator

from app.core.config import settings

TemplateId = Literal["classic", "modern", "minimal", "professional", "technical"]

PHOTO_DATA_URL_RE = re.compile(
    r"^data:image/(jpeg|jpg|png|webp);base64,[A-Za-z0-9+/=]+$"
)
EMAIL_RE = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")


class ResumePhotoSchema(BaseModel):
    dataUrl: str = Field(..., max_length=settings.MAX_PHOTO_DATA_URL_LEN)
    fileName: str = Field(default="profile.jpg", max_length=255)
    mimeType: str = Field(default="image/jpeg", max_length=64)
    sizeBytes: int = Field(default=0, ge=0, le=3_000_000)
    updatedAt: str = Field(default="", max_length=64)

    @field_validator("dataUrl")
    @classmethod
    def validate_data_url(cls, value: str) -> str:
        if not PHOTO_DATA_URL_RE.match(value):
            raise ValueError(
                "Photo must be a valid base64 JPG, PNG, or WebP data URL."
            )
        return value


class PersonalInfoSchema(BaseModel):
    fullName: str = Field(..., min_length=1, max_length=160)
    headline: str = Field(..., min_length=1, max_length=200)
    email: str = Field(..., min_length=3, max_length=200)
    phone: str = Field(default="", max_length=60)
    location: str = Field(default="", max_length=160)
    website: str = Field(default="", max_length=300)
    linkedin: str = Field(default="", max_length=300)
    photo: Optional[ResumePhotoSchema] = None

    @field_validator("fullName", "headline")
    @classmethod
    def non_blank_text(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("This field cannot be blank.")
        return cleaned

    @field_validator("email")
    @classmethod
    def validate_email(cls, value: str) -> str:
        cleaned = value.strip()
        if not EMAIL_RE.match(cleaned):
            raise ValueError("Enter a valid email address.")
        return cleaned


class ExperienceItemSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    role: str = Field(default="", max_length=160)
    company: str = Field(default="", max_length=160)
    location: str = Field(default="", max_length=120)
    period: str = Field(default="", max_length=100)
    bullets: List[str] = Field(default_factory=list, max_length=25)


class ProjectItemSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    name: str = Field(default="", max_length=160)
    stack: str = Field(default="", max_length=240)
    summary: str = Field(default="", max_length=1000)
    bullets: List[str] = Field(default_factory=list, max_length=20)


class EducationItemSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    degree: str = Field(default="", max_length=200)
    school: str = Field(default="", max_length=200)
    period: str = Field(default="", max_length=100)
    details: str = Field(default="", max_length=200)


class CompetencyGroupSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    label: str = Field(default="", max_length=120)
    items: str = Field(default="", max_length=600)


class CertificationItemSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    name: str = Field(default="", max_length=240)
    year: str = Field(default="", max_length=32)


class LanguageItemSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    name: str = Field(default="", max_length=100)
    proficiency: str = Field(default="", max_length=100)


class AdditionalInfoItemSchema(BaseModel):
    id: str = Field(default="", max_length=80)
    label: str = Field(default="", max_length=120)
    value: str = Field(default="", max_length=800)


class ResumePayloadSchema(BaseModel):
    id: str = Field(default="local-draft-primary", max_length=100)
    title: str = Field(default="Resume", max_length=200)
    selectedTemplateId: TemplateId = "modern"
    personal: PersonalInfoSchema
    summary: str = Field(default="", max_length=3000)
    education: List[EducationItemSchema] = Field(default_factory=list, max_length=20)
    experience: List[ExperienceItemSchema] = Field(default_factory=list, max_length=25)
    projects: List[ProjectItemSchema] = Field(default_factory=list, max_length=20)
    skills: List[str] = Field(default_factory=list, max_length=80)
    competencyGroups: List[CompetencyGroupSchema] = Field(default_factory=list, max_length=20)
    certifications: List[CertificationItemSchema] = Field(default_factory=list, max_length=25)
    languages: List[LanguageItemSchema] = Field(default_factory=list, max_length=20)
    additionalInfo: List[AdditionalInfoItemSchema] = Field(default_factory=list, max_length=20)
    updatedAt: str = Field(default="", max_length=64)
