package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class DoctorProfileResponse {

    @SerializedName("id")
    private int id;

    @SerializedName("user")
    private User user;

    @SerializedName("specialty")
    private String specialty;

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

    public String getSpecialty() {
        return specialty;
    }

    public void setSpecialty(String specialty) {
        this.specialty = specialty;
    }
}
