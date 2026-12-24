package com.example.skinaura;

import java.util.List;

import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.POST;
import retrofit2.http.PUT;
import retrofit2.http.Multipart;
import retrofit2.http.Part;
import retrofit2.http.Path;
import retrofit2.http.Headers;

public interface ApiService {

    // =====================
    // 🔐 AUTH
    // =====================

    // Register
    @Headers("Content-Type: application/json")
    @POST("api/register/")
    Call<RegisterResponse> register(
            @Body    RegisterRequest request
    );

    // Login (normal)
    @Headers("Content-Type: application/json")
    @POST("api/login/")
    Call<LoginResponse> login(
            @Body LoginRequest request
    );

    // JWT Token
    @Headers("Content-Type: application/json")
    @POST("api/token/")
    Call<TokenResponse> getToken(
            @Body LoginRequest request
    );


    // =====================
    // 👤 USER PROFILE
    // =====================

    @GET("api/profile/")
    Call<UserProfileResponse> getUserProfile();


    // =====================
    // 📸 SCAN (UPLOAD + LIST)
    // =====================

    // Upload Scan (POST)
    @Multipart
    @POST("api/upload-scan/")
    Call<MessageResponse> uploadScan(
            @Part MultipartBody.Part image
    );

    // Get Uploaded Scans (GET)
    @GET("api/upload-scan/")
    Call<List<ScanUploadResponse>> getUploadedScans();


    // =====================
    // 📊 SCAN HISTORY (FULL RESULT)
    // =====================

    @GET("api/scan-history/")
    Call<List<ScanResultResponse>> getScanHistory();


    // =====================
    // 🤖 AI SCAN IMAGE
    // =====================

    @Multipart
    @POST("api/scan-image/")
    Call<ScanResultResponse> scanImage(
            @Part MultipartBody.Part image
    );


    // =====================
    // 💾 SAVE SCAN RESULT
    // =====================

    @Headers("Content-Type: application/json")
    @POST("api/save-scan-result/")
    Call<MessageResponse> saveScanResult(
            @Body ScanResultRequest request
    );


    // =====================
    // 💬 CONSULTATION
    // =====================

    // Create Consultation
    @Headers("Content-Type: application/json")
    @POST("api/create-consultation/")
    Call<ConsultationResponse> createConsultation(
            @Body ConsultationRequest request
    );

    // Consultation History (Patient)
    @GET("api/consultation-history/")
    Call<List<ConsultationResponse>> getConsultationHistory();


    // =====================
    // 🧑‍🦱 PATIENT PROFILE
    // =====================

    @GET("api/patient/profile/")
    Call<PatientProfileResponse> getPatientProfile();

    @Headers("Content-Type: application/json")
    @PUT("api/patient/profile/")
    Call<PatientProfileResponse> updatePatientProfile(
            @Body PatientProfileRequest request
    );


    // =====================
    // 👨‍⚕️ DOCTOR
    // =====================

    // Doctor Profile
    @GET("api/doctor/profile/")
    Call<DoctorProfileResponse> getDoctorProfile();

    @Headers("Content-Type: application/json")
    @PUT("api/doctor/profile/")
    Call<DoctorProfileResponse> updateDoctorProfile(
            @Body DoctorProfileRequest request
    );

    // Doctor – Patient Cases List
    @GET("api/doctor/patient-cases/")
    Call<List<DoctorPatientCaseResponse>> getDoctorPatientCases();


    // Doctor Case Detail (GET)
    @GET("api/doctor/case/{id}/")
    Call<DoctorCaseDetailResponse> getDoctorCaseDetail(
            @Path("id") int caseId
    );

    // Doctor Case Update (PUT)
    @Headers("Content-Type: application/json")
    @PUT("api/doctor/case/{id}/")
    Call<DoctorCaseDetailResponse> updateDoctorCase(
            @Path("id") int caseId,
            @Body DoctorCaseUpdateRequest request
    );


    // =====================
    // 🧑 PATIENT CASE DETAIL
    // =====================

    @GET("api/patient/case/{id}/")
    Call<DoctorCaseDetailResponse> getPatientCaseDetail(
            @Path("id") int caseId
    );

}
