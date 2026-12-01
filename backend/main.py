import random
from datetime import datetime, timedelta
from typing import List, Optional

from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from jose import jwt, JWTError
from passlib.context import CryptContext
from pydantic import BaseModel, Field
from sqlalchemy import Column, Integer, String, Text, ForeignKey, DateTime, JSON
from sqlalchemy.ext.asyncio import create_async_engine, async_sessionmaker, AsyncSession
from sqlalchemy.future import select
from sqlalchemy.orm import DeclarativeBase, relationship

# ==========================================
# 1. НАСТРОЙКА БД И БЕЗОПАСНОСТИ
# ==========================================

DATABASE_URL = "sqlite+aiosqlite:///./tarot.db"
SECRET_KEY = "super-secret-tarot-space-key"
ALGORITHM = "HS256"

engine = create_async_engine(DATABASE_URL, echo=False)
AsyncSessionLocal = async_sessionmaker(engine, expire_on_commit=False, class_=AsyncSession)

class Base(DeclarativeBase):
    pass

async def get_db():
    async with AsyncSessionLocal() as session:
        yield session

pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
security = HTTPBearer()

def hash_password(password: str) -> str:
    return pwd_context.hash(password)

def verify_password(plain_password: str, hashed_password: str) -> bool:
    return pwd_context.verify(plain_password, hashed_password)

def create_access_token(data: dict):
    to_encode = data.copy()
    expire = datetime.utcnow() + timedelta(days=7)
    to_encode.update({"exp": expire})
    return jwt.encode(to_encode, SECRET_KEY, algorithm=ALGORITHM)


# ==========================================
# 2. МОДЕЛИ ТАБЛИЦ (SQLALCHEMY)
# ==========================================

class User(Base):
    __tablename__ = "users"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    login = Column(String(50), unique=True, index=True, nullable=False)
    hashed_password = Column(String(255), nullable=False)

    readings = relationship("ReadingHistory", back_populates="user")

class Card(Base):
    __tablename__ = "cards"
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), unique=True, index=True, nullable=False)
    image_url = Column(String(255), nullable=False)
    description = Column(Text, nullable=False)
    base_upright = Column(Text, nullable=False)
    base_reversed = Column(Text, nullable=False)

    interpretations = relationship("CardInterpretation", back_populates="card")

class CardInterpretation(Base):
    __tablename__ = "card_interpretations"
    id = Column(Integer, primary_key=True, index=True)
    card_id = Column(Integer, ForeignKey("cards.id"), nullable=False)
    topic = Column(String(50), nullable=False)
    upright_text = Column(Text, nullable=False)
    reversed_text = Column(Text, nullable=False)

    card = relationship("Card", back_populates="interpretations")

class ReadingHistory(Base):
    __tablename__ = "reading_history"
    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    spread_type = Column(String(50), nullable=False)
    topic = Column(String(50), nullable=False)
    question = Column(Text, nullable=True)
    cards_result = Column(JSON, nullable=False)
    summary = Column(Text, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    user = relationship("User", back_populates="readings")


# ==========================================
# 3. СХЕМЫ ВАЛИДАЦИИ (PYDANTIC)
# ==========================================

class UserCreate(BaseModel):
    name: str = Field(..., min_length=2)
    login: str = Field(..., min_length=3)
    password: str = Field(..., min_length=6)

class UserLogin(BaseModel):
    login: str
    password: str

class UserUpdate(BaseModel):
    name: Optional[str] = None
    login: Optional[str] = None

class UserResponse(BaseModel):
    id: int
    name: str
    login: str
    class Config:
        from_attributes = True

class ReadingRequest(BaseModel):
    spread_type: str  # "one_card", "three_cards", "relationships"
    topic: str        # "love", "work", "general"
    question: Optional[str] = ""

class DrawnCardResult(BaseModel):
    position_name: str
    card_id: int
    name: str
    image_url: str
    is_reversed: bool
    interpretation: str

class ReadingResponse(BaseModel):
    id: int
    spread_type: str
    topic: str
    question: Optional[str]
    cards_result: List[DrawnCardResult]
    summary: str
    created_at: datetime
    class Config:
        from_attributes = True


# ==========================================
# 4. ПРИЛОЖЕНИЕ FASTAPI И АВТОРИЗАЦИЯ
# ==========================================

app = FastAPI(title="Tarot Space API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
async def startup():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security), db: AsyncSession = Depends(get_db)):
    token = credentials.credentials
    credentials_exception = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Не удалось проверить учетные данные",
    )
    try:
        payload = jwt.decode(token, SECRET_KEY, algorithms=[ALGORITHM])
        login: str = payload.get("sub")
        if login is None:
            raise credentials_exception
    except JWTError:
        raise credentials_exception

    result = await db.execute(select(User).where(User.login == login))
    user = result.scalar_one_or_none()
    if user is None:
        raise credentials_exception
    return user


