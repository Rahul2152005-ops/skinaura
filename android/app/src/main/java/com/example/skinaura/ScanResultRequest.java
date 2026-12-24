package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class ScanResultRequest {

    @SerializedName("diagnosis")
    private String diagnosis;

    @SerializedName("confidence")
    private float confidence;

    public ScanResultRequest(String diagnosis, float confidence) {
        this.diagnosis = diagnosis;
        this.confidence = confidence;
    }

    // Getters and setters
    public String getDiagnosis() {
        return diagnosis;
    }

    public void setDiagnosis(String diagnosis) {
        this.diagnosis = diagnosis;
    }

    public float getConfidence() {
        return confidence;
    }

    public void setConfidence(float confidence) {
        this.confidence = confidence;
    }
}
