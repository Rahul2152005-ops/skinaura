from django.urls import path
from .views import  doctor_profile, list_doctors, patient_latest_case, register, MyTokenObtainPairView
from .views import upload_scan
from .views import  scan_history
from .views import create_consultation
from .views import patient_profile
from .views import doctor_patient_cases
from .views import scan_image
from .views import scan_image, save_scan_result
from .views import my_scan_count
from .views import doctor_case_detail
from .views import patient_case_detail
from django.urls import path
from .views import scan_history, delete_scan
from .views import doctor_dashboard_stats
from .views import simple_reset_password
from . import views



urlpatterns = [
    path('register/', register),
    path('token/', MyTokenObtainPairView.as_view()),
    path('my-scans/count/', my_scan_count, name='my-scan-count'),
    path('scan/upload/', upload_scan),
    path('scan/history/', scan_history),
    path("doctor/profile/", doctor_profile),    
    
    path("patient/profile/", patient_profile),
    path("consultation/create/", create_consultation),
path("doctor/patient-cases/", doctor_patient_cases),

    path("scan/detect/", scan_image),
    path("scan/save/", save_scan_result),
path(
    "doctor/case/<int:case_id>/",
    doctor_case_detail
),
path(
    "patient/case/<int:case_id>/",
    patient_case_detail
),
path('scan-history/', scan_history, name='scan-history'),
    path('delete-scan/<int:scan_id>/', delete_scan, name='delete-scan'),
    path('doctor/dashboard/stats/', doctor_dashboard_stats, name='doctor-dashboard-stats'),
    path("doctors/", list_doctors, name="list-doctors"),
    path("patient/latest-case/", patient_latest_case),
path("simple-reset-password/", simple_reset_password),
path(
    "consultation/history/",
    views.consultation_history
),

path(
    "consultation/delete/<int:consultation_id>/",
    views.delete_consultation
),


]

   