# ==========================================
# 5. ЭНДПОИНТЫ: ПРОФИЛЬ И ВХОД
# ==========================================

@app.post("/api/auth/register", response_model=UserResponse)
async def register(user_data: UserCreate, db: AsyncSession = Depends(get_db)):
    existing = await db.execute(select(User).where(User.login == user_data.login))
    if existing.scalar_one_or_none():
        raise HTTPException(status_code=400, detail="Этот логин уже занят")
    new_user = User(
        name=user_data.name,
        login=user_data.login,
        hashed_password=hash_password(user_data.password)
    )
    db.add(new_user)
    await db.commit()
    await db.refresh(new_user)
    return new_user

@app.post("/api/auth/login")
async def login(user_data: UserLogin, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(User).where(User.login == user_data.login))
    user = result.scalar_one_or_none()
    if not user or not verify_password(user_data.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Неверный логин или пароль")
    return {"access_token": create_access_token({"sub": user.login}), "token_type": "bearer"}

@app.get("/api/users/me", response_model=UserResponse)
async def get_profile(current_user: User = Depends(get_current_user)):
    return current_user

@app.put("/api/users/me", response_model=UserResponse)
async def update_profile(data: UserUpdate, current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    if data.name:
        current_user.name = data.name
    if data.login:
        current_user.login = data.login
    await db.commit()
    await db.refresh(current_user)
    return current_user


# ==========================================
# 6. ЭНДПОИНТЫ: СПРАВОЧНИК КАРТ
# ==========================================

@app.get("/api/cards")
async def get_cards(search: Optional[str] = None, db: AsyncSession = Depends(get_db)):
    query = select(Card)
    if search:
        query = query.where(Card.name.ilike(f"%{search}%"))
    result = await db.execute(query)
    return result.scalars().all()

@app.get("/api/cards/{card_id}")
async def get_card_detail(card_id: int, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Card).where(Card.id == card_id))
    card = result.scalar_one_or_none()
    if not card:
        raise HTTPException(status_code=404, detail="Карта не найдена")
    return card


# ==========================================
# 7. ЭНДПОИНТЫ: ГАДАНИЯ И ИСТОРИЯ
# ==========================================

SPREAD_POSITIONS = {
    "one_card": ["Карта дня"],
    "three_cards": ["Прошлое", "Настоящее", "Будущее"],
    "relationships": ["Ваши чувства", "Отношение партнера", "Перспективы отношений"]
}

@app.post("/api/readings", response_model=ReadingResponse)
async def create_reading(
    req: ReadingRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    if req.spread_type not in SPREAD_POSITIONS:
        raise HTTPException(status_code=400, detail="Неизвестный тип расклада")
    if req.topic not in ["love", "work", "general"]:
        raise HTTPException(status_code=400, detail="Неизвестная тематика")

    positions = SPREAD_POSITIONS[req.spread_type]
    cards_res = await db.execute(select(Card))
    all_cards = cards_res.scalars().all()
    if len(all_cards) < len(positions):
        raise HTTPException(status_code=500, detail="База карт пуста. Запустите python seed.py")

    drawn_cards = random.sample(all_cards, len(positions))
    cards_result = []
    reversed_count = 0

    for pos_name, card in zip(positions, drawn_cards):
        is_reversed = random.choice([True, False])
        if is_reversed:
            reversed_count += 1

        interp_res = await db.execute(
            select(CardInterpretation).where(
                CardInterpretation.card_id == card.id,
                CardInterpretation.topic == req.topic
            )
        )
        interp = interp_res.scalar_one_or_none()

        if interp:
            text = interp.reversed_text if is_reversed else interp.upright_text
        else:
            text = card.base_reversed if is_reversed else card.base_upright

        cards_result.append({
            "position_name": pos_name,
            "card_id": card.id,
            "name": card.name,
            "image_url": card.image_url,
            "is_reversed": is_reversed,
            "interpretation": text
        })

    # Анализ сочетания карт для общего итога
    suits = ["Жезлов", "Кубков", "Мечей", "Пентаклей"]
    major_cards = [c["name"] for c in cards_result if not any(s in c["name"] for s in suits)]

    suits_count = {
        "огненная энергия и активные действия (Жезлы)": sum(1 for c in cards_result if "Жезлов" in c["name"]),
        "эмоции, чувства и интуиция (Кубки)": sum(1 for c in cards_result if "Кубков" in c["name"]),
        "интеллект, логика и важные решения (Мечи)": sum(1 for c in cards_result if "Мечей" in c["name"]),
        "финансы, стабильность и практичность (Пентакли)": sum(1 for c in cards_result if "Пентаклей" in c["name"]),
    }
    dominant_suit = max(suits_count, key=suits_count.get)
    summary_parts = []

    if len(major_cards) >= 2:
        names = ", ".join(major_cards)
        summary_parts.append(f"В раскладе выпало несколько Старших Арканов ({names}) — это говорит о судьбоносном этапе.")
    elif len(major_cards) == 1:
        summary_parts.append(f"Ключевой тон раскладу задает Старший Аркан «{major_cards[0]}», определяя главный урок ситуации.")

    if len(cards_result) == 3 and suits_count[dominant_suit] >= 2:
        summary_parts.append(f"Сочетание карт указывает, что сейчас в ситуации доминируют {dominant_suit}.")

    if len(cards_result) == 3:
        first = cards_result[0]
        last = cards_result[-1]
        if first["is_reversed"] and not last["is_reversed"]:
            summary_parts.append(f"Динамика положительная: несмотря на сложности в начале («{first['name']}»), ситуация выровняется к финалу («{last['name']}»).")
        elif not first["is_reversed"] and last["is_reversed"]:
            summary_parts.append(f"Будьте внимательны: хорошее начало («{first['name']}») может столкнуться с препятствиями в перспективе («{last['name']}»).")
        elif reversed_count == 0:
            summary_parts.append("Все карты легли прямо — события развиваются гармонично и без скрытых преград.")
        elif reversed_count == 3:
            summary_parts.append("Все три карты перевернуты — сейчас лучше взять паузу и не форсировать события.")
    else:
        if reversed_count == 0:
            summary_parts.append("Энергия дня благоприятна для реализации задуманного.")
        else:
            summary_parts.append("День требует осторожности и внимания к деталям.")

    new_reading = ReadingHistory(
        user_id=current_user.id,
        spread_type=req.spread_type,
        topic=req.topic,
        question=req.question,
        cards_result=cards_result,
        summary=" ".join(summary_parts)
    )
    db.add(new_reading)
    await db.commit()
    await db.refresh(new_reading)
    return new_reading

@app.get("/api/readings/history", response_model=List[ReadingResponse])
async def get_history(current_user: User = Depends(get_current_user), db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(ReadingHistory)
        .where(ReadingHistory.user_id == current_user.id)
        .order_by(ReadingHistory.created_at.desc())
    )
    return result.scalars().all()
