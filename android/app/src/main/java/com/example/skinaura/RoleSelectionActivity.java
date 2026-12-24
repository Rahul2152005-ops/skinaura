package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class RoleSelectionActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_role_selection);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Doctor Role Selection
        View.OnClickListener doctorListener = new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                navigateToSignIn("doctor");
            }
        };
        findViewById(R.id.cardDoctor).setOnClickListener(doctorListener);
        findViewById(R.id.btnDoctorSignIn).setOnClickListener(doctorListener);

        // Patient Role Selection
        View.OnClickListener patientListener = new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                navigateToSignIn("patient");
            }
        };
        findViewById(R.id.cardPatient).setOnClickListener(patientListener);
        findViewById(R.id.btnPatientSignIn).setOnClickListener(patientListener);
    }

    private void navigateToSignIn(String role) {
        Intent intent = new Intent(RoleSelectionActivity.this, SignInActivity.class);
        intent.putExtra("userRole", role);
        startActivity(intent);
    }
}