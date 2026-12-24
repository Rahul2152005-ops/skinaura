package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class DoctorPatientCaseResponse {

    @SerializedName("id")
    private int id;

    @SerializedName("patient_name")
    private String patientName;

    @SerializedName("status")
    private String status;

    // Getters and Setters
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getPatientName() {
        return patientName;
    }

    public void setPatientName(String patientName) {
        this.patientName = patientName;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }
}
