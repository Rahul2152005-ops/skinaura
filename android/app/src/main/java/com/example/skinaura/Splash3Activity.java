package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class Splash3Activity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_splash3);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Skip button navigates to the next page (RoleSelectionActivity)
        findViewById(R.id.tvSkip).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                navigateToRoleSelection();
            }
        });
        
        // Get Started button also navigates to the next page
        findViewById(R.id.btnGetStarted).setOnClickListener(new View.OnClickListener() {
            @Override
            public void onClick(View v) {
                navigateToRoleSelection();
            }
        });
    }

    private void navigateToRoleSelection() {
        Intent intent = new Intent(Splash3Activity.this, RoleSelectionActivity.class);
        startActivity(intent);
        finish();
    }
}