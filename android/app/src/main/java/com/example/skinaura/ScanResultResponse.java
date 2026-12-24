package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class ScanResultResponse {

    @SerializedName("id")
    private int id;

    @SerializedName("image")
    private String image;

    @SerializedName("disease_name")
    private String diseaseName;

    @SerializedName("description")
    private String description;

    @SerializedName("symptoms")
    private String symptoms;

    @SerializedName("treatments")
    private String treatments;

    @SerializedName("confidence")
    private float confidence;

    @SerializedName("created_at")
    private String createdAt;

    // Getters and setters
    public int getId() {
        return id;
    }

    public void setId(int id) {
        this.id = id;
    }

    public String getImage() {
        return image;
    }

    public void setImage(String image) {
        this.image = image;
    }

    public String getDiseaseName() {
        return diseaseName;
    }

    public void setDiseaseName(String diseaseName) {
        this.diseaseName = diseaseName;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getSymptoms() {
        return symptoms;
    }

    public void setSymptoms(String symptoms) {
        this.symptoms = symptoms;
    }

    public String getTreatments() {
        return treatments;
    }

    public void setTreatments(String treatments) {
        this.treatments = treatments;
    }

    public float getConfidence() {
        return confidence;
    }

    public void setConfidence(float confidence) {
        this.confidence = confidence;
    }

    public String getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(String createdAt) {
        this.createdAt = createdAt;
    }
}
