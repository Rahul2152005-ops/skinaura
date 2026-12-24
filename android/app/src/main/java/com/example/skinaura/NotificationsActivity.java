package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.view.ViewGroup;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

public class NotificationsActivity extends AppCompatActivity {

    private TextView filterAll, filterUnread, filterScans;
    private CardView cardScan, cardDoc;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_notifications);

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        initializeViews();
        setupFilters();
        setupBottomNavigation();
        setupNotificationActions();
    }

    private void initializeViews() {
        filterAll = findViewById(R.id.filterAll);
        filterUnread = findViewById(R.id.filterUnread);
        filterScans = findViewById(R.id.filterScans);

        cardScan = findViewById(R.id.cardScan);
        cardDoc = findViewById(R.id.cardDoc);
    }

    private void setupFilters() {
        filterAll.setOnClickListener(v -> {
            cardScan.setVisibility(View.VISIBLE);
            cardDoc.setVisibility(View.VISIBLE);
            updateFilterStyles(filterAll);
        });

        filterUnread.setOnClickListener(v -> {
            cardScan.setVisibility(View.VISIBLE);
            cardDoc.setVisibility(View.VISIBLE);
            updateFilterStyles(filterUnread);
        });

        filterScans.setOnClickListener(v -> {
            cardScan.setVisibility(View.VISIBLE);
            cardDoc.setVisibility(View.GONE);
            updateFilterStyles(filterScans);
        });
    }

    private void updateFilterStyles(TextView selected) {
        TextView[] filters = {filterAll, filterUnread, filterScans};
        for (TextView filter : filters) {
            if (filter == selected) {
                filter.setBackgroundResource(R.drawable.bg_pill_purple);
                filter.setTextColor(ContextCompat.getColor(this, R.color.white));
            } else {
                filter.setBackground(null);
                filter.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
            }
        }
    }

    private void setupNotificationActions() {
        // Delete Actions
        findViewById(R.id.btnDeleteScan).setOnClickListener(v -> cardScan.setVisibility(View.GONE));
        findViewById(R.id.btnDeleteDoc).setOnClickListener(v -> cardDoc.setVisibility(View.GONE));

        // Mark as Read Actions
        LinearLayout markReadScan = findViewById(R.id.markReadContainerScan);
        LinearLayout markReadDoc = findViewById(R.id.markReadContainerDoc);
        ImageView dotScan = findViewById(R.id.dotScan);
        ImageView dotDoc = findViewById(R.id.dotDoc);

        if (markReadScan != null) {
            markReadScan.setOnClickListener(v -> {
                dotScan.setVisibility(View.INVISIBLE);
                markReadScan.setVisibility(View.INVISIBLE);
            });
        }

        if (markReadDoc != null) {
            markReadDoc.setOnClickListener(v -> {
                dotDoc.setVisibility(View.INVISIBLE);
                markReadDoc.setVisibility(View.INVISIBLE);
            });
        }

        // Mark all as read
        CardView cardMarkAll = findViewById(R.id.cardMarkAll);
        if (cardMarkAll != null) {
            cardMarkAll.setOnClickListener(v -> {
                if (dotScan != null) dotScan.setVisibility(View.INVISIBLE);
                if (dotDoc != null) dotDoc.setVisibility(View.INVISIBLE);
                if (markReadScan != null) markReadScan.setVisibility(View.INVISIBLE);
                if (markReadDoc != null) markReadDoc.setVisibility(View.INVISIBLE);
            });
        }
    }

    private void setupBottomNavigation() {
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review); // Updated
        CardView btnScan = findViewById(R.id.btn_scan);
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        // Update UI to show Notification or relevant tab if applicable
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }

        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(NotificationsActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(NotificationsActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(NotificationsActivity.this, ScanActivity.class));
            });
        }

        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(NotificationsActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(NotificationsActivity.this, EditProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }
}
