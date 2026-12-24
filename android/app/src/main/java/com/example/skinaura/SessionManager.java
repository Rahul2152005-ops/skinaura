package com.example.skinaura;

import android.content.Context;
import android.content.SharedPreferences;

public class SessionManager {
    private static final String PREF_NAME = "SkinAuraSession";
    private static final String KEY_ACCESS = "access_token";
    private static final String KEY_REFRESH = "refresh_token";
    private static final String KEY_ROLE = "user_role";

    SharedPreferences pref;
    SharedPreferences.Editor editor;
    Context context;

    public SessionManager(Context context) {
        this.context = context;
        pref = context.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE);
        editor = pref.edit();
    }

    public void saveAuthToken(String accessToken, String refreshToken) {
        editor.putString(KEY_ACCESS, accessToken);
        editor.putString(KEY_REFRESH, refreshToken);
        editor.apply();
    }
    
    public void saveUserRole(String role) {
        editor.putString(KEY_ROLE, role);
        editor.apply();
    }

    public String getAccessToken() {
        return pref.getString(KEY_ACCESS, null);
    }

    public String getUserRole() {
        return pref.getString(KEY_ROLE, "patient");
    }

    public void clearSession() {
        editor.clear();
        editor.apply();
    }
    
    public boolean isLoggedIn() {
        return getAccessToken() != null;
    }
}
