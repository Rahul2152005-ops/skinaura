from django.contrib import admin
from django.contrib.auth import get_user_model
from .models import Consultation, SkinScan, DoctorProfile, PatientProfile

User = get_user_model()

admin.site.register(User)
admin.site.register(Consultation)
admin.site.register(SkinScan)
admin.site.register(DoctorProfile)
admin.site.register(PatientProfile)
