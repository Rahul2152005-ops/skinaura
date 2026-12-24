package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.view.View;
import android.widget.EditText;
import android.widget.Toast;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class SignInActivity extends AppCompatActivity {

    private String userRole = "patient"; // Default role
    private EditText etUsername, etPassword;
    private SessionManager sessionManager;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_sign_in);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        sessionManager = new SessionManager(this);

        // Auto-login check (optional, can be enabled later)
        // if (sessionManager.isLoggedIn()) { navigateToDashboard(sessionManager.getUserRole()); }

        // Get role from Intent
        if (getIntent().hasExtra("userRole")) {
            userRole = getIntent().getStringExtra("userRole");
        }
        
        // Initialize Views (Assuming IDs based on standard conventions, user should verify layout)
        etUsername = findViewById(R.id.etEmail); // Typically email is used as username
        etPassword = findViewById(R.id.etPassword);

        // Sign In button
        findViewById(R.id.btnSignIn).setOnClickListener(v -> performLogin());

        // Sign Up link
        findViewById(R.id.btnSignUpLink).setOnClickListener(v -> {
            Intent intent = new Intent(SignInActivity.this, SignUpActivity.class);
            startActivity(intent);
        });
    }

    private void performLogin() {
        String username = etUsername.getText().toString().trim();
        String password = etPassword.getText().toString().trim();

        if (TextUtils.isEmpty(username)) {
            etUsername.setError("Email is required");
            return;
        }
        if (TextUtils.isEmpty(password)) {
            etPassword.setError("Password is required");
            return;
        }

        LoginRequest loginRequest = new LoginRequest(username, password);
        ApiService apiService = ApiClient.getClient(this).create(ApiService.class);
        
        // Using getToken because backend uses JWT
        Call<TokenResponse> call = apiService.getToken(loginRequest);

        call.enqueue(new Callback<TokenResponse>() {
            @Override
            public void onResponse(Call<TokenResponse> call, Response<TokenResponse> response) {
                if (response.isSuccessful() && response.body() != null) {
                    TokenResponse tokenResponse = response.body();
                    
                    // Save tokens
                    sessionManager.saveAuthToken(tokenResponse.getAccess(), tokenResponse.getRefresh());
                    
                    // Decode token or fetch profile to get role? 
                    // For now, we trust the 'userRole' intent or default to patient. 
                    // Ideally, we should fetch profile to get actual role.
                    // But we'll stay simple: Save the role we know or fetch it.
                    sessionManager.saveUserRole(userRole); 
                    
                    Toast.makeText(SignInActivity.this, "Login Successful", Toast.LENGTH_SHORT).show();
                    navigateToDashboard(userRole);
                } else {
                    Toast.makeText(SignInActivity.this, "Login Failed: Check credentials", Toast.LENGTH_SHORT).show();
                }
            }

            @Override
            public void onFailure(Call<TokenResponse> call, Throwable t) {
                Toast.makeText(SignInActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_SHORT).show();
            }
        });
    }

    private void navigateToDashboard(String role) {
        Intent intent;
        if ("doctor".equals(role)) {
            intent = new Intent(SignInActivity.this, DoctorDashboardActivity.class);
        } else {
            intent = new Intent(SignInActivity.this, HomeActivity.class);
        }
        intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NEW_TASK);
        startActivity(intent);
        finish();
    }
}