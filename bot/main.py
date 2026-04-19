import os
import time
import hmac
import hashlib
import requests
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import List, Optional
from supabase import create_client, Client
from dotenv import load_dotenv
from apscheduler.schedulers.background import BackgroundScheduler

# Load Environment Variables
load_dotenv(dotenv_path='../.env')

SUPABASE_URL = os.getenv("VITE_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_ROLE_KEY")
WHATSAPP_TOKEN = os.getenv("META_WHATSAPP_TOKEN")
PHONE_NUMBER_ID = os.getenv("META_PHONE_NUMBER_ID")
RAZORPAY_KEY_ID = os.getenv("RAZORPAY_KEY_ID")
RAZORPAY_KEY_SECRET = os.getenv("RAZORPAY_KEY_SECRET")
RAZORPAY_WEBHOOK_SECRET = os.getenv("RAZORPAY_WEBHOOK_SECRET", "my_test_secret")

if not all([SUPABASE_URL, SUPABASE_KEY]):
    print("WARNING: Supabase credentials missing!")

supabase: Client = create_client(SUPABASE_URL or '', SUPABASE_KEY or '')

# ==========================================
# UTILITIES
# ==========================================

def send_whatsapp_message(to_number: str, message_text: str):
    """Send WhatsApp message. Mocks if keys are missing."""
    if not WHATSAPP_TOKEN or not PHONE_NUMBER_ID or WHATSAPP_TOKEN == "your_meta_token_here":
        print(f"✅ [MOCK WHATSAPP] To: {to_number} | Message: {message_text}")
        return True

    url = f"https://graph.facebook.com/v17.0/{PHONE_NUMBER_ID}/messages"
    headers = {
        "Authorization": f"Bearer {WHATSAPP_TOKEN}",
        "Content-Type": "application/json"
    }
    payload = {
        "messaging_product": "whatsapp",
        "to": to_number,
        "type": "text",
        "text": {"body": message_text}
    }
    try:
        response = requests.post(url, headers=headers, json=payload)
        response.raise_for_status()
        print(f"📱 Sent real WhatsApp message to {to_number}")
        return True
    except Exception as e:
        print(f"❌ Failed to send real WhatsApp message to {to_number}: {e}")
        return False

# ==========================================
# CRON JOBS (Background Tasks)
# ==========================================

def job_absence_alerts():
    """Daily cron to notify parents of absent students"""
    print("[CRON] Running Absence Alerts...")
    try:
        # Fetch today's absences
        today = time.strftime("%Y-%m-%d")
        response = supabase.table('attendance').select('*, students(first_name, parent_phone, parent_name)').eq('attendance_date', today).eq('status', 'absent').execute()
        
        for record in response.data:
            student = record.get('students', {})
            if student and student.get('parent_phone'):
                msg = f"Hello {student['parent_name']}, this is an automated alert from Learnalaya. {student['first_name']} was marked ABSENT today. Please contact the teacher if you have any questions."
                send_whatsapp_message(student['parent_phone'], msg)
                
    except Exception as e:
        print(f"Error in absence alerts: {e}")

def job_generate_monthly_fees():
    """Monthly cron to automatically generate invoices based on student monthly_fee"""
    print("[CRON] Running Monthly Fee Generator...")
    try:
        # Fetch all active students with a fee greater than 0
        response = supabase.table('students').select('id, monthly_fee, parent_phone').eq('is_active', True).execute()
        
        today_date = time.strftime("%Y-%m-01") # First of the month
        due_date = time.strftime("%Y-%m-07") # Due on the 7th
        
        for student in response.data:
            fee_amount = student.get('monthly_fee', 0)
            if fee_amount > 0:
                # Insert unpaid fee
                fee_data = {
                    "student_id": student['id'],
                    "amount": fee_amount,
                    "fee_type": "tuition",
                    "due_date": due_date,
                    "status": "unpaid",
                    "description": f"Tuition Fee for {time.strftime('%B %Y')}"
                }
                supabase.table('fees').insert(fee_data).execute()
                
                # Send WhatsApp Notification
                if student.get('parent_phone'):
                    msg = f"Hello! This is a reminder from Learnalaya. The tuition fee of ₹{fee_amount} for {time.strftime('%B %Y')} has been generated and is due on {due_date}. You can pay this via the Dashboard."
                    send_whatsapp_message(student['parent_phone'], msg)
                    
        print("[CRON] Monthly fees generated successfully.")
    except Exception as e:
        print(f"Error generating monthly fees: {e}")

