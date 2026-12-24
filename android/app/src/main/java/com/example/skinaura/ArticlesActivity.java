package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

public class ArticlesActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_articles);
        
        // Handle back button click
        ImageView btnBack = findViewById(R.id.btnBack);
        btnBack.setOnClickListener(v -> {
            Intent intent = new Intent(ArticlesActivity.this, HomeActivity.class);
            startActivity(intent);
            finish(); // Finish the current activity
        });

        setupBottomNavigation();
    }

    private void setupBottomNavigation() {
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review); // Updated to nav_review
        CardView btnScan = findViewById(R.id.btn_scan);
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        // Update UI to show Review as selected
        updateBottomNavState();

        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(ArticlesActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                // Already on Articles/Review page
            });
        }

        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(ArticlesActivity.this, ScanActivity.class));
            });
        }

        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(ArticlesActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(ArticlesActivity.this, EditProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }

    private void updateBottomNavState() {
        // Home -> Gray
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }

        // Review -> Purple (Previously Articles)
        // Since we are reusing ArticlesActivity for "Review", we need to highlight the Review tab.
        // Assuming ic_book_outline is the icon for Review in XML.
        // Note: The ID in XML is iv_review and tv_review now.
        // But in Java I am finding by ID. I need to make sure I find the right views.
        // In bottom_navigation.xml, I changed iv_articles to iv_review and tv_articles to tv_review.
        // So I must update the IDs here too.
        
        ImageView ivReview = findViewById(R.id.iv_review);
        TextView tvReview = findViewById(R.id.tv_review);
        if (ivReview != null && tvReview != null) {
            ivReview.setColorFilter(ContextCompat.getColor(this, R.color.purple_primary));
            tvReview.setTextColor(ContextCompat.getColor(this, R.color.purple_primary));
        }
    }
}
