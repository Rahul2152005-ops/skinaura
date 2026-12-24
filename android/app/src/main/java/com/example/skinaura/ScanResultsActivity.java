package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;
import android.net.Uri;

import com.google.android.material.button.MaterialButton;

public class ScanResultsActivity extends AppCompatActivity {

    private static final String TAG = "ScanResultsActivity";

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_scan_results);
        Log.d(TAG, "onCreate: Activity created.");

        // Initialize Views
        ImageView imgResult = findViewById(R.id.imgResultPreview); // Need to verify ID
        TextView tvDiseaseName = findViewById(R.id.tvDiseaseName);
        TextView tvConfidence = findViewById(R.id.tvConfidence);
        TextView tvDescription = findViewById(R.id.tvDescription);

        // Get Data from Intent
        if (getIntent().hasExtra("disease_name")) {
             String diseaseName = getIntent().getStringExtra("disease_name");
             String description = getIntent().getStringExtra("description");
             float confidence = getIntent().getFloatExtra("confidence", 0);
             String imageUriString = getIntent().getStringExtra("image_uri");

             if (tvDiseaseName != null) tvDiseaseName.setText(diseaseName);
             if (tvDescription != null) tvDescription.setText(description);
             if (tvConfidence != null) tvConfidence.setText(String.format("%.1f%% Confidence", confidence));
             
             if (imgResult != null && imageUriString != null) {
                 android.widget.Toast.makeText(this, "Loading Image from: " + imageUriString, android.widget.Toast.LENGTH_SHORT).show();
                 imgResult.setImageURI(Uri.parse(imageUriString));
             }
        }

        MaterialButton btnBookConsultation = findViewById(R.id.btnBookConsultation);
        if (btnBookConsultation != null) {
            btnBookConsultation.setOnClickListener(v -> {
                Log.d(TAG, "onClick: btnBookConsultation clicked! Navigating to BookConsultationActivity.");
                Intent intent = new Intent(ScanResultsActivity.this, BookConsultationActivity.class);
                // Pass scan ID if needed
                if (getIntent().hasExtra("scan_id")) {
                    intent.putExtra("scan_id", getIntent().getIntExtra("scan_id", -1));
                }
                startActivity(intent);
            });
        } else {
            Log.e(TAG, "onCreate: btnBookConsultation is null!");
        }

        MaterialButton btnSaveHistory = findViewById(R.id.btnSaveHistory);
        if (btnSaveHistory != null) {
            btnSaveHistory.setOnClickListener(v -> {
                Intent intent = new Intent(ScanResultsActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
            });
        }

        View btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> {
                Intent intent = new Intent(ScanResultsActivity.this, ScanActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            });
        }

        setupBottomNavigation();
    }

    private void setupBottomNavigation() {
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review);
        CardView btnScan = findViewById(R.id.btn_scan);
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        updateBottomNavState();

        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(ScanResultsActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(ScanResultsActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(ScanResultsActivity.this, ScanActivity.class));
            });
        }

        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(ScanResultsActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(ScanResultsActivity.this, ProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }

    private void updateBottomNavState() {
        // Reset Home to gray
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }

        // Scan is already prominent, no change needed
    }
}
