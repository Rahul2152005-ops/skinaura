from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.contrib.auth import authenticate
from rest_framework_simplejwt.views import TokenObtainPairView
from .serializers import DoctorCaseDetailSerializer
from django.contrib.auth import get_user_model


 
from .models import DoctorProfile
from .serializers import DoctorProfileSerializer



from .serializers import (
    RegisterSerializer,
    MyTokenObtainPairSerializer,
    ScanUploadSerializer,
    ScanResultSerializer,
)


# JWT
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from .serializers import RegisterSerializer

@api_view(['POST'])
@permission_classes([AllowAny])
def register(request):

    serializer = RegisterSerializer(data=request.data)

    if serializer.is_valid():
        serializer.save()
        return Response(
            {"message": "Registered successfully"},
            status=status.HTTP_201_CREATED
        )

    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer




# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def upload_scan(request):
#     serializer = SkinScanSerializer(data=request.data, context={'request': request})
#     if serializer.is_valid():
#         serializer.save()
#         return Response({"message": "Scan uploaded"})
#     return Response(serializer.errors, status=400)



# # ---------- SCAN HISTORY ----------
# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def scan_results(request):
#     scans = SkinScan.objects.filter(user=request.user)
#     serializer = SkinScanSerializer(scans, many=True)
#     return Response(serializer.data)

# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def get_profile(request):
#     profile, _ = PatientProfile.objects.get_or_create(user=request.user)
#     serializer = PatientProfileSerializer(profile)
#     return Response(serializer.data)

# @api_view(['POST'])
# @permission_classes([IsAuthenticated])
# def start_chat(request):
#     serializer = ConsultationSerializer(data=request.data)
#     if serializer.is_valid():
#         serializer.save(patient=request.user)
#         return Response({"message": "Chat started"})
#     return Response(serializer.errors, status=400)


# @api_view(['GET'])
# @permission_classes([IsAuthenticated])
# def chat_history(request):
#     chats = Consultation.objects.filter(patient=request.user)
#     serializer = ConsultationSerializer(chats, many=True)
#     return Response(serializer.data)


# from rest_framework_simplejwt.views import TokenObtainPairView
# from .serializers import MyTokenObtainPairSerializer


# class MyTokenObtainPairView(TokenObtainPairView):
#     serializer_class = MyTokenObtainPairSerializer




@api_view(['GET'])
@permission_classes([IsAuthenticated])
def get_profile(request):
    user = request.user
    return Response({
        "id": user.id,
        "email": user.email,
        "full_name": user.full_name,
        "role": user.role
    })

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from .models import SkinScan
from .serializers import ScanUploadSerializer, ScanResultSerializer


# =========================
# SCAN UPLOAD + LIST (GET + POST)
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def upload_scan(request):

    print("FILES:", request.FILES)   # 🔥 ADD THIS LINE

    image = request.FILES.get("image")

    if not image:
        return Response({"error": "No image uploaded"}, status=400)

    detected_data = {
        "disease_name": "Psoriasis",
        "confidence": 85.0,
        "description": "Psoriasis is a chronic autoimmune condition",
        "symptoms": "Red patches, itching, dry skin",
        "treatments": "Topical steroids, moisturizers"
    }

    scan = SkinScan.objects.create(
        user=request.user,
        image=image,
        disease_name=detected_data["disease_name"],
        confidence=detected_data["confidence"],
        description=detected_data["description"],
        symptoms=detected_data["symptoms"],
        treatments=detected_data["treatments"],
        status="completed"
    )

    serializer = ScanResultSerializer(scan, context={"request": request})
    return Response(serializer.data, status=201)


# =========================
# SCAN HISTORY (FULL RESULT)
# =========================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def scan_history(request):

    scans = SkinScan.objects.filter(user=request.user).order_by("-created_at")

    serializer = ScanResultSerializer(
        scans,
        many=True,
        context={"request": request}   # 🔥 THIS IS THE KEY LINE
    )

    return Response(serializer.data)


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Consultation
from .serializers import ConsultationSerializer
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def create_consultation(request):

    from .models import SkinScan
    from django.contrib.auth import get_user_model

    User = get_user_model()

    doctor_id = request.data.get("doctor")
    scan_id = request.data.get("scan")

    print("SCAN ID RECEIVED:", scan_id)

    try:
        doctor = User.objects.get(id=int(doctor_id))
        scan = SkinScan.objects.get(id=int(scan_id))
    except Exception as e:
        print("ERROR:", e)
        return Response({"error": "Invalid doctor or scan"}, status=400)

    consultation = Consultation.objects.create(
        patient=request.user,
        doctor=doctor,
        scan=scan,   # 🔥 THIS IS THE FIX
        consultation_type=request.data.get("consultation_type"),
        date=request.data.get("date"),
        time=request.data.get("time"),
        body_area=request.data.get("body_area"),
        symptoms=request.data.get("symptoms"),
        severity=request.data.get("severity"),
    )

    return Response({"message": "Consultation created"}, status=201)

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import PatientProfile
from .serializers import PatientProfileSerializer
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import parser_classes

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])  # 🔥 REQUIRED FOR FILE UPLOAD
def patient_profile(request):


    profile, _ = PatientProfile.objects.get_or_create(
        user=request.user
    )

    if request.method == "GET":
        serializer = PatientProfileSerializer(
            profile,
            context={"request": request}
        )
        return Response(serializer.data)

    # 🔥 IMPORTANT FIX
    serializer = PatientProfileSerializer(
        profile,
        data=request.data,
        partial=True,
        context={"request": request}
    )
    print("FILES RECEIVED:", request.FILES)


    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=400)

    