class FeeLinkRequest(BaseModel):
    fee_id: str

@app.post("/generate-fee-link")
async def generate_fee_link(req: FeeLinkRequest, background_tasks: BackgroundTasks):
    """Endpoint for Management to generate a Razorpay payment link for an invoice"""
    
    # 1. Fetch the fee record
    res = supabase.table("fees").select("*, students(first_name, parent_phone, parent_name)").eq("id", req.fee_id).execute()
    if not res.data:
        raise HTTPException(status_code=404, detail="Fee record not found")
        
    fee = res.data[0]
    amount = float(fee['amount'])
    student = fee.get('students', {})
    
    if fee['status'] == 'paid':
        raise HTTPException(status_code=400, detail="Fee is already paid")
        
    # 2. Mock Razorpay Link Generation (Since keys are missing)
    # In production, we would use: client.payment_link.create({"amount": amount*100, "currency": "INR", ...})
    # For now, we mock a safe link
    mock_payment_id = f"plink_{secrets.token_hex(8)}"
    payment_link_url = f"https://rzp.io/i/{mock_payment_id}"
    
    # 3. Update Fee Record
    supabase.table("fees").update({
        "razorpay_link": payment_link_url,
        "razorpay_payment_id": mock_payment_id
    }).eq("id", req.fee_id).execute()
    
    # 4. Send WhatsApp Notification
    if student and student.get('parent_phone'):
        msg = f"Hello {student.get('parent_name', 'Parent')},\n\nHere is the payment link for {student.get('first_name')}'s tuition fee of ₹{amount}.\n\n🔗 Pay Here: {payment_link_url}\n\nThank you!"
        # Send in background to not block the UI
        background_tasks.add_task(send_whatsapp_message, student['parent_phone'], msg)
        
    return {"status": "success", "payment_link": payment_link_url}

class HomeworkTriggerRequest(BaseModel):
    class_id: str
    title: str
    due_date: str

@app.post("/trigger-homework")
async def trigger_homework(req: HomeworkTriggerRequest, background_tasks: BackgroundTasks):
    """Notify all parents in a class when new homework is assigned"""
    print(f"Triggering homework alerts for class: {req.class_id}")
    
    # 1. Fetch class details
    class_res = supabase.table("classes").select("class_name").eq("id", req.class_id).execute()
    class_name = class_res.data[0]['class_name'] if class_res.data else "their class"
    
    # 2. Fetch all students enrolled in this class
    enroll_res = supabase.table("enrollments").select("student_id").eq("class_id", req.class_id).execute()
    student_ids = [e['student_id'] for e in enroll_res.data]
    
    if not student_ids:
        return {"status": "success", "message": "No students enrolled in this class."}
        
    # 3. Fetch parent phones
    students_res = supabase.table("students").select("first_name, parent_phone").in_("id", student_ids).execute()
    
    count = 0
    for student in students_res.data:
        if student.get('parent_phone'):
            msg = f"📚 *Learnalaya Update*\n\nHello! A new assignment *'{req.title}'* has been posted for {student['first_name']}'s {class_name} class.\n\n📅 Due Date: {req.due_date}\n\nPlease check the dashboard for details."
            background_tasks.add_task(send_whatsapp_message, student['parent_phone'], msg)
            count += 1
            
    return {"status": "success", "notified": count}

# ==========================================
# RAZORPAY WEBHOOK
# ==========================================

# ==========================================
# FASTAPI SETUP
# ==========================================

scheduler = BackgroundScheduler()

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    scheduler.add_job(job_absence_alerts, 'cron', hour=20, minute=0) # Run at 8:00 PM everyday
    scheduler.add_job(job_generate_monthly_fees, 'cron', day=1, hour=1, minute=0) # 1st of every month at 1:00 AM
    scheduler.start()
    print("🤖 Learnalaya FastAPI Bot started! Scheduler running.")
    yield
    # Shutdown
    scheduler.shutdown()
    print("🛑 Bot shutting down.")

