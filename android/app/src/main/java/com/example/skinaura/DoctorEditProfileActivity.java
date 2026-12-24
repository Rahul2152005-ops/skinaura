package com.example.skinaura;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;

import com.google.android.material.bottomnavigation.BottomNavigationView;
import com.google.android.material.button.MaterialButton;

import de.hdodenhof.circleimageview.CircleImageView;

public class DoctorEditProfileActivity extends AppCompatActivity {

    private static final int PICK_IMAGE_REQUEST = 1;
    private CircleImageView ivProfile;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_doctor_edit_profile);

        ivProfile = findViewById(R.id.ivProfile);
        FrameLayout btnChangePhoto = findViewById(R.id.btnChangePhoto);
        MaterialButton btnSaveChanges = findViewById(R.id.btnSaveChanges);
        MaterialButton btnLogout = findViewById(R.id.btnLogout);

        if (btnChangePhoto != null) {
            btnChangePhoto.setOnClickListener(v -> {
                Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
                startActivityForResult(intent, PICK_IMAGE_REQUEST);
            });
        }

        if (btnSaveChanges != null) {
            btnSaveChanges.setOnClickListener(v -> {
                Toast.makeText(DoctorEditProfileActivity.this, "Changes saved", Toast.LENGTH_SHORT).show();
            });
        }

        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                Intent intent = new Intent(DoctorEditProfileActivity.this, RoleSelectionActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            });
        }

        BottomNavigationView bottomNavigationView = findViewById(R.id.bottom_navigation_doctor);
        bottomNavigationView.setSelectedItemId(R.id.navigation_doctor_profile);

        bottomNavigationView.setOnNavigationItemSelectedListener(item -> {
            int itemId = item.getItemId();
            if (itemId == R.id.navigation_doctor_dashboard) {
                startActivity(new Intent(DoctorEditProfileActivity.this, DoctorDashboardActivity.class));
                return true;
            } else if (itemId == R.id.navigation_doctor_cases) {
                startActivity(new Intent(DoctorEditProfileActivity.this, PatientCasesActivity.class));
                return true;
            } else if (itemId == R.id.navigation_doctor_profile) {
                // Already on this screen
                return true;
            }
            return false;
        });

        // Handle back button click
        findViewById(R.id.btnBack).setOnClickListener(v -> finish());
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, @Nullable Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == PICK_IMAGE_REQUEST && resultCode == RESULT_OK && data != null && data.getData() != null) {
            Uri imageUri = data.getData();
            if (ivProfile != null) {
                ivProfile.setImageURI(imageUri);
            }
        }
    }
}