from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import Consultation
from .serializers import DoctorPatientCaseSerializer

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def doctor_patient_cases(request):

    # 🔒 Only doctors allowed
    if request.user.role != "doctor":
        return Response(
            {"error": "Only doctors can view cases"},
            status=403
        )

    consultations = Consultation.objects.filter(
        doctor=request.user
    ).order_by("-created_at")

    serializer = DoctorPatientCaseSerializer(consultations, many=True)
    return Response(serializer.data)

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import SkinScan
from .serializers import ScanResultSerializer

from PIL import Image
from django.core.files.base import ContentFile
import io
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def scan_image(request):

    image = request.FILES.get("image")

    if not image:
        return Response({"error": "No image uploaded"}, status=400)

    # 🔥 BLOCK PDFs
    if not image.content_type.startswith("image/"):
        return Response(
            {"error": "Only image files allowed (JPG, PNG)"},
            status=400
        )

    detected_data = {
        "disease_name": "Psoriasis",
        "confidence": 85.0,
        "description": "Psoriasis is a chronic autoimmune condition",
        "symptoms": "Red patches, itching, dry skin",
        "treatments": "Topical steroids, moisturizers"
    }

    scan = SkinScan.objects.create(
        user=request.user,
        image=image,
        disease_name=detected_data["disease_name"],
        confidence=detected_data["confidence"],
        description=detected_data["description"],
        symptoms=detected_data["symptoms"],
        treatments=detected_data["treatments"],
        status="completed"
    )

    serializer = ScanResultSerializer(scan, context={"request": request})

    return Response(serializer.data, status=201)
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.parsers import MultiPartParser, FormParser

from .models import DoctorProfile
from .serializers import DoctorProfileSerializer

@api_view(['GET', 'PUT'])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def doctor_profile(request):

    # 🔒 allow only doctor
    if request.user.role != "doctor":
        return Response({"error": "Only doctors allowed"}, status=403)

    profile, _ = DoctorProfile.objects.get_or_create(user=request.user)

    # ---------- GET ----------
    if request.method == "GET":
        serializer = DoctorProfileSerializer(
            profile,
            context={"request": request}   # 🔥 REQUIRED
        )
        return Response(serializer.data)

    # ---------- PUT ----------
    if request.method == "PUT":
        serializer = DoctorProfileSerializer(
            profile,
            data=request.data,
            partial=True,
            context={"request": request}   # 🔥 REQUIRED
        )

        if serializer.is_valid():
            serializer.save()

            # 🔥 FORCE SAVE IMAGE FILE
            if "profile_image" in request.FILES:
                profile.profile_image = request.FILES["profile_image"]
                profile.save()

            # 🔥 RETURN WITH CONTEXT
            return Response(
                DoctorProfileSerializer(
                    profile,
                    context={"request": request}
                ).data
            )

        return Response(serializer.errors, status=400)
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
@api_view(["POST"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser])
def save_scan_result(request):

    print("FILES:", request.FILES)
    print("DATA:", request.data)

    image = request.FILES.get("image")
    disease = request.data.get("disease_name")
    confidence = request.data.get("confidence")

    if not image:
        return Response({"error": "Image missing"}, status=400)

    # 🔥 convert to float safely
    try:
        confidence = float(confidence) if confidence else 0.0
    except:
        confidence = 0.0

    scan = SkinScan.objects.create(
        user=request.user,
        image=image,
        disease_name=disease,
        confidence=confidence,
        status="saved"
    )

    return Response({
        "scan_id": scan.id,
        "image": scan.image.url,
        "disease_name": scan.disease_name,
        "confidence": scan.confidence
    })
from .models import Consultation

from .serializers import DoctorCaseDetailSerializer

