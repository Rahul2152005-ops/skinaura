package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class PatientProfileResponse {

    @SerializedName("id")
    private int id;

    @SerializedName("user")
    private User user;

    @SerializedName("medical_history")
    private String medicalHistory;

    // Getters and Setters
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public User getUser() {
        return user;
    }

    public void setUser(User user) {
        this.user = user;
    }

    public String getMedicalHistory() {
        return medicalHistory;
    }

    public void setMedicalHistory(String medicalHistory) {
        this.medicalHistory = medicalHistory;
    }
}
