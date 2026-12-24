package com.example.skinaura;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

import com.google.android.material.button.MaterialButton;

public class ScanActivity extends AppCompatActivity {

    private static final int PICK_IMAGE_REQUEST = 1;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_scan);
        setupBottomNavigation();

        MaterialButton btnGallery = findViewById(R.id.btnGallery);
        if (btnGallery != null) {
            btnGallery.setOnClickListener(v -> openGallery());
        }

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> {
                Intent intent = new Intent(ScanActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
            });
        }
    }

    private void openGallery() {
        Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
        startActivityForResult(intent, PICK_IMAGE_REQUEST);
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_IMAGE_REQUEST && resultCode == RESULT_OK && data != null && data.getData() != null) {
            Uri imageUri = data.getData();
            android.widget.Toast.makeText(this, "Image Uploaded Successfully", android.widget.Toast.LENGTH_SHORT).show();
            Intent intent = new Intent(this, PhotoConfirmationActivity.class);
            intent.putExtra("imageUri", imageUri.toString());
            startActivity(intent);
        }
    }

    private void setupBottomNavigation() {
        // Find views from the included bottom_navigation.xml
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review);
        CardView btnScan = findViewById(R.id.btn_scan);
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        // Update UI to show Scan as selected
        updateBottomNavState();

        // Home click
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(ScanActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Review click
        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(ScanActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Scan click (Current Activity)
        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                // Already on Scan page
            });
        }

        // History click
        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(ScanActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Profile click
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(ScanActivity.this, EditProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }

    private void updateBottomNavState() {
        // Default XML: Home is Purple, Scan is Purple button.
        // We need to make Home Gray. Scan button is always purple (as designed).
        // Scan label is purple in XML.
        
        // Home -> Gray
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }

        // Scan -> Already prominent in XML layout (Purple button, Purple Text)
        // No change needed for Scan item itself.
    }
}
