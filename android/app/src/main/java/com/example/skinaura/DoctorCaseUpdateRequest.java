package com.example.skinaura;

import com.google.gson.annotations.SerializedName;

public class DoctorCaseUpdateRequest {

    @SerializedName("status")
    private String status;

    @SerializedName("details")
    private String details;

    public DoctorCaseUpdateRequest(String status, String details) {
        this.status = status;
        this.details = details;
    }

    public String getStatus() {
        return status;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public String getDetails() {
        return details;
    }

    public void setDetails(String details) {
        this.details = details;
    }
}
