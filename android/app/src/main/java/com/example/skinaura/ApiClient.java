package com.example.skinaura;

import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public class ApiClient {

    // Replace with your actual base URL
    public static final String BASE_URL = "http://10.208.23.85:8000/api/";
    private static Retrofit retrofit = null;

    public static Retrofit getClient(android.content.Context context) {
        if (retrofit == null) {
            
            okhttp3.OkHttpClient client = new okhttp3.OkHttpClient.Builder()
                .addInterceptor(chain -> {
                    SessionManager sessionManager = new SessionManager(context);
                    String token = sessionManager.getAccessToken();
                    okhttp3.Request.Builder requestBuilder = chain.request().newBuilder();
                    
                    if (token != null) {
                        requestBuilder.addHeader("Authorization", "Bearer " + token);
                    }
                    return chain.proceed(requestBuilder.build());
                })
                .build();

            retrofit = new Retrofit.Builder()
                    .baseUrl(BASE_URL)
                    .client(client)
                    .addConverterFactory(GsonConverterFactory.create())
                    .build();
        }
        return retrofit;
    }
}
