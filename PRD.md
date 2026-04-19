# Learnalaya Tuition Management System - Product Requirements Document (PRD)

## 1. Product Overview
**Learnalaya** is a comprehensive Tuition Management System designed to connect Management, Teachers, and Parents/Students seamlessly. The platform enables administrators to manage center operations, teachers to track student progress and attendance, and parents to receive real-time updates via an automated WhatsApp bot.

## 2. Technology Stack
### Frontend
* **Core**: React 18, TypeScript, Vite
* **Routing**: React Router v6
* **State Management & Data Fetching**: TanStack React Query (v5)
* **Styling & UI**: Tailwind CSS, `shadcn/ui` (Radix UI primitives), class-variance-authority, tailwind-merge
* **Charts & Analytics**: Recharts
* **Icons**: Lucide React
* **PWA**: Configured as a Progressive Web App (PWA) so parents/teachers can "Add to Home Screen" like a native app.

### Backend (Supabase)
* **Database**: PostgreSQL (Supabase managed)
* **Authentication**: Supabase Auth (Email/Password for Admin, WhatsApp OTP for Teachers/Parents)
* **Storage**: Supabase Storage Buckets (`homework-files`, `exam-papers`)
* **Security**: Row Level Security (RLS) policies for tenant isolation based on user roles

### Automation Bot (`learnalya-bot`)
* **Language**: Python 3.x
* **External APIs**: Meta WhatsApp API (OTP delivery, parent notifications), Razorpay API (fee generation and verification)

---

## 3. User Roles, Dashboards, & Access Control

### 1. Management Dashboard
* **Access Level**: Full administrative access.
* **Authentication**: Email & Password.
* **Capabilities**: Can manage centers, users, finances, broad schedules, and global announcements.
* **Interface**: Optimized for Desktop/Laptop viewing.

### 2. Teacher Dashboard
* **Access Level**: Restricted to assigned classes.
* **Authentication**: Phone Number + WhatsApp OTP.
* **Capabilities**: Can view their assigned classes, take attendance, upload homework/exam papers, grade submissions, and request leaves.
* **Interface**: Mobile-first design for in-classroom use.

### 3. Parent / Student Dashboard (Unified)
* **Access Level**: View-only access for a specific student's data.
* **Authentication**: Phone Number + WhatsApp OTP.
* **Capabilities**: Can see the student's schedule, attendance records, homework, grades, and fee status.
* **Special Feature**: **Profile Switcher**. If a parent has multiple children enrolled, a dropdown at the top of the dashboard allows them to switch views between siblings instantly.
* **Interface**: Mobile-first design (PWA) to replace the need for a downloaded mobile app.

---

## 4. Core Features & App Flow

### Authentication Flow (WhatsApp OTP)
Instead of expensive traditional SMS, Learnalaya leverages the Meta WhatsApp API:
1. Teacher/Parent enters their phone number on the login screen.
2. The Python backend/Supabase triggers a secure OTP message via WhatsApp.
3. User enters the OTP in the frontend to gain authenticated access.

### Academic Operations
* **Classes & Enrollments**: Define classes, subjects, and enroll students.
* **Attendance**: Interface to mark daily attendance. Includes "TeacherAttendanceAnalytics".
* **Homework**: Create assignments with file uploads (PDFs/images stored in Supabase).
* **Exams & Grading**: Schedule exams, upload question papers, and input grades per student.

### Finance & Payments
* **Fees**: Track student fee statuses. Generates Razorpay payment links.
* **Automated Sync**: The Python bot verifies Razorpay payments and automatically updates the Supabase database and notifies the parent via WhatsApp.

---

## 5. Background Automation (`learnalya-bot`)

The platform relies on a Python background worker (`bot/main.py`) to bridge the database and WhatsApp/Razorpay APIs. 

### Automated Cron Schedule
1. **Welcome Messages**: Scans for new students and sends an onboarding WhatsApp message.
2. **Payment Verification**: Polls Razorpay to check if pending fee links have been paid.
3. **Homework Notifications**: Notifies parents when new homework is uploaded for their child's class.
4. **Absence Alerts**: Scans today's `attendance` table. If a student is marked 'absent', a WhatsApp alert is sent to the parent.
5. **Fee Reminders**: Sends reminders with Razorpay payment links for unpaid fees.
6. **Monthly Reports**: Generates and sends a performance/attendance summary for the previous month to parents.
