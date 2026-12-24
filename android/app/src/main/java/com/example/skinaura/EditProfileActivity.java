package com.example.skinaura;

import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.Spinner;
import android.widget.TextView;
import android.widget.Toast;

import androidx.annotation.Nullable;
import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

import com.google.android.material.bottomnavigation.BottomNavigationView;

import de.hdodenhof.circleimageview.CircleImageView;

public class EditProfileActivity extends AppCompatActivity {

    private static final int PICK_IMAGE_REQUEST = 1;
    private CircleImageView ivProfile;
    private Spinner spinnerGender;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_edit_profile);

        ivProfile = findViewById(R.id.ivProfile);
        spinnerGender = findViewById(R.id.spinnerGender);
        View btnChangePhoto = findViewById(R.id.btnChangePhoto);
        Button btnSaveChanges = findViewById(R.id.btnSaveChanges);
        Button btnLogout = findViewById(R.id.btnLogout);

        // Populate the gender spinner
        ArrayAdapter<CharSequence> adapter = ArrayAdapter.createFromResource(this,
                R.array.gender_options, android.R.layout.simple_spinner_item);
        adapter.setDropDownViewResource(android.R.layout.simple_spinner_dropdown_item);
        spinnerGender.setAdapter(adapter);

        if (btnChangePhoto != null) {
            btnChangePhoto.setOnClickListener(v -> openGallery());
        }

        if (btnSaveChanges != null) {
            btnSaveChanges.setOnClickListener(v -> {
                Toast.makeText(EditProfileActivity.this, "Changes saved", Toast.LENGTH_SHORT).show();
            });
        }

        if (btnLogout != null) {
            btnLogout.setOnClickListener(v -> {
                Intent intent = new Intent(EditProfileActivity.this, RoleSelectionActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_CLEAR_TASK | Intent.FLAG_ACTIVITY_NEW_TASK);
                startActivity(intent);
                finish();
            });
        }

        ImageView btnBack = findViewById(R.id.btnBack);
        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        setupBottomNavigation();
    }

    private void openGallery() {
        Intent intent = new Intent(Intent.ACTION_PICK, MediaStore.Images.Media.EXTERNAL_CONTENT_URI);
        startActivityForResult(intent, PICK_IMAGE_REQUEST);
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

    private void setupBottomNavigation() {
        LinearLayout navHome = findViewById(R.id.nav_home);
        LinearLayout navReview = findViewById(R.id.nav_review);
        CardView btnScan = findViewById(R.id.btn_scan);
        LinearLayout navHistory = findViewById(R.id.nav_history);
        LinearLayout navProfile = findViewById(R.id.nav_profile);

        updateBottomNavState();

        if (navHome != null) {
            navHome.setOnClickListener(v -> {
                Intent intent = new Intent(EditProfileActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(EditProfileActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(EditProfileActivity.this, ScanActivity.class));
            });
        }

        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(EditProfileActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }

        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                // Already on Edit Profile, which is a sub-page of Profile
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

        // Profile -> Purple
        ImageView ivProfile = findViewById(R.id.iv_profile);
        TextView tvProfile = findViewById(R.id.tv_profile);
        if (ivProfile != null && tvProfile != null) {
            ivProfile.setColorFilter(ContextCompat.getColor(this, R.color.purple_primary));
            tvProfile.setTextColor(ContextCompat.getColor(this, R.color.purple_primary));
        }
    }
}
