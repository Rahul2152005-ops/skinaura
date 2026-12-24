package com.example.skinaura;

import android.content.Intent;
import android.os.Bundle;
import android.view.View;
import android.widget.LinearLayout;
import android.widget.TextView;

import androidx.activity.EdgeToEdge;
import androidx.appcompat.app.AppCompatActivity;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowInsetsCompat;

public class MainActivity extends AppCompatActivity {

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);
        setContentView(R.layout.activity_main);
        ViewCompat.setOnApplyWindowInsetsListener(findViewById(R.id.main), (v, insets) -> {
            Insets systemBars = insets.getInsets(WindowInsetsCompat.Type.systemBars());
            v.setPadding(systemBars.left, systemBars.top, systemBars.right, systemBars.bottom);
            return insets;
        });

        // Redirect to Role Selection Activity initially for testing flow if needed,
        // or ensure the Splash flow eventually leads there.
        // Assuming current flow: MainActivity (Splash1) -> Splash2 -> Splash3 -> RoleSelection
        
        TextView tvSkip = findViewById(R.id.tvSkip);
        LinearLayout btnContinue = findViewById(R.id.btnContinue);

        View.OnClickListener navigateToSplash2 = v -> {
            Intent intent = new Intent(MainActivity.this, Splash2Activity.class);
            startActivity(intent);
        };

        tvSkip.setOnClickListener(navigateToSplash2);
        btnContinue.setOnClickListener(navigateToSplash2);
    }
}
