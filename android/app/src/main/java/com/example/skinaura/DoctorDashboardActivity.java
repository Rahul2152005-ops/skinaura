package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ImageView;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;

import com.google.android.material.bottomnavigation.BottomNavigationView;

public class DoctorDashboardActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_doctor_dashboard);

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation_doctor);
        // Set the selected item to dashboard
        bottomNavigationView.setSelectedItemId(R.id.navigation_doctor_dashboard);

        bottomNavigationView.setOnNavigationItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.navigation_doctor_dashboard) {
                // Already on this screen
                return true;
            } else if (itemId == R.id.navigation_doctor_cases) {
                Intent intent = new Intent(DoctorDashboardActivity.this, PatientCasesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
                return true;
            } else if (itemId == R.id.navigation_doctor_profile) {
                Intent intent = new Intent(DoctorDashboardActivity.this, DoctorEditProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
                return true;
            }
            return false;
        });

        // The notification button (btnNotifications) has been removed from the layout.
        // Therefore, any click listeners or references to it should be removed.

        CardView pendingCasesCard = findViewById(R.id.cardPendingCases);
        if (pendingCasesCard != null) {
            pendingCasesCard.setOnClickListener(v -> {
                startActivity(new Intent(DoctorDashboardActivity.this, PatientCasesActivity.class));
            });
        }

        CardView sarahJohnsonCard = findViewById(R.id.cardSarahJohnson);
        if (sarahJohnsonCard != null) {
            sarahJohnsonCard.setOnClickListener(v -> {
                Intent intent = new Intent(DoctorDashboardActivity.this, PatientCasesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }
}
