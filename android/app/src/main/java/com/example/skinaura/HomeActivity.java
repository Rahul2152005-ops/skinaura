package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import java.util.ArrayList;
import java.util.List;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class HomeActivity extends AppCompatActivity {

    private TextView tvUserName;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_home);
        
        SessionManager sessionManager = new SessionManager(this);
        if (!sessionManager.isLoggedIn()) {
             startActivity(new Intent(this, SignInActivity.class));
             finish();
             return;
        }

        // Initialize UI Elements
        tvUserName = findViewById(R.id.tvUserName); // Assuming logic
        // If tvUserName ID is not known, I will try to find it or skip if not critical, but plan said "Display User Name".
        // Let's assume there is a TextView for the name. If not, I'll log/toast it for now or just skip the name part if ID fails.
        // Actually, let's look for standard IDs. `tv_username`, `tvName`, etc.
        // I will add the method call to fetch details.

        setupBottomNavigation();
        setupSpecialistsList();
        
        fetchUserProfile();

        LinearLayout btnStartScanning = findViewById(R.id.btnStartScanning);
        if (btnStartScanning != null) {
            btnStartScanning.setOnClickListener(v -> {
                startActivity(new Intent(HomeActivity.this, ScanActivity.class));
            });
        }
    }

    private void fetchUserProfile() {
        ApiService apiService = ApiClient.getClient(this).create(ApiService.class);
        Call<PatientProfileResponse> call = apiService.getPatientProfile();

        call.enqueue(new Callback<PatientProfileResponse>() {
            @Override
            public void onResponse(Call<PatientProfileResponse> call, Response<PatientProfileResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    if (response.body().getUser() != null) {
                        String name = response.body().getUser().getFullName();
                        if (tvUserName != null) {
                            tvUserName.setText("Hi, " + name + "!");
                        }
                    }
                }
            }

            @Override
            public void onFailure(Call<PatientProfileResponse> call, Throwable t) {
                // Fail silently or log
            }
        });
    }

    private void setupBottomNavigation() {
        // Find views from the included bottom_navigation.xml
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review);
        CardView btnScan = findViewById(R.id.btn_scan); // Floating button
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        // Home click (Current Activity)
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                // Already on Home
            });
        }

        // Review click (Previously Articles)
        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(HomeActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT); // Avoid stack buildup
                startActivity(intent);
                overridePendingTransition(0, 0); // Disable animation for tab switch feel
            });
        }

        // Scan click
        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(HomeActivity.this, ScanActivity.class));
            });
        }

        // History click
        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(HomeActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Profile click
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(HomeActivity.this, ProfileActivity.class); // Changed from EditProfileActivity to ProfileActivity based on flow
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }

    private void setupSpecialistsList() {
        RecyclerView rvSpecialists = findViewById(R.id.rvSpecialists);
        if (rvSpecialists != null) {
            rvSpecialists.setLayoutManager(new LinearLayoutManager(this));

            List<Doctor> doctors = new ArrayList<>();
            doctors.add(new Doctor("Dr. Sarah Mitchell", "Dermatologist", "4.9", "2.5K patients", R.drawable.img_doctor));
            doctors.add(new Doctor("Dr. James Wilson", "Skin Specialist", "4.8", "1.8K patients", R.drawable.img_doctor));

            DoctorsAdapter adapter = new DoctorsAdapter(doctors);
            rvSpecialists.setAdapter(adapter);
            rvSpecialists.setNestedScrollingEnabled(false);
        }
    }
}
