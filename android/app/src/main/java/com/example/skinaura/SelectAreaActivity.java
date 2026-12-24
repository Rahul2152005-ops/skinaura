package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.MenuItem;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.ImageView;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.button.MaterialButton;

public class SelectAreaActivity extends AppCompatActivity implements View.OnClickListener {

    private FrameLayout selectionMarker;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_select_area);

        ImageView btnBack = findViewById(R.id.btnBack);
        btnBack.setOnClickListener(v -> finish());

        selectionMarker = findViewById(R.id.selectionMarker);

        findViewById(R.id.areaHead).setOnClickListener(this);
        findViewById(R.id.areaTorso).setOnClickListener(this);
        findViewById(R.id.areaLeftArm).setOnClickListener(this);
        findViewById(R.id.areaRightArm).setOnClickListener(this);
        findViewById(R.id.areaLeftLeg).setOnClickListener(this);
        findViewById(R.id.areaRightLeg).setOnClickListener(this);

        MaterialButton btnContinue = findViewById(R.id.btnContinue);
        btnContinue.setOnClickListener(v -> {
            startActivity(new Intent(SelectAreaActivity.this, ScanResultsActivity.class));
        });

        setupBottomNavigation();
    }

    @Override
    public void onClick(View v) {
        // Get the center of the clicked view
        float x = v.getX() + v.getWidth() / 2f;
        float y = v.getY() + v.getHeight() / 2f;

        // Position the marker
        selectionMarker.setX(x - selectionMarker.getWidth() / 2f);
        selectionMarker.setY(y - selectionMarker.getHeight() / 2f);
        selectionMarker.setVisibility(View.VISIBLE);
    }

    private void setupBottomNavigation() {
        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation);
        View fab = findViewById(R.id.fab);

        bottomNavigationView.setSelectedItemId(R.id.navigation_scan);

        bottomNavigationView.setOnNavigationItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.navigation_home) {
                startActivity(new Intent(getApplicationContext(), HomeActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.navigation_articles) {
                startActivity(new Intent(getApplicationContext(), ArticlesActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.navigation_history) {
                startActivity(new Intent(getApplicationContext(), HistoryActivity.class));
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.navigation_profile) {
                startActivity(new Intent(getApplicationContext(), ProfileActivity.class));
                overridePendingTransition(0, 0);
                return true;
            }
            return false;
        });

        if (fab != null) {
            fab.setOnClickListener(v -> {
                startActivity(new Intent(getApplicationContext(), ScanActivity.class));
            });
        }
    }
}
