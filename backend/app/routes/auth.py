import json
import re
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user import User
from app.schemas.auth import (
    UserRegister,
    UserLogin,
    UserProfileUpdate,
    UserPreferencesUpdate,
    UserPasswordUpdate,
    DeleteAccountRequest,
    UserResponse,
    AuthResponse,
)
from app.services.auth_service import hash_password, verify_password, create_access_token, get_current_user

router = APIRouter(prefix="/auth", tags=["Authentication"])

@router.post("/register", response_model=AuthResponse, status_code=status.HTTP_201_CREATED)
def register(user_data: UserRegister, db: Session = Depends(get_db)):
    clean_username = user_data.username.strip()
    clean_email = user_data.email.strip().lower()

    # Check if username exists (case-insensitive)
    if db.query(User).filter(func.lower(User.username) == clean_username.lower()).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Username sudah digunakan, silakan pilih username lain"
        )
    # Check if email exists (case-insensitive)
    if db.query(User).filter(func.lower(User.email) == clean_email).first():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Email sudah terdaftar"
        )

    new_user = User(
        username=clean_username,
        email=clean_email,
        hashed_password=hash_password(user_data.password.strip()),
        display_name=(user_data.display_name or clean_username).strip(),
        image_path=(user_data.image_path or "/avatars/characters/char-felix.svg").strip(),
    )
    db.add(new_user)
    db.commit()
    db.refresh(new_user)

    token = create_access_token({"sub": str(new_user.id), "username": new_user.username})
    return AuthResponse(
        access_token=token,
        token_type="bearer",
        expires_in=86400,
        user=UserResponse.model_validate(new_user)
    )

@router.post("/login", response_model=AuthResponse)
def login(login_data: UserLogin, db: Session = Depends(get_db)):
    clean_identifier = login_data.username.strip().lower()
    clean_password = login_data.password.strip()

    # Find user by username or email (case-insensitive)
    user = db.query(User).filter(
        (func.lower(User.username) == clean_identifier) | (func.lower(User.email) == clean_identifier)
    ).first()

    if not user or not verify_password(clean_password, user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Username atau password salah"
        )

    token = create_access_token({"sub": str(user.id), "username": user.username})
    return AuthResponse(
        access_token=token,
        token_type="bearer",
        expires_in=86400,
        user=UserResponse.model_validate(user)
    )

@router.post("/logout")
def logout(current_user: User = Depends(get_current_user)):
    return {"message": "Berhasil logout", "success": True}

@router.get("/me", response_model=UserResponse)
def get_me(current_user: User = Depends(get_current_user)):
    return UserResponse.model_validate(current_user)

@router.put("/profile", response_model=UserResponse)
@router.put("/me", response_model=UserResponse)
def update_profile(
    profile_data: UserProfileUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Update display name
    if profile_data.display_name is not None:
        clean_name = profile_data.display_name.strip()
        if not clean_name:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Nama tidak boleh kosong"
            )
        current_user.display_name = clean_name

    # Update email
    if profile_data.email is not None:
        clean_email = profile_data.email.strip().lower()
        if not clean_email:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email tidak boleh kosong"
            )
        # Check if email is already used by someone else
        existing_user = db.query(User).filter(
            func.lower(User.email) == clean_email,
            User.id != current_user.id
        ).first()
        if existing_user:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email sudah digunakan oleh akun lain"
            )
        current_user.email = clean_email

    # Update avatar image_path
    if profile_data.image_path is not None:
        clean_image = profile_data.image_path.strip()
        if clean_image:
            current_user.image_path = clean_image

    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.get("/preferences")
def get_preferences(current_user: User = Depends(get_current_user)):
    return current_user.preferences


@router.put("/preferences", response_model=UserResponse)
def update_preferences(
    prefs_data: UserPreferencesUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    merged = current_user.preferences
    updates = prefs_data.model_dump(exclude_none=True)

    if "reminder_time" in updates:
        time_val = str(updates["reminder_time"]).strip()
        if not re.match(r"^(?:[01]\d|2[0-3]):[0-5]\d$", time_val):
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Format jam pengingat tidak valid (gunakan HH:MM)"
            )
        updates["reminder_time"] = time_val

    merged.update(updates)
    current_user.preferences_json = json.dumps(merged)
    db.commit()
    db.refresh(current_user)
    return UserResponse.model_validate(current_user)


@router.put("/password")
def change_password(
    pwd_data: UserPasswordUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    current_pw = pwd_data.current_password.strip()
    new_pw = pwd_data.new_password.strip()

    if not verify_password(current_pw, current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kata sandi saat ini tidak sesuai"
        )
    if len(new_pw) < 6:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kata sandi baru minimal 6 karakter"
        )
    if current_pw == new_pw:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Kata sandi baru harus berbeda dari kata sandi saat ini"
        )

    current_user.hashed_password = hash_password(new_pw)
    db.commit()
    return {"message": "Kata sandi berhasil diperbarui", "success": True}


@router.delete("/account")
@router.post("/account/delete")
def delete_account(
    payload: DeleteAccountRequest,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if not verify_password(payload.password.strip(), current_user.hashed_password):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Konfirmasi kata sandi tidak sesuai"
        )

    db.delete(current_user)
    db.commit()
    return {"message": "Akun berhasil dihapus secara permanen", "success": True}
