package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

public class ProfileActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_profile);
        setupBottomNavigation();
        
        LinearLayout btnEditProfile = findViewById(R.id.btnEditProfile);
        if (btnEditProfile != null) {
            btnEditProfile.setOnClickListener(v -> {
                startActivity(new Intent(ProfileActivity.this, EditProfileActivity.class));
            });
        }

        LinearLayout btnNotifications = findViewById(R.id.btnNotifications);
        if (btnNotifications != null) {
            btnNotifications.setOnClickListener(v -> {
                startActivity(new Intent(ProfileActivity.this, NotificationsActivity.class));
            });
        }
    }

    private void setupBottomNavigation() {
        // Find views from the included bottom_navigation.xml
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review);
        CardView btnScan = findViewById(R.id.btn_scan);
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        // Update UI to show Profile as selected
        updateBottomNavState();

        // Home click
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(ProfileActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Review click
        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(ProfileActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Scan click
        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(ProfileActivity.this, ScanActivity.class));
            });
        }

        // History click
        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(ProfileActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Profile click (Current Activity)
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                // Already on profile
            });
        }
    }

    private void updateBottomNavState() {
        // Default XML: Home is Purple.
        // We need: Home -> Gray, Profile -> Purple.
        
        // Home -> Gray
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }

        // Profile -> Purple
        ImageView ivProfile = findViewById(R.id.iv_profile);
        TextView tvProfile = findViewById(R.id.tv_profile);
        if (ivProfile != null && tvProfile != null) {
            // Check if filled icon exists (ic_person_filled?), else tint.
            // Using ic_person_group or just tinting ic_person_outline as I saw no ic_person_filled in file list.
            // Wait, there is ic_person.xml (filled maybe?) or ic_person_outline.xml.
            // I'll assume ic_person.xml is the filled one or just tint the outline if needed.
            // The file list showed 'ic_person.xml' and 'ic_person_outline.xml'.
            ivProfile.setImageResource(R.drawable.ic_person); 
            ivProfile.setColorFilter(ContextCompat.getColor(this, R.color.purple_primary));
            tvProfile.setTextColor(ContextCompat.getColor(this, R.color.purple_primary));
        }
    }
}