@api_view(["GET", "PUT"])
@permission_classes([IsAuthenticated])
def doctor_case_detail(request, case_id):
    print("CASE ID RECEIVED:", case_id)
    consultation = Consultation.objects.select_related(
        "patient",
        "scan",
        "patient__patientprofile"
    ).filter(id=case_id).first()

    if not consultation:
        return Response({"error": "Case not found"}, status=404)

    if request.method == "GET":
        serializer = DoctorCaseDetailSerializer(
            consultation,
            context={"request": request}
        )
        return Response(serializer.data)

    serializer = DoctorCaseDetailSerializer(
        consultation,
        data=request.data,
        partial=True,
        context={"request": request}
    )

    if serializer.is_valid():
        serializer.save()
        return Response(serializer.data)

    return Response(serializer.errors, status=400)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def patient_case_detail(request, case_id):

    # 🔒 only patient
    if request.user.role != "patient":
        return Response(
            {"error": "Only patients allowed"},
            status=403
        )

    try:
        consultation = Consultation.objects.get(
            id=case_id,
            patient=request.user
        )

    except Consultation.DoesNotExist:

        return Response(
            {"error": "Consultation not found"},
            status=404
        )

    serializer = DoctorCaseDetailSerializer(
        consultation
    )

    data = serializer.data

    data["doctor_name"] = (
        consultation.doctor.full_name
        if consultation.doctor else "Not Assigned"
    )

    data["date"] = str(consultation.date)

    data["time"] = str(consultation.time)

    data["severity"] = (
        consultation.severity
        if consultation.severity else "Pending"
    )

    return Response(data)

from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework import status
from django.shortcuts import get_object_or_404

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def delete_scan(request, scan_id):
    scan = get_object_or_404(SkinScan, id=scan_id, user=request.user)
    scan.delete()
    return Response(
        {"message": "Scan deleted successfully"},
        status=status.HTTP_200_OK
    )
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from .models import SkinScan

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def my_scan_count(request):
    count = SkinScan.objects.filter(user=request.user).count()
    return Response({
        "scan_count": count
    })
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from django.utils.timezone import now
from .models import Consultation

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def doctor_dashboard_stats(request):
    doctor = request.user
    today = now().date()

    # Total unique patients
    total_patients = (
        Consultation.objects
        .filter(doctor=doctor)
        .values('patient')
        .distinct()
        .count()
    )

    # Pending cases (not yet diagnosed)
    pending_cases = Consultation.objects.filter(
        doctor=doctor,
        diagnosis__isnull=True
    ).count()

    # Completed today (diagnosis given today)
    completed_today = Consultation.objects.filter(
        doctor=doctor,
        diagnosis__isnull=False,
        date=today
    ).count()

    return Response({
        "total_patients": total_patients,
        "pending_cases": pending_cases,
        "completed_today": completed_today
    })

    from django.contrib.auth import get_user_model

User = get_user_model()

@api_view(["GET"])
@permission_classes([IsAuthenticated])
def list_doctors(request):

    # Only patients can fetch doctor list
    if request.user.role != "patient":
        return Response(
            {"error": "Only patients can view doctors"},
            status=403
        )

    doctors = User.objects.filter(role="doctor").values(
        "id",
        "full_name",
        "email"
    )

    return Response(doctors)
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def patient_latest_case(request):

    # 🔒 only patient allowed
    if request.user.role != "patient":
        return Response(
            {"error": "Only patients allowed"},
            status=403
        )

    consultation = Consultation.objects.filter(
        patient=request.user,
        diagnosis__isnull=False   # doctor submit pannina cases mattum
    ).order_by("-created_at").first()

    if not consultation:
        return Response(
            {"message": "No completed consultations yet"},
            status=404
        )

    serializer = DoctorCaseDetailSerializer(consultation)
    return Response(serializer.data)
from django.contrib.auth import get_user_model
from rest_framework.decorators import api_view
from rest_framework.response import Response

@api_view(["POST"])
def simple_reset_password(request):

    email = request.data.get("email")
    new_password = request.data.get("new_password")

    if not email or not new_password:
        return Response(
            {"error": "Email and password required"},
            status=400
        )

    User = get_user_model()

    try:
        # 🔥 Your user model uses EMAIL as identifier
        user = User.objects.get(email__iexact=email)
    except User.DoesNotExist:
        return Response(
            {"error": "User not found"},
            status=404
        )

    user.set_password(new_password)
    user.save()

    return Response({"message": "Password reset successful"})
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def consultation_history(request):

    consultations = Consultation.objects.filter(
        patient=request.user
    ).order_by("-created_at")

    data = []

    for c in consultations:

        data.append({
            "id": c.id,
            "doctor_name": c.doctor.full_name if c.doctor else "Not Assigned",
            "consultation_type": c.consultation_type,
            "date": str(c.created_at.date()),
            "status": "Completed" if c.diagnosis else "Pending"
        })

    return Response(data)
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_consultation(request, consultation_id):

    try:

        consultation = Consultation.objects.get(
            id=consultation_id,
            patient=request.user
        )

        consultation.delete()

        return Response({
            "message": "Consultation deleted successfully"
        })

    except Consultation.DoesNotExist:

        return Response({
            "error": "Consultation not found"
        }, status=404)