import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url: str = os.environ.get("SUPABASE_URL")
key: str = os.environ.get("SUPABASE_SERVICE_KEY") or os.environ.get("SUPABASE_KEY")
supabase: Client = create_client(url, key)

def create_demo_users():
    # 1. Create Teacher
    print("Creating Demo Teacher...")
    try:
        res = supabase.auth.sign_up({
            "email": "teacher_demo@learnalaya.com",
            "password": "password123",
        })
        teacher_user_id = res.user.id
        
        supabase.table("user_roles").insert({"user_id": teacher_user_id, "role": "teacher"}).execute()
        
        # Check if teacher exists
        existing_t = supabase.table("teachers").select("id").eq("email", "teacher_demo@learnalaya.com").execute()
        if not existing_t.data:
            supabase.table("teachers").insert({
                "user_id": teacher_user_id,
                "first_name": "Demo",
                "last_name": "Teacher",
                "email": "teacher_demo@learnalaya.com",
                "teacher_phone": "9999999998",
                "subjects": ["Mathematics", "Physics"],
                "is_active": True
            }).execute()
        print("Teacher created!")
    except Exception as e:
        print(f"Teacher error: {e}")

    # 2. Create Parent
    print("Creating Demo Parent...")
    try:
        res = supabase.auth.sign_up({
            "email": "parent_demo@learnalaya.com",
            "password": "password123",
        })
        parent_user_id = res.user.id
        
        supabase.table("user_roles").insert({"user_id": parent_user_id, "role": "parent"}).execute()
        
        # Need a class for the student
        classes_res = supabase.table("classes").select("id").limit(1).execute()
        class_id = classes_res.data[0]['id'] if classes_res.data else None
        
        # Check if student exists
        existing_s = supabase.table("students").select("id").eq("parent_phone", "9999999997").execute()
        if not existing_s.data:
            student_res = supabase.table("students").insert({
                "first_name": "Demo",
                "last_name": "Student",
                "student_phone": "9999999996",
                "parent_name": "Demo Parent",
                "parent_phone": "9999999997",
                "parent_user_id": parent_user_id,
                "is_active": True,
                "monthly_fee": 1500
            }).execute()
            
            student_id = student_res.data[0]['id']
            
            if class_id:
                supabase.table("enrollments").insert({
                    "student_id": student_id,
                    "class_id": class_id
                }).execute()
                
                # Add fake fee
                supabase.table("fees").insert({
                    "student_id": student_id,
                    "amount": 1500,
                    "due_date": "2026-05-01",
                    "status": "unpaid",
                    "fee_type": "tuition"
                }).execute()
                
        else:
            # Just update parent_user_id
            supabase.table("students").update({"parent_user_id": parent_user_id}).eq("parent_phone", "9999999997").execute()
            
        print("Parent created!")
    except Exception as e:
        print(f"Parent error: {e}")

create_demo_users()
