import os
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from datetime import datetime

def generate_receipt_pdf(payment, student, fee_account):
    receipts_dir = "receipts"
    if not os.path.exists(receipts_dir):
        os.makedirs(receipts_dir)
        
    filename = f"receipt_{payment.id}_{datetime.now().strftime('%Y%m%d%H%M%S')}.pdf"
    filepath = os.path.join(receipts_dir, filename)
    
    c = canvas.Canvas(filepath, pagesize=letter)
    width, height = letter
    
    # Header
    c.setFont("Helvetica-Bold", 20)
    c.drawCentredString(width / 2.0, height - 50, "Fee Payment Receipt")
    
    c.setFont("Helvetica", 12)
    c.line(50, height - 70, width - 50, height - 70)
    
    # Details
    y = height - 100
    details = [
        ("Receipt ID:", f"RCPT-{payment.id}"),
        ("Date:", payment.updated_at.strftime("%Y-%m-%d %H:%M:%S")),
        ("Student Name:", student.name),
        ("College Name:", fee_account.college_name),
        ("Fee Category:", fee_account.fee_category),
        ("-------------------", "-------------------"),
        ("Amount Paid:", f"${payment.amount:.2f}"),
        ("Total Fee:", f"${fee_account.total_fee:.2f}"),
        ("Remaining Balance:", f"${fee_account.remaining_balance:.2f}"),
        ("-------------------", "-------------------"),
        ("Transaction ID:", payment.stripe_transaction_id or "N/A"),
    ]
    
    for label, value in details:
        c.drawString(100, y, label)
        c.drawString(250, y, value)
        y -= 25
        
    c.setFont("Helvetica-Oblique", 10)
    c.drawCentredString(width / 2.0, y - 50, "Thank you for your payment!")
    
    c.showPage()
    c.save()
    
    return filepath
