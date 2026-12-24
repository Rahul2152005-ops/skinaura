from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer


# =====================
# REGISTER
# =====================
from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ['email', 'full_name', 'role', 'password']

    def create(self, validated_data):
        password = validated_data.pop('password')
        user = User.objects.create_user(
            password=password,
            **validated_data
        )
        return user





# =====================
# JWT LOGIN
# =====================

# =====================
# OTHER SERIALIZERS
# 


from rest_framework import serializers
from .models import Consultation, SkinScan


class ConsultationSerializer(serializers.ModelSerializer):

    scan = serializers.PrimaryKeyRelatedField(
        queryset=SkinScan.objects.all(),
        required=True
    )

    class Meta:
        model = Consultation
        fields = [
            "id",
            "doctor",
            "scan",                 # ⭐ VERY IMPORTANT
            "consultation_type",
            "date",
            "time",
            "body_area",
            "symptoms",
            "severity",
            "created_at"
        ]

        read_only_fields = ["id", "created_at"]

    def validate(self, data):
        required_fields = [
            "doctor",
            "scan",                 # ⭐ MUST
            "consultation_type",
            "date",
            "time",
            "body_area",
            "symptoms",
            "severity"
        ]

        for field in required_fields:
            if field not in data or data[field] in [None, ""]:
                raise serializers.ValidationError({
                    field: "This field is required"
                })

        return data
from rest_framework import serializers
from .models import PatientProfile


class PatientProfileSerializer(serializers.ModelSerializer):

    # Map "image" from request → profile_image in model
    image = serializers.ImageField(source="profile_image", required=False)

    # Nested user fields
    full_name = serializers.CharField(source="user.full_name", required=False)
    email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = PatientProfile
        fields = (
            "full_name",
            "email",
            "phone",
            "age",
            "gender",
            "medical_history",
            "profile_image",
            "image",
        )

    def update(self, instance, validated_data):

        # Handle nested user data
        user_data = validated_data.pop("user", {})

        if "full_name" in user_data:
            instance.user.full_name = user_data["full_name"]
            instance.user.save()

        # Handle profile fields (including profile_image)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)

        instance.save()
        return instance

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")

        # Return full URL for profile_image
        if request and data.get("profile_image"):
            data["profile_image"] = request.build_absolute_uri(
                data["profile_image"]
            )

        return data

from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User


class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    username_field = 'email'

    def validate(self, attrs):
        data = super().validate(attrs)

        data['email'] = self.user.email
        data['role'] = self.user.role

        return data
from rest_framework import serializers
from .models import DoctorProfile

class DoctorProfileSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(source="user.full_name", read_only=True)
    email = serializers.EmailField(source="user.email", read_only=True)

    profile_image = serializers.SerializerMethodField()

    class Meta:
        model = DoctorProfile
        fields = [
            "full_name",
            "email",
            "phone",
            "profile_image"
        ]

    def get_profile_image(self, obj):
        request = self.context.get("request")
        if obj.profile_image and request:
            return request.build_absolute_uri(obj.profile_image.url)
        return None
def get_profile_image(self, obj):
    print("🔥🔥 SERIALIZER METHOD CALLED 🔥🔥")
    request = self.context.get("request")
    if obj.profile_image and request:
        return request.build_absolute_uri(obj.profile_image.url)
    return None




class DoctorPatientCaseSerializer(serializers.ModelSerializer):
    patient_name = serializers.CharField(source="patient.full_name", read_only=True)
    patient_age = serializers.IntegerField(source="patient.patientprofile.age", read_only=True)
    patient_image = serializers.ImageField(source="patient.patientprofile.profile_image", read_only=True)

    class Meta:
        model = Consultation
        fields = [
            "id",
            "patient_name",
            "patient_age",
            "patient_image",
            "symptoms",
            "severity",
            "created_at"
        ]

    def to_representation(self, instance):
        data = super().to_representation(instance)
        request = self.context.get("request")

        if request and data.get("patient_image"):
            data["patient_image"] = request.build_absolute_uri(
                data["patient_image"]
            )

        return data



# serializers.py

from rest_framework import serializers
from .models import SkinScan

class ScanUploadSerializer(serializers.ModelSerializer):
    class Meta:
        model = SkinScan
        fields = ["id", "image", "created_at"]
from rest_framework import serializers
from .models import SkinScan

class ScanResultSerializer(serializers.ModelSerializer):
    image_url = serializers.SerializerMethodField()

    class Meta:
        model = SkinScan
        fields = [
            "id",
            "image_url",
            "disease_name",
            "description",
            "symptoms",
            "treatments",
            "confidence",
            "status",
            "created_at"
        ]

    def get_image_url(self, obj):
        request = self.context.get("request")
        if obj.image and request:
            return request.build_absolute_uri(obj.image.url)
        return None

from rest_framework import serializers
from .models import Consultation

class DoctorCaseDetailSerializer(serializers.ModelSerializer):

    patient_name = serializers.CharField(source="patient.full_name", read_only=True)
    patient_age = serializers.IntegerField(source="patient.patientprofile.age", read_only=True)
    patient_gender = serializers.CharField(source="patient.patientprofile.gender", read_only=True)
    body_area = serializers.CharField(read_only=True)

    scan_image = serializers.SerializerMethodField()
    disease_name = serializers.SerializerMethodField()
    symptoms = serializers.SerializerMethodField()
    treatments = serializers.SerializerMethodField()
    confidence = serializers.SerializerMethodField()

    def get_scan_image(self, obj):
        request = self.context.get("request")

        if obj.scan and obj.scan.image:
            url = obj.scan.image.url
            print("IMAGE PATH:", url)

            if request:
                return request.build_absolute_uri(url)
            return url

        return None

    def get_disease_name(self, obj):
        return obj.scan.disease_name if obj.scan else None

    def get_symptoms(self, obj):
        return obj.scan.symptoms if obj.scan else None

    def get_treatments(self, obj):
        return obj.scan.treatments if obj.scan else None

    def get_confidence(self, obj):
        return obj.scan.confidence if obj.scan else None

    class Meta:
        model = Consultation
        fields = [
            "patient_name",
            "patient_age",
            "patient_gender",
            "body_area",
            "scan_image",
            "disease_name",
            "symptoms",
            "treatments",
            "confidence",
            "diagnosis",
            "severity",
            "treatment_plan",
            "doctor_notes",
        ]