package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.button.MaterialButton;

public class PatientCasesActivity extends AppCompatActivity {

    private CardView caseSarah, caseMichael, caseEmma;
    private MaterialButton btnAll, btnUrgent, btnModerate;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_patient_cases);

        initializeViews();
        setupBottomNavigation();
        setupFilters();
        setupCaseClickListeners();
    }

    private void initializeViews() {
        btnAll = findViewById(R.id.btnAll);
        btnUrgent = findViewById(R.id.btnUrgent);
        btnModerate = findViewById(R.id.btnModerate);

        caseSarah = findViewById(R.id.case_sarah_johnson);
        caseMichael = findViewById(R.id.case_michael_chen);
        caseEmma = findViewById(R.id.case_emma_williams);
    }

    private void setupBottomNavigation() {
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation_doctor);
        bottomNavigationView.setSelectedItemId(R.id.navigation_doctor_cases);

        bottomNavigationView.setOnNavigationItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.navigation_doctor_dashboard) {
                startActivity(new Intent(PatientCasesActivity.this, DoctorDashboardActivity.class));
                return true;
            } else if (itemId == R.id.navigation_doctor_cases) {
                return true; // Already here
            } else if (itemId == R.id.navigation_doctor_profile) {
                startActivity(new Intent(PatientCasesActivity.this, DoctorEditProfileActivity.class));
                return true;
            }
            return false;
        });
    }

    private void setupFilters() {
        btnAll.setOnClickListener(v -> {
            filterCases("All");
            updateFilterStyles(btnAll);
        });
        btnUrgent.setOnClickListener(v -> {
            filterCases("Urgent");
            updateFilterStyles(btnUrgent);
        });
        btnModerate.setOnClickListener(v -> {
            filterCases("Moderate");
            updateFilterStyles(btnModerate);
        });
    }

    private void filterCases(String severity) {
        switch (severity) {
            case "All":
                caseSarah.setVisibility(View.VISIBLE);
                caseMichael.setVisibility(View.VISIBLE);
                caseEmma.setVisibility(View.VISIBLE);
                break;
            case "Urgent": // Assuming Severe = Urgent
                caseSarah.setVisibility(View.GONE);
                caseMichael.setVisibility(View.GONE);
                caseEmma.setVisibility(View.VISIBLE);
                break;
            case "Moderate":
                caseSarah.setVisibility(View.VISIBLE);
                caseMichael.setVisibility(View.GONE);
                caseEmma.setVisibility(View.GONE);
                break;
        }
    }

    private void updateFilterStyles(MaterialButton selectedButton) {
        MaterialButton[] buttons = {btnAll, btnUrgent, btnModerate};
        for (MaterialButton button : buttons) {
            if (button == selectedButton) {
                button.setBackgroundColor(ContextCompat.getColor(this, R.color.doctor_dashboard_header));
                button.setTextColor(ContextCompat.getColor(this, R.color.white));
            } else {
                button.setBackgroundColor(ContextCompat.getColor(this, android.R.color.transparent));
                button.setTextColor(ContextCompat.getColor(this, R.color.text_dark));
                button.setStrokeColorResource(R.color.grey);
            }
        }
    }

    private void setupCaseClickListeners() {
        View.OnClickListener caseClickListener = v -> {
            startActivity(new Intent(PatientCasesActivity.this, CaseReviewActivity.class));
        };

        caseSarah.setOnClickListener(caseClickListener);
        caseMichael.setOnClickListener(caseClickListener);
        caseEmma.setOnClickListener(caseClickListener);
    }
}
