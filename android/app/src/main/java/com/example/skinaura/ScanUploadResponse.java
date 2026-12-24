package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class ScanUploadResponse {

    @SerializedName("id")
    private int id;

    @SerializedName("image")
    private String image;

    @SerializedName("uploaded_at")
    private String uploadedAt;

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

    public String getUploadedAt() {
        return uploadedAt;
    }

    public void setUploadedAt(String uploadedAt) {
        this.uploadedAt = uploadedAt;
    }
}
