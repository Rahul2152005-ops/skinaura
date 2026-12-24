package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.button.MaterialButton;

public class CaseReviewActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_case_review);

        // Handle back button click
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());

        // Handle Submit Consultation button click
        MaterialButton btnSubmitConsultation = findViewById(R.id.btnSubmitConsultation);
        if (btnSubmitConsultation != null) {
            btnSubmitConsultation.setOnClickListener(v -> {
                Toast.makeText(CaseReviewActivity.this, "Consultation submitted", Toast.LENGTH_SHORT).show();
                Intent intent = new Intent(CaseReviewActivity.this, DoctorDashboardActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_SINGLE_TOP);
                startActivity(intent);
                finish();
            });
        }
    }
}