app = FastAPI(title="Learnalaya Bot API", lifespan=lifespan)

# ==========================================
# API ENDPOINTS
# ==========================================

import random
import string
import secrets
from datetime import datetime, timedelta

class LoginRequest(BaseModel):
    phone_number: str

@app.post("/request-login")
async def request_login(req: LoginRequest):
    """Verifies phone exists, generates OTP, saves to DB, sends via WA."""
    phone = req.phone_number
    
    # 1. Check if phone exists in DB (Teacher or Parent)
    is_teacher = False
    is_parent = False
    
    # Check teachers
    teacher_res = supabase.table("teachers").select("id").eq("phone", phone).execute()
    if teacher_res.data:
        is_teacher = True
        
    # Check parents
    if not is_teacher:
        parent_res = supabase.table("students").select("id").eq("parent_phone", phone).execute()
        if parent_res.data:
            is_parent = True
            
    if not is_teacher and not is_parent:
        raise HTTPException(status_code=404, detail="Phone number not registered")
        
    # 2. Generate OTP
    otp_code = "".join([str(random.randint(0, 9)) for _ in range(6)])
    expires_at = (datetime.utcnow() + timedelta(minutes=5)).isoformat()
    
    # 3. Save to DB
    supabase.table("otp_requests").insert({
        "phone": phone,
        "otp_code": otp_code,
        "expires_at": expires_at
    }).execute()
    
    # 4. Send WhatsApp
    message = f"Your Learnalaya Login OTP is: *{otp_code}*\nValid for 5 minutes. Do not share this with anyone."
    success = send_whatsapp_message(phone, message)
    
    if not success:
        raise HTTPException(status_code=500, detail="Failed to send OTP message")
        
    return {"status": "success", "message": "OTP sent"}


class VerifyRequest(BaseModel):
    phone_number: str
    otp: str

@app.post("/verify-login")
async def verify_login(req: VerifyRequest):
    """Verifies OTP, provisions Supabase Auth user, returns secure password."""
    phone = req.phone_number
    
    # 1. Verify OTP
    res = supabase.table("otp_requests").select("*").eq("phone", phone).eq("otp_code", req.otp).order("created_at", desc=True).limit(1).execute()
    
    if not res.data:
        raise HTTPException(status_code=400, detail="Invalid OTP")
        
    otp_record = res.data[0]
    
    # Check expiration
    expires_at = datetime.fromisoformat(otp_record['expires_at'].replace("Z", "+00:00"))
    if datetime.utcnow() > expires_at.replace(tzinfo=None):
        raise HTTPException(status_code=400, detail="OTP expired")
        
    # 2. Determine Role
    role = "parent"
    teacher_res = supabase.table("teachers").select("id").eq("phone", phone).execute()
    if teacher_res.data:
        role = "teacher"
        
    # 3. Generate secure temporary password & dummy email
    dummy_email = f"{phone.replace('+', '')}@auth.learnalaya.com"
    secure_password = "".join(secrets.choice(string.ascii_letters + string.digits) for i in range(20))
    
    # 4. Upsert Supabase Auth User
    # We use admin auth API to create or update the user
    admin_auth = supabase.auth.admin
    user_id = None
    
    try:
        # Try to create user
        user_res = admin_auth.create_user({
            "email": dummy_email,
            "password": secure_password,
            "email_confirm": True
        })
        user_id = user_res.user.id
    except Exception as e:
        # User might already exist, try to update their password
        if "already registered" in str(e).lower() or "duplicate" in str(e).lower():
            # Find user
            # Since we can't easily find user by email via simple API, we might need a workaround.
            # Usually admin.list_users() is paginated.
            # Assuming we store it in profiles:
            pass # See below
            
    if not user_id:
        # Need to find the user to update password
        users_list = admin_auth.list_users() # Gets first 50
        for u in users_list:
            if u.email == dummy_email:
                user_id = u.id
                admin_auth.update_user_by_id(user_id, {"password": secure_password})
                break
                
    if not user_id:
        raise HTTPException(status_code=500, detail="Failed to provision user")
        
    # 5. Set user role
    # First check if role exists
    role_check = supabase.table("user_roles").select("*").eq("user_id", user_id).execute()
    if not role_check.data:
        supabase.table("user_roles").insert({"user_id": user_id, "role": role}).execute()
        
    # 6. Delete OTP
    supabase.table("otp_requests").delete().eq("id", otp_record["id"]).execute()
    
    # Return credentials to frontend so it can sign in
    return {
        "status": "success", 
        "email": dummy_email, 
        "temporary_password": secure_password,
        "role": role
    }


