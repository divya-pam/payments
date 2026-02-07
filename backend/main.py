import stripe
import os
from fastapi import FastAPI, Depends, HTTPException, Request, Header
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from sqlmodel import Session, select
from datetime import datetime
from typing import List, Optional

from database import init_db, get_session, engine
from models import Student, FeeAccount, Payment, PaymentStatus, FeeCategory
from config import settings
from receipt_gen import generate_receipt_pdf

if settings.STRIPE_SECRET_KEY:
    stripe.api_key = settings.STRIPE_SECRET_KEY

app = FastAPI(title="Student Fee Management API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.FRONTEND_URL],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

# --- Admin & Seeds ---
@app.post("/api/admin/seed")
async def seed_data(db: Session = Depends(get_session)):
    # Check if data already exists
    if db.exec(select(Student)).first():
        return {"message": "Data already seeded"}
    
    student = Student(
        name="Divya", 
        email="divya@example.com", 
        roll_number="2026-CS-001", 
        college_id="COL-101"
    )
    db.add(student)
    db.commit()
    db.refresh(student)
    
    accounts = [
        FeeAccount(
            student_id=student.id, 
            college_id="COL-101", 
            fee_category=FeeCategory.TUITION, 
            total_fee=5000.0, 
            remaining_balance=5000.0
        ),
        FeeAccount(
            student_id=student.id, 
            college_id="COL-101", 
            fee_category=FeeCategory.HOSTEL, 
            total_fee=2000.0, 
            remaining_balance=2000.0
        ),
    ]
    db.add_all(accounts)
    db.commit()
    return {"message": "Sample data seeded"}

@app.get("/api/admin/accounts", response_model=List[FeeAccount])
async def get_accounts(
    college: Optional[str] = None, 
    category: Optional[FeeCategory] = None,
    db: Session = Depends(get_session)
):
    statement = select(FeeAccount)
    if college:
        statement = statement.where(FeeAccount.college_id == college)
    if category:
        statement = statement.where(FeeAccount.fee_category == category)
    
    # Eager load student to avoid N+1 issues
    results = db.exec(statement).all()
    # Simply accessing student triggers the load for serialisation
    return results

# --- Payments ---

@app.post("/api/payments/create-checkout-session")
async def create_checkout_session(payment_data: dict, db: Session = Depends(get_session)):
    if not settings.STRIPE_SECRET_KEY:
        raise HTTPException(status_code=400, detail="Stripe API key is not configured.")
    
    account_id = payment_data.get("fee_account_id")
    amount = payment_data.get("amount")
    
    fee_account = db.get(FeeAccount, account_id)
    if not fee_account:
        raise HTTPException(status_code=404, detail="Fee account not found")
    
    if amount <= 0 or amount > fee_account.remaining_balance:
        raise HTTPException(status_code=400, detail="Invalid payment amount")

    try:
        db_payment = Payment(
            fee_account_id=account_id,
            amount=amount,
            status=PaymentStatus.PENDING
        )
        db.add(db_payment)
        db.commit()
        db.refresh(db_payment)

        checkout_session = stripe.checkout.Session.create(
            payment_method_types=['card'],
            line_items=[{
                'price_data': {
                    'currency': 'usd',
                    'product_data': {'name': f"{fee_account.fee_category} - {fee_account.student.name}"},
                    'unit_amount': int(amount * 100),
                },
                'quantity': 1,
            }],
            mode='payment',
            success_url=f"{settings.FRONTEND_URL}/success?session_id={{CHECKOUT_SESSION_ID}}&payment_id={db_payment.id}",
            cancel_url=f"{settings.FRONTEND_URL}/cancel",
            metadata={"payment_id": db_payment.id}
        )

        db_payment.stripe_session_id = checkout_session.id
        db.add(db_payment)
        db.commit()

        return {"url": checkout_session.url}
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.post("/api/payments/webhook")
async def stripe_webhook(request: Request, stripe_signature: str = Header(None)):
    payload = await request.body()
    try:
        event = stripe.Webhook.construct_event(payload, stripe_signature, settings.STRIPE_WEBHOOK_SECRET)
    except Exception as e:
        raise HTTPException(status_code=400, detail=str(e))

    if event['type'] == 'checkout.session.completed':
        session = event['data']['object']
        payment_id = session.get('metadata', {}).get('payment_id')
        
        if payment_id:
            with Session(engine) as db:
                db_payment = db.get(Payment, int(payment_id))
                if db_payment and db_payment.status != PaymentStatus.SUCCESS:
                    db_payment.status = PaymentStatus.SUCCESS
                    db_payment.stripe_transaction_id = session.get('payment_intent')
                    db_payment.updated_at = datetime.utcnow()
                    
                    # Update Balance
                    fee_account = db.get(FeeAccount, db_payment.fee_account_id)
                    fee_account.amount_paid += db_payment.amount
                    fee_account.remaining_balance -= db_payment.amount
                    
                    db.add(db_payment)
                    db.add(fee_account)
                    db.commit()
                    db.refresh(db_payment)
                    db.refresh(fee_account)
                    
                    # Generate Receipt
                    student = db.get(Student, fee_account.student_id)
                    generate_receipt_pdf(db_payment, student, fee_account)

    return {"status": "success"}

@app.get("/api/payments/receipt/{payment_id}/download")
async def download_receipt(payment_id: int, db: Session = Depends(get_session)):
    payment = db.get(Payment, payment_id)
    if not payment or payment.status != PaymentStatus.SUCCESS:
        raise HTTPException(status_code=404, detail="Receipt not found")
    
    # Generate on the fly if file missing (or look for existing)
    receipts_dir = "receipts"
    # Find file starting with receipt_{payment_id}_
    files = [f for f in os.listdir(receipts_dir) if f.startswith(f"receipt_{payment_id}_")] if os.path.exists(receipts_dir) else []
    if not files:
        fee_account = db.get(FeeAccount, payment.fee_account_id)
        student = db.get(Student, fee_account.student_id)
        filepath = generate_receipt_pdf(payment, student, fee_account)
    else:
        filepath = os.path.join(receipts_dir, files[0])
        
    return FileResponse(filepath, media_type='application/pdf', filename=os.path.basename(filepath))
