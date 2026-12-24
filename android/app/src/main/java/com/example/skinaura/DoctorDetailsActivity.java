package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;

public class DoctorDetailsActivity extends AppCompatActivity implements View.OnClickListener {

    private LinearLayout aboutSection, reviewsSection;
    private TextView aboutFilter, reviewsFilter;
    private View btnBookAppointment;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_doctor_details);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> {
                finish(); // Go back to the previous activity
            });
        }

        aboutSection = findViewById(R.id.about_section);
        reviewsSection = findViewById(R.id.reviews_section);
        aboutFilter = findViewById(R.id.about_filter);
        reviewsFilter = findViewById(R.id.reviews_filter);
        
        // Corrected the ID for the Book Appointment button
        btnBookAppointment = findViewById(R.id.book_appointment_button); 
        
        if (btnBookAppointment != null) {
            btnBookAppointment.setOnClickListener(v -> {
                Intent intent = new Intent(DoctorDetailsActivity.this, BookConsultationActivity.class);
                startActivity(intent);
            });
        }

        if (aboutFilter != null) aboutFilter.setOnClickListener(this);
        if (reviewsFilter != null) reviewsFilter.setOnClickListener(this);

        // Default state
        if (aboutFilter != null) aboutFilter.performClick();
    }

    @Override
    public void onClick(View v) {
        // Reset both filters to default state
        if (aboutFilter != null) {
            aboutFilter.setBackgroundResource(R.drawable.bg_pill_gray);
            aboutFilter.setTextColor(getResources().getColor(R.color.text_dark));
        }
        if (reviewsFilter != null) {
            reviewsFilter.setBackgroundResource(R.drawable.bg_pill_gray);
            reviewsFilter.setTextColor(getResources().getColor(R.color.text_dark));
        }

        if (aboutSection != null) aboutSection.setVisibility(View.GONE);
        if (reviewsSection != null) reviewsSection.setVisibility(View.GONE);

        int id = v.getId();
        if (id == R.id.about_filter) {
            if (aboutFilter != null) {
                aboutFilter.setBackgroundResource(R.drawable.bg_pill_purple);
                aboutFilter.setTextColor(getResources().getColor(R.color.white));
            }
            if (aboutSection != null) aboutSection.setVisibility(View.VISIBLE);
        } else if (id == R.id.reviews_filter) {
            if (reviewsFilter != null) {
                reviewsFilter.setBackgroundResource(R.drawable.bg_pill_purple);
                reviewsFilter.setTextColor(getResources().getColor(R.color.white));
            }
            if (reviewsSection != null) reviewsSection.setVisibility(View.VISIBLE);
        }
    }
}