class BroadcastRequest(BaseModel):
    targets: List[str] # e.g. ["parents", "teachers", "students"]
    message: str

@app.post("/broadcast")
async def send_broadcast(req: BroadcastRequest, background_tasks: BackgroundTasks):
    """Endpoint for Management to broadcast announcements"""
    
    def process_broadcast():
        recipients = set() # Use set to avoid duplicates
        
        if "parents" in req.targets:
            res = supabase.table("students").select("parent_phone").not_is_null("parent_phone").execute()
            for r in res.data:
                recipients.add(r['parent_phone'])
                
        if "teachers" in req.targets:
            res = supabase.table("teachers").select("phone").not_is_null("phone").execute()
            for r in res.data:
                recipients.add(r['phone'])
                
        if "students" in req.targets:
            res = supabase.table("students").select("student_phone").not_is_null("student_phone").execute()
            for r in res.data:
                recipients.add(r['student_phone'])

        print(f"[BROADCAST] Sending to {len(recipients)} recipients...")
        for phone in recipients:
            send_whatsapp_message(phone, req.message)
            
    background_tasks.add_task(process_broadcast)
    return {"status": "queued", "message": f"Broadcast queued for {req.targets}"}


class TriggerAbsenceRequest(BaseModel):
    student_ids: List[str]

@app.post("/trigger-absence")
async def trigger_absence(req: TriggerAbsenceRequest, background_tasks: BackgroundTasks):
    """Triggered directly by the React frontend when attendance is saved with 'absent' status."""
    def process_absences():
        if not req.student_ids:
            return
            
        print(f"[INSTANT ALERT] Processing instant absence alerts for {len(req.student_ids)} students...")
        # Fetch parent phone numbers for these students
        res = supabase.table("students").select("first_name, parent_name, parent_phone").in_("id", req.student_ids).execute()
        
        for student in res.data:
            if student.get('parent_phone'):
                msg = f"Hello {student['parent_name']}, this is an instant alert from Learnalaya. Your child {student['first_name']} was just marked ABSENT. Please contact the teacher if you have any questions."
                send_whatsapp_message(student['parent_phone'], msg)
                
    background_tasks.add_task(process_absences)
    return {"status": "queued", "message": f"Absence alerts queued for {len(req.student_ids)} students"}


@app.post("/webhook/razorpay")
async def razorpay_webhook(request: Request):
    """Handles real-time payment success pings from Razorpay"""
    body = await request.body()
    signature = request.headers.get("X-Razorpay-Signature")

    if not signature:
        raise HTTPException(status_code=400, detail="Missing signature")

    # Verify Signature
    expected_signature = hmac.new(
        bytes(RAZORPAY_WEBHOOK_SECRET, 'latin-1'),
        msg=body,
        digestmod=hashlib.sha256
    ).hexdigest()

    if not hmac.compare_digest(expected_signature, signature):
        raise HTTPException(status_code=400, detail="Invalid signature")

    payload = await request.json()
    
    # Process Payment Success
    if payload.get("event") == "payment.captured":
        payment_entity = payload['payload']['payment']['entity']
        payment_id = payment_entity['id']
        notes = payment_entity.get('notes', {})
        fee_id = notes.get('fee_id') # We inject fee_id when generating the link
        
        if fee_id:
            # Update Database
            supabase.table('fees').update({
                'status': 'paid',
                'razorpay_payment_id': payment_id,
                'paid_date': time.strftime("%Y-%m-%d")
            }).eq('id', fee_id).execute()
            
            # Optionally get student details and send WhatsApp receipt
            print(f"💰 Successfully marked Fee ID {fee_id} as Paid!")

    return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
