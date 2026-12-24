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

public class HistoryActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_history);
        setupBottomNavigation();
        setupListItems();
    }

    private void setupListItems() {
        // Item 1
        ImageView btnArrow1 = findViewById(R.id.btnArrow1);
        if (btnArrow1 != null) {
            btnArrow1.setOnClickListener(v -> {
                Intent intent = new Intent(HistoryActivity.this, ScanResultsActivity.class);
                startActivity(intent);
            });
        }
        
        ImageView btnDelete1 = findViewById(R.id.btnDelete1);
        if (btnDelete1 != null) {
            btnDelete1.setOnClickListener(v -> {
               CardView cardItem1 = findViewById(R.id.cardItem1);
               LinearLayout dateHeader1 = findViewById(R.id.dateHeader1);
               if (cardItem1 != null) cardItem1.setVisibility(View.GONE);
               if (dateHeader1 != null) dateHeader1.setVisibility(View.GONE);
            });
        }

        // Item 2
        ImageView btnArrow2 = findViewById(R.id.btnArrow2);
        if (btnArrow2 != null) {
            btnArrow2.setOnClickListener(v -> {
                Intent intent = new Intent(HistoryActivity.this, ScanResultsActivity.class);
                startActivity(intent);
            });
        }
        
        ImageView btnDelete2 = findViewById(R.id.btnDelete2);
        if (btnDelete2 != null) {
            btnDelete2.setOnClickListener(v -> {
               CardView cardItem2 = findViewById(R.id.cardItem2);
               LinearLayout dateHeader2 = findViewById(R.id.dateHeader2);
               if (cardItem2 != null) cardItem2.setVisibility(View.GONE);
               if (dateHeader2 != null) dateHeader2.setVisibility(View.GONE);
            });
        }

        // Item 3 (from context, assuming existence based on pattern)
        ImageView btnArrow3 = findViewById(R.id.btnArrow3);
        if (btnArrow3 != null) {
             btnArrow3.setOnClickListener(v -> {
                Intent intent = new Intent(HistoryActivity.this, ScanResultsActivity.class);
                startActivity(intent);
            });
        }

         ImageView btnDelete3 = findViewById(R.id.btnDelete3);
        if (btnDelete3 != null) {
            btnDelete3.setOnClickListener(v -> {
               CardView cardItem3 = findViewById(R.id.cardItem3);
               LinearLayout dateHeader3 = findViewById(R.id.dateHeader3);
               if (cardItem3 != null) cardItem3.setVisibility(View.GONE);
               if (dateHeader3 != null) dateHeader3.setVisibility(View.GONE);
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

        // Update UI to show History as selected
        updateBottomNavState();

        // Home click
        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(HistoryActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Review click
        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(HistoryActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        // Scan click
        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(HistoryActivity.this, ScanActivity.class));
            });
        }

        // History click (Current Activity)
        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                // Already on History
            });
        }

        // Profile click
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(HistoryActivity.this, EditProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }

    private void updateBottomNavState() {
        // Default XML: Home is Purple, Scan button is Purple.
        // We need: Home -> Gray, History -> Purple.
        
        // Home -> Gray
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }

        // History -> Purple
        ImageView ivHistory = findViewById(R.id.iv_history);
        TextView tvHistory = findViewById(R.id.tv_history);
        if (ivHistory != null && tvHistory != null) {
            // Check if ic_history_filled exists, else just tint. 
            // The list of files only showed 'ic_history.xml'. I'll assume tinting is enough or there is no filled variant.
            ivHistory.setColorFilter(ContextCompat.getColor(this, R.color.purple_primary));
            tvHistory.setTextColor(ContextCompat.getColor(this, R.color.purple_primary));
        }
    }
}
