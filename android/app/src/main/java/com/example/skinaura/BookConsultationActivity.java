package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.CalendarView;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.NonNull;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

import com.google.android.material.button.MaterialButton;

import java.util.ArrayList;
import java.util.List;

public class BookConsultationActivity extends AppCompatActivity {

    private Spinner spinnerDoctor;
    private CalendarView calendarView;
    private Spinner spinnerSeverity;
    private View selectedTimeSlot = null;
    private String selectedDate;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_book_consultation);

        // Back button
        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        initializeViews();
        setupClickListeners();
        updateConfirmButtonState();

        MaterialButton btnConfirmBooking = findViewById(R.id.btnConfirmBooking);
        if (btnConfirmBooking != null) {
            btnConfirmBooking.setOnClickListener(v -> {
                if (selectedDate != null && selectedTimeSlot != null) {
                    Toast.makeText(BookConsultationActivity.this, "Booking confirmed for " + selectedDate, Toast.LENGTH_SHORT).show();
                    Intent homeIntent = new Intent(BookConsultationActivity.this, HomeActivity.class);
                    homeIntent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TOP | Intent.FLAG_ACTIVITY_NEW_TASK);
                    startActivity(homeIntent);
                    finish();
                }
            });
        }

        setupBottomNavigation();
    }

    private void initializeViews() {
        spinnerDoctor = findViewById(R.id.spinnerDoctor);
        calendarView = findViewById(R.id.calendarView);
        spinnerSeverity = findViewById(R.id.spinnerSeverity);

        // Populate the doctor spinner
        List<String> doctors = new ArrayList<>();
        doctors.add("Dr. Sarah Mitchell");
        doctors.add("Dr. Michael Chen");
        doctors.add("Dr. Emily Williams");
        ArrayAdapter<String> doctorAdapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, doctors);
        doctorAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerDoctor.setAdapter(doctorAdapter);

        // Populate the severity spinner
        ArrayAdapter<CharSequence> severityAdapter = ArrayAdapter.createFromResource(this,
                R.array.severity_levels, android.R.layout.simple_spinner_item);
        severityAdapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerSeverity.setAdapter(severityAdapter);
    }

    private void setupClickListeners() {
        calendarView.setOnDateChangeListener(new CalendarView.OnDateChangeListener() {
            @Override
            public void onSelectedDayChange(@NonNull CalendarView view, int year, int month, int dayOfMonth) {
                selectedDate = dayOfMonth + "/" + (month + 1) + "/" + year;
                updateConfirmButtonState();
            }
        });

        // Time slot click listeners remain the same
        int[] timeSlotIds = {R.id.time_slot_1, R.id.time_slot_2, R.id.time_slot_3, R.id.time_slot_4, R.id.time_slot_5, R.id.time_slot_6};
        for (int id : timeSlotIds) {
            MaterialButton button = findViewById(id);
            if (button != null) {
                button.setOnClickListener(v -> selectTime(button));
            }
        }
    }

    private void selectTime(MaterialButton selectedButton) {
        // Reset all time slots
        int[] timeSlotIds = {R.id.time_slot_1, R.id.time_slot_2, R.id.time_slot_3, R.id.time_slot_4, R.id.time_slot_5, R.id.time_slot_6};
        for (int id : timeSlotIds) {
            MaterialButton button = findViewById(id);
            if (button != null) {
                button.setStrokeColorResource(R.color.grey);
                button.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
            }
        }
        // Set selected time slot
        selectedButton.setStrokeColorResource(R.color.purple_primary);
        selectedButton.setTextColor(ContextCompat.getColor(this, R.color.purple_primary));
        selectedTimeSlot = selectedButton;
        updateConfirmButtonState();
    }

    private void updateConfirmButtonState() {
        MaterialButton btnConfirmBooking = findViewById(R.id.btnConfirmBooking);
        if (btnConfirmBooking != null) {
            if (selectedDate != null && selectedTimeSlot != null) {
                btnConfirmBooking.setEnabled(true);
                btnConfirmBooking.setBackgroundColor(ContextCompat.getColor(this, R.color.purple_primary));
            } else {
                btnConfirmBooking.setEnabled(false);
                btnConfirmBooking.setBackgroundColor(ContextCompat.getColor(this, R.color.grey));
            }
        }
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
                Intent intent = new Intent(BookConsultationActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(BookConsultationActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(BookConsultationActivity.this, ScanActivity.class));
            });
        }

        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(BookConsultationActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(BookConsultationActivity.this, EditProfileActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
    }

    private void updateBottomNavState() {
        ImageView ivHome = findViewById(R.id.iv_home);
        TextView tvHome = findViewById(R.id.tv_home);
        if (ivHome != null && tvHome != null) {
            ivHome.setImageResource(R.drawable.ic_home_outline);
            ivHome.setColorFilter(ContextCompat.getColor(this, R.color.text_gray));
            tvHome.setTextColor(ContextCompat.getColor(this, R.color.text_gray));
        }
    }
}
