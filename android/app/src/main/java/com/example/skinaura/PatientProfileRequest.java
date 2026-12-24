package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class PatientProfileRequest {

    @SerializedName("medical_history")
    private String medicalHistory;

    public PatientProfileRequest(String medicalHistory) {
        this.medicalHistory = medicalHistory;
    }

    // Getters and Setters
    public String getMedicalHistory() {
        return medicalHistory;
    }

    public void setMedicalHistory(String medicalHistory) {
        this.medicalHistory = medicalHistory;
    }
}
