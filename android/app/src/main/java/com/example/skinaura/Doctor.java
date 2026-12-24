package com.example.skinaura;

public class Doctor {
    private String name;
    private String specialty;
    private String rating;
    private String patients;
    private int imageResId;

    public Doctor(String name, String specialty, String rating, String patients, int imageResId) {
        this.name = name;
        this.specialty = specialty;
        this.rating = rating;
        this.patients = patients;
        this.imageResId = imageResId;
    }

    public String getName() {
        return name;
    }

    public String getSpecialty() {
        return specialty;
    }

    public String getRating() {
        return rating;
    }

    public String getPatients() {
        return patients;
    }

    public int getImageResId() {
        return imageResId;
    }
}
