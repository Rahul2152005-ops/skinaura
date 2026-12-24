package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class ConsultationRequest {

    @SerializedName("doctor_id")
    private int doctorId;

    @SerializedName("consultation_type")
    private String consultationType;

    public ConsultationRequest(int doctorId, String consultationType) {
        this.doctorId = doctorId;
        this.consultationType = consultationType;
    }

    // Getters and Setters
    public int getDoctorId() {
        return doctorId;
    }

    public void setDoctorId(int doctorId) {
        this.doctorId = doctorId;
    }

    public String getConsultationType() {
        return consultationType;
    }

    public void setConsultationType(String consultationType) {
        this.consultationType = consultationType;
    }
}
