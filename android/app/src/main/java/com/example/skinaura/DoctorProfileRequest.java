package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class DoctorProfileRequest {

    @SerializedName("specialty")
    private String specialty;

    public DoctorProfileRequest(String specialty) {
        this.specialty = specialty;
    }

    // Getters and Setters
    public String getSpecialty() {
        return specialty;
    }

    public void setSpecialty(String specialty) {
        this.specialty = specialty;
    }
}
