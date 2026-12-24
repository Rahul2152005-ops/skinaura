package com.example.skinaura;

import android.app.ProgressDialog;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.util.Log;
import android.widget.ImageView;
import android.widget.LinearLayout;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.cardview.widget.CardView;
import androidx.core.content.ContextCompat;

import com.google.android.material.button.MaterialButton;

import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;

import okhttp3.MediaType;
import okhttp3.MultipartBody;
import okhttp3.RequestBody;
import retrofit2.Call;
import retrofit2.Callback;
import retrofit2.Response;

public class PhotoConfirmationActivity extends AppCompatActivity {

    private static final String TAG = "PhotoConfirmation";
    private Uri imageUri;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_photo_confirmation);
        Log.d(TAG, "onCreate: Activity created.");

        ImageView imgPhotoPreview = findViewById(R.id.imgPhotoPreview);
        ImageView btnBack = findViewById(R.id.btnBack);
        MaterialButton btnContinue = findViewById(R.id.btnContinue);

        if (getIntent().hasExtra("imageUri")) {
            String imageUriString = getIntent().getStringExtra("imageUri");
            if (imageUriString != null) {
                Log.d(TAG, "onCreate: Image URI found: " + imageUriString);
                imageUri = Uri.parse(imageUriString);
                if (imgPhotoPreview != null) {
                    imgPhotoPreview.setImageURI(imageUri);
                }
            }
        }

        if (btnBack != null) {
            btnBack.setOnClickListener(v -> finish());
        }

        if (btnContinue != null) {
            btnContinue.setOnClickListener(v -> performScan());
        }

        setupBottomNavigation();
    }

    private void performScan() {
        if (imageUri == null) {
            Toast.makeText(this, "No image selected", Toast.LENGTH_SHORT).show();
            return;
        }

        // Added Toast as requested
        Toast.makeText(this, "Analyzing Image...", Toast.LENGTH_SHORT).show();

        ProgressDialog progressDialog = new ProgressDialog(this);
        progressDialog.setMessage("Analyzing Skin Image...");
        progressDialog.setCancelable(false);
        progressDialog.show();

        try {
            File file = getFileFromUri(this, imageUri);
            if (file != null) {
                RequestBody requestFile = RequestBody.create(MediaType.parse("image/*"), file);
                MultipartBody.Part body = MultipartBody.Part.createFormData("image", file.getName(), requestFile);

                ApiService apiService = ApiClient.getClient(this).create(ApiService.class);
                Call<ScanResultResponse> call = apiService.scanImage(body);

                call.enqueue(new Callback<ScanResultResponse>() {
                    @Override
                    public void onResponse(Call<ScanResultResponse> call, Response<ScanResultResponse> response) {
                        progressDialog.dismiss();
                        if (response.isSuccessful() && response.body() != null) {
                            Toast.makeText(PhotoConfirmationActivity.this, "Analysis Complete", Toast.LENGTH_LONG).show();
                            
                            ScanResultResponse result = response.body();
                            Intent intent = new Intent(PhotoConfirmationActivity.this, ScanResultsActivity.class);
                            intent.putExtra("scan_id", result.getId());
                            intent.putExtra("disease_name", result.getDiseaseName());
                            intent.putExtra("confidence", result.getConfidence());
                            intent.putExtra("description", result.getDescription());
                            
                            // CRITICAL FIX: Pass the Local File URI that we know we have access to
                            // instead of the original Content URI which usually loses permissions.
                            File cachedFile = new File(getCacheDir(), "scan_image.jpg");
                            intent.putExtra("image_uri", Uri.fromFile(cachedFile).toString());
                            
                            startActivity(intent);
                        } else {
                            Toast.makeText(PhotoConfirmationActivity.this, "Scan Failed: " + response.message(), Toast.LENGTH_LONG).show();
                        }
                    }

                    @Override
                    public void onFailure(Call<ScanResultResponse> call, Throwable t) {
                        progressDialog.dismiss();
                        Toast.makeText(PhotoConfirmationActivity.this, "Error: " + t.getMessage(), Toast.LENGTH_LONG).show();
                    }
                });

            } else {
                progressDialog.dismiss();
                Toast.makeText(this, "Error processing image file", Toast.LENGTH_SHORT).show();
            }
        } catch (Exception e) {
            progressDialog.dismiss();
            Toast.makeText(this, "Exception: " + e.getMessage(), Toast.LENGTH_SHORT).show();
        }
    }

    private File getFileFromUri(Context context, Uri uri) throws IOException {
        File file = new File(context.getCacheDir(), "scan_image.jpg");
        try (java.io.InputStream inputStream = context.getContentResolver().openInputStream(uri);
             FileOutputStream outputStream = new FileOutputStream(file)) {
            byte[] buffer = new byte[1024];
            int length;
            while ((length = inputStream.read(buffer)) > 0) {
                outputStream.write(buffer, 0, length);
            }
        }
        return file;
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
                Intent intent = new Intent(PhotoConfirmationActivity.this, HomeActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
        if (navReview != null) {
            navReview.setOnClickListener(v -> {
                Intent intent = new Intent(PhotoConfirmationActivity.this, ArticlesActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
        if (btnScan != null) {
            btnScan.setOnClickListener(v -> {
                startActivity(new Intent(PhotoConfirmationActivity.this, ScanActivity.class));
            });
        }
        if (navHistory != null) {
            navHistory.setOnClickListener(v -> {
                Intent intent = new Intent(PhotoConfirmationActivity.this, HistoryActivity.class);
                intent.addFlags(Intent.FLAG_ACTIVITY_REORDER_TO_FRONT);
                startActivity(intent);
                overridePendingTransition(0, 0);
            });
        }
        if (navProfile != null) {
            navProfile.setOnClickListener(v -> {
                Intent intent = new Intent(PhotoConfirmationActivity.this, ProfileActivity.class);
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
