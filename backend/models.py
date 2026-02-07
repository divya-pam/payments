from sqlmodel import SQLModel, Field, Relationship
from typing import Optional, List
from datetime import datetime
from enum import Enum

class FeeCategory(str, Enum):
    TUITION = "Tuition Fee"
    HOSTEL = "Hostel Fee"
    BUS = "Bus Fee"
    CRT = "CRT"
    NBA = "Nba"

class PaymentStatus(str, Enum):
    PENDING = "PENDING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"

class Student(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    name: str
    email: str
    roll_number: str
    college_id: str
    fee_accounts: List["FeeAccount"] = Relationship(back_populates="student")

class FeeAccount(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    student_id: int = Field(foreign_key="student.id")
    college_id: str
    fee_category: FeeCategory
    total_fee: float
    amount_paid: float = Field(default=0.0)
    remaining_balance: float
    student: Student = Relationship(back_populates="fee_accounts")
    payments: List["Payment"] = Relationship(back_populates="fee_account")

class Payment(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    fee_account_id: int = Field(foreign_key="feeaccount.id")
    amount: float
    status: PaymentStatus = Field(default=PaymentStatus.PENDING)
    stripe_session_id: Optional[str] = None
    stripe_transaction_id: Optional[str] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    fee_account: FeeAccount = Relationship(back_populates="payments")
